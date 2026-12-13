"use strict";
/** Motor determinista comum ao navegador e às experiências em Node. */
var Social;
(function (Social) {
    Social.modelos = [
        "DeGroot",
        "Hegselmann–Krause",
        "Deffuant–Weisbuch",
        "Eleitor",
    ];
    Social.redes = ["Erdős–Rényi", "Watts–Strogatz", "Barabási–Albert"];
    Social.difusoes = ["Cascata independente", "Limiar linear", "SIR"];
    Social.base = {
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
    Social.limites = {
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
    Social.cenarios = [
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
    function configurar(v) {
        const p = { ...Social.base, ...v };
        for (const k of Object.keys(p)) {
            const [min, max] = Social.limites[k] ?? [0, 1];
            if (!Object.hasOwn(Social.base, k) ||
                !Number.isFinite(p[k]) ||
                p[k] < min ||
                p[k] > max ||
                (Social.limites[k] && !Number.isInteger(p[k])))
                throw Error("Parâmetro inválido: " + k);
        }
        if (p.grupos > p.agentes || p.grau >= p.agentes)
            throw Error("Ajuste os grupos e o grau ao número de agentes.");
        if (p.rede === 1 && p.grau % 2)
            throw Error("O grau do anel tem de ser par.");
        return p;
    }
    Social.configurar = configurar;
    function aleatorio(seed) {
        let s = seed | 0;
        return () => {
            s = (s + 0x6d2b79f5) | 0;
            let z = Math.imul(s ^ (s >>> 15), 1 | s);
            z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
            return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
        };
    }
    Social.aleatorio = aleatorio;
    const media = (x) => x.reduce((a, b) => a + b, 0) / x.length;
    const limitar = (x) => Math.max(0, Math.min(1, x));
    class Universo {
        p;
        rnd;
        grupos;
        x;
        auto;
        estado;
        ligacoes = [];
        vizinhos;
        serie = [];
        constructor(cfg = {}) {
            const p = (this.p = configurar(cfg)), n = p.agentes;
            const r = (this.rnd = aleatorio(p.semente));
            const ids = Array.from({ length: n }, (_, i) => i);
            this.grupos = ids.map((i) => Math.floor((i * p.grupos) / n));
            this.x = ids.map((i) => 0.5 +
                p.diversidade *
                    ((p.opinioes === 1
                        ? 0.5
                        : (r() < p.homofilia && p.grupos > 1
                            ? Math.round((this.grupos[i] * (p.opinioes - 1)) / (p.grupos - 1))
                            : Math.floor(r() * p.opinioes)) /
                            (p.opinioes - 1)) -
                        0.5));
            this.auto = ids.map(() => r() < p.automaticos);
            this.estado = ids.map((i) => (i === 0 ? 1 : 0));
            const adj = ids.map(() => new Set());
            const unir = (i, j) => {
                if (i !== j) {
                    adj[i].add(j);
                    adj[j].add(i);
                }
            };
            if (p.rede === 0) {
                for (let i = 1; i < n; i++)
                    for (let j = 0; j < i; j++)
                        if (r() < p.grau / (n - 1))
                            unir(i, j);
            }
            else if (p.rede === 1) {
                for (let i = 0; i < n; i++)
                    for (let d = 1; d <= p.grau / 2; d++)
                        unir(i, (i + d) % n);
                for (let i = 0; i < n; i++)
                    for (let d = 1; d <= p.grau / 2; d++)
                        if (r() < p.atalhos) {
                            const j = (i + d) % n, c = ids.filter((k) => k !== i && !adj[i].has(k));
                            if (c.length) {
                                adj[i].delete(j);
                                adj[j].delete(i);
                                unir(i, c[Math.floor(r() * c.length)]);
                            }
                        }
            }
            else if (p.grau) {
                const m = Math.ceil(p.grau / 2);
                for (let i = 1; i <= m; i++)
                    for (let j = 0; j < i; j++)
                        unir(i, j);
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
                    if (i < j &&
                        (this.grupos[i] === this.grupos[j] || r() >= p.homofilia))
                        this.ligacoes.push([i, j]);
            this.vizinhos = ids.map(() => []);
            this.indexar();
            this.serie.push(this.medir(0, 0, 0, 0, 0));
        }
        indexar() {
            for (const v of this.vizinhos)
                v.length = 0;
            for (const [i, j] of this.ligacoes) {
                this.vizinhos[i].push(j);
                this.vizinhos[j].push(i);
            }
        }
        passo() {
            const { p, rnd: r, x, estado: e, auto } = this;
            if (this.serie.length > p.iteracoes)
                return;
            const y = x.slice(), f = e.slice(), contactos = x.map(() => []), arestas = [], ativos = new Set();
            let conflito = 0, m = 0, repeticoes = 0;
            for (const edge of this.ligacoes) {
                const [i, j] = edge, d = Math.abs(x[i] - x[j]);
                if (r() >= p.frequencia) {
                    arestas.push(edge);
                    continue;
                }
                m++;
                ativos.add(i);
                ativos.add(j);
                if (r() < p.conflito * p.emocao * d) {
                    conflito++;
                    if (r() < p.emocao)
                        continue;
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
                const pares = contactos.flatMap((v, i) => v.filter((j) => i < j).map((j) => [i, j]));
                if (pares.length) {
                    const [i, j] = pares[Math.floor(r() * pares.length)];
                    if (Math.abs(x[i] - x[j]) <= p.abertura &&
                        r() < p.mudanca * p.cooperacao) {
                        const delta = (mu * (x[j] - x[i])) / 2;
                        y[i] += delta;
                        y[j] -= delta;
                    }
                }
            }
            for (let i = 0; i < x.length; i++) {
                const v = contactos[i].filter((j) => p.modelo !== 1 || Math.abs(x[j] - x[i]) <= p.abertura);
                if (v.length && p.modelo !== 2 && r() < p.mudanca * p.cooperacao) {
                    if (p.modelo === 3) {
                        if (r() < mu)
                            y[i] = x[v[Math.floor(r() * v.length)]];
                    }
                    else
                        y[i] = limitar(x[i] + mu * (media([x[i], ...v.map((j) => x[j])]) - x[i]));
                }
                if (e[i] === 1 &&
                    (p.difusao === 0 || (p.difusao === 2 && r() < p.recuperacao)))
                    f[i] = 2;
                if (e[i] !== 0)
                    continue;
                let peso = 0, sucesso = false;
                for (const j of contactos[i])
                    if (e[j] === 1) {
                        const rep = r() < p.repeticao || auto[j];
                        if (rep)
                            repeticoes++;
                        const taxa = limitar(p.propagacao *
                            (1 + p.emocao * 0.3) *
                            (1 - p.verificacao * (1 - p.rigor)));
                        peso += 1 - (1 - taxa) ** (rep ? 2 : 1);
                        if (p.difusao !== 1 && r() < 1 - (1 - taxa) ** (rep ? 2 : 1))
                            sucesso = true;
                    }
                if (sucesso ||
                    (p.difusao === 1 &&
                        peso > 0 &&
                        peso / this.vizinhos[i].length >= p.limiar))
                    f[i] = 1;
            }
            this.x = y;
            this.estado = f;
            this.serie.push(this.medir(m, conflito, ativos.size, y.filter((v, i) => Math.abs(v - x[i]) > 1e-10).length, repeticoes));
        }
        anterior() {
            return this.serie.at(-1)?.cascata ?? 1;
        }
        tempo() {
            return this.serie.length;
        }
        medir(interacoes, conflitos, ativos, mudancas, repeticoes) {
            const { x, p, estado, ligacoes, grupos } = this, n = x.length, m = ligacoes.length;
            const hist = Array(10).fill(0);
            for (const v of x)
                hist[Math.min(9, Math.floor(v * 10))]++;
            const h = -hist.reduce((s, k) => (k ? s + (k / n) * Math.log2(k / n) : s), 0);
            const centro = media(x), variancia = media(x.map((v) => (v - centro) ** 2));
            const cascata = estado.filter(Boolean).length;
            const graus = Array(p.grupos).fill(0);
            let internos = 0;
            for (const [i, j] of ligacoes) {
                graus[grupos[i]]++;
                graus[grupos[j]]++;
                if (grupos[i] === grupos[j])
                    internos++;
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
            while (this.serie.length <= this.p.iteracoes)
                this.passo();
            return this.serie.at(-1);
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
    Social.Universo = Universo;
    function repetir(p, n, k) {
        if (!Number.isInteger(n) || n < 1 || n > 200)
            throw Error("Repetições fora dos limites.");
        const dados = Array.from({ length: n }, (_, i) => {
            const u = new Universo({ ...p, semente: (p.semente + i) % 2147483648 }), v = u.final();
            return {
                semente: u.p.semente,
                valor: v[k],
                consenso: u.serie.find((a) => a.convergencia >= 0.95)?.iteracao ?? null,
                estabilidade: u.serie.length >= 6 &&
                    u.serie.slice(-5).every((a) => a.mudanca === 0),
                salto: Math.max(...u.serie.slice(1).map((a, i) => Math.abs(a[k] - u.serie[i][k]))),
            };
        });
        const valores = dados.map((a) => a.valor);
        const r = aleatorio(9123);
        const boot = n >= 10
            ? Array.from({ length: 500 }, () => media(valores.map(() => valores[Math.floor(r() * n)]))).sort((a, b) => a - b)
            : [];
        return {
            configuracao: p,
            medida: k,
            dados,
            media: media(valores),
            intervalo: boot.length ? [boot[12], boot[487]] : null,
        };
    }
    Social.repetir = repetir;
})(Social || (Social = {}));
Object.assign(globalThis, { Social });
/** Vocabulário comum às tabelas, aos parâmetros e às legendas dos gráficos. */
const termosEN = {
    "Sociedade plural": "Plural society",
    "Câmara de eco": "Echo chamber",
    "Formação de consenso": "Consensus formation",
    "Polarização extrema": "Extreme polarisation",
    "Informação não verificada": "Unverified information",
    "Verificação factual": "Fact-checking",
    "Comportamento automatizado": "Automated behaviour",
    "Escalada de conflitos": "Conflict escalation",
    "Efeito de manada": "Herd behaviour",
    "Rigor argumentativo coletivo": "Collective argument quality",
    Eleitor: "Voter",
    "Cascata independente": "Independent cascade",
    "Limiar linear": "Linear threshold",
    Agentes: "Agents",
    Comunidades: "Communities",
    "Opiniões iniciais": "Initial opinions",
    Diversidade: "Diversity",
    Topologia: "Topology",
    "Grau de base": "Base degree",
    Atalhos: "Shortcuts",
    "Modelo de opinião": "Opinion model",
    Difusão: "Diffusion",
    Frequência: "Frequency",
    Mudança: "Change",
    Abertura: "Openness",
    Homofilia: "Homophily",
    "Intensidade emocional": "Emotional intensity",
    Conflito: "Conflict",
    Cooperação: "Cooperation",
    Propagação: "Spread",
    Repetição: "Repetition",
    Verificação: "Verification",
    Resistência: "Resistance",
    Automatização: "Automation",
    "Sustentação sintética": "Synthetic evidence",
    Limiar: "Threshold",
    Recuperação: "Recovery",
    Iterações: "Iterations",
    Semente: "Seed",
    Iteração: "Iteration",
    Alcance: "Reach",
    "Agentes ativos": "Active agents",
    Interações: "Interactions",
    Grupos: "Groups",
    "Entropia (bit)": "Entropy (bits)",
    Densidade: "Density",
    Modularidade: "Modularity",
    "Novos contactos": "New contacts",
    Repetições: "Repetitions",
    Isolados: "Isolated",
    Difusores: "Spreaders",
    "Motor (ms)": "Run time (ms)",
    Convergência: "Convergence",
    Polarização: "Polarisation",
    Média: "Mean",
    "IC 95% inferior": "95% CI lower",
    Superior: "Upper",
    "Pesos iguais": "Equal weights",
    Diferença: "Difference",
    "Rigor argumentativo": "Argument quality",
    estrutura: "structure",
    sustentação: "support",
    relevância: "relevance",
    consistência: "consistency",
    rastreabilidade: "traceability",
    precisão: "precision",
    inferência: "inference",
    incerteza: "uncertainty",
    "Marcadores discursivos não demonstram validade.": "Discourse markers do not establish validity.",
    "Sustentação factual": "Factual support",
    "apoio documental": "documentary support",
    "Apoio local médio de proposições decidíveis. A ausência de fonte é indefinida.": "Mean local support for assessable claims. Undefined when no source is available.",
    "Coerência discursiva": "Discourse coherence",
    compatibilidade: "compatibility",
    "Fração compatível dos pares decidíveis. Rever pressupostos temporais.": "Compatible share of assessable pairs. Check time assumptions.",
    "Toxicidade discursiva": "Discourse toxicity",
    densidade: "density",
    gravidade: "severity",
    "Número de classes saturado a três e indicador de classe grave.": "Class count capped at three and a severity indicator.",
    "Complexidade linguística": "Linguistic complexity",
    diversidade: "diversity",
    entropia: "entropy",
    extensão: "length",
    "Tipos por palavra, entropia relativa e comprimento saturado a 30.": "Types per word, relative entropy and length capped at 30.",
    "Polarização discursiva": "Discourse polarisation",
    "modularidade positiva": "positive modularity",
    "distância entre grupos": "distance between groups",
    "Modularidade truncada e distância entre grupos. Sensível à topologia.": "Clipped modularity and distance between groups. Sensitive to topology.",
    "Convergência coletiva": "Collective convergence",
    "afinidade sucessiva": "successive similarity",
    "afinidade global": "overall similarity",
    "Cossenos adjacentes e de todos os pares. Repetir não implica concordar.": "Cosine similarity for adjacent pairs and all pairs. Repetition does not imply agreement.",
    "Padrões de automatização": "Automation patterns",
    regularidade: "regularity",
    sincronização: "synchronisation",
    duplicação: "duplication",
    proximidade: "proximity",
    "Intervalos, coincidências em dois segundos, duplicados e cosseno. Sem calibração.": "Intervals, two-second coincidences, duplicates and cosine similarity. Uncalibrated.",
    "Diversidade argumentativa": "Argument diversity",
    "distância média": "mean distance",
    "entropia de grupos": "group entropy",
    "Distância lexical e entropia relativa dos grupos.": "Lexical distance and relative group entropy.",
    "Escalada discursiva": "Discourse escalation",
    "aumento médio": "mean increase",
    "frequência de subida": "frequency of increases",
    "Incremento positivo médio e fração de transições ascendentes.": "Mean positive change and share of upward transitions.",
    "possível contradição": "possible contradiction",
    "possível implicação lexical": "possible lexical entailment",
    compatível: "compatible",
    neutra: "neutral",
    "contexto diferente": "different context",
    ambígua: "ambiguous",
    elevada: "high",
    moderada: "moderate",
    "afirmação candidata": "candidate claim",
    opinião: "opinion",
    hipótese: "hypothesis",
    "não verificável": "unverifiable",
    sustentada: "supported",
    contradita: "contradicted",
    "parcialmente sustentada": "partially supported",
    "insuficientemente fundamentada": "insufficient evidence",
    inconclusiva: "inconclusive",
    opinativa: "opinion",
    "neutra ou indeterminada": "neutral or unknown",
    ambivalência: "mixed",
    positiva: "positive",
    negativa: "negative",
    respostas: "replies",
    "semelhança lexical": "lexical similarity",
    abstenção: "inconclusive",
    "possível ironia": "possible irony",
    alegria: "joy",
    tristeza: "sadness",
    irritação: "irritation",
    frustração: "frustration",
    medo: "fear",
    surpresa: "surprise",
    desprezo: "contempt",
    indignação: "outrage",
    esperança: "hope",
    positividade: "positivity",
    negatividade: "negativity",
    insulto: "insult",
    "ataque pessoal": "personal attack",
    hostilidade: "hostility",
    agressividade: "aggression",
    humilhação: "humiliation",
    "ameaça expressa": "explicit threat",
    desumanização: "dehumanisation",
    intimidação: "intimidation",
    provocação: "provocation",
    discriminação: "discrimination",
    palavras: "words",
    tipos: "types",
    comprimento_médio: "mean length",
    subordinações: "subordinate clauses",
    abstração: "abstraction",
    distância_Jaccard: "Jaccard distance",
    edições: "edit distance",
    cosseno: "cosine",
    comparáveis: "comparable pairs",
    intervenções: "comments",
    participantes: "participants",
    reciprocidade: "reciprocity",
    por_minuto: "per minute",
    subidas: "increases",
    descidas: "decreases",
    modularidade: "modularity",
    isolados: "isolated",
    agrupamento: "clustering",
    exposição_cruzada: "cross-group exposure",
    assortatividade: "assortativity",
    hostilidade_cruzada: "cross-group hostility",
    profundidade: "depth",
    repetições: "repetitions",
    amostra: "sample",
    indeterminada: "undetermined",
    indutiva: "inductive",
    abdutiva: "abductive",
    "dedutiva candidata": "possibly deductive",
    premissa: "premise",
    conclusão: "conclusion",
    oposição: "opposition",
    causalidade: "causality",
    pressuposto: "assumption",
    generalização: "generalisation",
    "evidência citada": "cited evidence",
    Léxico: "Lexicon",
    "Regressão logística": "Logistic regression",
    "Bayes multinomial": "Multinomial Bayes",
    "Vetores de suporte": "Support vectors",
    "Floresta aleatória": "Random forest",
    "Reforço de gradiente": "Gradient boosting",
    "Ajuste os grupos e o grau ao número de agentes.": "Adjust the groups and degree to the number of agents.",
    "O grau do anel tem de ser par.": "Ring degree must be even.",
    "Verifique o formato, os limites, as datas e as referências das respostas.": "Check the format, limits, dates and reply references.",
    "Aguarde e repita.": "Please wait and retry.",
    "Instale o extra investigacao para comparar classificadores.": "Install the investigacao extra to compare classifiers.",
    "Índices experimentais e regras lexicais, sem probabilidades calibradas. Incerteza elevada. Rever manualmente. Valores nulos indicam dados insuficientes ou dimensão inaplicável.": "Experimental measures and lexical rules. High uncertainty. Review manually. Missing values indicate insufficient data or an inapplicable dimension.",
    "Ordem e respostas observadas. Só há reciprocidade com autores e ligações explícitos.": "Observed order and replies. Reciprocity requires authors and explicit links.",
    "Os marcadores de estrutura não estabelecem validade lógica.": "Structural markers do not establish logical validity.",
    "Indícios a verificar no contexto. Uma correspondência pode ser legítima.": "Check these cues in context. A match can have a valid explanation.",
    "Apenas documentos locais. Correspondência lexical não verifica a fonte nem prova veracidade.": "Local documents only. Lexical overlap cannot verify a source or establish truth.",
    "Comunidades de intervenções. Distância lexical não implica antagonismo.": "Groups of comments. Lexical distance does not imply hostility.",
    "Expressões textuais. A ausência de pistas pode ocultar emoção.": "Language cues may miss emotional expression.",
    "Negação e sobreposição lexical. Rever tempo, referência e exceções.": "Negation and lexical overlap. Review timing, references and exceptions.",
    "Pode falhar citações, humor e discurso indireto.": "May misread quotations, humour or reported speech.",
    "Estimativas instáveis em textos curtos. Extensão não mede inteligência.": "Unstable for short texts. Length does not measure intelligence.",
    "Repetição e resposta não demonstram influência.": "Repetition and replies cannot establish influence.",
    "Heurística de grupo sem calibração. É possível haver falsos positivos.": "An uncalibrated group indicator. False positives are possible.",
    "O referente, o tom e a cultura podem alterar a leitura.": "References, tone and culture may change the reading.",
};
/** Excerto dos resultados de «python -m codigo.cli todos aplicacao/exemplo.json».
 * Os valores mantêm a relação com a discussão completa, mesmo ao selecionar um par. */
const biblioteca = [
    {
        texto: "A biblioteca abriu em março.",
        IRA: 0.25,
        ISF: 1,
        ICL: 0.72222,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "A biblioteca não abriu em março.",
        IRA: 0,
        ISF: 0,
        ICL: 0.73333,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "Segundo o boletim, a biblioteca abriu em março. Logo, podemos consultar o arquivo.",
        IRA: 0.4166666666666667,
        ISF: 0.5,
        ICL: 0.69939,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "Ou aceitas o horário ou és um idiota. Mas tu também chegaste tarde!",
        IRA: null,
        ISF: null,
        ICL: 0.69939,
        ITD: 0.33333,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "Que vergonha! Estou farto deste atraso.",
        IRA: null,
        ISF: null,
        ICL: 0.7,
        ITD: 0,
        emocao: "negativa",
    },
    {
        texto: "Excelente, outra vez um atraso! 🙄",
        IRA: null,
        ISF: null,
        ICL: 0.69444,
        ITD: 0,
        emocao: "ambivalência",
    },
    {
        texto: "Discordo da ideia porque exclui quem trabalha.",
        IRA: 0.3333333333333333,
        ISF: null,
        ICL: 0.74444,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "Talvez o horário mude. Espero que sim!",
        IRA: null,
        ISF: null,
        ICL: 0.70556,
        ITD: 0,
        emocao: "positiva",
    },
    {
        texto: "A biblioteca abriu em março.",
        IRA: 0.25,
        ISF: 1,
        ICL: 0.72222,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "A biblioteca abriu em março.",
        IRA: 0.25,
        ISF: 1,
        ICL: 0.72222,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "O arquivo tem 40 lugares.",
        IRA: 0.5,
        ISF: 1,
        ICL: 0.72222,
        ITD: 0,
        emocao: "neutra ou indeterminada",
    },
    {
        texto: "Estou feliz mas tenho medo de perder o acesso.",
        IRA: null,
        ISF: null,
        ICL: 0.76667,
        ITD: 0,
        emocao: "ambivalência",
    },
];
const leituras = [
    [
        0,
        "A conversa reúne sete participantes e onze respostas. A reciprocidade entre participantes é de 40%.",
        "Seven participants exchange eleven replies. Reciprocity between participants is 40%.",
    ],
    [
        2,
        "«Segundo o boletim» indica uma fonte. «Logo» introduz uma conclusão. A presença dos dois marcadores não garante que a conclusão seja válida.",
        "“Segundo o boletim” names a source. “Logo” introduces a conclusion. These markers alone cannot establish validity.",
    ],
    [
        3,
        "A primeira frase pode omitir alternativas. A segunda desvia a atenção para o comportamento do interlocutor. Ambas exigem leitura em contexto.",
        "The first sentence may omit alternatives. The second shifts attention to the other speaker’s behaviour. Both require context.",
    ],
    [
        0,
        "O boletim da biblioteca fictícia confirma a abertura em março. A segunda intervenção contradiz essa informação.",
        "The fictional library bulletin confirms a March opening. The second comment contradicts this information.",
    ],
    [
        1,
        "A rede de respostas divide-se em quatro grupos. Cerca de 27% das ligações cruzam grupos. A estrutura da rede não permite deduzir posições políticas.",
        "The reply network has four groups. About 27% of links cross group boundaries. Network structure does not reveal political views.",
    ],
    [
        11,
        "«Feliz» e «medo» aparecem no mesmo comentário. O texto exprime duas emoções diferentes.",
        "“Feliz” and “medo” appear together. The comment expresses both happiness and fear.",
    ],
    [
        1,
        "A palavra «não» inverte a afirmação inicial. Os dois comentários usam quase as mesmas palavras para defender proposições incompatíveis.",
        "The word “não” reverses the opening statement. The two comments use almost the same words to make incompatible claims.",
    ],
    [
        3,
        "«Idiota» é um insulto dirigido ao interlocutor. O indicador descreve apenas esta passagem.",
        "“Idiota” is a direct insult. The indicator describes this passage alone.",
    ],
    [
        0,
        "A frase contém cinco palavras distintas. Em frases tão curtas, a diversidade lexical pode parecer elevada.",
        "The sentence contains five distinct words. Lexical diversity can appear high in short sentences.",
    ],
    [
        8,
        "A frase inicial reaparece na nona e na décima intervenções. A repetição não demonstra influência entre participantes.",
        "The first sentence reappears in comments nine and ten. Repetition alone does not establish influence.",
    ],
    [
        9,
        "Dois comentários repetem a mesma frase no mesmo instante. Um acontecimento partilhado também pode explicar a coincidência.",
        "Two comments repeat the same sentence at the same time. A shared event could also explain the coincidence.",
    ],
    [
        5,
        "O elogio «Excelente» contrasta com o atraso. O emoji reforça uma possível leitura irónica.",
        "The praise “Excelente” contrasts with the delay. The emoji reinforces a possible ironic reading.",
    ],
];
/** Cada filamento acompanha uma trajetória de opinião. Os nós assinalam contactos. */
function onda(canvas, botao, ingles) {
    const ctx = canvas.getContext("2d");
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
    const rede = new Social.Universo({
        ...Social.cenarios[0][1],
        agentes: 240,
        iteracoes: 60,
    });
    const sorte = Social.aleatorio(83);
    const historias = [rede.x], alcances = [rede.estado];
    for (let j = 0; j < rede.p.iteracoes; j++) {
        rede.passo();
        historias.push(rede.x);
        alcances.push(rede.estado);
    }
    const fios = rede.grupos.map((grupo, i) => ({
        grupo,
        i,
        fase: (2 * Math.PI * (i % 60)) / 60,
        semente: sorte(),
        amplitude: 0.6 + 0.4 * sorte(),
        ponto: sorte(),
    }));
    const pontos = fios.map(({ i, ponto }) => ({
        i,
        t: ponto,
        r: 1.1 + Math.pow(sorte(), 4) * 9,
    }));
    let w = 0, h = 0, tempo = 0, quadro = 0, visivel = false, anterior = 0, animar = !reduzido.matches;
    let focox = 0, focoy = 0, alvox = 0, alvoy = 0;
    const paleta = [
        [0, 178, 171],
        [4, 172, 221],
        [5, 106, 237],
        [45, 74, 222],
        [113, 65, 215],
        [162, 82, 233],
    ];
    const cores = Array.from({ length: 256 }, (_, i) => {
        const f = (i * 4.999) / 255, a = Math.floor(f);
        return paleta[a]
            .map((c, k) => Math.round(c + (paleta[a + 1][k] - c) * (f - a)))
            .join(",");
    });
    function pos(i, x, t) {
        const { grupo, fase, amplitude, semente } = fios[i], m = x * 60, j = Math.floor(m);
        const opiniao = historias[j][i] +
            ((historias[j + 1] ?? historias[j])[i] - historias[j][i]) * (m - j);
        const p = 2 * Math.PI * x, angulo = fase + p * 1.17 + t * 0.44 + grupo * 0.61;
        const a = p * (w < 680 ? 1.06 : 1.24) + 0.32 * Math.sin(t * 0.58 + grupo * 0.25);
        const centro = 0.5 -
            0.215 * Math.sin(a + 0.47 + grupo * 0.31) +
            0.062 * Math.sin(p * 2.15 + grupo * 1.4 + t * 0.6);
        const z = Math.cos(angulo) * amplitude;
        const perfil = 0.085 + 0.067 * Math.cos(p * 1.63 + grupo * 0.74 - 0.65 + t * 0.45);
        const y = centro +
            perfil * Math.sin(angulo) * amplitude +
            (opiniao - 0.5) * 0.11 +
            0.024 * Math.cos(2 * p + fase + t * 0.45) +
            0.015 * (semente - 0.5);
        return {
            x: x * w,
            y: (y + focoy * 0.024 * z + focox * 0.016 * Math.sin(p + t)) * h,
            z,
        };
    }
    function esfera(x, y, r, c, prof) {
        if (r < 2.1) {
            ctx.fillStyle = "rgba(" + c + ",.76)";
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        const grad = ctx.createRadialGradient(x - 0.32 * r, y - 0.47 * r, 0, x, y, r);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.23, "rgba(" + c + ",.35)");
        grad.addColorStop(0.65, "rgb(" + c + ")");
        grad.addColorStop(0.89, "rgba(" + c + ",.86)");
        grad.addColorStop(1, "rgba(" + c + ",.25)");
        ctx.globalAlpha = Math.min(1, 0.91 + prof * 0.14);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.62)";
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
    function pintar(t) {
        ctx.clearRect(0, 0, w, h);
        const escuro = document.body.classList.contains("escuro");
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        paleta.forEach((v, i) => grad.addColorStop(i / 5, "rgb(" + v.join(",") + ")"));
        const escala = Math.min(1.35, Math.max(0.56, w / 1350));
        const colunas = w > 900 ? 100 : 64;
        const nos = pontos.map(({ i, t: x, r }) => {
            const u = x + 0.019 * Math.sin(t * 0.54 + fios[i].fase);
            const p = pos(i, Math.max(0, Math.min(1, u)), t);
            const atingido = alcances[Math.round(x * 60)][i] !== 0;
            return {
                ...p,
                r: r * escala * (atingido ? 1 : 0.6),
                cor: cores[Math.round(x * 255)],
                i,
            };
        });
        ctx.globalCompositeOperation = escuro ? "lighter" : "source-over";
        ctx.strokeStyle = grad;
        for (const f of fios) {
            ctx.globalAlpha = (escuro ? 0.13 : 0.33) * (0.38 + f.semente * 0.84);
            ctx.lineWidth = (0.48 + f.semente * 0.72) * Math.min(1, escala + 0.17);
            ctx.beginPath();
            for (let j = 0; j <= colunas; j++) {
                const { x, y } = pos(f.i, j / colunas, t);
                if (j === 0)
                    ctx.moveTo(x, y);
                else
                    ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.lineWidth = 0.75;
        for (const [i, j] of rede.ligacoes) {
            const a = nos[i], b = nos[j], l = Math.abs(a.x - b.x) / w;
            if (l > 0.18)
                continue;
            ctx.globalAlpha = 0.23 * (1 - l / 0.18);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        for (const { x, y, r, cor, z } of nos.sort((a, b) => a.z - b.z))
            esfera(x, y, r, cor, z);
    }
    function ajustar() {
        const d = Math.min(2, window.devicePixelRatio || 1);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        pintar(tempo);
    }
    function frame(agora) {
        if (!anterior)
            anterior = agora;
        if (agora - anterior >= 33) {
            tempo += Math.min(70, agora - anterior) * 0.001;
            anterior = agora;
            focox += (alvox - focox) * 0.09;
            focoy += (alvoy - focoy) * 0.09;
            pintar(tempo);
        }
        quadro = requestAnimationFrame(frame);
    }
    function atualizar() {
        cancelAnimationFrame(quadro);
        anterior = 0;
        if (animar && visivel && !document.hidden)
            quadro = requestAnimationFrame(frame);
        const texto = animar
            ? ingles
                ? "Pause motion"
                : "Pausar movimento"
            : ingles
                ? "Resume motion"
                : "Retomar movimento";
        botao.dataset.pausa = String(!animar);
        botao.setAttribute("aria-label", texto);
        botao.title = texto;
        botao.innerHTML = animar
            ? '<svg viewBox="0 0 20 20"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>'
            : '<svg viewBox="0 0 20 20"><path d="M6 3.5 16 10 6 16.5z"/></svg>';
    }
    botao.onclick = () => {
        animar = !animar;
        atualizar();
    };
    canvas.onpointermove = (e) => {
        alvox = (2 * e.offsetX) / w - 1;
        alvoy = (2 * e.offsetY) / h - 1;
    };
    canvas.onpointerleave = () => {
        alvox = alvoy = 0;
    };
    const io = new IntersectionObserver(([e]) => {
        visivel = e.isIntersecting;
        atualizar();
    });
    const ro = new ResizeObserver(ajustar);
    const tema = new MutationObserver(() => pintar(tempo));
    tema.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    io.observe(canvas);
    ro.observe(canvas);
    const preferencia = () => {
        animar = !reduzido.matches;
        atualizar();
    };
    reduzido.addEventListener("change", preferencia);
    document.addEventListener("visibilitychange", atualizar);
    ajustar();
    atualizar();
    return () => {
        io.disconnect();
        ro.disconnect();
        tema.disconnect();
        cancelAnimationFrame(quadro);
        document.removeEventListener("visibilitychange", atualizar);
        reduzido.removeEventListener("change", preferencia);
    };
}
function iniciarLaboratorio() {
    let ingles = false;
    let desmontar;
    function lerPreferencia(k) {
        try {
            return localStorage.getItem("social." + k);
        }
        catch {
            return null;
        }
    }
    function memorizar(k, v) {
        try {
            localStorage.setItem("social." + k, v);
        }
        catch { }
    }
    const L = (pt, en) => (ingles ? en : pt);
    const traduzir = (t) => ingles && Object.hasOwn(termosEN, t) ? termosEN[t] : t;
    const $ = (id) => document.getElementById(id);
    const campo = (id) => $(id);
    const valor = (id) => campo(id).value;
    const clique = (id, f) => ($(id).onclick = () => proteger(f));
    const fmt = (x) => x == null
        ? "—"
        : typeof x === "number"
            ? x.toLocaleString(L("pt-PT", "en-GB"), { maximumFractionDigits: 3 })
            : String(x);
    const esc = (x) => fmt(x)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    const json = (x) => `<pre>${esc(JSON.stringify(x, (k, v) => (["versao", "versão", "edições"].includes(k) ? undefined : v), 2))}</pre>`;
    const guardar = (obj, nome = "resultado") => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }));
        a.download = nome + ".json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    async function proteger(f) {
        $("erro").textContent = "";
        try {
            await f();
        }
        catch (e) {
            $("erro").textContent =
                e instanceof Error
                    ? traduzir(e.message)
                    : L("Erro de processamento.", "Processing error.");
        }
    }
    const raiz = $("conteudo");
    const cores = [
        "#5ce5bd",
        "#ffb65f",
        "#91abff",
        "#f68ca8",
        "#d2a3ff",
        "#d7ef84",
        "#5cdafa",
        "#ff9057",
        "#a3c7ef",
        "#ef98f5",
        "#fff198",
        "#5eb396",
    ];
    const programasPT = [
        "Análise Comportamental Digital",
        "Rigor Argumentativo",
        "Falácias Lógicas",
        "Desinformação e Fundamentação Factual",
        "Polarização Discursiva",
        "Sentimentos e Expressões Emocionais",
        "Contradições e Coerência Discursiva",
        "Toxicidade e Agressividade Verbal",
        "Complexidade Linguística e Semântica",
        "Comportamento Coletivo",
        "Deteção de Automatização",
        "Sarcasmo, Ironia e Linguagem Implícita",
    ];
    const areasPT = [
        "Início",
        "Analisador",
        "Comparador",
        "Métricas",
        "Simulador",
        "Universos",
        "Investigação",
        "Métodos",
    ];
    const areasEN = [
        "Home",
        "Analyser",
        "Comparison",
        "Metrics",
        "Simulator",
        "Universes",
        "Research",
        "Methods",
    ];
    const programasEN = [
        "Digital Behaviour",
        "Argument Quality",
        "Logical Fallacies",
        "Misinformation and Evidence",
        "Discourse Polarisation",
        "Sentiment and Emotional Expression",
        "Contradictions and Coherence",
        "Toxicity and Verbal Aggression",
        "Linguistic and Semantic Complexity",
        "Collective Behaviour",
        "Automation Patterns",
        "Sarcasm, Irony and Implied Meaning",
    ];
    let areas = areasPT, nomes = programasPT;
    const seta = '<svg class="seta" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
    const ids = [
        "inicio",
        "analisar",
        "comparar",
        "metricas",
        "simular",
        "universos",
        "investigar",
        "documentacao",
    ];
    const menu = $("menu");
    document.querySelector(".marca").onclick = () => {
        if (location.hash === "#inicio")
            window.scrollTo({ top: 0, behavior: "instant" });
    };
    function fechar() {
        menu.classList.remove("aberto");
        $("alternar").setAttribute("aria-expanded", "false");
    }
    clique("alternar", () => {
        $("alternar").setAttribute("aria-expanded", String(menu.classList.toggle("aberto")));
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("aberto")) {
            fechar();
            $("alternar").focus();
        }
    });
    document.addEventListener("click", (e) => {
        if (!e.target.closest("#alternar"))
            fechar();
    });
    function tema() {
        const escuro = document.body.classList.contains("escuro");
        $("tema").setAttribute("aria-label", escuro
            ? L("Usar tema claro", "Use light mode")
            : L("Usar tema escuro", "Use dark mode"));
    }
    clique("tema", () => {
        const v = document.body.classList.toggle("escuro");
        memorizar("tema", v ? "escuro" : "claro");
        tema();
    });
    function cabecalho() {
        areas = ingles ? areasEN : areasPT;
        nomes = ingles ? programasEN : programasPT;
        document.documentElement.lang = L("pt-PT", "en");
        campo("idioma").value = L("pt", "en");
        $("idioma").setAttribute("aria-label", L("Idioma", "Language"));
        document.querySelector(".saltar").textContent = L("Saltar para o conteúdo", "Skip to content");
        menu.setAttribute("aria-label", L("Áreas do laboratório", "Laboratory tools"));
        menu.innerHTML = [1, 2, 4, 5, 3, 6, 7]
            .map((i) => `<a href="#${ids[i]}">${areas[i]}</a>`)
            .join("");
        tema();
    }
    const bot = (id, t, pri = false) => `<button id="${id}" class="${pri ? "primario" : ""}">${t}</button>`;
    const opcoes = (v, i = 0) => v
        .map((a, j) => `<option value="${j}" ${i === j ? "selected" : ""}>${esc(a)}</option>`)
        .join("");
    const link = (i, t = areas[i], pri = false) => `<a class="botao ${pri ? "primario" : ""}" href="#${ids[i]}">${t}</a>`;
    const titulo = (a, b, c = "", d = L("Laboratório do Algoritmo Social", "Algoritmo Social Lab")) => `<div class="titulo"><div><span class="rotulo">${d}</span><h1>${a}</h1><p>${b}</p></div><div class="linha">${c}</div></div>`;
    const numeros = (d) => `<div class="indicadores">${Object.entries(d)
        .map(([k, v]) => `<div><span class="nota">${esc(k === "edições" ? L("Distância de Levenshtein", "Levenshtein distance") : traduzir(k))}</span><b class="numero">${esc(v)}</b></div>`)
        .join("")}</div>`;
    const tabela = (cols, rows) => `<div class="scroll"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    function curvas(series, leg, max = 1) {
        const pal = ["var(--verde)", "var(--azul)", "#e87a47"];
        const n = Math.max(...series.map((s) => s.length));
        return `<svg class="grafico" role="img" aria-label="${esc(leg.join(", "))}" viewBox="0 0 360 152">${[0, 0.25, 0.5, 0.75, 1].map((y) => `<path stroke="var(--linha)" d="M37 ${130 - y * 116}h311"/><text x="0" y="${134 - y * 116}" font-size="11" fill="currentColor">${fmt(y * max)}</text>`).join("")}${series
            .map((s, i) => {
            const pts = s.map((v, j) => [
                37 + (311 * j) / Math.max(1, n - 1),
                130 - (v * 116) / max,
            ]);
            return (`<polyline points="${pts.join(" ")}" fill="none" stroke="${pal[i]}" stroke-width="2.5" stroke-dasharray="${i ? "5 3" : "none"}"/>` +
                pts
                    .map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${n < 25 ? 3 : 1.6}" fill="${pal[i]}"><title>${leg[i]} · ${j} · ${fmt(s[j])}</title></circle>`)
                    .join(""));
        })
            .join("")}<text x="37" y="148" fill="currentColor" font-size="11">0</text><text x="348" y="148" text-anchor="end" fill="currentColor" font-size="11">${n - 1}</text></svg><div class="legenda">${leg.map((l, i) => `<span><i style="background:${pal[i]}"></i>${l}</span>`).join("")}</div>`;
    }
    const barras = (ns) => `<div class="barras" role="img" aria-label="${L("Contagens por décimo: ", "Counts by decile: ")}${ns.join(", ")}">${ns.map((n, i) => `<span style="height:${(n * 100) / Math.max(...ns, 1)}%" title="${fmt(i / 10)} – ${fmt((i + 1) / 10)} · ${n}"></span>`).join("")}</div><div class="entre nota"><span>0</span>${L("Opinião simulada", "Simulated opinion")}<span>1</span></div>`;
    const grafico = (k, t) => `<section class="grafo cartao"><div class="entre"><h2>${t}</h2><div class="linha"><select id="f${k}" aria-label="${L("Filtrar comunidade", "Filter community")}"></select>${bot("menos" + k, "−")}${bot("mais" + k, "+")}</div></div><canvas tabindex="0" aria-label="${L("Grafo interativo. Setas para selecionar nós, mais e menos para ampliar.", "Interactive graph. Arrow keys select nodes, plus and minus adjust zoom.")}" id="g${k}"></canvas><div class="legenda" id="l${k}"></div><div class="nota" id="n${k}" aria-live="off"></div></section>`;
    let observadores = [];
    function grafo(k, u, discurso = false) {
        const c = $("g" + k), ctx = c.getContext("2d"), f = $("f" + k);
        f.innerHTML = opcoes([
            L("Todos os grupos", "All groups"),
            ...Array.from({ length: u.p.grupos }, (_, i) => L("Grupo ", "Group ") + (i + 1)),
        ]);
        $("l" + k).innerHTML =
            cores
                .slice(0, u.p.grupos)
                .map((cor, i) => `<span><i style="background:${cor}"></i>G${i + 1}</span>`)
                .join("") +
                (discurso
                    ? ""
                    : L("<span>◯ Alcançado · Raio ∝ opinião + constante</span>", "<span>◯ Reached · Radius ∝ opinion + constant</span>"));
        let zoom = 1, dx = 0, dy = 0, sel = -1, arr = null, pontos = [];
        function desenhar() {
            const w = c.clientWidth, h = c.clientHeight, ratio = devicePixelRatio || 1;
            c.width = w * ratio;
            c.height = h * ratio;
            ctx.scale(ratio, ratio);
            const vistos = Array(u.p.grupos).fill(0), tot = vistos.map((_, g) => u.grupos.filter((j) => j === g).length);
            pontos = u.grupos.map((g, i) => {
                const j = vistos[g]++, a = (2 * Math.PI * g) / u.p.grupos +
                    (u.p.grupos === 4 ? Math.PI / 4 : 0), b = j * 2.39996 + g, r = Math.sqrt((j + 0.2) / tot[g]), d = u.p.grupos === 1 ? 0 : 0.316, s = u.p.grupos === 1
                    ? 0.4
                    : Math.min(0.235, 0.52 / Math.sqrt(u.p.grupos));
                return [
                    w * (0.5 + zoom * (d * Math.cos(a) + s * r * Math.cos(b))) + dx,
                    h * (0.5 + zoom * (d * 0.94 * Math.sin(a) + s * r * Math.sin(b))) +
                        dy,
                ];
            });
            const ver = (i) => !Number(f.value) || u.grupos[i] === Number(f.value) - 1;
            ctx.lineWidth = 0.85;
            for (const [i, j] of u.ligacoes) {
                if (!ver(i) || !ver(j))
                    continue;
                const [x, y] = pontos[i], [a, b] = pontos[j];
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo((x + a) / 2 + (y - b) * 0.09, (b + y) / 2 + (a - x) * 0.09, a, b);
                ctx.strokeStyle =
                    i === sel || j === sel
                        ? "#ffffff"
                        : u.grupos[i] === u.grupos[j]
                            ? cores[u.grupos[i] % 12] + "78"
                            : "#a1becc49";
                ctx.stroke();
            }
            pontos.forEach(([x, y], i) => {
                if (!ver(i))
                    return;
                const tam = Math.max(2, Math.min(7, 50 / Math.sqrt(pontos.length))) *
                    (0.65 + u.x[i]) *
                    Math.sqrt(zoom);
                ctx.fillStyle = cores[u.grupos[i] % 12];
                ctx.beginPath();
                ctx.arc(x, y, tam, 0, Math.PI * 2);
                ctx.fill();
                if (i === sel || u.estado[i]) {
                    ctx.beginPath();
                    ctx.arc(x, y, tam + 3, 0, Math.PI * 2);
                    ctx.strokeStyle =
                        i === sel ? "white" : u.estado[i] === 1 ? "#ffdc7f" : "#b9dbe5";
                    ctx.stroke();
                }
            });
            $("n" + k).textContent =
                sel < 0
                    ? L("Selecione um nó ou use as setas. Arraste para deslocar.", "Select a node or use the arrow keys. Drag to pan.")
                    : (discurso ? L("Comentário ", "Comment ") : L("Agente ", "Agent ")) +
                        (sel + 1) +
                        " · G" +
                        (u.grupos[sel] + 1) +
                        " · " +
                        u.vizinhos[sel].length +
                        L(" ligações", " links") +
                        (discurso
                            ? ""
                            : L(" · opinião ", " · opinion ") +
                                fmt(u.x[sel]) +
                                " · " +
                                [
                                    L("sem contacto", "unreached"),
                                    L("difusor", "spreading"),
                                    L("inativo", "inactive"),
                                ][u.estado[sel]] +
                                (u.auto[sel] ? L(" · automático", " · automated") : ""));
        }
        const ampliar = (v) => {
            zoom = Math.min(5, Math.max(0.45, zoom * v));
            desenhar();
        };
        clique("mais" + k, () => ampliar(1.2));
        clique("menos" + k, () => ampliar(1 / 1.2));
        f.onchange = () => {
            sel = -1;
            desenhar();
        };
        c.onpointerdown = (e) => {
            c.setPointerCapture(e.pointerId);
            arr = [e.offsetX, e.offsetY, dx, dy];
        };
        c.onpointermove = (e) => {
            if (arr) {
                dx = arr[2] + e.offsetX - arr[0];
                dy = arr[3] + e.offsetY - arr[1];
                desenhar();
            }
        };
        c.onpointerup = (e) => {
            if (arr && Math.hypot(arr[0] - e.offsetX, arr[1] - e.offsetY) < 5) {
                sel = pontos.findIndex(([x, y], i) => (!+f.value || u.grupos[i] === +f.value - 1) &&
                    Math.hypot(x - e.offsetX, y - e.offsetY) < 13);
                desenhar();
            }
            arr = null;
        };
        c.onkeydown = (e) => {
            if (e.key === "+" || e.key === "-")
                ampliar(e.key === "+" ? 1.2 : 1 / 1.2);
            if (e.key.startsWith("Arrow")) {
                e.preventDefault();
                do {
                    sel =
                        (sel +
                            u.x.length +
                            (["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 1)) %
                            u.x.length;
                } while (+f.value && u.grupos[sel] !== +f.value - 1);
                desenhar();
            }
        };
        const o = new ResizeObserver(desenhar);
        o.observe(c);
        observadores.push(o);
        desenhar();
        return desenhar;
    }
    let sessao = {};
    let local = false, ollama = false;
    let tempo = 0;
    let pagina = 0;
    const casos = () => Social.cenarios.map(([n], i) => String.fromCharCode(i + 65) + " · " + traduzir(n));
    const caso = (i) => ({ ...Social.base, ...Social.cenarios[i][1] });
    const rotulos = {
        agentes: "Agentes",
        grupos: "Comunidades",
        opinioes: "Opiniões iniciais",
        diversidade: "Diversidade",
        rede: "Topologia",
        grau: "Grau de base",
        atalhos: "Atalhos",
        modelo: "Modelo de opinião",
        difusao: "Difusão",
        frequencia: "Frequência",
        mudanca: "Mudança",
        abertura: "Abertura",
        homofilia: "Homofilia",
        emocao: "Intensidade emocional",
        conflito: "Conflito",
        cooperacao: "Cooperação",
        propagacao: "Propagação",
        repeticao: "Repetição",
        verificacao: "Verificação",
        resistencia: "Resistência",
        automaticos: "Automatização",
        rigor: "Sustentação sintética",
        limiar: "Limiar",
        recuperacao: "Recuperação",
        iteracoes: "Iterações",
        semente: "Semente",
    };
    const chaves = Object.keys(rotulos);
    const escolhas = {
        modelo: Social.modelos,
        rede: Social.redes,
        difusao: Social.difusoes,
    };
    function controlos(id, p) {
        $(id).innerHTML = chaves
            .map((k) => {
            const v = escolhas[k], lim = Social.limites[k], el = id + k;
            return `<label>${traduzir(rotulos[k])}${v ? `<select id="${el}">${opcoes(v.map(traduzir), p[k])}</select>` : lim ? `<input type="number" id="${el}" value="${p[k]}" min="${lim[0]}" max="${lim[1]}">` : `<output id="o${el}">${fmt(p[k])}</output><input type="range" min="0" max="1" step=".01" id="${el}" value="${p[k]}">`}</label>`;
        })
            .join("");
        $(id).oninput = (e) => {
            const t = e.target;
            if ($("o" + t.id))
                $("o" + t.id).textContent = fmt(+t.value);
        };
    }
    function ler(id) {
        return Social.configurar(Object.fromEntries(chaves.map((k) => [k, valor(id + k) === "" ? NaN : +valor(id + k)])));
    }
    const lista = (id, i) => `<select aria-label="${L("Cenário", "Scenario")}${id === "caso" ? "" : " " + id.slice(-1)}" id="${id}">${opcoes(casos(), i)}</select>`;
    function capa() {
        return `<section class="capa">
  <div class="apresentacao">
  <h1>Algoritmo Social</h1>
  <p>${L("Explore como as ideias se propagam e as opiniões se formam.", "Explore how ideas spread and opinions take shape.")}</p>
  <div class="ctas"><a href="#simular">${L("Explorar o simulador", "Explore the simulator")}</a><button id="verProgramas">${L("Ver programas", "View programmes")}${seta}</button></div>
  </div>
  <canvas id="onda" role="img" aria-label="${L("Trajetórias de opinião de 240 agentes na sociedade plural", "Opinion paths of 240 agents in a plural society")}"></canvas>
  <button class="baixo" id="descer" aria-label="${L("Descer até ao laboratório", "Go to the laboratory")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
  <button class="animacao" id="movimento"></button></section>`;
    }
    function atalhos() {
        return `<section id="programas" tabindex="-1" class="secao limite">
    <h2>${L("Programas de análise", "Analysis programmes")}</h2>
    <p>${L("Escolha o que pretende observar numa conversa.", "Choose what to examine in a conversation.")}</p>
    <div class="programas">${nomes.map((n, i) => `<a class="cartao" href="#analisar/${i + 1}"><b>${String(i + 1).padStart(2, "0")}</b>${n}${seta}</a>`).join("")}</div></section>
    <footer class="baixo-pagina limite"><span>Algoritmo Social</span><a href="#documentacao">${L("Métodos e referências", "Methods and references")} ›</a></footer>`;
    }
    function simulador(inicio) {
        let u = sessao.rede ?? new Social.Universo(caso(0)), desenhar, ms = 0;
        if (inicio && !sessao.rede)
            for (let i = 0; i < 5; i++)
                u.passo();
        raiz.innerHTML =
            (inicio
                ? capa() +
                    `<section class="limite secao" id="laboratorio" tabindex="-1"><div class="entre"><h2>${L("A rede em movimento", "The network in motion")}</h2>${link(5, L("Comparar universos", "Compare universes"))}</div>`
                : titulo(L("Simulador social", "Social simulator"), L("Explore cenários sintéticos. Aplique as alterações para iniciar uma nova trajetória.", "Explore synthetic scenarios. Apply your settings to start a new run."), link(5, L("Comparar universos", "Compare universes")))) +
                `<div class="grid"><div class="entre comando"><div class="linha">${lista("caso", 0)}${bot("play", inicio ? L("▶ Continuar", "▶ Resume") : L("▶ Iniciar", "▶ Start"), true)}${bot("passo", L("Avançar", "Step"))}${bot("zero", L("Reiniciar", "Reset"))}</div><div class="linha"><select id="vel" aria-label="${L("Velocidade", "Speed")}"><option value="900">${L("0,5×", "0.5×")}</option><option value="450" selected>1×</option><option value="150">3×</option><option value="50">9×</option></select>${inicio ? link(4, L("Parâmetros", "Settings")) : bot("exportar", L("Exportar", "Export"))}</div></div>
${inicio ? "" : `<details><summary>${L("Configuração da rede e dos agentes · 26 parâmetros", "Network and agent settings · 26 parameters")}</summary><div id="a" class="tripla"></div><div class="linha espaco">${bot("aplicar", L("Aplicar e reiniciar", "Apply and restart"), true)}${bot("gravar", L("Guardar configuração", "Save settings"))}<label>${L("Reproduzir JSON ", "Load JSON ")}<input id="abrir" type="file" accept=".json"></label></div></details>`}
<div class="painel">${grafico("A", L("Rede de agentes", "Agent network"))}<div class="cartao" id="resumo"></div></div><div class="cartao" id="indic"></div>
${inicio ? "" : `<div class="dupla"><div id="hist" class="cartao"></div><div id="grupos" class="cartao"></div></div>`}</div>${inicio ? "</section>" + atalhos() : ""}`;
        if (inicio) {
            desmontar = onda($("onda"), $("movimento"), ingles);
            function descer(id) {
                $(id).focus({ preventScroll: true });
                $(id).scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "instant"
                        : "smooth",
                });
            }
            clique("verProgramas", () => descer("programas"));
            clique("descer", () => descer("laboratorio"));
        }
        function pintar() {
            sessao.rede = u;
            desenhar();
            const s = u.serie.at(-1);
            $("resumo").innerHTML =
                `<div class="entre"><h2>${L("Dinâmica coletiva", "Collective dynamics")}</h2><span class="etiqueta">${L("Sintética", "Synthetic")}</span></div>${numeros({ Iteração: s.iteracao + " / " + u.p.iteracoes, Alcance: s.cascata + " / " + u.p.agentes })}<progress aria-label="${L("Progresso", "Progress")}" max="${u.p.iteracoes}" value="${s.iteracao}"></progress>${curvas([u.serie.map((a) => a.convergencia), u.serie.map((a) => a.polarizacao)], [L("Convergência", "Convergence"), L("Polarização", "Polarisation")])}<p class="nota">${traduzir(Social.modelos[u.p.modelo])} · ${traduzir(Social.difusoes[u.p.difusao])}<br>${Social.redes[u.p.rede]}${L(" · Semente ", " · Seed ")}${u.p.semente}</p>`;
            $("indic").innerHTML = numeros({
                "Agentes ativos": s.ativos,
                Interações: s.interacoes,
                Grupos: u.p.grupos,
                "Entropia (bit)": s.entropia,
                Densidade: s.densidade,
                Modularidade: s.modularidade,
                ...(inicio
                    ? {}
                    : {
                        "Novos contactos": s.novos,
                        Diversidade: s.diversidade,
                        Conflito: s.conflito,
                        Mudança: s.mudanca,
                        Repetições: s.repeticoes,
                        Isolados: s.isolados,
                        Difusores: s.ativosDifusao,
                        "Motor (ms)": ms,
                    }),
            });
            if (!inicio) {
                $("hist").innerHTML =
                    L("<h2>Distribuição de opiniões</h2>", "<h2>Opinion distribution</h2>") + barras(s.distribuicao);
                $("grupos").innerHTML =
                    L("<h2>Por comunidade</h2>", "<h2>By community</h2>") +
                        comunidades(u);
            }
            if (s.iteracao === u.p.iteracoes)
                parar();
        }
        function parar() {
            clearInterval(tempo);
            tempo = 0;
            sessao.ativo = false;
            $("play").textContent =
                u.serie.length > u.p.iteracoes
                    ? L("▶ Repetir", "▶ Replay")
                    : u.serie.length > 1
                        ? L("▶ Continuar", "▶ Resume")
                        : L("▶ Iniciar", "▶ Start");
        }
        function novo(p) {
            const v = new Social.Universo(p);
            u = v;
            parar();
            ms = 0;
            observadores.forEach((o) => o.disconnect());
            observadores = [];
            desenhar = grafo("A", u);
            pintar();
            if (!inicio)
                controlos("a", p);
        }
        function passo() {
            const t = performance.now();
            u.passo();
            ms += performance.now() - t;
            pintar();
        }
        function correr() {
            if (u.serie.length > u.p.iteracoes)
                novo(u.p);
            $("play").textContent = L("Ⅱ Pausar", "Ⅱ Pause");
            sessao.ativo = true;
            tempo = window.setInterval(passo, +valor("vel"));
        }
        clique("play", () => (tempo ? parar() : correr()));
        clique("passo", () => {
            parar();
            passo();
            parar();
        });
        clique("zero", () => novo(u.p));
        $("vel").onchange = () => {
            if (tempo) {
                parar();
                correr();
            }
        };
        $("caso").onchange = () => novo(caso(+valor("caso")));
        desenhar = grafo("A", u);
        pintar();
        parar();
        if (!inicio) {
            controlos("a", u.p);
            clique("aplicar", () => novo(ler("a")));
            clique("gravar", () => guardar(ler("a"), "configuracao"));
            clique("exportar", () => guardar(u.exportar(), "universo"));
            $("abrir").onchange = () => proteger(async () => {
                const v = JSON.parse(await ficheiro("abrir"));
                novo(v.configuracao ?? v);
            });
        }
    }
    const comunidades = (u) => tabela([L("Grupo", "Group"), "N", L("Média", "Mean"), L("Alcance", "Reach")], u.serie.at(-1).comunidades.map((x) => Object.values(x)));
    async function ficheiro(id) {
        const f = campo(id).files?.[0];
        if (!f || f.size > 500000)
            throw Error(L("Selecione um ficheiro até 500 kB.", "Select a file up to 500 kB."));
        return f.text();
    }
    const medidas = [
        "convergencia",
        "polarizacao",
        "cascata",
        "conflito",
        "diversidade",
        "densidade",
    ];
    const mNomes = [
        "Convergência",
        "Polarização",
        "Alcance",
        "Conflito",
        "Diversidade",
        "Densidade",
    ];
    function universos() {
        raiz.innerHTML =
            titulo(L("Comparar universos", "Compare universes"), L("Compare a mesma duração e semente ou ajuste cada universo em separado.", "Use the same duration and seed, or adjust each universe separately.")) +
                `<div class="grid"><div class="dupla">${["A", "B"].map((k, i) => `<div><div class="entre"><h2>${L("Universo ", "Universe ")}${k}</h2>${lista("c" + k, i)}</div><details><summary>Parâmetros</summary><div class="dupla" id="${k}"></div></details></div>`).join("")}</div><div class="linha">${bot("executar", L("Executar ambos", "Run both"), true)}<select id="medida" aria-label="${L("Indicador", "Measure")}">${opcoes(mNomes.map(traduzir))}</select>${bot("exportar", L("Exportar", "Export"))}</div><div id="comparacao" class="grid"></div></div>`;
        for (const [i, k] of ["A", "B"].entries()) {
            controlos(k, caso(i));
            $("c" + k).onchange = () => controlos(k, caso(+valor("c" + k)));
        }
        let us = sessao.dupla ?? [];
        function pintar() {
            const j = +valor("medida"), m = medidas[j], v = us.map((u) => u.serie.map((a) => a[m]));
            observadores.forEach((o) => o.disconnect());
            observadores = [];
            $("comparacao").innerHTML =
                `<div class="dupla">${grafico("A", L("A · Estado final", "A · Final state"))}${grafico("B", L("B · Estado final", "B · Final state"))}</div><div class="dupla"><div class="cartao"><h2>${traduzir(mNomes[j])}</h2>${curvas(v, [L("Universo A", "Universe A"), L("Universo B", "Universe B")], Math.max(1, ...v.flat()))}</div><div class="cartao">${tabela(["Final", "A", "B", "B − A"], medidas.map((m, i) => {
                    const [a, b] = us.map((u) => u.serie.at(-1)[m]);
                    return [traduzir(mNomes[i]), a, b, b - a];
                }))}</div></div><div class="dupla">${us.map((u, i) => `<div class="cartao"><h2>${i ? "B" : "A"}${L(" · Opiniões", " · Opinions")}</h2>${barras(u.final().distribuicao)}<p>${L("Primeira iteração com convergência ≥ 0,95 · ", "First iteration with convergence ≥ 0.95 · ")}${u.serie.find((a) => a.convergencia >= 0.95)?.iteracao ?? L("não atingida", "not reached")}</p>${comunidades(u)}</div>`).join("")}</div>`;
            us.forEach((u, i) => grafo(i ? "B" : "A", u));
        }
        function run() {
            us = ["A", "B"].map((k) => new Social.Universo(ler(k)));
            us.forEach((u) => u.final());
            sessao.dupla = us;
            pintar();
        }
        clique("executar", run);
        $("medida").onchange = pintar;
        clique("exportar", () => guardar(us.map((u) => u.exportar()), "universos"));
        if (us.length)
            pintar();
        else
            run();
    }
    async function pedido(rota, obj) {
        const r = await fetch("/api/" + rota, {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Laboratorio": "1" },
            body: JSON.stringify(obj),
        });
        const x = await r.json();
        if (!r.ok)
            throw Error(x.erro || L("Pedido recusado.", "Request denied."));
        return x;
    }
    function mapa(d) {
        const [a, b] = d.referências;
        return `<section class="cartao"><h2>${L("Mapa de afinidades", "Similarity map")}</h2><p>${L("Cosseno com os comentários ", "Cosine similarity to comments ")}${a}${L(" (horizontal) e ", " (horizontal) and ")}${b}${L(" (vertical). Cada eixo varia de 0 a 1. Pontos sobrepostos podem representar várias intervenções.", " (vertical). Both axes range from 0 to 1. Overlapping dots may represent multiple comments.")}</p><svg viewBox="0 0 550 190" class="grafico" role="img" aria-label="${L("Afinidade com dois comentários de referência", "Similarity to two reference comments")}"><path d="M25 14V170H522" stroke="currentColor" fill="none"/>${d.mapa.map(([x, y], i) => `<g transform="translate(${25 + 490 * x} ${170 - 150 * y})"><circle r="6" fill="var(--verde)" opacity=".7"><title>${i + 1} · ${fmt(x)} / ${fmt(y)}</title></circle><text x="8" y="3" font-size="10" fill="currentColor">${i + 1}</text></g>`).join("")}</svg></section>`;
    }
    function ficha(d) {
        const lista = Array.isArray(d)
            ? d
            : (d.marcas ?? d.proposições ?? d.pistas ?? []);
        const escalar = Object.fromEntries(Object.entries(d).filter(([k, v]) => /^[A-Z]{3}$/.test(k) ||
            (typeof v === "number" && k !== "intensidade")));
        const linhas = lista
            .filter((z) => z && typeof z === "object" && !Array.isArray(z))
            .map((z) => [
            traduzir(z.tipo),
            z.excerto,
            (z.estado && traduzir(z.estado)) ??
                z.fundamento ??
                L("Rever no contexto", "Check context"),
            z.reformulação ?? z.evidências?.[0]?.fonte,
        ]);
        const etiquetas = [
            d.modo && traduzir(d.modo),
            d.valência && traduzir(d.valência),
            d.leitura && traduzir(d.leitura),
            d.alternativa,
            d.origem && traduzir(d.origem),
            d.expressões?.map(traduzir).join(" · "),
        ].filter(Boolean);
        const resumo = Object.keys(escalar).length ? numeros(escalar) : "";
        return (resumo +
            (linhas.length
                ? tabela([
                    L("Categoria", "Category"),
                    L("Excerto", "Excerpt"),
                    L("Interpretação", "Interpretation"),
                    L("Reformulação ou fonte", "Rephrasing or source"),
                ], linhas)
                : Array.isArray(d)
                    ? L("<p>Sem indícios nas regras aplicadas.</p>", "<p>No matches for the selected rules.</p>")
                    : "") +
            etiquetas.map((t) => "<p>" + esc(t) + "</p>").join("") +
            L("<details><summary>Dados e fundamentação</summary>", "<details><summary>Data and rationale (Portuguese)</summary>") +
            json(d) +
            "</details>");
    }
    let ultimo = null;
    function destacar(texto, obj) {
        const pistas = [];
        function obter(x) {
            if (Array.isArray(x))
                x.forEach(obter);
            else if (x && typeof x === "object")
                for (const [k, v] of Object.entries(x)) {
                    if (k === "excerto" && typeof v === "string" && v !== texto)
                        pistas.push(v);
                    else if (k !== "evidências")
                        obter(v);
                }
        }
        obter(obj);
        let pos = 0, saida = "";
        for (const [i, v] of pistas
            .map((x) => [texto.indexOf(x), x])
            .sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)) {
            if (i >= pos) {
                saida += esc(texto.slice(pos, i)) + "<mark>" + esc(v) + "</mark>";
                pos = i + v.length;
            }
        }
        return saida + esc(texto.slice(pos));
    }
    function exemplo(comp, selecao) {
        const pergunta = comp
            ? L("Escolha dois comentários da conversa para comparar os indicadores.", "Choose two comments from the discussion to compare their scores.")
            : L("Selecione um programa para explorar os resultados desta conversa.", "Select a programme to explore the findings for this discussion.");
        const selecionar = (id, i) => `<label>${L("Comentário ", "Comment ")}${id.endsWith("A") ? "A" : "B"}<select id="${id}">${opcoes(biblioteca.map((v, k) => k + 1 + " · " + v.texto), i)}</select></label>`;
        raiz.innerHTML =
            titulo(comp
                ? L("Comparador de argumentos", "Argument comparison")
                : L("Analisador de comentários", "Comment analyser"), pergunta) +
                `<section class="cartao amostra">
    <div class="entre"><span class="etiqueta">${L("Exemplo · 12 comentários", "Example · 12 comments")}</span>${comp ? "" : `<select aria-label="${L("Programa", "Programme")}" id="ficha">${opcoes(nomes, selecao ? selecao - 1 : 3)}</select>`}</div>
    ${comp ? `<div class="dupla">${selecionar("escolhaA", 0)}${selecionar("escolhaB", 1)}</div>` : ""}
    <div id="leitura" aria-live="polite"></div></section>
    <div class="local-analise"><h2>${L("Os seus próprios textos", "Your own texts")}</h2><p>${L("Para analisar ou comparar outros comentários, abra o laboratório no computador com", "To analyse or compare other comments, start the lab on your computer with")} <code>iniciar.cmd</code>.</p>
    <a class="botao primario" href="http://127.0.0.1:8765/#${comp ? "comparar" : "analisar"}">${L("Abrir laboratório local", "Open local lab")} ${seta}</a></div>`;
        function preencher() {
            const indice = comp ? 0 : +valor("ficha");
            const [ex, pt, en] = leituras[indice];
            const lista = comp ? [+valor("escolhaA"), +valor("escolhaB")] : [ex];
            $("leitura").innerHTML =
                `<div class="${comp ? "dupla" : ""}">${lista.map((i) => `<blockquote lang="pt-PT">${esc(biblioteca[i].texto)}</blockquote>`).join("")}</div>${comp
                    ? tabela([
                        L("Comentário", "Comment"),
                        "IRA",
                        "ISF",
                        "ICL",
                        "ITD",
                        L("Valência", "Valence"),
                    ], lista.map((i) => {
                        const a = biblioteca[i];
                        return [
                            i + 1,
                            a.IRA,
                            a.ISF,
                            a.ICL,
                            a.ITD,
                            traduzir(a.emocao),
                        ];
                    }))
                    : `<p>${esc(L(pt, en))}</p>`}<div class="linha espaco">${link(comp ? 3 : 2, comp ? L("Explorar métricas", "Explore metrics") : L("Comparar comentários", "Compare comments"))}${link(7)}</div>`;
        }
        for (const id of comp ? ["escolhaA", "escolhaB"] : ["ficha"])
            $(id).onchange = preencher;
        preencher();
    }
    function analisador(comp, selecao) {
        if (!local)
            return exemplo(comp, selecao);
        raiz.innerHTML = titulo(comp
            ? L("Comparador de argumentos", "Argument comparison")
            : L("Analisador de comentários", "Comment analyser"), comp
            ? L("Compare propriedades observáveis de dois ou mais argumentos.", "Compare the properties of two or more arguments in Portuguese.")
            : L("Introduza uma intervenção por linha ou carregue um conjunto de dados.", "Enter one comment in Portuguese per line or upload a dataset."));
        raiz.innerHTML += `<div class="cartao"><div class="entre"><h2>${L("Discussão", "Discussion")}</h2>${bot("amostra", L("Carregar exemplo sintético", "Load example"))}</div><label>${L("Comentários", "Comments")}<textarea id="texto" rows="5" placeholder="${L("Escreva ou cole o texto…", "Type or paste text…")}"></textarea></label><div class="dupla"><label>${L("Importar CSV, JSON ou TXT", "Import CSV, JSON or TXT")}<input id="ficheiro" type="file" accept=".json,.csv,.txt"></label><label>${L("Representação da rede", "Network representation")}<select id="modelo"><option>tf-idf</option><option value="frequência">${L("frequência", "frequency")}</option>${ollama ? `<option value="ollama">${L("Vetores locais", "Local embeddings")}</option>` : ""}</select></label></div><p class="nota" id="origem">${L("Um ficheiro selecionado substitui as linhas. Remova dados pessoais antes de analisar.", "A selected file replaces the text above. Remove personal data before analysis.")}</p><details id="contextos"><summary>${L("Contexto e fontes locais", "Context and local sources")}</summary><label>${L("Intervenção anterior", "Previous comment")}<textarea id="contexto"></textarea></label><label>${L("Documentos em JSON com fonte, data e texto", "JSON documents with fonte, data and texto fields")}<textarea id="docs" placeholder="[]"></textarea></label><label>${L("Adicionar documento TXT", "Add a TXT document")}<input type="file" id="fonte" accept=".txt"></label></details>
${comp ? "" : `<details ${selecao ? "open" : ""}><summary>${L("Programas a executar", "Select programmes")}</summary><div class="dupla">${nomes.map((n, i) => `<label><input class="programa" type="checkbox" value="${i + 1}" ${!selecao || selecao === i + 1 ? "checked" : ""}> ${n}</label>`).join("")}</div>${bot("todos", L("Selecionar todos", "Select all"))}</details>`}
<div class="linha">${bot("executar", comp ? L("Comparar", "Compare") : L("Analisar", "Analyse"), true)}${bot("limpar", L("Limpar", "Clear"))}</div></div><div class="grid espaco" id="res" aria-live="polite"></div>`;
        let amostra = sessao.amostra ?? null;
        clique("amostra", async () => {
            amostra = sessao.amostra = await (await fetch("/exemplo.json")).json();
            campo("texto").value = amostra.comentarios
                .map((x) => x.texto)
                .join("\n");
            campo("ficheiro").value = "";
            campo("docs").value = JSON.stringify(amostra.documentos, (k, v) => (k === "versao" ? undefined : v), 2);
            $("origem").textContent = L("Amostra sintética com datas e respostas. Ao editar o texto, passam a usar-se apenas as linhas.", "Sample with dates and replies. Editing the text switches to plain lines.");
        });
        $("texto").oninput = () => {
            amostra = sessao.amostra = null;
            $("origem").textContent = L("Modo manual. Um ficheiro terá prioridade.", "Manual entry. A selected file takes precedence.");
        };
        $("ficheiro").onchange = () => {
            amostra = sessao.amostra = null;
            $("origem").textContent = L("Ficheiro selecionado. Os documentos manuais têm prioridade se preenchidos.", "File selected. Documents entered manually take precedence.");
        };
        $("fonte").onchange = () => proteger(async () => {
            const v = JSON.parse(valor("docs") || "[]");
            v.push({
                fonte: campo("fonte").files?.[0]?.name,
                texto: await ficheiro("fonte"),
            });
            campo("docs").value = JSON.stringify(v, null, 2);
        });
        if (!comp)
            clique("todos", () => document
                .querySelectorAll(".programa")
                .forEach((c) => (c.checked = true)));
        clique("limpar", () => {
            ultimo = null;
            sessao = {};
            analisador(comp, 0);
        });
        clique("executar", async () => {
            const f = campo("ficheiro").files?.[0];
            const programas = comp
                ? [2, 3, 4, 6, 7, 8, 9, 12]
                : Array.from(document.querySelectorAll(".programa:checked"), (e) => +e.value);
            if (!programas.length)
                throw Error(L("Selecione um programa.", "Select a programme."));
            const p = f
                ? {
                    ficheiro: await ficheiro("ficheiro"),
                    formato: f.name.split(".").at(-1)?.toLowerCase(),
                }
                : {
                    comentarios: amostra?.comentarios ??
                        valor("texto")
                            .split("\n")
                            .filter((t) => t.trim()),
                };
            if (valor("docs"))
                p.documentos = JSON.parse(valor("docs")).map((d, i) => {
                    const original = amostra?.documentos?.[i];
                    return original &&
                        original.fonte === d.fonte &&
                        original.texto === d.texto &&
                        original.data === d.data
                        ? original
                        : d;
                });
            if (valor("contexto"))
                p.contexto = valor("contexto");
            const atual = sessao;
            $("res").innerHTML = "";
            sessao.analise = undefined;
            const x = await pedido("analisar", {
                ...p,
                programas,
                modelo: valor("modelo"),
            });
            if (atual !== sessao)
                return;
            if (comp && x.textos.length < 2)
                throw Error(L("Introduza pelo menos dois argumentos.", "Enter at least two arguments."));
            ultimo = sessao.analise = x;
            resultados(x);
        });
        if (sessao.analise)
            resultados(sessao.analise);
        function resultados(x) {
            const programas = Object.keys(x.programas).map(Number);
            const r = (i) => x.programas[i]?.resultado;
            const linhas = x.textos.map((t, i) => [
                i + 1,
                t,
                r(2)?.[i].IRA,
                r(4)?.[i].ISF,
                r(7)?.internas[i].ICD,
                r(9)?.[i].ICL,
                r(8)?.textos[i].ITD,
                r(3)?.[i].length,
                r(6) ? traduzir(r(6)[i].valência) : null,
            ]);
            $("res").innerHTML =
                `<div class="cartao"><div class="entre"><h2>${L("Resultados · ", "Results · ")}${esc(x.modelo === "frequência" ? L("frequência", "frequency") : x.modelo === "ollama" ? L("Vetores locais", "Local embeddings") : x.modelo)}</h2><div class="linha">${link(3, L("Explorar pesos", "Explore weights"))}${bot("exportar", L("Exportar JSON", "Export JSON"))}</div></div><p>${esc(traduzir(x.aviso))}</p>${comp ? tabela([L("N.º", "No."), L("Texto", "Text"), "IRA", "ISF", L("ICD interno", "Internal ICD"), "ICL", "ITD", L("Indícios de falácia", "Possible fallacies"), L("Valência", "Valence")], linhas) : ""}${r(7) && r(7).pares.length
                    ? tabela([
                        "A",
                        "B",
                        L("Relação", "Relationship"),
                        L("Cosseno", "Cosine"),
                        L("Incerteza", "Uncertainty"),
                    ], r(7)
                        .pares.slice(0, 100)
                        .map((a) => [
                        a.origem,
                        a.destino,
                        traduzir(a.relação),
                        a.cosseno,
                        traduzir(a.incerteza),
                    ]))
                    : ""}</div>${r(6) || r(8) || r(1) ? `<section class="cartao"><h2>${L("Evolução por intervenção · ordem desde zero", "Change by comment · starting at zero")}</h2>${curvas([r(6)?.map((a) => a.intensidade), r(8)?.textos.map((a) => a.ITD) ?? r(1)?.evolução.map((a) => a.intensidade)].filter(Boolean), [...(r(6) ? [L("Expressão emocional", "Emotional expression")] : []), ...(r(8) || r(1) ? [L("Toxicidade", "Toxicity")] : [])])}</section>` : ""}${r(5) && x.textos.length > 1 && Math.max(...r(5).grupos) <= 12 ? grafico("D", L("Rede de intervenções", "Comment network")) : ""}${r(5) && x.textos.length > 1 ? mapa(r(5)) : ""}<div>${programas
                    .map((i) => `<details ${programas.length === 1 ? "open" : ""}><summary>${i} · ${nomes[i - 1]}</summary><p>${esc(traduzir(x.programas[i].limite))}</p>${Array.isArray(r(i)) || i === 8
                    ? x.textos
                        .map((t, j) => {
                        const d = (i === 8 ? r(8).textos : r(i))[j];
                        return `<blockquote>${j + 1} · ${destacar(t, d)}</blockquote>${ficha(d)}`;
                    })
                        .join("") +
                        (i === 8 ? ficha({ ...r(8), textos: undefined }) : "")
                    : ficha(r(i))}</details>`)
                    .join("")}</div>`;
            clique("exportar", () => guardar(x, "analise"));
            if ($("gD")) {
                const u = new Social.Universo({
                    agentes: x.textos.length,
                    grupos: 1,
                    grau: 0,
                });
                u.grupos = r(5).grupos.map((v) => v - 1);
                u.p.grupos = Math.max(...r(5).grupos);
                u.ligacoes = r(5).ligações;
                u.estado.fill(0);
                u.x.fill(0.5);
                for (const [i, j] of u.ligacoes) {
                    u.vizinhos[i].push(j);
                    u.vizinhos[j].push(i);
                }
                grafo("D", u, true);
            }
        }
    }
    const metadados = {
        IRA: [
            "Rigor argumentativo",
            "estrutura sustentação relevância consistência rastreabilidade precisão inferência incerteza",
            2,
            "Marcadores discursivos não demonstram validade.",
        ],
        ISF: [
            "Sustentação factual",
            "apoio_documental",
            4,
            "Apoio local médio de proposições decidíveis. A ausência de fonte é indefinida.",
        ],
        ICD: [
            "Coerência discursiva",
            "compatibilidade",
            7,
            "Fração compatível dos pares decidíveis. Rever pressupostos temporais.",
        ],
        ITD: [
            "Toxicidade discursiva",
            "densidade gravidade",
            8,
            "Número de classes saturado a três e indicador de classe grave.",
        ],
        ICL: [
            "Complexidade linguística",
            "diversidade entropia extensão",
            9,
            "Tipos por palavra, entropia relativa e comprimento saturado a 30.",
        ],
        IPD: [
            "Polarização discursiva",
            "modularidade_positiva distância_entre_grupos",
            5,
            "Modularidade truncada e distância entre grupos. Sensível à topologia.",
        ],
        ICC: [
            "Convergência coletiva",
            "afinidade_sucessiva afinidade_global",
            10,
            "Cossenos adjacentes e de todos os pares. Repetir não implica concordar.",
        ],
        IPA: [
            "Padrões de automatização",
            "regularidade sincronização duplicação proximidade",
            11,
            "Intervalos, coincidências em dois segundos, duplicados e cosseno. Sem calibração.",
        ],
        IDA: [
            "Diversidade argumentativa",
            "distância_média entropia_de_grupos",
            5,
            "Distância lexical e entropia relativa dos grupos.",
        ],
        IED: [
            "Escalada discursiva",
            "aumento_médio frequência_de_subida",
            8,
            "Incremento positivo médio e fração de transições ascendentes.",
        ],
    };
    function metricas() {
        const ks = Object.keys(metadados);
        raiz.innerHTML =
            titulo(L("Laboratório matemático", "Mathematics lab"), L("Índices experimentais · componentes entre 0 e 1 · pesos não negativos.", "Experimental indices · components between 0 and 1 · non-negative weights.")) +
                `<div class="grid"><div class="linha"><select id="met" aria-label="${L("Índice", "Index")}">${opcoes(ks.map((k) => k + " · " + traduzir(metadados[k][0])))}</select><select id="ag" aria-label="${L("Agregação", "Aggregation")}"><option>${L("Aritmética", "Arithmetic")}</option><option>${L("Geométrica", "Geometric")}</option></select>${bot("repor", L("Repor", "Reset"))}</div><div class="dupla"><section class="cartao" id="var"></section><section class="cartao" id="calc"></section></div></div>`;
        function criar() {
            const k = ks[+valor("met")], [nome, vars, prog, lim] = metadados[k], vs = vars.split(" ").map((t) => t.replaceAll("_", " "));
            const a = ultimo?.programas[prog]?.resultado, b = Array.isArray(a) ? a[0] : k === "ITD" ? a?.textos[0] : a, real = b?.["componentes_" + k];
            $("var").innerHTML =
                `<h2>${traduzir(nome)}</h2><p>${real ? L("Última análise · primeiro resultado", "Last analysis · first result") : L("Exemplo numérico editável", "Adjustable example")}${L(" · Desmarque dimensões inaplicáveis.", " · Uncheck dimensions that do not apply.")}</p>${vs
                    .map((v, i) => {
                    const n = real ? real[v] : ((i % 4) + 1) / 5;
                    return `<div class="dupla"><label><input type="checkbox" id="c${i}" ${n == null ? "" : "checked"}> ${traduzir(v)}<output id="vx${i}"></output><input id="x${i}" type="range" min="0" max="1" step=".001" value="${n ?? 0}"></label><label>${L("Peso ", "Weight ")}${i + 1}<output id="vw${i}"></output><input id="w${i}" type="range" min="0" max="5" step=".1" value="1"></label></div>`;
                })
                    .join("")}<p>${traduzir(lim)}</p>${link(7, L("Referências e fórmulas", "References and formulae"))}`;
            function calcular() {
                const geo = +$("ag").selectedIndex;
                const x = vs.map((_, i) => +valor("x" + i)), w = vs.map((_, i) => (campo("c" + i).checked ? +valor("w" + i) : 0));
                vs.forEach((_, i) => {
                    $("vx" + i).textContent = fmt(x[i]);
                    $("vw" + i).textContent = fmt(w[i]);
                });
                function soma(v, p) {
                    const d = p.reduce((a, b) => a + b, 0);
                    if (!d)
                        return null;
                    return geo
                        ? v.reduce((s, n, i) => s * n ** (p[i] / d), 1)
                        : v.reduce((s, n, i) => s + n * p[i], 0) / d;
                }
                const val = soma(x, w), base = soma(x, w.map((_, i) => +campo("c" + i).checked)), j = w.findIndex((n) => n > 0);
                const ys = Array.from({ length: 51 }, (_, i) => soma(x.map((v, h) => (h === j ? i / 50 : v)), w) ?? 0);
                const dist = Array(10).fill(0);
                ys.forEach((y) => dist[Math.min(9, Math.floor(y * 10))]++);
                $("calc").innerHTML =
                    `<span class="etiqueta">${L("Sem validação externa", "No external validation")}</span>${numeros({ [k]: val, "Pesos iguais": base, Diferença: val != null && base != null ? val - base : null })}<div class="formula">${k} = ${geo ? "∏ xᵢ ^ (wᵢ / Σwᵢ)" : "Σ(wᵢ xᵢ) / Σwᵢ"}<br>Σwᵢ = ${fmt(w.reduce((a, b) => a + b, 0))}</div>${j < 0 ? L("Sem dimensões ativas.", "No active dimensions.") : `<h3>${L("Sensibilidade a ", "Sensitivity to ")}${traduzir(vs[j])}</h3><p class="nota">${L("51 valores de 0 a 1, por passos de 0,02. Restantes componentes fixas.", "51 values from 0 to 1 in steps of 0.02. Other components stay fixed.")}</p>${curvas([ys], [k])}<h3>${L("Distribuição do índice", "Index distribution")}</h3>${barras(dist).replace("Opinião simulada", k)}`}`;
            }
            $("var").oninput = calcular;
            $("ag").onchange = calcular;
            calcular();
        }
        $("met").onchange = criar;
        clique("repor", () => {
            $("ag").selectedIndex = 0;
            criar();
        });
        criar();
    }
    const historico = [];
    function investigar() {
        const params = chaves.filter((k) => !Social.limites[k]);
        raiz.innerHTML =
            titulo(L("Laboratório de investigação", "Research lab"), L("Varie dois parâmetros em cinco níveis por eixo. Cada célula reutiliza a mesma sequência de sementes.", "Vary two parameters across five levels per axis. Each cell uses the same sequence of seeds.")) +
                `<div class="grid"><section class="cartao"><h2>${L("Simulações de Monte Carlo", "Monte Carlo simulations")}</h2><div class="tripla"><label>${L("Cenário", "Scenario")}${lista("caso", 0)}</label><label>${L("Indicador", "Measure")}<select id="medida">${opcoes(mNomes.map(traduzir))}</select></label><label>${L("Repetições por célula", "Runs per cell")}<input id="rep" type="number" min="1" max="30" value="10"></label>${[
                    "x",
                    "y",
                ]
                    .map((id, i) => `<label>${L("Eixo ", "Axis ")}${id.toUpperCase()}<select id="${id}">${opcoes(params.map((k) => traduzir(rotulos[k])), params.indexOf(i ? "abertura" : "homofilia"))}</select></label>`)
                    .join("")}<label>${L("Semente inicial", "Initial seed")}<input id="seed" type="number" value="42"></label></div><div class="linha">${bot("ensaio", L("Executar grelha", "Run grid"), true)}${bot("repetir", L("Repetir cenário sem grelha", "Repeat scenario without grid"))}<span role="status" id="progresso"></span></div></section>${local ? `<section class="cartao"><h2>${L("Classificação de ataques verbais", "Verbal attack classification")}</h2><div class="linha"><select aria-label="${L("Conjunto sintético", "Synthetic dataset")}" id="corpus"><option value="completo">${L("36 exemplos sintéticos", "36 synthetic examples")}</option><option value="direto">${L("24 exemplos sintéticos", "24 synthetic examples")}</option></select>${bot("ml", L("Comparar seis métodos", "Compare six methods"))}</div></section>` : ""}<section class="cartao"><div class="entre"><h2>${L("Execuções desta sessão", "Runs in this session")}</h2><select aria-label="${L("Histórico", "History")}" id="historial"></select></div><div id="estudo"></div></section></div>`;
        function mostrar(i) {
            $("historial").innerHTML = opcoes(historico.map((v, j) => j +
                1 +
                " · " +
                (v.cfg.ml
                    ? L("Classificação", "Classification") +
                        " · " +
                        (v.cfg.corpus === "direto" ? 24 : 36)
                    : casos()[v.cfg.cenario] +
                        " · " +
                        traduzir(mNomes[v.cfg.medida]))), i);
            const v = historico[i];
            if (!v) {
                $("estudo").textContent = L("Ainda não há resultados.", "No results yet.");
                return;
            }
            let s = "";
            if (v.ml) {
                s =
                    `<p>${esc(L(v.ml.aviso, "Synthetic verbal attacks. Rows are true classes, columns are predictions. Absence comes first, then presence."))}</p>` +
                        tabela([
                            L("Método", "Method"),
                            "F1",
                            "Macro-F1",
                            "MCC",
                            L("Exatidão", "Accuracy"),
                            "ms",
                            L("Matriz", "Matrix"),
                        ], v.ml.resultados.map((x) => [
                            traduzir(x.modelo),
                            x.F1,
                            x.macro_F1,
                            x.Matthews,
                            x.exatidão,
                            x.ms,
                            JSON.stringify(x.matriz),
                        ]));
            }
            else if (v.cells.length === 1) {
                const a = v.cells[0];
                s =
                    numeros({
                        Média: a.media,
                        "IC 95% inferior": a.intervalo?.[0],
                        Superior: a.intervalo?.[1],
                    }) +
                        tabela([
                            "Semente",
                            L("Valor", "Value"),
                            L("Consenso (t)", "Consensus (t)"),
                            L("5 passos estáveis", "5 stable steps"),
                            L("Maior salto", "Largest change"),
                        ], a.dados.map((d) => [
                            d.semente,
                            d.valor,
                            d.consenso,
                            d.estabilidade ? L("Sim", "Yes") : L("Não", "No"),
                            d.salto,
                        ]));
            }
            else {
                const max = Math.max(0.001, ...v.cells.map((c) => c.media));
                s = `<p>${traduzir(rotulos[v.x])} → · ${traduzir(rotulos[v.y])}${L(" ↓ · Média por célula", " ↓ · Mean per cell")}</p><div class="scroll"><table class="heat"><tr><th>Y / X</th>${v.niveis.map((d) => `<th>${fmt(d)}</th>`).join("")}</tr>${v.niveis
                    .map((d, j) => `<tr><th>${fmt(d)}</th>${v.cells
                    .slice(j * 5, j * 5 + 5)
                    .map((a) => `<td style="background:hsl(163 56% ${96 - (45 * a.media) / max}%)" title="${L("IC 95% · ", "95% CI · ")}${a.intervalo?.map(fmt).join(L(" a ", " to ")) ?? L("indisponível", "unavailable")}">${fmt(a.media)}</td>`)
                    .join("")}</tr>`)
                    .join("")}</table></div>`;
            }
            $("estudo").innerHTML =
                s +
                    `<p>${fmt(v.ms)}${L(" ms · Intervalos por reamostragem apenas com pelo menos dez repetições da simulação.", " ms · Bootstrap intervals require at least ten runs of the simulation.")}</p><div class="linha espaco">${bot("exp", L("Exportar resultados", "Export results"))}${bot("repro", L("Reproduzir", "Reproduce"))}</div>`;
            clique("exp", () => guardar(v, "experiencia"));
            clique("repro", () => executar(v.cfg));
        }
        async function executar(cfg) {
            const { ml, corpus, semente, cenario, medida, x, y, n, grelha } = cfg;
            const t = performance.now(), niveis = [0, 0.25, 0.5, 0.75, 1], cells = [];
            const progresso = $("progresso");
            const evento = { cfg, x, y, niveis };
            if (ml) {
                progresso.textContent = L("A treinar…", "Training…");
                evento.ml = await pedido("avaliar", { corpus, semente });
                evento.nome = L("Classificação · ", "Classification · ") + corpus;
            }
            else {
                if (x === y && grelha)
                    throw Error(L("Escolha dois parâmetros diferentes.", "Choose two different parameters."));
                if (!Number.isInteger(n) || n < 1 || n > 30)
                    throw Error(L("Use 1 a 30 repetições.", "Use 1 to 30 repetitions."));
                for (let j = 0; j < (grelha ? 25 : 1); j++) {
                    progresso.textContent =
                        L("A executar · ", "Running · ") +
                            (j + 1) +
                            (grelha ? " / 25" : "");
                    await new Promise((r) => setTimeout(r, 1));
                    const p = Social.configurar({
                        ...caso(cenario),
                        semente,
                        ...(grelha
                            ? { [x]: niveis[j % 5], [y]: niveis[Math.floor(j / 5)] }
                            : {}),
                    });
                    cells.push(Social.repetir(p, n, medidas[medida]));
                }
                evento.cells = cells;
                evento.nome = casos()[cenario] + " · " + traduzir(mNomes[medida]);
            }
            evento.ms = performance.now() - t;
            historico.push(evento);
            if (historico.length > 20)
                historico.shift();
            progresso.textContent = L("Concluído", "Complete");
            if (progresso.isConnected)
                mostrar(historico.length - 1);
        }
        const cfg = (grelha) => ({
            grelha,
            n: +valor("rep"),
            semente: +valor("seed"),
            cenario: +valor("caso"),
            medida: +valor("medida"),
            x: params[+valor("x")],
            y: params[+valor("y")],
        });
        clique("ensaio", () => executar(cfg(true)));
        clique("repetir", () => executar(cfg(false)));
        if (local)
            clique("ml", () => executar({
                ml: true,
                corpus: valor("corpus"),
                semente: +valor("seed"),
            }));
        $("historial").onchange = () => mostrar(+valor("historial"));
        mostrar(historico.length - 1);
    }
    function documentacao() {
        raiz.innerHTML =
            titulo(L("Métodos e limites", "Methods and limitations"), L("O que os indicadores permitem concluir.", "What the indicators tell us.")) +
                `<div class="grid"><section class="cartao"><h2>${L("O que medimos", "What we measure")}</h2><p>${L("Os doze programas usam regras de português, frequências, TF-IDF e grafos de intervenções. A simulação usa agentes artificiais. Nenhum índice tem validação externa. Os resultados exigem revisão humana.", "The twelve programmes use Portuguese language rules, word frequencies, TF-IDF and comment graphs. Simulations use artificial agents. The indices have not been independently validated. Human review is essential.")}</p>${local ? `<div class="linha">${["documentacao/MANUAL.md", "ESTADO_PROJETO.md", "investigacao/METRICAS.md", "investigacao/SIMULACAO.md", "ETICA.md"].map((arq, i) => `<a href="/${arq}" class="botao" target="_blank" rel="noopener">${[L("Manual", "Guide"), L("Estado", "Status"), L("Métricas", "Metrics"), L("Simulação", "Simulation"), L("Ética", "Ethics")][i]}</a>`).join("")}</div>` : ""}</section><div class="cartao"><h2>${L("Referências e fichas", "References and research notes")}</h2>${nomes.map((n, i) => `<p>${i + 1} · ${local ? `<a target="_blank" rel="noopener" href="/fichas/${i + 1}.md">${n}</a>` : n}</p>`).join("")}<p><a href="https://github.com/CMiguel06/algoritmo-social" target="_blank" rel="noopener">GitHub</a> · <a href="https://www.jasss.org/5/3/2.html">${L("Confiança limitada", "Bounded confidence")}</a> · <a href="https://aclanthology.org/J19-4006/">${L("Análise argumentativa", "Argument analysis")}</a> · <a href="https://arxiv.org/abs/0710.3256">${L("Dinâmica social", "Social dynamics")}</a></p></div></div>`;
    }
    function navegar() {
        desmontar?.();
        desmontar = undefined;
        fechar();
        clearInterval(tempo);
        tempo = 0;
        observadores.forEach((o) => o.disconnect());
        observadores = [];
        const [nome, num] = location.hash.slice(1).split("/");
        pagina = Math.max(0, ids.indexOf(nome));
        document.body.classList.toggle("inicio", pagina === 0);
        menu
            .querySelectorAll("a")
            .forEach((a) => a.hash === "#" + ids[pagina]
            ? a.setAttribute("aria-current", "page")
            : a.removeAttribute("aria-current"));
        $("erro").textContent = "";
        document.title = pagina
            ? areas[pagina] + " · Algoritmo Social"
            : "Algoritmo Social";
        const a = Number(num);
        [
            () => simulador(true),
            () => analisador(false, Number.isInteger(a) && a > 0 && a <= 12 ? a : 0),
            () => analisador(true, 0),
            metricas,
            () => simulador(false),
            universos,
            investigar,
            documentacao,
        ][pagina]();
        window.scrollTo(0, 0);
    }
    async function iniciar() {
        ingles = lerPreferencia("idioma") === "en";
        document.body.classList.toggle("escuro", lerPreferencia("tema") === "escuro");
        cabecalho();
        $("idioma").onchange = () => {
            ingles = valor("idioma") === "en";
            memorizar("idioma", valor("idioma"));
            const y = scrollY, continuar = sessao.ativo;
            const campos = Array.from(raiz.querySelectorAll("input,textarea,select"), (el) => ({
                id: el.id,
                type: el.type,
                value: el.value,
                selected: el instanceof HTMLSelectElement ? el.selectedIndex : null,
                files: el instanceof HTMLInputElement ? el.files : null,
                checked: el instanceof HTMLInputElement && el.checked,
            }));
            const paineis = Array.from(raiz.querySelectorAll("details"), (x) => x.open);
            const parada = $("movimento")?.dataset.pausa;
            cabecalho();
            navegar();
            // Conservar o texto original, os ficheiros e os parâmetros ao mudar de idioma.
            let indice = 0;
            for (const ant of campos) {
                const novo = ant.id
                    ? campo(ant.id)
                    : raiz.querySelectorAll(".programa")[indice++];
                if (!novo)
                    continue;
                if (ant.selected !== null) {
                    $(ant.id).selectedIndex = ant.selected;
                    if ([
                        "met",
                        "medida",
                        "ficha",
                        "escolhaA",
                        "escolhaB",
                        "historial",
                    ].includes(ant.id))
                        novo.dispatchEvent(new Event("change"));
                }
                else if (ant.type === "file")
                    novo.files = ant.files;
                else if (ant.type === "checkbox")
                    novo.checked = ant.checked;
                else
                    novo.value = ant.value;
                if (["fA", "fB", "fD"].includes(ant.id))
                    novo.dispatchEvent(new Event("change"));
                if (ant.type === "range")
                    novo.dispatchEvent(new Event("input", { bubbles: true }));
            }
            raiz
                .querySelectorAll("details")
                .forEach((el, i) => (el.open = paineis[i] ?? false));
            if (continuar)
                $("play")?.click();
            if (parada && parada !== $("movimento")?.dataset.pausa)
                $("movimento").click();
            window.scrollTo(0, y);
        };
        if (location.protocol !== "file:" &&
            ["localhost", "127.0.0.1"].includes(location.hostname))
            try {
                const dados = await (await fetch("/api")).json();
                local = Array.isArray(dados.programas);
                ollama = dados.ollama === true;
            }
            catch { }
        window.onhashchange = () => {
            sessao = {};
            navegar();
        };
        navegar();
    }
    void iniciar();
}
if (typeof document !== "undefined")
    iniciarLaboratorio();
