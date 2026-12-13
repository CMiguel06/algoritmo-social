"""Composição transparente de índices. Não há classificação global."""

from math import exp, isfinite, log
from statistics import fmean

from .dados import Objeto


def media(xs: list) -> float | None:
    v = [x for x in xs if x is not None]
    return fmean(v) if v else None


def indice(valores: Objeto, pesos: Objeto | None = None, metodo: str = "aritmética") -> float | None:
    """Remove dimensões ausentes antes de renormalizar os pesos."""
    pesos = pesos or {}
    if metodo not in ("aritmética", "geométrica"):
        raise ValueError("Agregação desconhecida.")
    pares = []
    for k, x in valores.items():
        w = pesos.get(k, 1)
        if type(w) not in (float, int) or not 0 <= w <= 100:
            raise ValueError("Peso inválido.")
        if x is not None and w:
            if not isfinite(x) or not 0 <= x <= 1:
                raise ValueError("Valor fora do domínio.")
            pares.append((x, w))
    if not pares:
        return None
    s = sum(w for _, w in pares)
    if metodo == "geométrica":
        if any(x == 0 for x, _ in pares):
            return 0.0
        return exp(sum(log(x) * w for x, w in pares) / s)
    return min(1.0, sum(x * w for x, w in pares) / s)


def compor(nome: str, v: Objeto, p: Objeto) -> Objeto:
    pesos = p.get("pesos", {}).get(nome, {})
    if not isinstance(pesos, dict) or set(pesos) - set(v):
        raise ValueError("Pesos incompatíveis.")
    metodo = p.get("metodo", "aritmética")
    valor = indice(v, pesos, metodo)
    ensaios = [indice(v, {**pesos, k: 0}, metodo) for k in v]
    candidatos = [x for x in [valor, *ensaios] if x is not None]
    return {
        nome: valor,
        "componentes_" + nome: v,
        "amplitude_" + nome: [min(candidatos), max(candidatos)] if candidatos else None,
    }
