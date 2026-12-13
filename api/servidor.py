"""Servidor local com lista fechada de recursos e sem registo de conteúdo."""

import json
import logging
import mimetypes
import os
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from codigo import VERSAO
from codigo.avaliar import avaliar
from codigo.motor import NOMES, analisar

RAIZ = Path(__file__).parents[1]
FICHEIROS = {
    f"/{n}": RAIZ / "aplicacao" / n
    for n in ("index.html", "laboratorio.js", "estilo.css", "exemplo.json")
}
FICHEIROS["/"] = FICHEIROS["/index.html"]
for nome in (
    "README.md",
    "documentacao/MANUAL.md",
    "ESTADO_PROJETO.md",
    "ETICA.md",
    "investigacao/METRICAS.md",
    "investigacao/SIMULACAO.md",
):
    FICHEIROS["/" + nome] = RAIZ / nome
for f in (RAIZ / "investigacao/programas").glob("*.md"):
    FICHEIROS["/fichas/" + f.name] = f
fila: deque[float] = deque()
recurso = threading.BoundedSemaphore(2)
trava = threading.Lock()


class Pedido(BaseHTTPRequestHandler):
    """Só aceita JSON local. Nenhum URL fornecido é resolvido."""

    server: ThreadingHTTPServer

    def log_message(self, format: str, *args: Any) -> None:
        logging.info("Pedido processado")

    def valido(self) -> bool:
        porta = self.server.server_port
        host = self.headers.get("Host", "")
        return (
            host in (f"127.0.0.1:{porta}", f"localhost:{porta}")
            and self.headers.get("Origin", "http://" + host) == "http://" + host
        )

    def enviar(self, codigo: int, dados: Any, mime: str = "application/json") -> None:
        blob = (
            dados
            if isinstance(dados, bytes)
            else json.dumps(dados, ensure_ascii=False, allow_nan=False).encode()
        )
        self.send_response(codigo)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(blob)))
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
        )
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.end_headers()
        self.wfile.write(blob)

    def do_GET(self) -> None:
        if not self.valido():
            return self.enviar(403, {})
        if self.path == "/api":
            return self.enviar(
                200,
                dict(versao=VERSAO, programas=NOMES, ollama=os.environ.get("ALGORITMO_OLLAMA") == "1"),
            )
        f = FICHEIROS.get(self.path)
        if not f or not f.is_file():
            return self.enviar(404, {"erro": "Recurso indisponível."})
        mime = (
            {".md": "text/plain", ".js": "text/javascript"}.get(f.suffix)
            or mimetypes.guess_type(f.name)[0]
            or "text/plain"
        )
        self.enviar(200, f.read_bytes(), mime)

    def do_POST(self) -> None:
        if not self.valido() or self.headers.get("X-Laboratorio") != "1":
            return self.enviar(403, {})
        if self.path not in ("/api/analisar", "/api/avaliar"):
            return self.enviar(404, {})
        if self.headers.get_content_type() != "application/json":
            return self.enviar(415, {})
        with trava:
            agora = time.monotonic()
            while fila and agora - fila[0] > 60:
                fila.popleft()
            if len(fila) >= 60 or not recurso.acquire(False):
                return self.enviar(429, dict(erro="Aguarde e repita."))
            fila.append(agora)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 500000:
                return self.enviar(413, dict(erro="Limite de 500 kB."))
            p = json.loads(self.rfile.read(n).decode())
            if not isinstance(p, dict):
                raise ValueError
            self.enviar(200, (analisar if self.path == "/api/analisar" else avaliar)(p))
        except ImportError:
            self.enviar(503, dict(erro="Instale o extra investigacao para comparar classificadores."))
        except (
            ValueError,
            TypeError,
            KeyError,
            AttributeError,
            ArithmeticError,
            RecursionError,
            OSError,
        ):
            self.enviar(
                400,
                dict(erro="Verifique o formato, os limites, as datas e as referências das respostas."),
            )
        finally:
            recurso.release()


class Servidor(ThreadingHTTPServer):
    def get_request(self) -> Any:
        s, a = super().get_request()
        s.settimeout(8)
        return s, a


def servir(porta: int = 8765, abrir: bool = False) -> None:
    with Servidor(("127.0.0.1", porta), Pedido) as s:
        print(f"Algoritmo Social em http://127.0.0.1:{s.server_port}", flush=True)
        if abrir:
            import webbrowser

            threading.Thread(
                target=webbrowser.open, args=(f"http://127.0.0.1:{s.server_port}",), daemon=True
            ).start()
        try:
            s.serve_forever()
        except KeyboardInterrupt:
            return
