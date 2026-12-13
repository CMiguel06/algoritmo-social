/** Cada filamento acompanha uma trajetória de opinião. Os nós assinalam contactos. */
function onda(
  canvas: HTMLCanvasElement,
  botao: HTMLButtonElement,
  ingles: boolean,
) {
  const ctx = canvas.getContext("2d")!;
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  const rede = new Social.Universo({
    ...Social.cenarios[0][1],
    agentes: 240,
    iteracoes: 60,
  });
  const sorte = Social.aleatorio(83);
  const historias = [rede.x],
    alcances = [rede.estado];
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
  let w = 0,
    h = 0,
    tempo = 0,
    quadro = 0,
    visivel = false,
    anterior = 0,
    animar = !reduzido.matches;
  let focox = 0,
    focoy = 0,
    alvox = 0,
    alvoy = 0;
  const paleta = [
    [0, 178, 171],
    [4, 172, 221],
    [5, 106, 237],
    [45, 74, 222],
    [113, 65, 215],
    [162, 82, 233],
  ];
  const cores = Array.from({ length: 256 }, (_, i) => {
    const f = (i * 4.999) / 255,
      a = Math.floor(f);
    return paleta[a]
      .map((c, k) => Math.round(c + (paleta[a + 1][k] - c) * (f - a)))
      .join(",");
  });
  function pos(i: number, x: number, t: number) {
    const { grupo, fase, amplitude, semente } = fios[i],
      m = x * 60,
      j = Math.floor(m);
    const opiniao =
      historias[j][i] +
      ((historias[j + 1] ?? historias[j])[i] - historias[j][i]) * (m - j);
    const p = 2 * Math.PI * x,
      angulo = fase + p * 1.17 + t * 0.44 + grupo * 0.61;
    const a =
      p * (w < 680 ? 1.06 : 1.24) + 0.32 * Math.sin(t * 0.58 + grupo * 0.25);
    const centro =
      0.5 -
      0.215 * Math.sin(a + 0.47 + grupo * 0.31) +
      0.062 * Math.sin(p * 2.15 + grupo * 1.4 + t * 0.6);
    const z = Math.cos(angulo) * amplitude;
    const perfil =
      0.085 + 0.067 * Math.cos(p * 1.63 + grupo * 0.74 - 0.65 + t * 0.45);
    const y =
      centro +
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
  function esfera(x: number, y: number, r: number, c: string, prof: number) {
    if (r < 2.1) {
      ctx.fillStyle = "rgba(" + c + ",.76)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const grad = ctx.createRadialGradient(
      x - 0.32 * r,
      y - 0.47 * r,
      0,
      x,
      y,
      r,
    );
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
  function pintar(t: number) {
    ctx.clearRect(0, 0, w, h);
    const escuro = document.body.classList.contains("escuro");
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    paleta.forEach((v, i) =>
      grad.addColorStop(i / 5, "rgb(" + v.join(",") + ")"),
    );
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
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 0.75;
    for (const [i, j] of rede.ligacoes) {
      const a = nos[i],
        b = nos[j],
        l = Math.abs(a.x - b.x) / w;
      if (l > 0.18) continue;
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
  function frame(agora: number) {
    if (!anterior) anterior = agora;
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
