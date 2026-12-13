"""Servidor efémero, com porta escolhida pelo sistema."""

import threading

import pytest

from api.servidor import Pedido, Servidor, fila


@pytest.fixture
def url():
    fila.clear()
    with Servidor(("127.0.0.1", 0), Pedido) as s:
        t = threading.Thread(target=s.serve_forever, daemon=True)
        t.start()
        try:
            yield f"http://127.0.0.1:{s.server_port}"
        finally:
            s.shutdown()
            t.join()
