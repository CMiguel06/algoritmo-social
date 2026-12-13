"""Orquestração dos doze programas sem estado persistente."""

from typing import Any

from . import VERSAO
from .dados import Objeto, preparar
from .lingua import cos, frases, palavras, relacao, vetores
from .metricas import compor, media
from .programas import argumento, expressao, falacias, linguistica, rede

NOMES = [
    "Análise Comportamental Digital",
    "Rigor Argumentativo",
    "Falácias Lógicas",
    "Desinformação e Fundamentação Factual",
    "Polarização Discursiva",
    "Sentimentos e Expressões Emocionais",
    "Contradições e Coerência Discursiva",
    "Toxicidade e Agressividade Verbal",
    "Complexidade Linguística e Semântica",
    "Comportamento Coletivo",
    "Deteção de Automatização",
    "Sarcasmo, Ironia e Linguagem Implícita",
]
LIMITES = [
    "Ordem e respostas observadas. Só há reciprocidade com autores e ligações explícitos.",
    "Os marcadores de estrutura não estabelecem validade lógica.",
    "Indícios a verificar no contexto. Uma correspondência pode ser legítima.",
    "Apenas documentos locais. Correspondência lexical não verifica a fonte nem prova veracidade.",
    "Comunidades de intervenções. Distância lexical não implica antagonismo.",
    "Expressões textuais. A ausência de pistas pode ocultar emoção.",
    "Negação e sobreposição lexical. Rever tempo, referência e exceções.",
    "Pode falhar citações, humor e discurso indireto.",
    "Estimativas instáveis em textos curtos. Extensão não mede inteligência.",
    "Repetição e resposta não demonstram influência.",
    "Heurística de grupo sem calibração. É possível haver falsos positivos.",
    "O referente, o tom e a cultura podem alterar a leitura.",
]


def analisar(p: Objeto) -> Objeto:
    """Produz um envelope versionado, sem identificadores de origem."""
    if not isinstance(p, dict) or not isinstance(p.get("pesos", {}), dict):
        raise ValueError("Configuração inválida.")
    sel = p.get("programas", list(range(1, 13)))
    if not isinstance(sel, list) or not sel or not all(type(k) is int and 1 <= k <= 12 for k in sel):
        raise ValueError("Selecione programas de 1 a 12.")
    if set(p.get("pesos", {})) - set("IRA ISF ICD ITD ICL IPD ICC IPA IDA IED".split()):
        raise ValueError("Índice desconhecido.")
    d = preparar(p)
    rs = d["linhas"]
    ts = [r["texto"] for r in rs]
    if sum(len(frases(t)) for t in ts) * sum(len(frases(r["texto"])) for r in d["docs"]) > 12000:
        raise ValueError("Divida a análise em lotes até 12 000 pares de frases.")
    if sum(len(frases(t)) for t in ts) > 300 or sum(len(frases(r["texto"])) for r in d["docs"]) > 400:
        raise ValueError("Demasiadas proposições.")
    modelo = p.get("modelo", "tf-idf")
    vs = vetores(ts, modelo)
    sims = [[max(0.0, cos(a, b)) for b in vs] for a in vs]
    res: dict[str, Any] = {}

    def guardar(k: int, valor: Any) -> None:
        res[str(k)] = dict(nome=NOMES[k - 1], limite=LIMITES[k - 1], resultado=valor)

    factos = [argumento.confrontar(t, d["docs"], p) for t in ts] if {2, 4}.intersection(sel) else []
    tox = [expressao.toxicidade(t) for t in ts]
    for r in tox:
        r.update(compor("ITD", {k: r[k] for k in ("densidade", "gravidade")}, p))
    valores = [r["ITD"] for r in tox]
    if any(x is None for x in valores) and {1, 5, 8}.intersection(sel):
        raise ValueError("Ative um peso de toxicidade.")
    if 1 in sel:
        guardar(1, rede.comportamento(rs, valores, sims))
    if 2 in sel:
        guardar(2, [argumento.rigor(t, f, p) for t, f in zip(ts, factos, strict=False)])
    if 3 in sel:
        guardar(3, [falacias.analisar(t) for t in ts])
    if 4 in sel:
        guardar(4, factos)
    if 5 in sel:
        guardar(5, rede.polarizacao(rs, sims, valores, p))
    if 6 in sel:
        guardar(6, [expressao.emocoes(t) for t in ts])
    if 7 in sel:
        x = argumento.comparar(ts, p)
        x["internas"] = [argumento.comparar(frases(t)[:30], p) for t in ts]
        x["documentos"] = argumento.comparar([r["texto"] for r in d["docs"]], p)
        x["contexto"] = [relacao(t, d["contexto"]) for t in ts] if d["contexto"] else []
        guardar(7, x)
    if 8 in sel:
        dif = [b - a for a, b in zip(valores, valores[1:], strict=False)]
        guardar(
            8,
            dict(
                textos=tox,
                **compor(
                    "IED",
                    {
                        "aumento médio": media([max(0, x) for x in dif]),
                        "frequência de subida": media([float(x > 0) for x in dif]),
                    },
                    p,
                ),
            ),
        )
    if 9 in sel:
        guardar(9, [linguistica.analisar(t, ts[i - 1] if i else "", p) for i, t in enumerate(ts)])
    if 10 in sel:
        guardar(10, rede.coletivo(rs, sims, p))
    if 11 in sel:
        guardar(11, rede.automatizacao(rs, sims, p))
    if 12 in sel:
        guardar(
            12,
            [
                expressao.ironia(
                    t,
                    ts[rs[i]["pai"]] if rs[i]["pai"] is not None else ts[i - 1] if i else d["contexto"],
                )
                for i, t in enumerate(ts)
            ],
        )
    if set(sel) == {11}:
        ts = []
    return dict(
        versão=VERSAO,
        modelo=modelo,
        amostra=d["amostra"],
        duplicados=d["duplicados"],
        textos=ts,
        idioma=[
            "pt provável"
            if set(palavras(t))
            & set(
                [
                    "o",
                    "de",
                    "a",
                    "os",
                    "uma",
                    "que",
                    "é",
                    "está",
                    "não",
                    "para",
                    "como",
                    "em",
                    "dos",
                    "por",
                    "no",
                    "na",
                ]
            )
            else "indeterminado"
            for t in ts
        ],
        configuração={k: p[k] for k in ("pesos", "metodo", "programas") if k in p},
        programas=res,
        aviso="Índices experimentais e regras lexicais, sem probabilidades calibradas. Incerteza elevada. Rever manualmente. Valores nulos indicam dados insuficientes ou dimensão inaplicável.",
    )
