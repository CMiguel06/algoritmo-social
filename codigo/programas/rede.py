"""Análise agregada de respostas. Um nó é uma intervenção."""

import math
from collections import Counter
from statistics import pstdev

import networkx as nx

from ..dados import Objeto
from ..lingua import entropia
from ..metricas import compor, media


def comportamento(rs: list[Objeto], tox: list[float], sims: list[list[float]]) -> Objeto:
    arcos = {(r["autor"], rs[r["pai"]]["autor"]) for r in rs if r["pai"] is not None}
    arcos = {(a, b) for a, b in arcos if a and b and a != b}
    passos = [b - a for a, b in zip(tox, tox[1:], strict=False)]
    tempo = [r["t"] for r in rs]
    dur = tempo[-1] - tempo[0] if None not in tempo else 0
    return dict(
        intervenções=len(rs),
        participantes=len({r["autor"] for r in rs} - {None}) or None,
        reciprocidade=sum((b, a) in arcos for a, b in arcos) / len(arcos) if arcos else None,
        por_minuto=(len(rs) - 1) * 60 / dur if dur else None,
        respostas=sum(r["pai"] is not None for r in rs),
        subidas=sum(x > 0 for x in passos),
        descidas=sum(x < 0 for x in passos),
        transições=dict(
            Counter(f"{int(a > 0)} → {int(b > 0)}" for a, b in zip(tox, tox[1:], strict=False))
        ),
        evolução=[
            dict(
                ordem=i + 1,
                intensidade=tox[i],
                extensão=len(r["texto"]),
                afinidade=sims[i][i - 1] if i else None,
                espera_s=r["t"] - rs[r["pai"]]["t"]
                if r["pai"] is not None and None not in tempo
                else None,
            )
            for i, r in enumerate(rs)
        ],
    )


def polarizacao(rs: list[Objeto], sims: list[list[float]], tox: list[float], p: Objeto) -> Objeto:
    n = len(rs)
    g = nx.Graph()
    g.add_nodes_from(range(n))
    respostas = [(i, r["pai"]) for i, r in enumerate(rs) if r["pai"] is not None]
    g.add_edges_from(respostas or [(i, j) for i in range(n) for j in range(i) if sims[i][j] >= 0.4])
    m = g.number_of_edges()
    grupos = list(nx.community.greedy_modularity_communities(g)) if m else [{i} for i in range(n)]
    c = {i: a for a, grupo in enumerate(grupos) for i in grupo}
    q = nx.community.modularity(g, grupos) if m else None
    dist = [1 - sims[i][j] for i in range(n) for j in range(i)]
    fora = [(i, j) for i, j in g.edges if c[i] != c[j]]
    prop = len(fora) / m if m else None
    esperado = 1 - sum((sum(g.degree(i) for i in grupo) / (2 * m)) ** 2 for grupo in grupos) if m else 0
    separacao = media([1 - sims[i][j] for i in range(n) for j in range(i) if c[i] != c[j]])
    v = {
        "modularidade positiva": max(0.0, q) if q is not None else None,
        "distância entre grupos": separacao if m else None,
    }
    # Duas referências observáveis mantêm os eixos interpretáveis.
    eixo = min(range(1, n), key=lambda j: sims[0][j]) if n > 1 else 0
    return dict(
        mapa=[[linha[0], linha[eixo]] for linha in sims],
        referências=[1, eixo + 1],
        origem="respostas" if respostas else "semelhança lexical",
        ligações=[list(aresta) for aresta in g.edges],
        grupos=[c[i] + 1 for i in range(n)],
        grau=list(dict(g.degree).values()),
        modularidade=q,
        isolados=nx.number_of_isolates(g),
        agrupamento=nx.average_clustering(g),
        exposição_cruzada=prop,
        assortatividade=q / esperado if q is not None and esperado > 1e-10 else None,
        hostilidade_cruzada=media([(tox[i] + tox[j]) / 2 for i, j in fora]),
        **compor("IPD", v, p),
        **compor(
            "IDA",
            {
                "distância média": media(dist),
                "entropia de grupos": min(1, entropia(list(c.values())) / math.log2(n))
                if n > 1 and m
                else None,
            },
            p,
        ),
    )


def coletivo(rs: list[Objeto], sims: list[list[float]], p: Objeto) -> Objeto:
    raiz: list[int] = []
    prof: list[int] = []
    for i, r in enumerate(rs):
        j = r["pai"]
        raiz.append(i if j is None else raiz[j])
        prof.append(0 if j is None else prof[j] + 1)
    tamanhos = Counter(raiz)
    afinidade = [sims[i][i - 1] for i in range(1, len(rs))]
    return dict(
        cascatas=sorted(tamanhos.values(), reverse=True),
        profundidade=max(prof),
        repetições=sum(max(sims[i][:i]) >= 0.85 for i in range(1, len(rs))),
        trajetória=afinidade,
        **compor(
            "ICC",
            {
                "afinidade sucessiva": media(afinidade),
                "afinidade global": media([sims[i][j] for i in range(len(rs)) for j in range(i)]),
            },
            p,
        ),
    )


def automatizacao(rs: list[Objeto], sims: list[list[float]], p: Objeto) -> Objeto:
    n = len(rs)
    ts = [r["t"] for r in rs]
    intervalos = [b - a for a, b in zip(ts, ts[1:], strict=False)] if None not in ts and n >= 4 else []
    v = {
        "regularidade": 1 / (1 + pstdev(intervalos) / media(intervalos))
        if intervalos and media(intervalos)
        else None,
        "sincronização": media([float(d <= 2) for d in intervalos]),
        "duplicação": 1 - len({r["texto"].casefold() for r in rs}) / n if n >= 4 else None,
        "proximidade": media([sims[i][i - 1] for i in range(1, n)]) if n >= 4 else None,
    }
    return dict(
        amostra=n,
        intervalos_s=intervalos,
        alternativa="Horários comuns, citações e eventos em direto podem gerar o mesmo padrão.",
        **compor("IPA", v, p),
    )
