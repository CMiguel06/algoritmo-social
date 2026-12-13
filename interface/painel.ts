if (typeof document !== "undefined") iniciarLaboratorio();
function iniciarLaboratorio() {
  type C = Social.Config;
  type K = Social.Chave;
  type U = Social.Universo;
  type M = Social.Medida;
  type Dados = Record<string, any>;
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
        ? x.toLocaleString("pt-PT", { maximumFractionDigits: 3 })
        : String(x);
  const esc = (x: unknown) =>
    fmt(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  const json = (x: unknown) => `<pre>${esc(JSON.stringify(x, null, 2))}</pre>`;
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
        e instanceof Error ? e.message : "Erro de processamento.";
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
  const nomes = [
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
  const areas = [
    "Visão geral",
    "Analisador",
    "Comparador",
    "Métricas",
    "Simulador",
    "Universos",
    "Investigação",
    "Documentação",
  ];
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
  const icones = [
    "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    "M4 4h16v13H9l-5 4z M8 8h8M8 12h5",
    "M12 3v18M3 6h6v12H3zM15 6h6v12h-6z",
    "M18 5H8l5 7-5 7h10M4 3v18",
    "M5 6l14 2-9 12z M3 4h4v4H3zM17 6h4v4h-4zM8 17h4v4H8z",
    "M3 4v16h18M5 15l4-6 5 4 7-9M5 18l7-3 6 2 3-5",
    "M8 3h8M10 3v7L4 20h16l-6-10V3M7 15h10",
    "M5 3h10l4 4v14H5zM9 10h6M9 14h6M9 18h4",
  ];
  document.querySelector("nav")!.innerHTML = areas
    .map(
      (a, i) =>
        (["Laboratório", "", "", "", "Experimentação", "", "", "Projeto"][i]
          ? `<small>${["Laboratório", "", "", "", "Experimentação", "", "", "Projeto"][i]}</small>`
          : "") +
        `<a href="#${ids[i]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${icones[i]}"/></svg>${a}</a>`,
    )
    .join("");
  clique("tema", () => document.body.classList.toggle("escuro"));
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
    d = "Laboratório do Algoritmo Social",
  ) =>
    `<div class="titulo"><div><span class="rotulo">${d}</span><h1>${a}</h1><p>${b}</p></div><div class="linha">${c}</div></div>`;
  const numeros = (d: Dados) =>
    `<div class="indicadores">${Object.entries(d)
      .map(
        ([k, v]) =>
          `<div><span class="nota">${esc(k)}</span><b class="numero">${esc(v)}</b></div>`,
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
    `<div class="barras" role="img" aria-label="Contagens por décimo: ${ns.join(", ")}">${ns.map((n, i) => `<span style="height:${(n * 100) / Math.max(...ns, 1)}%" title="${fmt(i / 10)} – ${fmt((i + 1) / 10)} · ${n}"></span>`).join("")}</div><div class="entre nota"><span>0</span>Opinião simulada<span>1</span></div>`;
  const grafico = (k: string, t: string) =>
    `<section class="grafo cartao"><div class="entre"><h2>${t}</h2><div class="linha"><select id="f${k}" aria-label="Filtrar comunidade"></select>${bot("menos" + k, "−")}${bot("mais" + k, "+")}</div></div><canvas tabindex="0" aria-label="Grafo interativo. Setas para selecionar nós, mais e menos para ampliar." id="g${k}"></canvas><div class="legenda" id="l${k}"></div><div class="nota" id="n${k}" aria-live="off"></div></section>`;
  let observadores: ResizeObserver[] = [];
  function grafo(k: string, u: U, discurso = false) {
    const c = $<HTMLCanvasElement>("g" + k),
      ctx = c.getContext("2d")!,
      f = $<HTMLSelectElement>("f" + k);
    f.innerHTML = opcoes([
      "Todos os grupos",
      ...Array.from({ length: u.p.grupos }, (_, i) => "Grupo " + (i + 1)),
    ]);
    $("l" + k).innerHTML =
      cores
        .slice(0, u.p.grupos)
        .map(
          (cor, i) => `<span><i style="background:${cor}"></i>G${i + 1}</span>`,
        )
        .join("") +
      (discurso ? "" : "<span>◯ Alcançado · Raio ∝ opinião + constante</span>");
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
          ? "Selecione um nó ou use as setas. Arraste para deslocar."
          : (discurso ? "Comentário " : "Agente ") +
            (sel + 1) +
            " · G" +
            (u.grupos[sel] + 1) +
            " · " +
            u.vizinhos[sel].length +
            " ligações" +
            (discurso
              ? ""
              : " · opinião " +
                fmt(u.x[sel]) +
                " · " +
                ["sem contacto", "difusor", "inativo"][u.estado[sel]] +
                (u.auto[sel] ? " · automático" : ""));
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
  let local = false,
    ollama = false;
  let tempo = 0;
  let pagina = 0;
  const casos = Social.cenarios.map(
    ([n], i) => String.fromCharCode(i + 65) + " · " + n,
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
        return `<label>${rotulos[k]}${v ? `<select id="${el}">${opcoes(v, p[k])}</select>` : lim ? `<input type="number" id="${el}" value="${p[k]}" min="${lim[0]}" max="${lim[1]}">` : `<output id="o${el}">${fmt(p[k])}</output><input type="range" min="0" max="1" step=".01" id="${el}" value="${p[k]}">`}</label>`;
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
    `<select aria-label="Cenário ${id}" id="${id}">${opcoes(casos, i)}</select>`;
  function simulador(inicio: boolean) {
    let u = new Social.Universo(caso(0)),
      desenhar: () => void,
      ms = 0;
    if (inicio) for (let i = 0; i < 5; i++) u.passo();
    raiz.innerHTML =
      (inicio
        ? titulo(
            "Algoritmo Social",
            "Estude argumentos, interações e dinâmicas coletivas em redes artificiais.",
            link(1, "Analisar comentários  ↗", true),
            "Laboratório de investigação",
          )
        : titulo(
            "Simulador social",
            "Explore cenários sintéticos. Aplique as alterações para iniciar uma nova trajetória.",
            link(5, "Comparar universos"),
          )) +
      `<div class="grid"><div class="entre comando"><div class="linha">${lista("caso", 0)}${bot("play", inicio ? "▶ Continuar" : "▶ Iniciar", true)}${bot("passo", "Avançar")}${bot("zero", "Reiniciar")}</div><div class="linha"><select id="vel" aria-label="Velocidade"><option value="900">0,5×</option><option value="450" selected>1×</option><option value="150">3×</option><option value="50">9×</option></select>${inicio ? link(4, "Parâmetros") : bot("exportar", "Exportar")}</div></div>
${inicio ? "" : `<details><summary>Configuração da rede e dos agentes · 26 parâmetros</summary><div id="a" class="tripla"></div><div class="linha espaco">${bot("aplicar", "Aplicar e reiniciar", true)}${bot("gravar", "Guardar configuração")}<label>Reproduzir JSON <input id="abrir" type="file" accept=".json"></label></div></details>`}
<div class="painel">${grafico("A", "Rede de agentes")}<div class="cartao" id="resumo"></div></div><div class="cartao" id="indic"></div>
${inicio ? `<div class="entre espaco"><h2>Programas de análise</h2>${link(7, "Métodos e limites")}</div><div class="programas">${nomes.map((n, i) => `<a class="cartao" href="#analisar/${i + 1}"><b>${String(i + 1).padStart(2, "0")}</b>${n}</a>`).join("")}</div>` : `<div class="dupla"><div id="hist" class="cartao"></div><div id="grupos" class="cartao"></div></div>`}</div>`;
    function pintar() {
      desenhar();
      const s = u.serie.at(-1)!;
      $("resumo").innerHTML =
        `<div class="entre"><h2>Dinâmica coletiva</h2><span class="etiqueta">Sintética</span></div>${numeros({ Iteração: s.iteracao + " / " + u.p.iteracoes, Alcance: s.cascata + " / " + u.p.agentes })}<progress aria-label="Progresso" max="${u.p.iteracoes}" value="${s.iteracao}"></progress>${curvas([u.serie.map((a) => a.convergencia), u.serie.map((a) => a.polarizacao)], ["Convergência", "Polarização"])}<p class="nota">${Social.modelos[u.p.modelo]} · ${Social.difusoes[u.p.difusao]}<br>${Social.redes[u.p.rede]} · Semente ${u.p.semente}</p>`;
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
          "<h2>Distribuição de opiniões</h2>" + barras(s.distribuicao);
        $("grupos").innerHTML = "<h2>Por comunidade</h2>" + comunidades(u);
      }
      if (s.iteracao === u.p.iteracoes) parar();
    }
    function parar() {
      clearInterval(tempo);
      tempo = 0;
      $("play").textContent =
        u.serie.length > u.p.iteracoes
          ? "▶ Repetir"
          : u.serie.length > 1
            ? "▶ Continuar"
            : "▶ Iniciar";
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
      $("play").textContent = "Ⅱ Pausar";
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
      ["Grupo", "N", "Média", "Alcance"],
      u.serie.at(-1)!.comunidades.map((x) => Object.values(x)),
    );

  async function ficheiro(id: string) {
    const f = campo(id).files?.[0];
    if (!f || f.size > 500000) throw Error("Selecione um ficheiro até 500 kB.");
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
        "Comparar universos",
        "Compare a mesma duração e semente ou ajuste cada universo em separado.",
      ) +
      `<div class="grid"><div class="dupla">${["A", "B"].map((k, i) => `<div><div class="entre"><h2>Universo ${k}</h2>${lista("c" + k, i)}</div><details><summary>Parâmetros</summary><div class="dupla" id="${k}"></div></details></div>`).join("")}</div><div class="linha">${bot("executar", "Executar ambos", true)}<select id="medida" aria-label="Indicador">${opcoes(mNomes)}</select>${bot("exportar", "Exportar")}</div><div id="comparacao" class="grid"></div></div>`;
    for (const [i, k] of ["A", "B"].entries()) {
      controlos(k, caso(i));
      $("c" + k).onchange = () => controlos(k, caso(+valor("c" + k)));
    }
    let us: U[] = [];
    function pintar() {
      const j = +valor("medida"),
        m = medidas[j],
        v = us.map((u) => u.serie.map((a) => a[m]));
      observadores.forEach((o) => o.disconnect());
      observadores = [];
      $("comparacao").innerHTML =
        `<div class="dupla">${grafico("A", "A · Estado final")}${grafico("B", "B · Estado final")}</div><div class="dupla"><div class="cartao"><h2>${mNomes[j]}</h2>${curvas(v, ["Universo A", "Universo B"], Math.max(1, ...v.flat()))}</div><div class="cartao">${tabela(
          ["Final", "A", "B", "B − A"],
          medidas.map((m, i) => {
            const [a, b] = us.map((u) => u.serie.at(-1)![m]);
            return [mNomes[i], a, b, b - a];
          }),
        )}</div></div><div class="dupla">${us.map((u, i) => `<div class="cartao"><h2>${i ? "B" : "A"} · Opiniões</h2>${barras(u.final().distribuicao)}<p>Primeira iteração com convergência ≥ 0,95 · ${u.serie.find((a) => a.convergencia >= 0.95)?.iteracao ?? "não atingida"}</p>${comunidades(u)}</div>`).join("")}</div>`;
      us.forEach((u, i) => grafo(i ? "B" : "A", u));
    }
    function run() {
      us = ["A", "B"].map((k) => new Social.Universo(ler(k)));
      us.forEach((u) => u.final());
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
    run();
  }
  async function pedido(rota: string, obj: unknown) {
    const r = await fetch("/api/" + rota, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Laboratorio": "1" },
      body: JSON.stringify(obj),
    });
    const x = await r.json();
    if (!r.ok) throw Error(x.erro || "Pedido recusado.");
    return x;
  }
  const aviso = `<section class="cartao"><h2>Requer o motor Python local</h2><p>Esta demonstração executa as simulações e o laboratório matemático no navegador. Para analisar textos, execute <code>python -m codigo.cli servir</code> na pasta do projeto e abra o endereço indicado.</p><div class="linha">${link(4)}${link(3)}</div></section>`;
  function mapa(d: Dados) {
    const [a, b] = d.referências;
    return `<section class="cartao"><h2>Mapa de afinidades</h2><p>Cosseno com os comentários ${a} (horizontal) e ${b} (vertical). Cada eixo varia de 0 a 1. Pontos sobrepostos podem representar várias intervenções.</p><svg viewBox="0 0 550 190" class="grafico" role="img" aria-label="Afinidade com dois comentários de referência"><path d="M25 14V170H522" stroke="currentColor" fill="none"/>${d.mapa.map(([x, y]: number[], i: number) => `<g transform="translate(${25 + 490 * x} ${170 - 150 * y})"><circle r="6" fill="var(--verde)" opacity=".7"><title>${i + 1} · ${fmt(x)} / ${fmt(y)}</title></circle><text x="8" y="3" font-size="10" fill="currentColor">${i + 1}</text></g>`).join("")}</svg></section>`;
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
        z.tipo,
        z.excerto,
        z.estado ?? z.fundamento ?? "Rever no contexto",
        z.reformulação ?? z.evidências?.[0]?.fonte,
      ]);
    const etiquetas = [
      d.modo,
      d.valência,
      d.leitura,
      d.alternativa,
      d.origem,
      d.expressões?.join(" · "),
    ].filter(Boolean);
    const resumo = Object.keys(escalar).length ? numeros(escalar) : "";
    return (
      resumo +
      (linhas.length
        ? tabela(
            ["Categoria", "Excerto", "Interpretação", "Reformulação ou fonte"],
            linhas,
          )
        : Array.isArray(d)
          ? "<p>Sem indícios nas regras aplicadas.</p>"
          : "") +
      etiquetas.map((t) => "<p>" + esc(t) + "</p>").join("") +
      "<details><summary>Dados e fundamentação</summary>" +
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
  function analisador(comp: boolean, selecao: number) {
    raiz.innerHTML = titulo(
      comp ? "Comparador de argumentos" : "Analisador de comentários",
      comp
        ? "Compare propriedades observáveis de dois ou mais argumentos."
        : "Introduza uma intervenção por linha ou carregue um conjunto de dados.",
    );
    if (!local) {
      raiz.innerHTML += aviso;
      return;
    }
    raiz.innerHTML += `<div class="cartao"><div class="entre"><h2>Discussão</h2>${bot("amostra", "Carregar exemplo sintético")}</div><label>Comentários<textarea id="texto" rows="5" placeholder="Escreva ou cole o texto…"></textarea></label><div class="dupla"><label>Importar CSV, JSON ou TXT<input id="ficheiro" type="file" accept=".json,.csv,.txt"></label><label>Representação da rede<select id="modelo"><option>tf-idf</option><option>frequência</option>${ollama ? '<option value="ollama">Ollama local · embeddinggemma</option>' : ""}</select></label></div><p class="nota" id="origem">Um ficheiro selecionado substitui as linhas. Remova dados pessoais antes de analisar.</p><details id="contextos"><summary>Contexto e fontes locais</summary><label>Intervenção anterior<textarea id="contexto"></textarea></label><label>Documentos em JSON com fonte, data, versao e texto<textarea id="docs" placeholder="[]"></textarea></label><label>Adicionar documento TXT<input type="file" id="fonte" accept=".txt"></label></details>
${comp ? "" : `<details ${selecao ? "open" : ""}><summary>Programas a executar</summary><div class="dupla">${nomes.map((n, i) => `<label><input class="programa" type="checkbox" value="${i + 1}" ${!selecao || selecao === i + 1 ? "checked" : ""}> ${n}</label>`).join("")}</div>${bot("todos", "Selecionar todos")}</details>`}
<div class="linha">${bot("executar", comp ? "Comparar" : "Analisar", true)}${bot("limpar", "Limpar")}</div></div><div class="grid espaco" id="res" aria-live="polite"></div>`;
    let amostra: Dados | null = null;
    clique("amostra", async () => {
      amostra = await (await fetch("/exemplo.json")).json();
      campo("texto").value = amostra!.comentarios
        .map((x: Dados) => x.texto)
        .join("\n");
      campo("ficheiro").value = "";
      campo("docs").value = JSON.stringify(amostra!.documentos, null, 2);
      $("origem").textContent =
        "Amostra sintética com datas e respostas. Ao editar o texto, passam a usar-se apenas as linhas.";
    });
    $("texto").oninput = () => {
      amostra = null;
      $("origem").textContent = "Modo manual. Um ficheiro terá prioridade.";
    };
    $("ficheiro").onchange = () => {
      amostra = null;
      $("origem").textContent =
        "Ficheiro selecionado. Os documentos manuais têm prioridade se preenchidos.";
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
      if (!programas.length) throw Error("Selecione um programa.");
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
      if (valor("docs")) p.documentos = JSON.parse(valor("docs"));
      if (valor("contexto")) p.contexto = valor("contexto");
      $("res").innerHTML = "";
      const x = await pedido("analisar", {
        ...p,
        programas,
        modelo: valor("modelo"),
      });
      if (comp && x.textos.length < 2)
        throw Error("Introduza pelo menos dois argumentos.");
      ultimo = x;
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
        r(6)?.[i].valência,
      ]);
      $("res").innerHTML =
        `<div class="cartao"><div class="entre"><h2>Resultados · ${esc(x.modelo)} · v${esc(x.versão)}</h2><div class="linha">${link(3, "Explorar pesos")}${bot("exportar", "Exportar JSON")}</div></div><p>${esc(x.aviso)}</p>${comp ? tabela(["N.º", "Texto", "IRA", "ISF", "ICD interno", "ICL", "ITD", "Indícios de falácia", "Valência"], linhas) : ""}${
          r(7) && r(7).pares.length
            ? tabela(
                ["A", "B", "Relação", "Cosseno", "Incerteza"],
                r(7)
                  .pares.slice(0, 100)
                  .map((a: Dados) => [
                    a.origem,
                    a.destino,
                    a.relação,
                    a.cosseno,
                    a.incerteza,
                  ]),
              )
            : ""
        }</div>${r(6) || r(8) || r(1) ? `<section class="cartao"><h2>Evolução por intervenção · ordem desde zero</h2>${curvas([r(6)?.map((a: Dados) => a.intensidade), r(8)?.textos.map((a: Dados) => a.ITD) ?? r(1)?.evolução.map((a: Dados) => a.intensidade)].filter(Boolean), [...(r(6) ? ["Expressão emocional"] : []), ...(r(8) || r(1) ? ["Toxicidade"] : [])])}</section>` : ""}${r(5) && x.textos.length > 1 && Math.max(...r(5).grupos) <= 12 ? grafico("D", "Rede de intervenções") : ""}${r(5) && x.textos.length > 1 ? mapa(r(5)) : ""}<div>${programas
          .map(
            (i) =>
              `<details ${programas.length === 1 ? "open" : ""}><summary>${i} · ${nomes[i - 1]}</summary><p>${esc(x.programas[i].limite)}</p>${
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
    });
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
        "Laboratório matemático",
        "Índices experimentais · componentes entre 0 e 1 · pesos não negativos.",
      ) +
      `<div class="grid"><div class="linha"><select id="met" aria-label="Índice">${opcoes(ks.map((k) => k + " · " + metadados[k][0]))}</select><select id="ag" aria-label="Agregação"><option>Aritmética</option><option>Geométrica</option></select>${bot("repor", "Repor")}</div><div class="dupla"><section class="cartao" id="var"></section><section class="cartao" id="calc"></section></div></div>`;
    function criar() {
      const k = ks[+valor("met")],
        [nome, vars, prog, lim] = metadados[k],
        vs = vars.split(" ").map((t) => t.replaceAll("_", " "));
      const a = ultimo?.programas[prog]?.resultado,
        b = Array.isArray(a) ? a[0] : k === "ITD" ? a?.textos[0] : a,
        real = b?.["componentes_" + k];
      $("var").innerHTML =
        `<h2>${nome}</h2><p>${real ? "Última análise · primeiro resultado" : "Exemplo numérico editável"} · Desmarque dimensões inaplicáveis.</p>${vs
          .map((v, i) => {
            const n = real ? real[v] : ((i % 4) + 1) / 5;
            return `<div class="dupla"><label><input type="checkbox" id="c${i}" ${n == null ? "" : "checked"}> ${v}<output id="vx${i}"></output><input id="x${i}" type="range" min="0" max="1" step=".001" value="${n ?? 0}"></label><label>Peso ${i + 1}<output id="vw${i}"></output><input id="w${i}" type="range" min="0" max="5" step=".1" value="1"></label></div>`;
          })
          .join("")}<p>${lim}</p>${link(7, "Referências e fórmulas")}`;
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
          `<span class="etiqueta">Sem validação externa</span>${numeros({ [k]: val, "Pesos iguais": base, Diferença: val != null && base != null ? val - base : null })}<div class="formula">${k} = ${geo ? "∏ xᵢ ^ (wᵢ / Σwᵢ)" : "Σ(wᵢ xᵢ) / Σwᵢ"}<br>Σwᵢ = ${fmt(w.reduce((a, b) => a + b, 0))}</div>${j < 0 ? "Sem dimensões ativas." : `<h3>Sensibilidade a ${vs[j]}</h3><p class="nota">51 valores de 0 a 1, por passos de 0,02. Restantes componentes fixas.</p>${curvas([ys], [k])}<h3>Distribuição do índice</h3>${barras(dist).replace("Opinião simulada", k)}`}`;
      }
      $("var").oninput = calcular;
      $("ag").onchange = calcular;
      calcular();
    }
    $("met").onchange = criar;
    clique("repor", () => {
      campo("ag").value = "Aritmética";
      criar();
    });
    criar();
  }

  const historico: Dados[] = [];
  function investigar() {
    const params = chaves.filter((k) => !Social.limites[k]);
    raiz.innerHTML =
      titulo(
        "Laboratório de investigação",
        "Varie dois parâmetros em cinco níveis por eixo. Cada célula reutiliza a mesma sequência de sementes.",
      ) +
      `<div class="grid"><section class="cartao"><h2>Simulações de Monte Carlo</h2><div class="tripla"><label>Cenário${lista("caso", 0)}</label><label>Indicador<select id="medida">${opcoes(mNomes)}</select></label><label>Repetições por célula<input id="rep" type="number" min="1" max="30" value="10"></label>${[
        "x",
        "y",
      ]
        .map(
          (id, i) =>
            `<label>Eixo ${id.toUpperCase()}<select id="${id}">${opcoes(
              params.map((k) => rotulos[k]),
              params.indexOf(i ? "abertura" : "homofilia"),
            )}</select></label>`,
        )
        .join(
          "",
        )}<label>Semente inicial<input id="seed" type="number" value="42"></label></div><div class="linha">${bot("ensaio", "Executar grelha", true)}${bot("repetir", "Repetir cenário sem grelha")}<span role="status" id="progresso"></span></div></section><section class="cartao"><h2>Classificação de ataques verbais</h2>${local ? `<div class="linha"><select aria-label="Conjunto sintético" id="corpus"><option value="completo">36 exemplos sintéticos</option><option value="direto">24 exemplos sintéticos</option></select>${bot("ml", "Comparar seis métodos")}</div>` : aviso}</section><section class="cartao"><div class="entre"><h2>Execuções desta sessão</h2><select aria-label="Histórico" id="historial"></select></div><div id="estudo"></div></section></div>`;
    function mostrar(i: number) {
      $("historial").innerHTML = opcoes(
        historico.map((v, j) => j + 1 + " · " + v.nome),
        i,
      );
      const v = historico[i];
      if (!v) {
        $("estudo").textContent = "Ainda não há resultados.";
        return;
      }
      let s = "";
      if (v.ml) {
        s =
          `<p>${esc(v.ml.aviso)}</p>` +
          tabela(
            ["Método", "F1", "Macro-F1", "MCC", "Exatidão", "ms", "Matriz"],
            v.ml.resultados.map((x: Dados) => [
              x.modelo,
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
              "Valor",
              "Consenso (t)",
              "5 passos estáveis",
              "Maior salto",
            ],
            a.dados.map((d: Dados) => [
              d.semente,
              d.valor,
              d.consenso,
              d.estabilidade ? "Sim" : "Não",
              d.salto,
            ]),
          );
      } else {
        const max = Math.max(0.001, ...v.cells.map((c: Dados) => c.media));
        s = `<p>${rotulos[v.x as K]} → · ${rotulos[v.y as K]} ↓ · Média por célula</p><div class="scroll"><table class="heat"><tr><th>Y / X</th>${v.niveis.map((d: number) => `<th>${fmt(d)}</th>`).join("")}</tr>${v.niveis
          .map(
            (d: number, j: number) =>
              `<tr><th>${fmt(d)}</th>${v.cells
                .slice(j * 5, j * 5 + 5)
                .map(
                  (a: Dados) =>
                    `<td style="background:hsl(163 56% ${96 - (45 * a.media) / max}%)" title="IC 95% · ${a.intervalo?.map(fmt).join(" a ") ?? "indisponível"}">${fmt(a.media)}</td>`,
                )
                .join("")}</tr>`,
          )
          .join("")}</table></div>`;
      }
      $("estudo").innerHTML =
        s +
        `<p>${fmt(v.ms)} ms · Intervalos por reamostragem apenas com pelo menos dez repetições da simulação.</p><div class="linha espaco">${bot("exp", "Exportar resultados")}${bot("repro", "Reproduzir")}</div>`;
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
        progresso.textContent = "A treinar…";
        evento.ml = await pedido("avaliar", { corpus, semente });
        evento.nome = "Classificação · " + corpus;
      } else {
        if (x === y && grelha)
          throw Error("Escolha dois parâmetros diferentes.");
        if (!Number.isInteger(n) || n < 1 || n > 30)
          throw Error("Use 1 a 30 repetições.");
        for (let j = 0; j < (grelha ? 25 : 1); j++) {
          progresso.textContent =
            "A executar · " + (j + 1) + (grelha ? " / 25" : "");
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
        evento.nome = casos[cenario] + " · " + mNomes[medida];
      }
      evento.ms = performance.now() - t;
      historico.push(evento);
      if (historico.length > 20) historico.shift();
      progresso.textContent = "Concluído";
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
        "Métodos e limites",
        "Versão 0.1.0 · Laboratório experimental de investigação discursiva.",
      ) +
      `<div class="grid"><section class="cartao"><h2>O que medimos</h2><p>Os doze programas usam regras de português, frequências, TF-IDF e grafos de intervenções. A simulação usa agentes artificiais. Nenhum índice tem validação externa. Os resultados exigem revisão humana.</p><p>A versão estática executa o simulador, as comparações de universos, os índices editáveis e as experiências de Monte Carlo. A análise e o treino exigem Python.</p><p>Repositório Git local <code>algoritmo-social</code> · sem publicação remota configurada.</p>${local ? `<div class="linha">${["README.md", "ESTADO_PROJETO.md", "investigacao/METRICAS.md", "investigacao/SIMULACAO.md", "ETICA.md"].map((arq, i) => `<a href="/${arq}" class="botao" target="_blank" rel="noopener">${["Manual", "Estado", "Métricas", "Simulação", "Ética"][i]}</a>`).join("")}</div>` : ""}</section><div class="cartao"><h2>Referências e fichas</h2>${nomes.map((n, i) => `<p>${i + 1} · ${local ? `<a target="_blank" rel="noopener" href="/fichas/${i + 1}.md">${n}</a>` : n}</p>`).join("")}<p><a href="https://www.jasss.org/5/3/2.html">Confiança limitada</a> · <a href="https://aclanthology.org/J19-4006/">Análise argumentativa</a> · <a href="https://arxiv.org/abs/0710.3256">Dinâmica social</a></p></div></div>`;
  }
  function navegar() {
    clearInterval(tempo);
    tempo = 0;
    observadores.forEach((o) => o.disconnect());
    observadores = [];
    const [nome, num] = location.hash.slice(1).split("/");
    pagina = Math.max(0, ids.indexOf(nome));
    document
      .querySelectorAll("nav a")
      .forEach((a, i) =>
        i === pagina
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
    $("trilho").textContent = "Laboratório  /  " + areas[pagina];
    $("erro").textContent = "";
    document.title = areas[pagina] + " · Algoritmo Social";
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
    if (["localhost", "127.0.0.1"].includes(location.hostname))
      try {
        const dados = await (await fetch("/api")).json();
        local = dados.versao === "0.1.0";
        ollama = dados.ollama === true;
      } catch {}
    $("ligacao").textContent = local
      ? "● Motor local"
      : "◌ Demonstração estática";
    window.onhashchange = navegar;
    navegar();
  }
  void iniciar();
}
