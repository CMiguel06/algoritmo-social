"""Representações lexicais e inferência restrita de polaridade proposicional."""

import math
import re
from collections import Counter

from .dados import Objeto

VAZIAS = set(
    [
        "o",
        "a",
        "os",
        "as",
        "um",
        "uma",
        "de",
        "do",
        "da",
        "das",
        "dos",
        "em",
        "no",
        "na",
        "nos",
        "nas",
        "por",
        "para",
        "que",
        "e",
        "é",
        "ao",
        "aos",
        "com",
        "se",
        "foi",
        "segundo",
        "logo",
        "portanto",
        "porque",
        "não",
        "nunca",
        "nem",
        "sem",
    ]
)


def palavras(t: str) -> list[str]:
    return re.findall(r"\w+", t.casefold())


def frases(t: str) -> list[str]:
    return [s.strip() for s in re.split(r"(?<=[.!?;])\s+|\n+", t) if s.strip()]


def tem(padrao: str, t: str) -> bool:
    return bool(re.search(padrao, t, re.IGNORECASE))


def vetor(t: str) -> Counter:
    return Counter(w for w in palavras(t) if w not in VAZIAS)


def cos(a: Counter, b: Counter) -> float:
    d = math.hypot(*a.values()) * math.hypot(*b.values())
    return min(1.0, math.fsum(a[k] * b[k] for k in a.keys() & b.keys()) / d) if d else 0.0


def entropia(v: list) -> float:
    return -sum((n / len(v)) * math.log2(n / len(v)) for n in Counter(v).values())


def vetores(textos: list[str], modelo: str) -> list[Counter]:
    if modelo == "ollama":
        from .modelos import vetores_locais

        return vetores_locais(textos)
    vs = [vetor(t) for t in textos]
    if modelo == "frequência":
        return vs
    if modelo != "tf-idf":
        raise ValueError("Modelo não reconhecido.")
    df = Counter(k for v in vs for k in v)
    return [
        Counter({k: n * (1 + math.log((1 + len(vs)) / (1 + df[k]))) for k, n in v.items()}) for v in vs
    ]


def tipo(t: str) -> str:
    if t.endswith("?") or not vetor(t):
        return "não verificável"
    if tem(r"\b(acho|adoro|prefiro|opinião|gosto|parece-me|creio|detesto|devia)\b", t):
        return "opinião"
    if tem(r"\b(talvez|se|hipótese|poderá|possivelmente|poderia)\b", t):
        return "hipótese"
    if tem(
        r"\d|\b(é|são|foi|era|tem|teve|há|existe|abr[ei]u?|fechou|aumentou|diminuiu|caiu|subiu|está|estão|foram|fica|registou|chove|funciona)\b",
        t,
    ):
        return "afirmação candidata"
    return "não verificável"


def relacao(a: str, b: str) -> Objeto:
    x, y = vetor(a), vetor(b)
    sim = cos(x, y)

    def neg(t: str) -> bool:
        return tem(r"\b(não|nunca|nem|sem)\b", t)

    cautela = tem(
        r"\b(se|exceto|salvo|agora|antes|talvez|ontem|hoje|mudei|corrijo|afinal|desde|quando|mas)\b",
        a + " " + b,
    )

    def nums(t: str) -> list[str]:
        return re.findall(r"\d+(?:[.,]\d+)?", t)

    def ordem(t: str) -> list[str]:
        return [w for w in palavras(t) if w not in VAZIAS]

    igual = ordem(a) == ordem(b) and bool(x)
    if igual and any((w in palavras(a)) != (w in palavras(b)) for w in ("foi", "é", "era", "será")):
        cautela = True
    if sim < 0.35:
        rotulo = "neutra"
    elif cautela or nums(a) != nums(b):
        rotulo = "contexto diferente"
    elif igual and neg(a) != neg(b):
        rotulo = "possível contradição"
    elif igual:
        rotulo = "compatível"
    elif x.keys() > y.keys() and neg(a) == neg(b):
        rotulo = "possível implicação lexical"
    else:
        rotulo = "ambígua"
    return {
        "relação": rotulo,
        "cosseno": sim,
        "incerteza": "elevada" if rotulo != "compatível" else "moderada",
    }
