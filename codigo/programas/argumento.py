"""Estrutura, sustentação documental e coerência."""

import re
from itertools import combinations

from ..dados import Objeto, resumo
from ..lingua import cos, frases, relacao, tem, tipo, vetor
from ..metricas import compor, media


def confrontar(t: str, fontes: list[Objeto], p: Objeto) -> Objeto:
    """Recuperação local com abstenção se só houver proximidade lexical."""
    reg: list[Objeto] = []
    for f in frases(t):
        k = tipo(f)
        estado = {"opinião": "opinativa", "hipótese": "inconclusiva"}.get(k, "não verificável")
        ev = []
        if k == "afirmação candidata":
            for d in fontes:
                for s in frases(d["texto"]):
                    r = relacao(f, s)
                    if r["cosseno"] >= 0.45:
                        ev.append(
                            {
                                **{x: d[x] for x in ("fonte", "versao", "data")},
                                "documento": resumo(d),
                                "excerto": s,
                                **r,
                            }
                        )
            ev.sort(key=lambda e: -e["cosseno"])
            a = any(e["relação"] == "compatível" for e in ev)
            b = any(e["relação"] == "possível contradição" for e in ev)
            parcial = any(
                e["relação"] == "possível implicação lexical"
                and e["cosseno"] >= 0.75
                and not re.search(r"\d", f)
                for e in ev
            )
            estado = (
                "inconclusiva"
                if a and b
                else "sustentada"
                if a
                else "contradita"
                if b
                else "parcialmente sustentada"
                if parcial
                else "inconclusiva"
                if ev
                else "insuficientemente fundamentada"
            )
        reg.append(dict(excerto=f, tipo=k, estado=estado, evidências=ev[:5], total=len(ev)))
    v = media(
        [
            {"sustentada": 1, "parcialmente sustentada": 0.5, "contradita": 0}.get(r["estado"])
            for r in reg
        ]
    )
    return dict(
        proposições=reg,
        citações=re.findall(r"https?://\S+|(?:segundo|conforme) [^,.;]{1,60}", t, re.IGNORECASE),
        alertas=[
            k
            for k, r in {
                "sensacionalismo": r"!!!|chocante|escândalo",
                "percentagem a contextualizar": r"\d+%",
                "atribuição a confirmar": r"segundo|de acordo com",
            }.items()
            if tem(r, t)
        ],
        **compor("ISF", {"apoio documental": v}, p),
    )


def comparar(t: list[str], p: Objeto) -> Objeto:
    pares = []
    for (i, a), (j, b) in combinations(enumerate(t), 2):
        pares.append(dict(origem=i + 1, destino=j + 1, **relacao(a, b)))
    validos = [r for r in pares if r["relação"] in ("compatível", "possível contradição")]
    return dict(
        pares=pares,
        comparáveis=len(validos),
        **compor(
            "ICD", {"compatibilidade": media([float(r["relação"] == "compatível") for r in validos])}, p
        ),
    )


CONECTORES = {
    "premissa": r"\b(porque|pois|dado que|uma vez que)\b",
    "conclusão": r"\b(logo|portanto|assim|concluo|por isso)\b",
    "oposição": r"\b(mas|contudo|porém|discordo)\b",
    "causalidade": r"\b(causa|provoca|devido a)\b",
    "pressuposto": r"\b(admitindo|supondo|assumindo)\b",
    "generalização": r"\b(todos|sempre|nunca|ninguém)\b",
    "evidência citada": r"https?://\S+|segundo|estudo|dados",
    "incerteza": r"\b(possivelmente|talvez|provável|incerto|poderá)\b",
}


def rigor(t: str, f: Objeto, p: Objeto) -> Objeto:
    fs = frases(t)
    marcas = [
        dict(tipo=k, excerto=m[0])
        for k, r in CONECTORES.items()
        if (m := re.search(r, t, re.IGNORECASE))
    ]
    tipos = {x["tipo"] for x in marcas}
    partes = re.split(
        r"\b(?:porque|pois|dado que|logo|portanto|por isso)\b", t, maxsplit=1, flags=re.IGNORECASE
    )
    ligacao = len(partes) == 2 and all(vetor(x) for x in partes)
    modo = (
        "abdutiva"
        if tem("melhor explicação|provavelmente devido", t)
        else "indutiva"
        if tem("amostra|observações|na maioria", t)
        else "dedutiva candidata"
        if tem(r"\bse\b.+\bentão\b", t)
        else "indeterminada"
    )
    factual = any(x["tipo"] == "afirmação candidata" for x in f["proposições"])
    v = {
        "estrutura": float(ligacao) if factual or ligacao else None,
        "sustentação": f["ISF"],
        "relevância": cos(*map(vetor, partes)) if ligacao else None,
        "consistência": comparar(fs[:30], p)["ICD"],
        "rastreabilidade": float("evidência citada" in tipos) if factual else None,
        "precisão": float(tem(r"\d|define-se|entende-se", t)) if factual else None,
        "inferência": float("premissa" in tipos and "conclusão" in tipos) if ligacao else None,
        "incerteza": float("incerteza" in tipos) if modo in ("indutiva", "abdutiva") else None,
    }
    return dict(
        marcas=marcas,
        segmentos=partes,
        modo=modo,
        proposições=[[s, tipo(s)] for s in fs],
        **compor("IRA", v, p),
    )
