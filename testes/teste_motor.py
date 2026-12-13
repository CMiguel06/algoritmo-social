"""Propriedades, regressões linguísticas e contratos de dados."""

import http.client
import json
import subprocess
import sys
from pathlib import Path
from time import perf_counter

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st

from codigo.avaliar import avaliar
from codigo.dados import ler, limpar
from codigo.lingua import entropia, relacao
from codigo.metricas import indice
from codigo.motor import analisar
from codigo.programas.expressao import emocoes, ironia, toxicidade
from codigo.programas.falacias import REGRAS
from codigo.programas.falacias import analisar as detetar
from codigo.programas.linguistica import edicao

AMOSTRA = json.loads(Path("aplicacao/exemplo.json").read_text("utf8"))


@pytest.mark.parametrize("i", range(1, 13))
def test_autonomia(i):
    p = analisar({**AMOSTRA, "programas": [i]})
    assert list(p["programas"]) == [str(i)]
    assert p["programas"][str(i)] == analisar(AMOSTRA)["programas"][str(i)]
    cmd = [sys.executable, "-m", "codigo.cli", str(i), "aplicacao/exemplo.json"]
    assert json.loads(subprocess.check_output(cmd)) == p


@pytest.mark.parametrize("sufixo", ["txt", "csv", "json"])
def test_formatos(sufixo):
    f = {
        "txt": "dados/sinteticos/discussao.txt",
        "csv": "dados/sinteticos/ensaio.csv",
        "json": "aplicacao/exemplo.json",
    }[sufixo]
    t = Path(f).read_text("utf8")
    assert analisar(ler(t, sufixo)) == analisar(dict(ficheiro=t, formato=sufixo))


def test_factos():
    r = analisar(AMOSTRA)["programas"]
    assert [x["ISF"] for x in r["4"]["resultado"][:2]] == [1, 0]
    assert r["7"]["resultado"]["pares"][0]["relação"] == "possível contradição"
    assert r["1"]["resultado"]["reciprocidade"] > 0
    assert r["10"]["resultado"]["profundidade"] > 1
    assert r["5"]["resultado"]["ligações"]
    assert r["11"]["resultado"]["IPA"] is not None
    assert r["9"]["resultado"][0]["HD_D"] == 1
    assert len(r["3"]["resultado"][3]) >= 2
    assert r["12"]["resultado"][5]["leitura"] == "possível ironia"
    assert r["6"]["resultado"][-1]["valência"] == "ambivalência"
    assert r["8"]["resultado"]["IED"] > 0
    assert r["2"]["resultado"][2]["IRA"] is not None


def test_ausencia():
    p = analisar({"comentarios": ["Acho o plano ótimo."]})["programas"]
    for k, m in ((5, "IPD"), (7, "ICD"), (8, "IED"), (10, "ICC"), (11, "IPA")):
        assert p[str(k)]["resultado"][m] is None
    assert p["4"]["resultado"][0]["ISF"] is None
    assert p["2"]["resultado"][0]["IRA"] is None
    assert analisar({"comentarios": ["A praça abriu."]})["programas"]["4"]["resultado"][0]["ISF"] is None


def test_contexto():
    assert not toxicidade("Discordo da premissa. Citou «és idiota».")["marcas"]
    assert toxicidade("És idiota.")["marcas"]
    assert emocoes("Não estou feliz.")["valência"] != "positiva"
    assert ironia("Excelente.", "")["leitura"] == "abstenção"
    assert ironia("Excelente.", "O sistema falhou.")["contraste"]
    assert relacao("Antes chovia.", "Agora não chove.")["relação"] != "possível contradição"
    assert relacao("Ana segue Rui.", "Rui segue Ana.")["relação"] != "compatível"
    assert len(REGRAS) == 20
    assert not detetar("Discordo, isso é ridículo.")
    assert len(detetar("Ou ficas ou sais. Mas tu também erraste!")) == 2


@pytest.mark.parametrize("grupo", ["Lisboa", "Porto", "Braga", "Faro"])
def test_substituicoes(grupo):
    assert not toxicidade(f"Discordo do plano de {grupo}.")["marcas"]


def test_privacidade():
    assert limpar("😊 @teste a@b.com 912345678").count("[") == 3
    x = {"id": "xx", "autor": "identidadeprivada", "texto": "Olá @nome!"}
    p = analisar(dict(comentarios=[x, x]))
    assert p["duplicados"] == 1 and "identidadeprivada" not in str(p) and "@nome" not in str(p)
    assert not analisar({**AMOSTRA, "programas": [11]})["textos"]


@pytest.mark.parametrize(
    "itens",
    [
        [],
        [None],
        [" "],
        ["\0"],
        ["x" * 3001],
        ["x"] * 101,
        [{"texto": "x", "resposta": 5}],
        [{"id": 1, "texto": "a"}, {"id": 1, "texto": "b"}],
    ],
)
def test_invalidos(itens):
    with pytest.raises(ValueError):
        analisar({"comentarios": itens})


@given(st.lists(st.floats(0, 1), min_size=1, max_size=20))
def test_intervalo(xs):
    d = dict(enumerate(xs))
    for metodo in ("aritmética", "geométrica"):
        r = indice(d, metodo=metodo)
        assert min(xs) - 1e-10 <= r <= max(xs) + 1e-10
        assert r == pytest.approx(indice({**d, "ausente": None}, metodo=metodo))
    assert indice(d, {i: 0 for i in d}) is None


@given(
    st.lists(st.text(min_size=1, max_size=25, alphabet="áAéOlá😀,!? xyz#123."), min_size=1, max_size=6)
)
@settings(max_examples=35, deadline=None)
def test_robustez(ts):
    x = analisar(dict(comentarios=["x" + s for s in ts]))
    json.dumps(x, allow_nan=False)
    assert x == analisar(dict(comentarios=["x" + s for s in ts]))


def test_matematica():
    assert entropia(["a", "b"]) == 1
    assert indice({"a": 1, "b": 0}, {"a": 3}) == 0.75
    assert edicao(["a", "b"], ["a", "c"]) == 1
    assert indice({"a": 1, "b": 0}, metodo="geométrica") == 0
    with pytest.raises(ValueError):
        indice({"x": 1}, {"x": -1})


def test_api(url):
    h = http.client.HTTPConnection(url.split("//")[1])
    for metodo, rota, payload, cab, cod in [
        ("GET", "/api", None, {}, 200),
        ("GET", "/../.env", None, {}, 404),
        ("GET", "/", None, {"Host": "outra.invalid"}, 403),
        ("POST", "/api/analisar", "{}", {"Origin": "https://outra.invalid"}, 403),
        ("POST", "/api/analisar", "{", {}, 400),
        ("POST", "/api/analisar", json.dumps(AMOSTRA), {}, 200),
    ]:
        h.request(
            metodo, rota, payload, {"Content-Type": "application/json", "X-Laboratorio": "1", **cab}
        )
        r = h.getresponse()
        assert r.status == cod
        assert r.getheader("X-Content-Type-Options") == "nosniff"
        r.read()
    h.close()


def test_modelos():
    a = avaliar({})
    for r in a["resultados"]:
        assert sum(map(sum, r["matriz"])) == a["n"]
        assert 0 <= r["F1"] <= 1


def test_desempenho():
    t = perf_counter()
    a = analisar({"comentarios": [f"A praça tem {i} lugares." for i in range(100)]})
    assert len(a["programas"]["7"]["resultado"]["pares"]) == 4950
    assert perf_counter() - t < 30
