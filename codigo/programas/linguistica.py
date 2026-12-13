"""Diversidade, distribuição e comparação lexical."""

import math
import re
from collections import Counter

from ..dados import Objeto
from ..lingua import cos, entropia, frases, palavras, vetor
from ..metricas import compor


def mtld(ws: list[str]) -> float | None:
    """Limiar de diversidade .72, com fator parcial residual."""

    def fatores(seq: list[str]) -> float:
        vistos: set[str] = set()
        n = f = 0
        for w in seq:
            n += 1
            vistos.add(w)
            if len(vistos) / n <= 0.72:
                f += 1
                vistos.clear()
                n = 0
        return f + ((1 - len(vistos) / n) / 0.28 if n else 0)

    a, b = fatores(ws), fatores(ws[::-1])
    return len(ws) * (0.5 / a + 0.5 / b) if a and b else None


def edicao(a: list[str], b: list[str]) -> int:
    linha = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        atual = [i]
        for j, y in enumerate(b, 1):
            atual.append(min(linha[j] + 1, atual[-1] + 1, linha[j - 1] + (x != y)))
        linha = atual
    return linha[-1]


def analisar(t: str, antes: str, p: Objeto) -> Objeto:
    ws = palavras(t)
    n = len(ws)
    freq = Counter(ws)
    h = entropia(ws)
    m = min(42, n)
    comp = n / max(1, len(frases(t)))
    hd = sum(1 - math.comb(n - c, m) / math.comb(n, m) for c in freq.values()) / m if n else None
    ant = palavras(antes)
    v = {
        "diversidade": len(freq) / n if n else None,
        "entropia": h / math.log2(n) if n > 1 else None,
        "extensão": min(1, comp / 30) if n else None,
    }
    if v["entropia"] is not None:
        v["entropia"] = min(1, v["entropia"])
    return dict(
        palavras=n,
        tipos=len(freq),
        frequências=[list(par) for par in freq.most_common(30)],
        bits=h,
        MTLD=mtld(ws),
        HD_D=hd,
        comprimento_médio=comp,
        densidade=sum(vetor(t).values()) / n if n else None,
        subordinações=len(re.findall(r"\b(que|embora|quando|se|apesar)\b", t, re.IGNORECASE)),
        abstração=sum(w.endswith(("ção", "dade", "ismo")) for w in ws),
        distância_Jaccard=1 - len(set(ws) & set(ant)) / len(set(ws) | set(ant)) if ant else None,
        edições=edicao(ws, ant) if ant and len(ant) * n < 200000 else None,
        cosseno=cos(vetor(t), vetor(antes)) if ant else None,
        **compor("ICL", v, p),
    )
