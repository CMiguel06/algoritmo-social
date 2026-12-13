import "../aplicacao/laboratorio.js";
import { readFileSync } from "node:fs";
const cfg = JSON.parse(readFileSync("configuracoes/estudo.json", "utf8"));
const { base, cenarios, repetir } = globalThis.Social;
const grelha = [],
  ensaios = [];
for (const homofilia of cfg.homofilia)
  for (const abertura of cfg.abertura) {
    grelha.push(
      repetir(
        { ...base, homofilia, abertura, semente: cfg.semente },
        cfg.repeticoes,
        "convergencia",
      ),
    );
  }
for (const [nome, p] of cenarios)
  ensaios.push({
    nome,
    ...repetir(
      { ...base, ...p, semente: cfg.semente },
      cfg.repeticoes,
      "cascata",
    ),
  });
console.log(JSON.stringify({ node: process.version, grelha, ensaios }));
