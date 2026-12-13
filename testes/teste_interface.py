"""Percursos públicos no navegador, incluindo versão sem API."""

import json
import os
from pathlib import Path

import pytest
from playwright.sync_api import expect, sync_playwright

pytestmark = pytest.mark.skipif(os.getenv("TESTAR_INTERFACE") != "1", reason="Requer Chromium")


def test_navegacao(url, tmp_path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=os.getenv("NAVEGADOR") or None, headless=True)
        p = browser.new_page(viewport={"width": 1440, "height": 920})
        p.set_default_timeout(10000)
        erros = []
        p.on("pageerror", lambda e: erros.append(str(e)))
        p.goto(url)
        expect(p.locator("#ligacao")).to_contain_text("Motor local")
        p.locator("#gA").wait_for()
        p.screenshot(path="output/playwright/inicio.png")
        p.locator("#gA").press("ArrowRight")
        expect(p.locator("#nA")).to_contain_text("Agente 1 ")
        p.click("#passo")
        expect(p.locator("#resumo")).to_contain_text("6 / 60")
        p.click("#tema")
        p.click("nav a[href='#simular']")
        p.select_option("#caso", "5")
        p.click("#play")
        p.click("#play")
        p.click("#zero")
        p.click("#passo")
        with p.expect_download() as d:
            p.click("#exportar")
        obj = json.loads(d.value.path().read_text("utf8"))
        assert obj["serie"][-1]["iteracao"] == 1 and len(obj["opiniao"]) == 96
        p.click("nav a[href='#universos']")
        expect(p.locator("canvas")).to_have_count(2)
        p.select_option("#medida", "2")
        p.click("nav a[href='#analisar']")
        p.click("#amostra")
        expect(p.locator("#origem")).to_contain_text("Amostra sintética")
        p.click("#executar")
        expect(p.locator("#res > div > details")).to_have_count(12)
        p.click("nav a[href='#comparar']")
        p.fill("#texto", "A biblioteca abriu.\nA biblioteca não abriu.\n<script>alert(1)</script>")
        p.click("#executar")
        expect(p.locator("#res")).to_contain_text("possível contradição")
        assert p.locator("#res script").count() == 0
        p.click("nav a[href='#metricas']")
        p.select_option("#met", "4")
        p.locator("#w0").press("Home")
        expect(p.locator("#vw0")).to_have_text("0")
        p.click("nav a[href='#investigar']")
        p.fill("#rep", "1")
        p.click("#ensaio")
        expect(p.locator(".heat td")).to_have_count(25)
        p.click("#ml")
        expect(p.locator("#estudo")).to_contain_text("Léxico", timeout=30000)
        p.click("nav a[href='#documentacao']")
        for nome in [
            "README.md",
            "ESTADO_PROJETO.md",
            "ETICA.md",
            "investigacao/METRICAS.md",
            "investigacao/SIMULACAO.md",
            *[f"fichas/{i}.md" for i in range(1, 13)],
        ]:
            assert p.request.get(url + "/" + nome).status == 200
        p.set_viewport_size({"width": 390, "height": 844})
        p.click("nav a[href='#inicio']")
        p.locator("#gA").wait_for()
        p.screenshot(path="output/playwright/movel.png", full_page=True)
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        from scripts.demonstracao import gerar

        destino = tmp_path / "demo.html"
        gerar(destino)
        p.goto(destino.as_uri())
        expect(p.locator("#ligacao")).to_contain_text("estática")
        p.click("nav a[href='#universos']")
        expect(p.locator("canvas")).to_have_count(2)
        p.goto(Path("aplicacao/index.html").resolve().as_uri())
        expect(p.locator("#ligacao")).to_contain_text("estática")
        p.click("#passo")
        expect(p.locator("#resumo")).to_contain_text("6 / 60")
        p.click("nav a[href='#analisar']")
        expect(p.locator("#conteudo")).to_contain_text("Requer o motor")
        assert not erros, erros
        browser.close()
