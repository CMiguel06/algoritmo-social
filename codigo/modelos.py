"""Adaptador facultativo para vetores locais. Nunca descarrega modelos."""

import http.client
import json
import math
import os
from collections import Counter


def vetores_locais(textos: list[str]) -> list[Counter]:
    if os.environ.get("ALGORITMO_OLLAMA") != "1":
        raise ValueError("O serviço vetorial local está desativado.")
    cliente = http.client.HTTPConnection("127.0.0.1", 11434, timeout=20)
    try:
        pedido = json.dumps(dict(model="embeddinggemma", input=textos, truncate=False))
        cliente.request("POST", "/api/embed", pedido, {"Content-Type": "application/json"})
        resposta = cliente.getresponse()
        if resposta.status != 200:
            raise ValueError("Modelo local indisponível.")
        dados = json.loads(resposta.read(8000000))
        linhas = dados["embeddings"]
        if not isinstance(linhas, list) or len(linhas) != len(textos):
            raise ValueError("Número de vetores inválido.")
        resultado = []
        for v in linhas:
            if (
                not isinstance(v, list)
                or not 1 <= len(v) <= 8192
                or len(v) != len(linhas[0])
                or not all(type(x) in (float, int) and math.isfinite(x) and abs(x) < 1e6 for x in v)
                or not any(v)
            ):
                raise ValueError("Vetor inválido.")
            resultado.append(Counter(dict(enumerate(v))))
        return resultado
    except http.client.HTTPException as e:
        raise ValueError("Resposta local inválida.") from e
    finally:
        cliente.close()
