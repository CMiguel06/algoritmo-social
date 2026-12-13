"""Entrada local para os programas e para o servidor."""

import argparse
import json
import sys
from pathlib import Path

from .dados import ler
from .motor import NOMES, analisar


def main() -> None:
    a = argparse.ArgumentParser(
        description="Laboratório do Algoritmo Social",
        epilog=" • ".join(f"{i + 1} {n}" for i, n in enumerate(NOMES)),
    )
    a.add_argument("programa", choices=["servir", "avaliar", "todos", *map(str, range(1, 13))])
    a.add_argument("ficheiro", type=Path, nargs="?")
    a.add_argument("--texto", action="append")
    a.add_argument("--porta", type=int, default=8765)
    a.add_argument("--saida", type=Path)
    a.add_argument(
        "--abrir", action="store_true", help="Abrir a aplicação no navegador após iniciar o servidor."
    )
    a.add_argument("--modelo", choices=["tf-idf", "frequência", "ollama"])
    args = a.parse_args()
    try:
        if args.programa == "servir":
            from api.servidor import servir

            servir(args.porta, args.abrir)
            return
        p = {}
        if args.ficheiro:
            if args.ficheiro.stat().st_size > 500000:
                raise ValueError("Ficheiro demasiado grande.")
            p = ler(args.ficheiro.read_text("utf8"), args.ficheiro.suffix[1:].lower())
        if args.programa == "avaliar":
            from .avaliar import avaliar

            resultado = avaliar(p)
        else:
            if args.texto:
                p["comentarios"] = args.texto
            if p.get("modelo") == "ollama" and args.modelo != "ollama":
                raise ValueError("Selecione --modelo ollama explicitamente.")
            if args.modelo:
                p["modelo"] = args.modelo
            if args.programa != "todos":
                p["programas"] = [int(args.programa)]
            resultado = analisar(p)
        texto = json.dumps(resultado, ensure_ascii=False, indent=2, allow_nan=False)
        if args.saida:
            with args.saida.open("x", encoding="utf8") as f:
                f.write(texto)
        else:
            sys.stdout.buffer.write((texto + "\n").encode())
    except (ValueError, TypeError, KeyError, OSError, ArithmeticError, ImportError, RecursionError) as e:
        a.error(str(e))


if __name__ == "__main__":
    main()
