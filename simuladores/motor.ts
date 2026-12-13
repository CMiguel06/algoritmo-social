/** Motor determinista comum ao navegador e às experiências em Node. */
namespace Social {
  export const modelos = [
    "DeGroot",
    "Hegselmann–Krause",
    "Deffuant–Weisbuch",
    "Eleitor",
  ];
  export const redes = ["Erdős–Rényi", "Watts–Strogatz", "Barabási–Albert"];
  export const difusoes = ["Cascata independente", "Limiar linear", "SIR"];
  export const base = {
    agentes: 96,
    grupos: 4,
    opinioes: 9,
    diversidade: 1,
    rede: 1,
    grau: 6,
    atalhos: 0.18,
    modelo: 1,
    difusao: 2,
    frequencia: 0.85,
    mudanca: 0.85,
    abertura: 0.65,
    homofilia: 0.25,
    emocao: 0.25,
    conflito: 0.08,
    cooperacao: 0.85,
    propagacao: 0.35,
    repeticao: 0.15,
    verificacao: 0.1,
    resistencia: 0.1,
    automaticos: 0,
    rigor: 0.5,
    limiar: 0.24,
    recuperacao: 0.14,
    iteracoes: 60,
    semente: 42,
  };
  export type Config = typeof base;
  export type Chave = keyof Config;
  export const limites: Partial<Record<Chave, number[]>> = {
    agentes: [2, 350],
    grupos: [1, 12],
    opinioes: [1, 30],
    rede: [0, 2],
    modelo: [0, 3],
    difusao: [0, 2],
    grau: [0, 32],
    iteracoes: [1, 500],
    semente: [0, 2147483647],
  };
  export const cenarios: [string, Partial<Config>][] = [
    ["Sociedade plural", { abertura: 0.85, homofilia: 0.1 }],
    ["Câmara de eco", { homofilia: 0.96, abertura: 0.14 }],
    [
      "Formação de consenso",
      {
        modelo: 0,
        rede: 0,
        cooperacao: 1,
        mudanca: 1,
        frequencia: 1,
        conflito: 0,
        resistencia: 0,
      },
    ],
    [
      "Polarização extrema",
      {
        modelo: 2,
        opinioes: 2,
        grupos: 2,
        homofilia: 0.75,
        abertura: 0.2,
        conflito: 0.85,
        emocao: 1,
      },
    ],
    [
      "Informação não verificada",
      { difusao: 0, rigor: 0.05, verificacao: 0, propagacao: 0.55 },
    ],
    [
      "Verificação factual",
      { difusao: 0, rigor: 0.05, verificacao: 0.9, propagacao: 0.55 },
    ],
    ["Comportamento automatizado", { automaticos: 0.3, repeticao: 0.8 }],
    [
      "Escalada de conflitos",
      { emocao: 0.95, conflito: 0.85, cooperacao: 0.25 },
    ],
    ["Efeito de manada", { modelo: 3, mudanca: 1, resistencia: 0 }],
    [
      "Rigor argumentativo coletivo",
      { rigor: 0.85, verificacao: 0.8, emocao: 0.6, difusao: 1 },
    ],
  ];
  export function configurar(v: Partial<Config>): Config {
    const p = { ...base, ...v };
    for (const k of Object.keys(p) as Chave[]) {
      const [min, max] = limites[k] ?? [0, 1];
      if (
        !Object.hasOwn(base, k) ||
        !Number.isFinite(p[k]) ||
        p[k] < min ||
        p[k] > max ||
        (limites[k] && !Number.isInteger(p[k]))
      )
        throw Error("Parâmetro inválido: " + k);
    }
    if (p.grupos > p.agentes || p.grau >= p.agentes)
      throw Error("Ajuste os grupos e o grau ao número de agentes.");
    if (p.rede === 1 && p.grau % 2)
      throw Error("O grau do anel tem de ser par.");
    return p;
  }
  export function aleatorio(seed: number) {
    let s = seed | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let z = Math.imul(s ^ (s >>> 15), 1 | s);
      z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }
  const media = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
  const limitar = (x: number) => Math.max(0, Math.min(1, x));
  export type Aresta = [number, number];
  export class Universo {
    p: Config;
    rnd: () => number;
    grupos: number[];
    x: number[];
    auto: boolean[];
    estado: number[];
    ligacoes: Aresta[] = [];
    vizinhos: number[][];
    serie: ReturnType<Universo["medir"]>[] = [];
    constructor(cfg: Partial<Config> = {}) {
      const p = (this.p = configurar(cfg)),
        n = p.agentes;
      const r = (this.rnd = aleatorio(p.semente));
      const ids = Array.from({ length: n }, (_, i) => i);
      this.grupos = ids.map((i) => Math.floor((i * p.grupos) / n));
      this.x = ids.map(
        (i) =>
          0.5 +
          p.diversidade *
            ((p.opinioes === 1
              ? 0.5
              : (r() < p.homofilia && p.grupos > 1
                  ? Math.round(
                      (this.grupos[i] * (p.opinioes - 1)) / (p.grupos - 1),
                    )
                  : Math.floor(r() * p.opinioes)) /
                (p.opinioes - 1)) -
              0.5),
      );
      this.auto = ids.map(() => r() < p.automaticos);
      this.estado = ids.map((i) => (i === 0 ? 1 : 0));
      const adj = ids.map(() => new Set<number>());
      const unir = (i: number, j: number) => {
        if (i !== j) {
          adj[i].add(j);
          adj[j].add(i);
        }
      };
      if (p.rede === 0) {
        for (let i = 1; i < n; i++)
          for (let j = 0; j < i; j++) if (r() < p.grau / (n - 1)) unir(i, j);
      } else if (p.rede === 1) {
        for (let i = 0; i < n; i++)
          for (let d = 1; d <= p.grau / 2; d++) unir(i, (i + d) % n);
        for (let i = 0; i < n; i++)
          for (let d = 1; d <= p.grau / 2; d++)
            if (r() < p.atalhos) {
              const j = (i + d) % n,
                c = ids.filter((k) => k !== i && !adj[i].has(k));
              if (c.length) {
                adj[i].delete(j);
                adj[j].delete(i);
                unir(i, c[Math.floor(r() * c.length)]);
              }
            }
      } else if (p.grau) {
        const m = Math.ceil(p.grau / 2);
        for (let i = 1; i <= m; i++) for (let j = 0; j < i; j++) unir(i, j);
        for (let i = m + 1; i < n; i++)
          for (let j = 0; j < m; j++) {
            const c = ids.slice(0, i).filter((k) => !adj[i].has(k));
            let u = r() * c.reduce((s, k) => s + adj[k].size, 0);
            unir(i, c.find((k) => (u -= adj[k].size) < 0) ?? c[0]);
          }
      }
      // A filtragem posterior separa a topologia de base da segregação.
      for (const i of ids)
        for (const j of adj[i])
          if (
            i < j &&
            (this.grupos[i] === this.grupos[j] || r() >= p.homofilia)
          )
            this.ligacoes.push([i, j]);
      this.vizinhos = ids.map(() => []);
      this.indexar();
      this.serie.push(this.medir(0, 0, 0, 0, 0));
    }
    private indexar() {
      for (const v of this.vizinhos) v.length = 0;
      for (const [i, j] of this.ligacoes) {
        this.vizinhos[i].push(j);
        this.vizinhos[j].push(i);
      }
    }
    passo() {
      const { p, rnd: r, x, estado: e, auto } = this;
      if (this.serie.length > p.iteracoes) return;
      const y = x.slice(),
        f = e.slice(),
        contactos = x.map(() => [] as number[]),
        arestas: Aresta[] = [],
        ativos = new Set<number>();
      let conflito = 0,
        m = 0,
        repeticoes = 0;
      for (const edge of this.ligacoes) {
        const [i, j] = edge,
          d = Math.abs(x[i] - x[j]);
        if (r() >= p.frequencia) {
          arestas.push(edge);
          continue;
        }
        m++;
        ativos.add(i);
        ativos.add(j);
        if (r() < p.conflito * p.emocao * d) {
          conflito++;
          if (r() < p.emocao) continue;
        }
        arestas.push(edge);
        contactos[i].push(j);
        contactos[j].push(i);
      }
      if (arestas.length !== this.ligacoes.length) {
        this.ligacoes = arestas;
        this.indexar();
      }
      const mu = 1 - p.resistencia;
      if (p.modelo === 2) {
        // Seleção de um par não ordenado, sem atualizações assimétricas.
        const pares = contactos.flatMap((v, i) =>
          v.filter((j) => i < j).map((j) => [i, j]),
        );
        if (pares.length) {
          const [i, j] = pares[Math.floor(r() * pares.length)];
          if (
            Math.abs(x[i] - x[j]) <= p.abertura &&
            r() < p.mudanca * p.cooperacao
          ) {
            const delta = (mu * (x[j] - x[i])) / 2;
            y[i] += delta;
            y[j] -= delta;
          }
        }
      }
      for (let i = 0; i < x.length; i++) {
        const v = contactos[i].filter(
          (j) => p.modelo !== 1 || Math.abs(x[j] - x[i]) <= p.abertura,
        );
        if (v.length && p.modelo !== 2 && r() < p.mudanca * p.cooperacao) {
          if (p.modelo === 3) {
            if (r() < mu) y[i] = x[v[Math.floor(r() * v.length)]];
          } else
            y[i] = limitar(
              x[i] + mu * (media([x[i], ...v.map((j) => x[j])]) - x[i]),
            );
        }
        if (
          e[i] === 1 &&
          (p.difusao === 0 || (p.difusao === 2 && r() < p.recuperacao))
        )
          f[i] = 2;
        if (e[i] !== 0) continue;
        let peso = 0,
          sucesso = false;
        for (const j of contactos[i])
          if (e[j] === 1) {
            const rep = r() < p.repeticao || auto[j];
            if (rep) repeticoes++;
            const taxa = limitar(
              p.propagacao *
                (1 + p.emocao * 0.3) *
                (1 - p.verificacao * (1 - p.rigor)),
            );
            peso += 1 - (1 - taxa) ** (rep ? 2 : 1);
            if (p.difusao !== 1 && r() < 1 - (1 - taxa) ** (rep ? 2 : 1))
              sucesso = true;
          }
        if (
          sucesso ||
          (p.difusao === 1 &&
            peso > 0 &&
            peso / this.vizinhos[i].length >= p.limiar)
        )
          f[i] = 1;
      }
      this.x = y;
      this.estado = f;
      this.serie.push(
        this.medir(
          m,
          conflito,
          ativos.size,
          y.filter((v, i) => Math.abs(v - x[i]) > 1e-10).length,
          repeticoes,
        ),
      );
    }
    private anterior(): number {
      return this.serie.at(-1)?.cascata ?? 1;
    }
    private tempo(): number {
      return this.serie.length;
    }
    medir(
      interacoes: number,
      conflitos: number,
      ativos: number,
      mudancas: number,
      repeticoes: number,
    ) {
      const { x, p, estado, ligacoes, grupos } = this,
        n = x.length,
        m = ligacoes.length;
      const hist = Array<number>(10).fill(0);
      for (const v of x) hist[Math.min(9, Math.floor(v * 10))]++;
      const h = -hist.reduce(
        (s, k) => (k ? s + (k / n) * Math.log2(k / n) : s),
        0,
      );
      const centro = media(x),
        variancia = media(x.map((v) => (v - centro) ** 2));
      const cascata = estado.filter(Boolean).length;
      const graus = Array<number>(p.grupos).fill(0);
      let internos = 0;
      for (const [i, j] of ligacoes) {
        graus[grupos[i]]++;
        graus[grupos[j]]++;
        if (grupos[i] === grupos[j]) internos++;
      }
      const comunidades = graus.map((_, g) => {
        const a = x.filter((_, i) => grupos[i] === g);
        return {
          grupo: g + 1,
          n: a.length,
          média: media(a),
          alcance: estado.filter((v, i) => v && grupos[i] === g).length,
        };
      });
      return {
        iteracao: this.tempo(),
        ativos,
        interacoes,
        comunidades,
        distribuicao: hist,
        entropia: h,
        polarizacao: limitar(4 * variancia),
        convergencia: limitar(1 - 2 * Math.sqrt(variancia)),
        densidade: (2 * m) / (n * (n - 1)),
        modularidade: m
          ? internos / m - graus.reduce((s, d) => s + (d / (2 * m)) ** 2, 0)
          : null,
        novos: cascata - this.anterior(),
        diversidade: h / Math.log2(10),
        conflito: interacoes ? conflitos / interacoes : 0,
        mudanca: mudancas / n,
        cascata,
        repeticoes,
        isolados: this.vizinhos.filter((a) => !a.length).length,
        ativosDifusao: estado.filter((v) => v === 1).length,
      };
    }
    final() {
      while (this.serie.length <= this.p.iteracoes) this.passo();
      return this.serie.at(-1)!;
    }
    exportar() {
      return {
        versao: "0.1.0",
        configuracao: this.p,
        opiniao: this.x,
        grupos: this.grupos,
        ligacoes: this.ligacoes,
        automaticos: this.auto,
        estado: this.estado,
        serie: this.serie,
      };
    }
  }
  export type Medida =
    | "convergencia"
    | "polarizacao"
    | "cascata"
    | "conflito"
    | "diversidade"
    | "densidade";
  export function repetir(p: Config, n: number, k: Medida) {
    if (!Number.isInteger(n) || n < 1 || n > 200)
      throw Error("Repetições fora dos limites.");
    const dados = Array.from({ length: n }, (_, i) => {
      const u = new Universo({ ...p, semente: (p.semente + i) % 2147483648 }),
        v = u.final();
      return {
        semente: u.p.semente,
        valor: v[k],
        consenso: u.serie.find((a) => a.convergencia >= 0.95)?.iteracao ?? null,
        estabilidade:
          u.serie.length >= 6 &&
          u.serie.slice(-5).every((a) => a.mudanca === 0),
        salto: Math.max(
          ...u.serie.slice(1).map((a, i) => Math.abs(a[k] - u.serie[i][k])),
        ),
      };
    });
    const valores = dados.map((a) => a.valor);
    const r = aleatorio(9123);
    const boot =
      n >= 10
        ? Array.from({ length: 500 }, () =>
            media(valores.map(() => valores[Math.floor(r() * n)])),
          ).sort((a, b) => a - b)
        : [];
    return {
      configuracao: p,
      medida: k,
      dados,
      media: media(valores),
      intervalo: boot.length ? [boot[12], boot[487]] : null,
    };
  }
}
Object.assign(globalThis, { Social });
