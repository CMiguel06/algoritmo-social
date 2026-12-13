import "../aplicacao/laboratorio.js";
import { readFileSync } from "node:fs";
const { Universo, cenarios, repetir } = globalThis.Social;
const [origem = "A", n, medida = "convergencia"] = process.argv.slice(2);
const entrada = /^[A-J]$/.test(origem)
  ? cenarios[origem.charCodeAt(0) - 65][1]
  : JSON.parse(readFileSync(origem, "utf8"));
const u = new Universo(entrada.configuracao ?? entrada);
if (
  ![
    "convergencia",
    "polarizacao",
    "cascata",
    "conflito",
    "diversidade",
    "densidade",
  ].includes(medida)
)
  throw Error("Medida desconhecida");
if (!n) u.final();
console.log(JSON.stringify(n ? repetir(u.p, Number(n), medida) : u.exportar()));
