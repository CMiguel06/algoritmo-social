"""Cria uma cópia estática autónoma, sem dados de análise ou serviços."""

import sys
from pathlib import Path


def gerar(destino: Path) -> None:
    pasta = Path(__file__).resolve().parents[1] / "aplicacao"
    html = (pasta / "index.html").read_text("utf8")
    css = (pasta / "estilo.css").read_text("utf8")
    js = (pasta / "laboratorio.js").read_text("utf8")
    if "</script" in js.lower() or "</style" in css.lower():
        raise ValueError("Rever incorporação de recursos.")
    html = html.replace('<link rel="stylesheet" href="estilo.css" />', "<style>" + css + "</style>")
    html = html.replace('<script defer src="laboratorio.js"></script>', "")
    html = html.replace("</body>", "<script>" + js + "</script></body>")
    with destino.open("x", encoding="utf8") as f:
        f.write(html)


if __name__ == "__main__":
    gerar(Path(sys.argv[1]))
