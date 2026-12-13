function iniciarLaboratorio() {
  type C = Social.Config;
  type K = Social.Chave;
  type U = Social.Universo;
  type M = Social.Medida;
  type Dados = Record<string, any>;
  let ingles = false;
  let desmontar: (() => void) | undefined;
  function lerPreferencia(k: string) {
    try {
      return localStorage.getItem("social." + k);
    } catch {
      return null;
    }
  }
  function memorizar(k: string, v: string) {
    try {
      localStorage.setItem("social." + k, v);
    } catch {}
  }
  const L = (pt: string, en: string) => (ingles ? en : pt);
  const traduzir = (t: string) =>
    ingles && Object.hasOwn(termosEN, t) ? termosEN[t] : t;
  const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const campo = (id: string) => $<HTMLInputElement>(id);
  const valor = (id: string) => campo(id).value;
  const clique = (id: string, f: () => unknown) =>
    ($(id).onclick = () => proteger(f));
  const fmt = (x: unknown): string =>
    x == null
      ? "—"
      : typeof x === "number"
        ? x.toLocaleString(L("pt-PT", "en-GB"), { maximumFractionDigits: 3 })
        : String(x);
  const esc = (x: unknown) =>
    fmt(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  const json = (x: unknown) =>
    `<pre>${esc(JSON.stringify(x, (k, v) => (["versao", "versão", "edições"].includes(k) ? undefined : v), 2))}</pre>`;
  const guardar = (obj: unknown, nome = "resultado") => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }),
    );
    a.download = nome + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  async function proteger(f: () => unknown) {
    $("erro").textContent = "";
    try {
      await f();
    } catch (e) {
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
  let areas = areasPT,
    nomes = programasPT;
  const seta =
    '<svg class="seta" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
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
  document.querySelector<HTMLAnchorElement>(".marca")!.onclick = () => {
    if (location.hash === "#inicio")
      window.scrollTo({ top: 0, behavior: "instant" });
  };
  function fechar() {
    menu.classList.remove("aberto");
    $("alternar").setAttribute("aria-expanded", "false");
  }
  clique("alternar", () => {
    $("alternar").setAttribute(
      "aria-expanded",
      String(menu.classList.toggle("aberto")),
    );
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) {
      fechar();
      $("alternar").focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest("#alternar")) fechar();
  });
  function tema() {
    const escuro = document.body.classList.contains("escuro");
    $("tema").setAttribute(
      "aria-label",
      escuro
        ? L("Usar tema claro", "Use light mode")
        : L("Usar tema escuro", "Use dark mode"),
    );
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
    document.querySelector(".saltar")!.textContent = L(
      "Saltar para o conteúdo",
      "Skip to content",
    );
    menu.setAttribute(
      "aria-label",
      L("Áreas do laboratório", "Laboratory tools"),
    );
    menu.innerHTML = [1, 2, 4, 5, 3, 6, 7]
      .map((i) => `<a href="#${ids[i]}">${areas[i]}</a>`)
      .join("");
    tema();
  }
  const bot = (id: string, t: string, pri = false) =>
    `<button id="${id}" class="${pri ? "primario" : ""}">${t}</button>`;
  const opcoes = (v: string[], i = 0) =>
    v
      .map(
        (a, j) =>
          `<option value="${j}" ${i === j ? "selected" : ""}>${esc(a)}</option>`,
      )
      .join("");
  const link = (i: number, t = areas[i], pri = false) =>
    `<a class="botao ${pri ? "primario" : ""}" href="#${ids[i]}">${t}</a>`;
  const titulo = (
    a: string,
    b: string,
    c = "",
    d = L("Laboratório do Algoritmo Social", "Algoritmo Social Lab"),
  ) =>
    `<div class="titulo"><div><span class="rotulo">${d}</span><h1>${a}</h1><p>${b}</p></div><div class="linha">${c}</div></div>`;
  const numeros = (d: Dados) =>
    `<div class="indicadores">${Object.entries(d)
      .map(
        ([k, v]) =>
          `<div><span class="nota">${esc(k === "edições" ? L("Distância de Levenshtein", "Levenshtein distance") : traduzir(k))}</span><b class="numero">${esc(v)}</b></div>`,
      )
      .join("")}</div>`;
  const tabela = (cols: string[], rows: unknown[][]) =>
    `<div class="scroll"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  function curvas(series: number[][], leg: string[], max = 1) {
    const pal = ["var(--verde)", "var(--azul)", "#e87a47"];
    const n = Math.max(...series.map((s) => s.length));
    return `<svg class="grafico" role="img" aria-label="${esc(leg.join(", "))}" viewBox="0 0 360 152">${[0, 0.25, 0.5, 0.75, 1].map((y) => `<path stroke="var(--linha)" d="M37 ${130 - y * 116}h311"/><text x="0" y="${134 - y * 116}" font-size="11" fill="currentColor">${fmt(y * max)}</text>`).join("")}${series
      .map((s, i) => {
        const pts = s.map((v, j) => [
          37 + (311 * j) / Math.max(1, n - 1),
          130 - (v * 116) / max,
        ]);
        return (
          `<polyline points="${pts.join(" ")}" fill="none" stroke="${pal[i]}" stroke-width="2.5" stroke-dasharray="${i ? "5 3" : "none"}"/>` +
          pts
            .map(
              ([x, y], j) =>
                `<circle cx="${x}" cy="${y}" r="${n < 25 ? 3 : 1.6}" fill="${pal[i]}"><title>${leg[i]} · ${j} · ${fmt(s[j])}</title></circle>`,
            )
            .join("")
        );
      })
      .join(
        "",
      )}<text x="37" y="148" fill="currentColor" font-size="11">0</text><text x="348" y="148" text-anchor="end" fill="currentColor" font-size="11">${n - 1}</text></svg><div class="legenda">${leg.map((l, i) => `<span><i style="background:${pal[i]}"></i>${l}</span>`).join("")}</div>`;
  }
  const barras = (ns: number[]) =>
    `<div class="barras" role="img" aria-label="${L("Contagens por décimo: ", "Counts by decile: ")}${ns.join(", ")}">${ns.map((n, i) => `<span style="height:${(n * 100) / Math.max(...ns, 1)}%" title="${fmt(i / 10)} – ${fmt((i + 1) / 10)} · ${n}"></span>`).join("")}</div><div class="entre nota"><span>0</span>${L("Opinião simulada", "Simulated opinion")}<span>1</span></div>`;
  const grafico = (k: string, t: string) =>
    `<section class="grafo cartao"><div class="entre"><h2>${t}</h2><div class="linha"><select id="f${k}" aria-label="${L("Filtrar comunidade", "Filter community")}"></select>${bot("menos" + k, "−")}${bot("mais" + k, "+")}</div></div><canvas tabindex="0" aria-label="${L("Grafo interativo. Setas para selecionar nós, mais e menos para ampliar.", "Interactive graph. Arrow keys select nodes, plus and minus adjust zoom.")}" id="g${k}"></canvas><div class="legenda" id="l${k}"></div><div class="nota" id="n${k}" aria-live="off"></div></section>`;
  let observadores: ResizeObserver[] = [];
  function grafo(k: string, u: U, discurso = false) {
    const c = $<HTMLCanvasElement>("g" + k),
      ctx = c.getContext("2d")!,
      f = $<HTMLSelectElement>("f" + k);
    f.innerHTML = opcoes([
      L("Todos os grupos", "All groups"),
      ...Array.from(
        { length: u.p.grupos },
        (_, i) => L("Grupo ", "Group ") + (i + 1),
      ),
    ]);
    $("l" + k).innerHTML =
      cores
        .slice(0, u.p.grupos)
        .map(
          (cor, i) => `<span><i style="background:${cor}"></i>G${i + 1}</span>`,
        )
        .join("") +
      (discurso
        ? ""
        : L(
            "<span>◯ Alcançado · Raio ∝ opinião + constante</span>",
            "<span>◯ Reached · Radius ∝ opinion + constant</span>",
          ));
    let zoom = 1,
      dx = 0,
      dy = 0,
      sel = -1,
      arr: number[] | null = null,
      pontos: number[][] = [];
    function desenhar() {
      const w = c.clientWidth,
        h = c.clientHeight,
        ratio = devicePixelRatio || 1;
      c.width = w * ratio;
      c.height = h * ratio;
      ctx.scale(ratio, ratio);
      const vistos = Array<number>(u.p.grupos).fill(0),
        tot = vistos.map((_, g) => u.grupos.filter((j) => j === g).length);
      pontos = u.grupos.map((g, i) => {
        const j = vistos[g]++,
          a =
            (2 * Math.PI * g) / u.p.grupos +
            (u.p.grupos === 4 ? Math.PI / 4 : 0),
          b = j * 2.39996 + g,
          r = Math.sqrt((j + 0.2) / tot[g]),
          d = u.p.grupos === 1 ? 0 : 0.316,
          s =
            u.p.grupos === 1
              ? 0.4
              : Math.min(0.235, 0.52 / Math.sqrt(u.p.grupos));
        return [
          w * (0.5 + zoom * (d * Math.cos(a) + s * r * Math.cos(b))) + dx,
          h * (0.5 + zoom * (d * 0.94 * Math.sin(a) + s * r * Math.sin(b))) +
            dy,
        ];
      });
      const ver = (i: number) =>
        !Number(f.value) || u.grupos[i] === Number(f.value) - 1;
      ctx.lineWidth = 0.85;
      for (const [i, j] of u.ligacoes) {
        if (!ver(i) || !ver(j)) continue;
        const [x, y] = pontos[i],
          [a, b] = pontos[j];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          (x + a) / 2 + (y - b) * 0.09,
          (b + y) / 2 + (a - x) * 0.09,
          a,
          b,
        );
        ctx.strokeStyle =
          i === sel || j === sel
            ? "#ffffff"
            : u.grupos[i] === u.grupos[j]
              ? cores[u.grupos[i] % 12] + "78"
              : "#a1becc49";
        ctx.stroke();
      }
      pontos.forEach(([x, y], i) => {
        if (!ver(i)) return;
        const tam =
          Math.max(2, Math.min(7, 50 / Math.sqrt(pontos.length))) *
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
          ? L(
              "Selecione um nó ou use as setas. Arraste para deslocar.",
              "Select a node or use the arrow keys. Drag to pan.",
            )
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
    const ampliar = (v: number) => {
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
        sel = pontos.findIndex(
          ([x, y], i) =>
            (!+f.value || u.grupos[i] === +f.value - 1) &&
            Math.hypot(x - e.offsetX, y - e.offsetY) < 13,
        );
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
  let sessao: {
    rede?: U;
    dupla?: U[];
    amostra?: Dados | null;
    analise?: Dados;
    ativo?: boolean;
  } = {};
  let local = false,
    ollama = false;
  let tempo = 0;
  let pagina = 0;
  const casos = () =>
    Social.cenarios.map(
      ([n], i) => String.fromCharCode(i + 65) + " · " + traduzir(n),
    );
  const caso = (i: number) => ({ ...Social.base, ...Social.cenarios[i][1] });
  const rotulos: Record<K, string> = {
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
  const chaves = Object.keys(rotulos) as K[];
  const escolhas: Partial<Record<K, string[]>> = {
    modelo: Social.modelos,
    rede: Social.redes,
    difusao: Social.difusoes,
  };
  function controlos(id: string, p: C) {
    $(id).innerHTML = chaves
      .map((k) => {
        const v = escolhas[k],
          lim = Social.limites[k],
          el = id + k;
        return `<label>${traduzir(rotulos[k])}${v ? `<select id="${el}">${opcoes(v.map(traduzir), p[k])}</select>` : lim ? `<input type="number" id="${el}" value="${p[k]}" min="${lim[0]}" max="${lim[1]}">` : `<output id="o${el}">${fmt(p[k])}</output><input type="range" min="0" max="1" step=".01" id="${el}" value="${p[k]}">`}</label>`;
      })
      .join("");
    $(id).oninput = (e) => {
      const t = e.target as HTMLInputElement;
      if ($("o" + t.id)) $("o" + t.id).textContent = fmt(+t.value);
    };
  }
  function ler(id: string) {
    return Social.configurar(
      Object.fromEntries(
        chaves.map((k) => [k, valor(id + k) === "" ? NaN : +valor(id + k)]),
      ),
    );
  }
  const lista = (id: string, i: number) =>
    `<select aria-label="${L("Cenário", "Scenario")}${id === "caso" ? "" : " " + id.slice(-1)}" id="${id}">${opcoes(casos(), i)}</select>`;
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
  function simulador(inicio: boolean) {
    let u = sessao.rede ?? new Social.Universo(caso(0)),
      desenhar: () => void,
      ms = 0;
    if (inicio && !sessao.rede) for (let i = 0; i < 5; i++) u.passo();
    raiz.innerHTML =
      (inicio
        ? capa() +
          `<section class="limite secao" id="laboratorio" tabindex="-1"><div class="entre"><h2>${L("A rede em movimento", "The network in motion")}</h2>${link(5, L("Comparar universos", "Compare universes"))}</div>`
        : titulo(
            L("Simulador social", "Social simulator"),
            L(
              "Explore cenários sintéticos. Aplique as alterações para iniciar uma nova trajetória.",
              "Explore synthetic scenarios. Apply your settings to start a new run.",
            ),
            link(5, L("Comparar universos", "Compare universes")),
          )) +
      `<div class="grid"><div class="entre comando"><div class="linha">${lista("caso", 0)}${bot("play", inicio ? L("▶ Continuar", "▶ Resume") : L("▶ Iniciar", "▶ Start"), true)}${bot("passo", L("Avançar", "Step"))}${bot("zero", L("Reiniciar", "Reset"))}</div><div class="linha"><select id="vel" aria-label="${L("Velocidade", "Speed")}"><option value="900">${L("0,5×", "0.5×")}</option><option value="450" selected>1×</option><option value="150">3×</option><option value="50">9×</option></select>${inicio ? link(4, L("Parâmetros", "Settings")) : bot("exportar", L("Exportar", "Export"))}</div></div>
${inicio ? "" : `<details><summary>${L("Configuração da rede e dos agentes · 26 parâmetros", "Network and agent settings · 26 parameters")}</summary><div id="a" class="tripla"></div><div class="linha espaco">${bot("aplicar", L("Aplicar e reiniciar", "Apply and restart"), true)}${bot("gravar", L("Guardar configuração", "Save settings"))}<label>${L("Reproduzir JSON ", "Load JSON ")}<input id="abrir" type="file" accept=".json"></label></div></details>`}
<div class="painel">${grafico("A", L("Rede de agentes", "Agent network"))}<div class="cartao" id="resumo"></div></div><div class="cartao" id="indic"></div>
${inicio ? "" : `<div class="dupla"><div id="hist" class="cartao"></div><div id="grupos" class="cartao"></div></div>`}</div>${inicio ? "</section>" + atalhos() : ""}`;
    if (inicio) {
      desmontar = onda(
        $<HTMLCanvasElement>("onda"),
        $<HTMLButtonElement>("movimento"),
        ingles,
      );
      function descer(id: string) {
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
      const s = u.serie.at(-1)!;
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
          L(
            "<h2>Distribuição de opiniões</h2>",
            "<h2>Opinion distribution</h2>",
          ) + barras(s.distribuicao);
        $("grupos").innerHTML =
          L("<h2>Por comunidade</h2>", "<h2>By community</h2>") +
          comunidades(u);
      }
      if (s.iteracao === u.p.iteracoes) parar();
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
    function novo(p: C) {
      const v = new Social.Universo(p);
      u = v;
      parar();
      ms = 0;
      observadores.forEach((o) => o.disconnect());
      observadores = [];
      desenhar = grafo("A", u);
      pintar();
      if (!inicio) controlos("a", p);
    }
    function passo() {
      const t = performance.now();
      u.passo();
      ms += performance.now() - t;
      pintar();
    }
    function correr() {
      if (u.serie.length > u.p.iteracoes) novo(u.p);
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
      $("abrir").onchange = () =>
        proteger(async () => {
          const v = JSON.parse(await ficheiro("abrir"));
          novo(v.configuracao ?? v);
        });
    }
  }
  const comunidades = (u: U) =>
    tabela(
      [L("Grupo", "Group"), "N", L("Média", "Mean"), L("Alcance", "Reach")],
      u.serie.at(-1)!.comunidades.map((x) => Object.values(x)),
    );

  async function ficheiro(id: string) {
    const f = campo(id).files?.[0];
    if (!f || f.size > 500000)
      throw Error(
        L("Selecione um ficheiro até 500 kB.", "Select a file up to 500 kB."),
      );
    return f.text();
  }
  const medidas: M[] = [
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
      titulo(
        L("Comparar universos", "Compare universes"),
        L(
          "Compare a mesma duração e semente ou ajuste cada universo em separado.",
          "Use the same duration and seed, or adjust each universe separately.",
        ),
      ) +
      `<div class="grid"><div class="dupla">${["A", "B"].map((k, i) => `<div><div class="entre"><h2>${L("Universo ", "Universe ")}${k}</h2>${lista("c" + k, i)}</div><details><summary>Parâmetros</summary><div class="dupla" id="${k}"></div></details></div>`).join("")}</div><div class="linha">${bot("executar", L("Executar ambos", "Run both"), true)}<select id="medida" aria-label="${L("Indicador", "Measure")}">${opcoes(mNomes.map(traduzir))}</select>${bot("exportar", L("Exportar", "Export"))}</div><div id="comparacao" class="grid"></div></div>`;
    for (const [i, k] of ["A", "B"].entries()) {
      controlos(k, caso(i));
      $("c" + k).onchange = () => controlos(k, caso(+valor("c" + k)));
    }
    let us: U[] = sessao.dupla ?? [];
    function pintar() {
      const j = +valor("medida"),
        m = medidas[j],
        v = us.map((u) => u.serie.map((a) => a[m]));
      observadores.forEach((o) => o.disconnect());
      observadores = [];
      $("comparacao").innerHTML =
        `<div class="dupla">${grafico("A", L("A · Estado final", "A · Final state"))}${grafico("B", L("B · Estado final", "B · Final state"))}</div><div class="dupla"><div class="cartao"><h2>${traduzir(mNomes[j])}</h2>${curvas(v, [L("Universo A", "Universe A"), L("Universo B", "Universe B")], Math.max(1, ...v.flat()))}</div><div class="cartao">${tabela(
          ["Final", "A", "B", "B − A"],
          medidas.map((m, i) => {
            const [a, b] = us.map((u) => u.serie.at(-1)![m]);
            return [traduzir(mNomes[i]), a, b, b - a];
          }),
        )}</div></div><div class="dupla">${us.map((u, i) => `<div class="cartao"><h2>${i ? "B" : "A"}${L(" · Opiniões", " · Opinions")}</h2>${barras(u.final().distribuicao)}<p>${L("Primeira iteração com convergência ≥ 0,95 · ", "First iteration with convergence ≥ 0.95 · ")}${u.serie.find((a) => a.convergencia >= 0.95)?.iteracao ?? L("não atingida", "not reached")}</p>${comunidades(u)}</div>`).join("")}</div>`;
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
    clique("exportar", () =>
      guardar(
        us.map((u) => u.exportar()),
        "universos",
      ),
    );
    if (us.length) pintar();
    else run();
  }
  async function pedido(rota: string, obj: unknown) {
    const r = await fetch("/api/" + rota, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Laboratorio": "1" },
      body: JSON.stringify(obj),
    });
    const x = await r.json();
    if (!r.ok) throw Error(x.erro || L("Pedido recusado.", "Request denied."));
    return x;
  }
  function mapa(d: Dados) {
    const [a, b] = d.referências;
    return `<section class="cartao"><h2>${L("Mapa de afinidades", "Similarity map")}</h2><p>${L("Cosseno com os comentários ", "Cosine similarity to comments ")}${a}${L(" (horizontal) e ", " (horizontal) and ")}${b}${L(" (vertical). Cada eixo varia de 0 a 1. Pontos sobrepostos podem representar várias intervenções.", " (vertical). Both axes range from 0 to 1. Overlapping dots may represent multiple comments.")}</p><svg viewBox="0 0 550 190" class="grafico" role="img" aria-label="${L("Afinidade com dois comentários de referência", "Similarity to two reference comments")}"><path d="M25 14V170H522" stroke="currentColor" fill="none"/>${d.mapa.map(([x, y]: number[], i: number) => `<g transform="translate(${25 + 490 * x} ${170 - 150 * y})"><circle r="6" fill="var(--verde)" opacity=".7"><title>${i + 1} · ${fmt(x)} / ${fmt(y)}</title></circle><text x="8" y="3" font-size="10" fill="currentColor">${i + 1}</text></g>`).join("")}</svg></section>`;
  }
  function ficha(d: Dados) {
    const lista = Array.isArray(d)
      ? d
      : (d.marcas ?? d.proposições ?? d.pistas ?? []);
    const escalar = Object.fromEntries(
      Object.entries(d).filter(
        ([k, v]) =>
          /^[A-Z]{3}$/.test(k) ||
          (typeof v === "number" && k !== "intensidade"),
      ),
    );
    const linhas = lista
      .filter((z: unknown) => z && typeof z === "object" && !Array.isArray(z))
      .map((z: Dados) => [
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
    return (
      resumo +
      (linhas.length
        ? tabela(
            [
              L("Categoria", "Category"),
              L("Excerto", "Excerpt"),
              L("Interpretação", "Interpretation"),
              L("Reformulação ou fonte", "Rephrasing or source"),
            ],
            linhas,
          )
        : Array.isArray(d)
          ? L(
              "<p>Sem indícios nas regras aplicadas.</p>",
              "<p>No matches for the selected rules.</p>",
            )
          : "") +
      etiquetas.map((t) => "<p>" + esc(t) + "</p>").join("") +
      L(
        "<details><summary>Dados e fundamentação</summary>",
        "<details><summary>Data and rationale (Portuguese)</summary>",
      ) +
      json(d) +
      "</details>"
    );
  }
  let ultimo: Dados | null = null;
  function destacar(texto: string, obj: unknown) {
    const pistas: string[] = [];
    function obter(x: unknown) {
      if (Array.isArray(x)) x.forEach(obter);
      else if (x && typeof x === "object")
        for (const [k, v] of Object.entries(x)) {
          if (k === "excerto" && typeof v === "string" && v !== texto)
            pistas.push(v);
          else if (k !== "evidências") obter(v);
        }
    }
    obter(obj);
    let pos = 0,
      saida = "";
    for (const [i, v] of pistas
      .map((x) => [texto.indexOf(x), x] as const)
      .sort((a, b) => a[0] - b[0] || b[1].length - a[1].length)) {
      if (i >= pos) {
        saida += esc(texto.slice(pos, i)) + "<mark>" + esc(v) + "</mark>";
        pos = i + v.length;
      }
    }
    return saida + esc(texto.slice(pos));
  }
  function exemplo(comp: boolean, selecao: number) {
    const pergunta = comp
      ? L(
          "Escolha dois comentários da conversa para comparar os indicadores.",
          "Choose two comments from the discussion to compare their scores.",
        )
      : L(
          "Selecione um programa para explorar os resultados desta conversa.",
          "Select a programme to explore the findings for this discussion.",
        );
    const selecionar = (id: string, i: number) =>
      `<label>${L("Comentário ", "Comment ")}${id.endsWith("A") ? "A" : "B"}<select id="${id}">${opcoes(
        biblioteca.map((v, k) => k + 1 + " · " + v.texto),
        i,
      )}</select></label>`;
    raiz.innerHTML =
      titulo(
        comp
          ? L("Comparador de argumentos", "Argument comparison")
          : L("Analisador de comentários", "Comment analyser"),
        pergunta,
      ) +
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
        `<div class="${comp ? "dupla" : ""}">${lista.map((i) => `<blockquote lang="pt-PT">${esc(biblioteca[i].texto)}</blockquote>`).join("")}</div>${
          comp
            ? tabela(
                [
                  L("Comentário", "Comment"),
                  "IRA",
                  "ISF",
                  "ICL",
                  "ITD",
                  L("Valência", "Valence"),
                ],
                lista.map((i) => {
                  const a = biblioteca[i];
                  return [
                    i + 1,
                    a.IRA,
                    a.ISF,
                    a.ICL,
                    a.ITD,
                    traduzir(a.emocao),
                  ];
                }),
              )
            : `<p>${esc(L(pt, en))}</p>`
        }<div class="linha espaco">${link(comp ? 3 : 2, comp ? L("Explorar métricas", "Explore metrics") : L("Comparar comentários", "Compare comments"))}${link(7)}</div>`;
    }
    for (const id of comp ? ["escolhaA", "escolhaB"] : ["ficha"])
      $(id).onchange = preencher;
    preencher();
  }
  function analisador(comp: boolean, selecao: number) {
    if (!local) return exemplo(comp, selecao);
    raiz.innerHTML = titulo(
      comp
        ? L("Comparador de argumentos", "Argument comparison")
        : L("Analisador de comentários", "Comment analyser"),
      comp
        ? L(
            "Compare propriedades observáveis de dois ou mais argumentos.",
            "Compare the properties of two or more arguments in Portuguese.",
          )
        : L(
            "Introduza uma intervenção por linha ou carregue um conjunto de dados.",
            "Enter one comment in Portuguese per line or upload a dataset.",
          ),
    );

    raiz.innerHTML += `<div class="cartao"><div class="entre"><h2>${L("Discussão", "Discussion")}</h2>${bot("amostra", L("Carregar exemplo sintético", "Load example"))}</div><label>${L("Comentários", "Comments")}<textarea id="texto" rows="5" placeholder="${L("Escreva ou cole o texto…", "Type or paste text…")}"></textarea></label><div class="dupla"><label>${L("Importar CSV, JSON ou TXT", "Import CSV, JSON or TXT")}<input id="ficheiro" type="file" accept=".json,.csv,.txt"></label><label>${L("Representação da rede", "Network representation")}<select id="modelo"><option>tf-idf</option><option value="frequência">${L("frequência", "frequency")}</option>${ollama ? `<option value="ollama">${L("Vetores locais", "Local embeddings")}</option>` : ""}</select></label></div><p class="nota" id="origem">${L("Um ficheiro selecionado substitui as linhas. Remova dados pessoais antes de analisar.", "A selected file replaces the text above. Remove personal data before analysis.")}</p><details id="contextos"><summary>${L("Contexto e fontes locais", "Context and local sources")}</summary><label>${L("Intervenção anterior", "Previous comment")}<textarea id="contexto"></textarea></label><label>${L("Documentos em JSON com fonte, data e texto", "JSON documents with fonte, data and texto fields")}<textarea id="docs" placeholder="[]"></textarea></label><label>${L("Adicionar documento TXT", "Add a TXT document")}<input type="file" id="fonte" accept=".txt"></label></details>
${comp ? "" : `<details ${selecao ? "open" : ""}><summary>${L("Programas a executar", "Select programmes")}</summary><div class="dupla">${nomes.map((n, i) => `<label><input class="programa" type="checkbox" value="${i + 1}" ${!selecao || selecao === i + 1 ? "checked" : ""}> ${n}</label>`).join("")}</div>${bot("todos", L("Selecionar todos", "Select all"))}</details>`}
<div class="linha">${bot("executar", comp ? L("Comparar", "Compare") : L("Analisar", "Analyse"), true)}${bot("limpar", L("Limpar", "Clear"))}</div></div><div class="grid espaco" id="res" aria-live="polite"></div>`;
    let amostra: Dados | null = sessao.amostra ?? null;
    clique("amostra", async () => {
      amostra = sessao.amostra = await (await fetch("/exemplo.json")).json();
      campo("texto").value = amostra!.comentarios
        .map((x: Dados) => x.texto)
        .join("\n");
      campo("ficheiro").value = "";
      campo("docs").value = JSON.stringify(
        amostra!.documentos,
        (k, v) => (k === "versao" ? undefined : v),
        2,
      );
      $("origem").textContent = L(
        "Amostra sintética com datas e respostas. Ao editar o texto, passam a usar-se apenas as linhas.",
        "Sample with dates and replies. Editing the text switches to plain lines.",
      );
    });
    $("texto").oninput = () => {
      amostra = sessao.amostra = null;
      $("origem").textContent = L(
        "Modo manual. Um ficheiro terá prioridade.",
        "Manual entry. A selected file takes precedence.",
      );
    };
    $("ficheiro").onchange = () => {
      amostra = sessao.amostra = null;
      $("origem").textContent = L(
        "Ficheiro selecionado. Os documentos manuais têm prioridade se preenchidos.",
        "File selected. Documents entered manually take precedence.",
      );
    };
    $("fonte").onchange = () =>
      proteger(async () => {
        const v = JSON.parse(valor("docs") || "[]");
        v.push({
          fonte: campo("fonte").files?.[0]?.name,
          texto: await ficheiro("fonte"),
        });
        campo("docs").value = JSON.stringify(v, null, 2);
      });
    if (!comp)
      clique("todos", () =>
        document
          .querySelectorAll<HTMLInputElement>(".programa")
          .forEach((c) => (c.checked = true)),
      );
    clique("limpar", () => {
      ultimo = null;
      sessao = {};
      analisador(comp, 0);
    });
    clique("executar", async () => {
      const f = campo("ficheiro").files?.[0];
      const programas = comp
        ? [2, 3, 4, 6, 7, 8, 9, 12]
        : Array.from(
            document.querySelectorAll<HTMLInputElement>(".programa:checked"),
            (e) => +e.value,
          );
      if (!programas.length)
        throw Error(L("Selecione um programa.", "Select a programme."));
      const p: Dados = f
        ? {
            ficheiro: await ficheiro("ficheiro"),
            formato: f.name.split(".").at(-1)?.toLowerCase(),
          }
        : {
            comentarios:
              amostra?.comentarios ??
              valor("texto")
                .split("\n")
                .filter((t) => t.trim()),
          };
      if (valor("docs"))
        p.documentos = JSON.parse(valor("docs")).map((d: Dados, i: number) => {
          const original = amostra?.documentos?.[i];
          return original &&
            original.fonte === d.fonte &&
            original.texto === d.texto &&
            original.data === d.data
            ? original
            : d;
        });
      if (valor("contexto")) p.contexto = valor("contexto");
      const atual = sessao;
      $("res").innerHTML = "";
      sessao.analise = undefined;
      const x = await pedido("analisar", {
        ...p,
        programas,
        modelo: valor("modelo"),
      });
      if (atual !== sessao) return;
      if (comp && x.textos.length < 2)
        throw Error(
          L(
            "Introduza pelo menos dois argumentos.",
            "Enter at least two arguments.",
          ),
        );
      ultimo = sessao.analise = x;
      resultados(x);
    });
    if (sessao.analise) resultados(sessao.analise);
    function resultados(x: Dados) {
      const programas = Object.keys(x.programas).map(Number);
      const r = (i: number) => x.programas[i]?.resultado;
      const linhas = x.textos.map((t: string, i: number) => [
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
        `<div class="cartao"><div class="entre"><h2>${L("Resultados · ", "Results · ")}${esc(x.modelo === "frequência" ? L("frequência", "frequency") : x.modelo === "ollama" ? L("Vetores locais", "Local embeddings") : x.modelo)}</h2><div class="linha">${link(3, L("Explorar pesos", "Explore weights"))}${bot("exportar", L("Exportar JSON", "Export JSON"))}</div></div><p>${esc(traduzir(x.aviso))}</p>${comp ? tabela([L("N.º", "No."), L("Texto", "Text"), "IRA", "ISF", L("ICD interno", "Internal ICD"), "ICL", "ITD", L("Indícios de falácia", "Possible fallacies"), L("Valência", "Valence")], linhas) : ""}${
          r(7) && r(7).pares.length
            ? tabela(
                [
                  "A",
                  "B",
                  L("Relação", "Relationship"),
                  L("Cosseno", "Cosine"),
                  L("Incerteza", "Uncertainty"),
                ],
                r(7)
                  .pares.slice(0, 100)
                  .map((a: Dados) => [
                    a.origem,
                    a.destino,
                    traduzir(a.relação),
                    a.cosseno,
                    traduzir(a.incerteza),
                  ]),
              )
            : ""
        }</div>${r(6) || r(8) || r(1) ? `<section class="cartao"><h2>${L("Evolução por intervenção · ordem desde zero", "Change by comment · starting at zero")}</h2>${curvas([r(6)?.map((a: Dados) => a.intensidade), r(8)?.textos.map((a: Dados) => a.ITD) ?? r(1)?.evolução.map((a: Dados) => a.intensidade)].filter(Boolean), [...(r(6) ? [L("Expressão emocional", "Emotional expression")] : []), ...(r(8) || r(1) ? [L("Toxicidade", "Toxicity")] : [])])}</section>` : ""}${r(5) && x.textos.length > 1 && Math.max(...r(5).grupos) <= 12 ? grafico("D", L("Rede de intervenções", "Comment network")) : ""}${r(5) && x.textos.length > 1 ? mapa(r(5)) : ""}<div>${programas
          .map(
            (i) =>
              `<details ${programas.length === 1 ? "open" : ""}><summary>${i} · ${nomes[i - 1]}</summary><p>${esc(traduzir(x.programas[i].limite))}</p>${
                Array.isArray(r(i)) || i === 8
                  ? x.textos
                      .map((t: string, j: number) => {
                        const d = (i === 8 ? r(8).textos : r(i))[j];
                        return `<blockquote>${j + 1} · ${destacar(t, d)}</blockquote>${ficha(d)}`;
                      })
                      .join("") +
                    (i === 8 ? ficha({ ...r(8), textos: undefined }) : "")
                  : ficha(r(i))
              }</details>`,
          )
          .join("")}</div>`;
      clique("exportar", () => guardar(x, "analise"));
      if ($("gD")) {
        const u = new Social.Universo({
          agentes: x.textos.length,
          grupos: 1,
          grau: 0,
        });
        u.grupos = r(5).grupos.map((v: number) => v - 1);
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
  const metadados: Record<string, [string, string, number, string]> = {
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
      titulo(
        L("Laboratório matemático", "Mathematics lab"),
        L(
          "Índices experimentais · componentes entre 0 e 1 · pesos não negativos.",
          "Experimental indices · components between 0 and 1 · non-negative weights.",
        ),
      ) +
      `<div class="grid"><div class="linha"><select id="met" aria-label="${L("Índice", "Index")}">${opcoes(ks.map((k) => k + " · " + traduzir(metadados[k][0])))}</select><select id="ag" aria-label="${L("Agregação", "Aggregation")}"><option>${L("Aritmética", "Arithmetic")}</option><option>${L("Geométrica", "Geometric")}</option></select>${bot("repor", L("Repor", "Reset"))}</div><div class="dupla"><section class="cartao" id="var"></section><section class="cartao" id="calc"></section></div></div>`;
    function criar() {
      const k = ks[+valor("met")],
        [nome, vars, prog, lim] = metadados[k],
        vs = vars.split(" ").map((t) => t.replaceAll("_", " "));
      const a = ultimo?.programas[prog]?.resultado,
        b = Array.isArray(a) ? a[0] : k === "ITD" ? a?.textos[0] : a,
        real = b?.["componentes_" + k];
      $("var").innerHTML =
        `<h2>${traduzir(nome)}</h2><p>${real ? L("Última análise · primeiro resultado", "Last analysis · first result") : L("Exemplo numérico editável", "Adjustable example")}${L(" · Desmarque dimensões inaplicáveis.", " · Uncheck dimensions that do not apply.")}</p>${vs
          .map((v, i) => {
            const n = real ? real[v] : ((i % 4) + 1) / 5;
            return `<div class="dupla"><label><input type="checkbox" id="c${i}" ${n == null ? "" : "checked"}> ${traduzir(v)}<output id="vx${i}"></output><input id="x${i}" type="range" min="0" max="1" step=".001" value="${n ?? 0}"></label><label>${L("Peso ", "Weight ")}${i + 1}<output id="vw${i}"></output><input id="w${i}" type="range" min="0" max="5" step=".1" value="1"></label></div>`;
          })
          .join(
            "",
          )}<p>${traduzir(lim)}</p>${link(7, L("Referências e fórmulas", "References and formulae"))}`;
      function calcular() {
        const geo = +$<HTMLSelectElement>("ag").selectedIndex;
        const x = vs.map((_, i) => +valor("x" + i)),
          w = vs.map((_, i) => (campo("c" + i).checked ? +valor("w" + i) : 0));
        vs.forEach((_, i) => {
          $("vx" + i).textContent = fmt(x[i]);
          $("vw" + i).textContent = fmt(w[i]);
        });
        function soma(v: number[], p: number[]) {
          const d = p.reduce((a, b) => a + b, 0);
          if (!d) return null;
          return geo
            ? v.reduce((s, n, i) => s * n ** (p[i] / d), 1)
            : v.reduce((s, n, i) => s + n * p[i], 0) / d;
        }
        const val = soma(x, w),
          base = soma(
            x,
            w.map((_, i) => +campo("c" + i).checked),
          ),
          j = w.findIndex((n) => n > 0);
        const ys = Array.from(
          { length: 51 },
          (_, i) =>
            soma(
              x.map((v, h) => (h === j ? i / 50 : v)),
              w,
            ) ?? 0,
        );
        const dist = Array<number>(10).fill(0);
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
      $<HTMLSelectElement>("ag").selectedIndex = 0;
      criar();
    });
    criar();
  }

  const historico: Dados[] = [];
  function investigar() {
    const params = chaves.filter((k) => !Social.limites[k]);
    raiz.innerHTML =
      titulo(
        L("Laboratório de investigação", "Research lab"),
        L(
          "Varie dois parâmetros em cinco níveis por eixo. Cada célula reutiliza a mesma sequência de sementes.",
          "Vary two parameters across five levels per axis. Each cell uses the same sequence of seeds.",
        ),
      ) +
      `<div class="grid"><section class="cartao"><h2>${L("Simulações de Monte Carlo", "Monte Carlo simulations")}</h2><div class="tripla"><label>${L("Cenário", "Scenario")}${lista("caso", 0)}</label><label>${L("Indicador", "Measure")}<select id="medida">${opcoes(mNomes.map(traduzir))}</select></label><label>${L("Repetições por célula", "Runs per cell")}<input id="rep" type="number" min="1" max="30" value="10"></label>${[
        "x",
        "y",
      ]
        .map(
          (id, i) =>
            `<label>${L("Eixo ", "Axis ")}${id.toUpperCase()}<select id="${id}">${opcoes(
              params.map((k) => traduzir(rotulos[k])),
              params.indexOf(i ? "abertura" : "homofilia"),
            )}</select></label>`,
        )
        .join(
          "",
        )}<label>${L("Semente inicial", "Initial seed")}<input id="seed" type="number" value="42"></label></div><div class="linha">${bot("ensaio", L("Executar grelha", "Run grid"), true)}${bot("repetir", L("Repetir cenário sem grelha", "Repeat scenario without grid"))}<span role="status" id="progresso"></span></div></section>${local ? `<section class="cartao"><h2>${L("Classificação de ataques verbais", "Verbal attack classification")}</h2><div class="linha"><select aria-label="${L("Conjunto sintético", "Synthetic dataset")}" id="corpus"><option value="completo">${L("36 exemplos sintéticos", "36 synthetic examples")}</option><option value="direto">${L("24 exemplos sintéticos", "24 synthetic examples")}</option></select>${bot("ml", L("Comparar seis métodos", "Compare six methods"))}</div></section>` : ""}<section class="cartao"><div class="entre"><h2>${L("Execuções desta sessão", "Runs in this session")}</h2><select aria-label="${L("Histórico", "History")}" id="historial"></select></div><div id="estudo"></div></section></div>`;
    function mostrar(i: number) {
      $("historial").innerHTML = opcoes(
        historico.map(
          (v, j) =>
            j +
            1 +
            " · " +
            (v.cfg.ml
              ? L("Classificação", "Classification") +
                " · " +
                (v.cfg.corpus === "direto" ? 24 : 36)
              : casos()[v.cfg.cenario] +
                " · " +
                traduzir(mNomes[v.cfg.medida])),
        ),
        i,
      );
      const v = historico[i];
      if (!v) {
        $("estudo").textContent = L(
          "Ainda não há resultados.",
          "No results yet.",
        );
        return;
      }
      let s = "";
      if (v.ml) {
        s =
          `<p>${esc(L(v.ml.aviso, "Synthetic verbal attacks. Rows are true classes, columns are predictions. Absence comes first, then presence."))}</p>` +
          tabela(
            [
              L("Método", "Method"),
              "F1",
              "Macro-F1",
              "MCC",
              L("Exatidão", "Accuracy"),
              "ms",
              L("Matriz", "Matrix"),
            ],
            v.ml.resultados.map((x: Dados) => [
              traduzir(x.modelo),
              x.F1,
              x.macro_F1,
              x.Matthews,
              x.exatidão,
              x.ms,
              JSON.stringify(x.matriz),
            ]),
          );
      } else if (v.cells.length === 1) {
        const a = v.cells[0];
        s =
          numeros({
            Média: a.media,
            "IC 95% inferior": a.intervalo?.[0],
            Superior: a.intervalo?.[1],
          }) +
          tabela(
            [
              "Semente",
              L("Valor", "Value"),
              L("Consenso (t)", "Consensus (t)"),
              L("5 passos estáveis", "5 stable steps"),
              L("Maior salto", "Largest change"),
            ],
            a.dados.map((d: Dados) => [
              d.semente,
              d.valor,
              d.consenso,
              d.estabilidade ? L("Sim", "Yes") : L("Não", "No"),
              d.salto,
            ]),
          );
      } else {
        const max = Math.max(0.001, ...v.cells.map((c: Dados) => c.media));
        s = `<p>${traduzir(rotulos[v.x as K])} → · ${traduzir(rotulos[v.y as K])}${L(" ↓ · Média por célula", " ↓ · Mean per cell")}</p><div class="scroll"><table class="heat"><tr><th>Y / X</th>${v.niveis.map((d: number) => `<th>${fmt(d)}</th>`).join("")}</tr>${v.niveis
          .map(
            (d: number, j: number) =>
              `<tr><th>${fmt(d)}</th>${v.cells
                .slice(j * 5, j * 5 + 5)
                .map(
                  (a: Dados) =>
                    `<td style="background:hsl(163 56% ${96 - (45 * a.media) / max}%)" title="${L("IC 95% · ", "95% CI · ")}${a.intervalo?.map(fmt).join(L(" a ", " to ")) ?? L("indisponível", "unavailable")}">${fmt(a.media)}</td>`,
                )
                .join("")}</tr>`,
          )
          .join("")}</table></div>`;
      }
      $("estudo").innerHTML =
        s +
        `<p>${fmt(v.ms)}${L(" ms · Intervalos por reamostragem apenas com pelo menos dez repetições da simulação.", " ms · Bootstrap intervals require at least ten runs of the simulation.")}</p><div class="linha espaco">${bot("exp", L("Exportar resultados", "Export results"))}${bot("repro", L("Reproduzir", "Reproduce"))}</div>`;
      clique("exp", () => guardar(v, "experiencia"));
      clique("repro", () => executar(v.cfg));
    }
    async function executar(cfg: Dados) {
      const { ml, corpus, semente, cenario, medida, x, y, n, grelha } = cfg;
      const t = performance.now(),
        niveis = [0, 0.25, 0.5, 0.75, 1],
        cells = [];
      const progresso = $("progresso");
      const evento: Dados = { cfg, x, y, niveis };
      if (ml) {
        progresso.textContent = L("A treinar…", "Training…");
        evento.ml = await pedido("avaliar", { corpus, semente });
        evento.nome = L("Classificação · ", "Classification · ") + corpus;
      } else {
        if (x === y && grelha)
          throw Error(
            L(
              "Escolha dois parâmetros diferentes.",
              "Choose two different parameters.",
            ),
          );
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
      if (historico.length > 20) historico.shift();
      progresso.textContent = L("Concluído", "Complete");
      if (progresso.isConnected) mostrar(historico.length - 1);
    }
    const cfg = (grelha: boolean) => ({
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
      clique("ml", () =>
        executar({
          ml: true,
          corpus: valor("corpus"),
          semente: +valor("seed"),
        }),
      );
    $("historial").onchange = () => mostrar(+valor("historial"));
    mostrar(historico.length - 1);
  }
  function documentacao() {
    raiz.innerHTML =
      titulo(
        L("Métodos e limites", "Methods and limitations"),
        L(
          "O que os indicadores permitem concluir.",
          "What the indicators tell us.",
        ),
      ) +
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
      .forEach((a) =>
        a.hash === "#" + ids[pagina]
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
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
    document.body.classList.toggle(
      "escuro",
      lerPreferencia("tema") === "escuro",
    );
    cabecalho();
    $("idioma").onchange = () => {
      ingles = valor("idioma") === "en";
      memorizar("idioma", valor("idioma"));
      const y = scrollY,
        continuar = sessao.ativo;
      const campos = Array.from(
        raiz.querySelectorAll<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >("input,textarea,select"),
        (el) => ({
          id: el.id,
          type: el.type,
          value: el.value,
          selected: el instanceof HTMLSelectElement ? el.selectedIndex : null,
          files: el instanceof HTMLInputElement ? el.files : null,
          checked: el instanceof HTMLInputElement && el.checked,
        }),
      );
      const paineis = Array.from(
        raiz.querySelectorAll("details"),
        (x) => x.open,
      );
      const parada = $("movimento")?.dataset.pausa;
      cabecalho();
      navegar();
      // Conservar o texto original, os ficheiros e os parâmetros ao mudar de idioma.
      let indice = 0;
      for (const ant of campos) {
        const novo = ant.id
          ? campo(ant.id)
          : raiz.querySelectorAll<HTMLInputElement>(".programa")[indice++];
        if (!novo) continue;
        if (ant.selected !== null) {
          $<HTMLSelectElement>(ant.id).selectedIndex = ant.selected;
          if (
            [
              "met",
              "medida",
              "ficha",
              "escolhaA",
              "escolhaB",
              "historial",
            ].includes(ant.id)
          )
            novo.dispatchEvent(new Event("change"));
        } else if (ant.type === "file") novo.files = ant.files;
        else if (ant.type === "checkbox") novo.checked = ant.checked;
        else novo.value = ant.value;
        if (["fA", "fB", "fD"].includes(ant.id))
          novo.dispatchEvent(new Event("change"));
        if (ant.type === "range")
          novo.dispatchEvent(new Event("input", { bubbles: true }));
      }
      raiz
        .querySelectorAll("details")
        .forEach((el, i) => (el.open = paineis[i] ?? false));
      if (continuar) $("play")?.click();
      if (parada && parada !== $("movimento")?.dataset.pausa)
        $("movimento").click();
      window.scrollTo(0, y);
    };
    if (
      location.protocol !== "file:" &&
      ["localhost", "127.0.0.1"].includes(location.hostname)
    )
      try {
        const dados = await (await fetch("/api")).json();
        local = Array.isArray(dados.programas);
        ollama = dados.ollama === true;
      } catch {}
    window.onhashchange = () => {
      sessao = {};
      navegar();
    };
    navegar();
  }
  void iniciar();
}
if (typeof document !== "undefined") iniciarLaboratorio();
