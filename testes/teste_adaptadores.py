"""Contratos locais, sem contacto com plataformas ou serviços externos."""

import json
from unittest.mock import patch

import pytest

from codigo.dados import ler
from codigo.modelos import vetores_locais
from codigo.motor import analisar


def test_adaptadores():
    yt = dict(
        items=[
            dict(id="1", snippet=dict(textOriginal="A praça abriu.", publishedAt="2026-03-10T10:00:00Z"))
        ]
    )
    bs = dict(
        posts=[dict(uri="local", record=dict(text="A praça abriu.", createdAt="2026-03-10T10:00:00Z"))]
    )
    for obj in [yt, bs]:
        assert analisar(ler(json.dumps(obj), "json"))["textos"] == ["A praça abriu."]


def test_vetores(monkeypatch):
    monkeypatch.delenv("ALGORITMO_OLLAMA", raising=False)
    with pytest.raises(ValueError):
        vetores_locais(["A"])
    monkeypatch.setenv("ALGORITMO_OLLAMA", "1")
    with patch("codigo.modelos.http.client.HTTPConnection") as cliente:
        r = cliente.return_value.getresponse.return_value
        r.status = 200
        r.read.return_value = b'{"embeddings":[[1,0],[-1,0]]}'
        x = analisar({"comentarios": ["A", "B"], "modelo": "ollama", "programas": [10]})
        assert x["programas"]["10"]["resultado"]["ICC"] == 0
        r.read.return_value = b'{"embeddings":[[1,0],[1]]}'
        with pytest.raises(ValueError):
            vetores_locais(["A", "B"])
