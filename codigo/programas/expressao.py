"""Léxicos multirrótulo de expressões em português."""

import re

from ..dados import Objeto
from ..lingua import tem

EMOCOES = {
    "alegria": "feliz|alegria|adorei|contente|😊|😄|❤️",
    "tristeza": "triste(?:za)?|lamento|pena|😢|😭",
    "irritação": "irrita\\w*|irra|😠",
    "frustração": "frustr\\w*|farto|outra vez",
    "medo": "medo|receio|assust\\w*|😨",
    "surpresa": "surpresa|incrível|inesperad\\w*|😮",
    "desprezo": "desprezo|ridículo|🙄",
    "indignação": "indign\\w*|vergonha|inaceitável|😡",
    "esperança": "esperança|espero|oxalá|🤞",
}
POSITIVO = "bom|boa|ótimo|ótima|excelente|maravilha|fantástico|adoro|parabéns|genial|obrigado"
NEGATIVO = "mau|má|péssim\\w*|horrível|desastre|falhou|detesto|infeliz|erro|atraso|fracasso"
TOX = {
    "insulto": "idiota|imbecil|estúpido|burro|parvo|otário",
    "hostilidade": "vai-te embora|odeio-te|vai à merda",
    "agressividade": "cala-te|fecha a boca",
    "humilhação": "não vales nada|és uma vergonha",
    "intimidação": "vais arrepender-te|vais ver só",
    "ameaça expressa": "vou (?:bater-te|matar-te|fazer-te mal)|vou-te matar",
    "discriminação": "essa gente não merece direitos|não aceitamos pessoas dessa origem",
    "desumanização": "são vermes|és um animal|são parasitas",
    "provocação": "não tens coragem|quero ver se consegues",
    "ataque pessoal": r"és (?:um |uma )?(?:idiota|imbecil|burro|inútil|ignorante|parvo)",
}


def sinais(t: str, d: dict[str, str]) -> list[Objeto]:
    return [
        dict(tipo=k, excerto=m[0])
        for k, v in d.items()
        if (m := re.search(r"(?<!\w)(?:" + v + r")(?!\w)", t, re.IGNORECASE))
    ]


def emocoes(t: str) -> Objeto:
    marcas = sinais(t, {**EMOCOES, "positividade": POSITIVO, "negatividade": NEGATIVO})
    ativos = [
        x["tipo"]
        for x in marcas
        if not tem(r"\b(não|nem|nunca)\s+(?:estou |é |sou |tenho )?" + re.escape(x["excerto"]), t)
    ]
    pos = bool(set(ativos) & {"positividade", "alegria", "esperança"})
    neg = bool(set(ativos) - {"positividade", "alegria", "esperança", "surpresa"})
    return dict(
        marcas=marcas,
        expressões=ativos,
        valência="ambivalência"
        if pos and neg
        else "positiva"
        if pos
        else "negativa"
        if neg
        else "neutra ou indeterminada",
        intensidade=min(1, len(ativos) / 3),
    )


def toxicidade(t: str) -> Objeto:
    sem = re.sub(r'«[^»]*»|“[^”]*”|"[^"]*"', "", t)
    marcas = sinais(sem, TOX)
    contexto = sinais(
        t,
        {
            "discordância": "discordo|não concordo",
            "crítica de ideia": "argumento|premissa|ideia",
            "informal": "pá|malta|fixe",
            "humor sinalizado": "humor negro|/s|ironia",
        },
    )
    if sem != t:
        contexto.append(dict(tipo="citação excluída", excerto=t[:160]))
    return dict(
        marcas=marcas,
        contexto=contexto,
        densidade=min(1, len(marcas) / 3),
        gravidade=float(
            any(
                x["tipo"] in ("ameaça expressa", "intimidação", "desumanização", "discriminação")
                for x in marcas
            )
        ),
    )


def ironia(t: str, anterior: str) -> Objeto:
    positivo = tem(r"\b(" + POSITIVO + r")\b", t)
    contraste = positivo and tem(NEGATIVO + "|perdi|avaria|cancelado|cancelaram", t + " " + anterior)
    pistas = sinais(
        t,
        {
            "marcador de ironia": "/s|ironia|sarcasmo|🙄",
            "hipérbole": "mil vezes|um milhão de vezes|uma eternidade",
            "humor sinalizado": "humor negro",
            "ambiguidade": "duplo sentido|se é que me entendes",
            "implicatura": "será que podias|era bom que",
        },
    )
    decisao = contraste or any(x["tipo"] == "marcador de ironia" for x in pistas)
    return dict(
        literal=t,
        contexto=anterior[:250],
        pistas=pistas,
        contraste=contraste,
        leitura="possível ironia" if decisao else "abstenção",
        alternativa="O elogio pode funcionar como crítica ou referir-se a outro aspeto."
        if contraste
        else "Pode tratar-se de humor, citação ou uso literal.",
        incerteza="elevada",
    )
