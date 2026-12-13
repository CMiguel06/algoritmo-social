"""Produz um relatório sintético completo a partir dos ficheiros versionados."""

import json
import platform
import shutil
import subprocess
import sys
import time
import tracemalloc
from importlib.metadata import version
from pathlib import Path
from statistics import correlation, mean

from codigo.avaliar import avaliar
from codigo.dados import Objeto
from codigo.motor import analisar


def executar() -> Objeto:
    entrada = json.loads(Path("aplicacao/exemplo.json").read_text("utf8"))
    a = analisar(entrada)
    r = {k: v["resultado"] for k, v in a["programas"].items()}
    ira = [d["IRA"] for d in r["2"]]
    icl = [d["ICL"] for d in r["9"]]
    validos = [(v, w) for v, w in zip(ira, icl, strict=True) if v is not None and w is not None]
    emocao = [d["intensidade"] for d in r["6"]]
    respostas = [sum(x["resposta"] == i + 1 for x in entrada["comentarios"]) for i in range(len(ira))]
    base = {
        "n": len(validos),
        "IRA_ICL": correlation(*zip(*validos, strict=True)),
        "intensidade_respostas": correlation(emocao, respostas),
        "intensidade_ITD": correlation(emocao, [d["ITD"] for d in r["8"]["textos"]]),
    }
    robustez = {}
    for nome, dados in [
        ("base", entrada),
        (
            "maiúsculas",
            {
                **entrada,
                "comentarios": [{**x, "texto": x["texto"].upper()} for x in entrada["comentarios"]],
            },
        ),
        ("frequência", {**entrada, "modelo": "frequência"}),
        ("geométrica", {**entrada, "metodo": "geométrica"}),
    ]:
        prog = analisar(dados)["programas"]
        medidas = {}
        for i, k in [
            (2, "IRA"),
            (4, "ISF"),
            (5, "IPD"),
            (5, "IDA"),
            (7, "ICD"),
            (8, "ITD"),
            (8, "IED"),
            (9, "ICL"),
            (10, "ICC"),
            (11, "IPA"),
        ]:
            v = prog[str(i)]["resultado"]
            if k == "ITD":
                v = v["textos"]
            ns = [x[k] for x in (v if isinstance(v, list) else [v]) if x[k] is not None]
            medidas[k] = dict(n=len(ns), media=mean(ns) if ns else None)
        robustez[nome] = medidas
    custo = []
    for n in (4, 12, 30, 60, 100):
        p = {"comentarios": [f"A praça tem {i} lugares." for i in range(n)]}
        tracemalloc.start()
        t = time.perf_counter()
        analisar(p)
        ms = 1000 * (time.perf_counter() - t)
        pico = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
        custo.append(dict(n=n, ms=round(ms, 2), bytes_python=pico))
    node = shutil.which("node")
    if not node:
        raise RuntimeError("É necessário Node.js para reproduzir o estudo.")
    sim = json.loads(subprocess.check_output([node, "experiencias/rede.mjs"]))  # noqa: S603
    return dict(
        python=sys.version,
        sistema=platform.system(),
        rede=version("networkx"),
        amostra=a["amostra"],
        robustez=robustez,
        associacoes=base,
        custo=custo,
        classificacao=avaliar({}),
        simulacao=sim,
    )


if __name__ == "__main__":
    pasta = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("privado")
    pasta.mkdir(exist_ok=True, parents=True)
    estudo = executar()
    with (pasta / "estudo.json").open("x", encoding="utf8") as f:
        json.dump(estudo, f, ensure_ascii=False, indent=2, allow_nan=False)
    print("Experiências concluídas.")
