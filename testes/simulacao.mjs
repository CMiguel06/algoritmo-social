import test from "node:test";
import assert from "node:assert/strict";
import "../aplicacao/laboratorio.js";
const { Universo, cenarios, repetir, base } = globalThis.Social;
for (const [nome, p] of cenarios)
  test(nome, () => {
    const u = new Universo(p);
    u.final();
    const v = new Universo(p);
    v.final();
    assert.deepEqual(u.exportar(), v.exportar());
    assert.equal(new Set(u.ligacoes.map(String)).size, u.ligacoes.length);
    for (const [i, j] of u.ligacoes) {
      assert(i < j);
      assert(u.vizinhos[j].includes(i));
      assert(u.vizinhos[i].includes(j));
    }
    assert(u.x.every((x) => x >= 0 && x <= 1));
    assert(u.estado.every((x) => [0, 1, 2].includes(x)));
    for (const s of u.serie) {
      assert.equal(
        s.distribuicao.reduce((a, b) => a + b),
        u.x.length,
      );
      for (const k of [
        "polarizacao",
        "convergencia",
        "densidade",
        "mudanca",
        "conflito",
      ])
        assert(s[k] >= 0 && s[k] <= 1);
      assert(s.cascata <= u.x.length && s.novos >= 0);
    }
  });
for (const rede of [0, 1, 2])
  test("Isolamento " + rede, () => {
    const u = new Universo({ rede, grau: 0 });
    const x = u.x.slice();
    assert.equal(u.final().cascata, 1);
    assert.deepEqual(u.x, x);
    assert.equal(u.ligacoes.length, 0);
    assert.equal(u.final().modularidade, null);
  });
test("Sem contactos", () => {
  const u = new Universo({ frequencia: 0 });
  const x = u.x.slice();
  assert.equal(u.final().interacoes, 0);
  assert.deepEqual(u.x, x);
});
test("Deffuant conserva soma", () => {
  const u = new Universo({ modelo: 2, abertura: 1 });
  const soma = () => u.x.reduce((a, b) => a + b);
  const a = soma();
  u.final();
  assert(Math.abs(a - soma()) < 1e-10);
});
test("Consenso completo e difusão", () => {
  for (const difusao of [0, 1, 2]) {
    const u = new Universo({
      agentes: 8,
      grau: 7,
      rede: 0,
      modelo: 0,
      homofilia: 0,
      frequencia: 1,
      resistencia: 0,
      mudanca: 1,
      cooperacao: 1,
      conflito: 0,
      propagacao: 1,
      verificacao: 0,
      difusao,
      limiar: 0.1,
    });
    u.passo();
    assert.equal(u.serie[1].cascata, 8);
    assert(u.serie[1].convergencia > 0.99999);
  }
});
test("Limites", () => {
  for (const p of [
    { agentes: -1 },
    { grau: 3 },
    { emocao: 2 },
    { resistencia: NaN },
    { semente: 0.5 },
    { grupos: 15 },
    { agentes: 351 },
    { modelo: 4 },
  ])
    assert.throws(() => new Universo(p));
});
test("Intervalos e reprodução", () => {
  const a = repetir(base, 10, "convergencia");
  assert.deepEqual(a, repetir(base, 10, "convergencia"));
  assert(a.intervalo[0] <= a.media && a.intervalo[1] >= a.media);
});
test("Escala", () => {
  for (const agentes of [10, 100, 350]) {
    const u = new Universo({ agentes, rede: 2, iteracoes: 10 });
    assert.equal(u.final().iteracao, 10);
  }
});
