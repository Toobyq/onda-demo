/* ============================================================
   Onda do Estilo — movimento e interação do site
   • spray: o cliente pinta a parede da entrada com o dedo/mouse
   • fitas que aceleram com a rolagem e invertem quando sobe
   • topo some ao descer e volta ao subir
   • seções e cards aparecem com "spray" ao entrar na tela
   • drop: no computador, a vitrine anda de lado enquanto rola
   • cards inclinam com brilho e mostram a 2ª foto
   • peça voa pra sacola; janelas fecham arrastando pra baixo
   Tudo desliga com "reduzir movimento" do aparelho.
   ============================================================ */
(() => {
"use strict";
const OE = window.OE; const { $, $$ } = OE.ui;
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = matchMedia("(pointer: fine)").matches;
const vibrar = (p = 10) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
OE.mov = { vibrar };
if (reduz) { document.documentElement.classList.add("sem-movimento"); return; }
document.documentElement.classList.add("com-movimento");

/* ---------- 1. spray na parede ---------- */
function spray() {
  const parede = $(".parede"); if (!parede) return;
  const cv = document.createElement("canvas"); cv.className = "spray"; cv.setAttribute("aria-hidden", "true");
  parede.insertBefore(cv, parede.firstChild);
  const x = cv.getContext("2d"); let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
  const medir = () => { const b = parede.getBoundingClientRect(); W = b.width; H = b.height; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  medir(); addEventListener("resize", medir);
  const CORES = ["110,60,240", "180,163,63", "12,12,14", "169,139,255"];
  let cor = 0, ultimo = null, ativo = false, ultimaVez = 0, escorridos = [];
  const sopro = (px, py, forca) => {
    const r = (fino ? 14 : 20) + forca * 22; const n = 30 + forca * 40;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.pow(Math.random(), 1.8) * r;
      x.fillStyle = `rgba(${CORES[cor]},${(0.22 + Math.random() * .45).toFixed(2)})`;
      x.beginPath(); x.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, Math.random() * (fino ? 1.6 : 2.4) + .4, 0, 7); x.fill();
    }
    const g = x.createRadialGradient(px, py, 0, px, py, r * .6); g.addColorStop(0, `rgba(${CORES[cor]},${fino ? .2 : .32})`); g.addColorStop(1, `rgba(${CORES[cor]},0)`);
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r * .6, 0, 7); x.fill();
    if (forca < .25 && Math.random() < .04 && escorridos.length < 14) escorridos.push({ x: px + (Math.random() - .5) * 8, y: py + 4, v: .6 + Math.random() * 1.2, vida: 40 + Math.random() * 60, c: CORES[cor], w: 1.5 + Math.random() * 2 });
    ativo = true; ultimaVez = performance.now(); laco();
  };
  // apaga devagar (a parede "seca"), escorre tinta onde parou
  let rodando = false;
  function laco() {
    if (rodando) return; rodando = true;
    const f = () => {
      escorridos = escorridos.filter((e) => { e.y += e.v; e.v *= .985; e.vida--; x.strokeStyle = `rgba(${e.c},.5)`; x.lineWidth = e.w; x.lineCap = "round"; x.beginPath(); x.moveTo(e.x, e.y - e.v); x.lineTo(e.x, e.y); x.stroke(); return e.vida > 0; });
      if (performance.now() - ultimaVez > 2200) { x.globalCompositeOperation = "destination-out"; x.fillStyle = "rgba(0,0,0,.035)"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over"; }
      if (performance.now() - ultimaVez < 9000 || escorridos.length) requestAnimationFrame(f); else { x.clearRect(0, 0, W, H); rodando = false; ativo = false; }
    };
    requestAnimationFrame(f);
  }
  const ponto = (ev) => { const b = parede.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top, t: performance.now() }; };
  const naoPinta = (ev) => ev.target.closest("a, button, .adesivo, input, figure");
  parede.addEventListener("pointerdown", (ev) => { if (naoPinta(ev)) return; ultimo = ponto(ev); cor = (cor + 1) % CORES.length; sopro(ultimo.x, ultimo.y, .2); esconderDica(); });
  parede.addEventListener("pointermove", (ev) => {
    if (naoPinta(ev)) { if (ev.pointerType === "mouse") ultimo = null; return; }
    if (ev.pointerType !== "mouse" && !ev.buttons && ev.pressure === 0) return;
    const p = ponto(ev);
    if (!ultimo) { ultimo = p; if (ev.pointerType === "mouse") cor = (cor + 1) % CORES.length; return; }
    const dist = Math.hypot(p.x - ultimo.x, p.y - ultimo.y); const vel = dist / Math.max(1, p.t - ultimo.t);
    const passos = Math.ceil(dist / 9); for (let i = 1; i <= passos; i++) sopro(ultimo.x + (p.x - ultimo.x) * i / passos, ultimo.y + (p.y - ultimo.y) * i / passos, Math.min(1, vel / 2.5));
    ultimo = p; esconderDica();
  });
  parede.addEventListener("pointerleave", () => (ultimo = null));
  parede.addEventListener("pointerup", () => { if (!fino) ultimo = null; });
  // dica
  const dica = document.createElement("span"); dica.className = "spray-dica mono"; dica.textContent = fino ? "🎨 passa o mouse e pinta a parede" : "🎨 arrasta o dedo de lado e pinta a parede";
  parede.appendChild(dica);
  let dicaFora = false; function esconderDica() { if (dicaFora) return; dicaFora = true; dica.classList.add("fora"); }
}

/* ---------- 2. fitas que reagem à rolagem + topo que some ---------- */
function rolagem() {
  const fitas = $$(".fita > div").map((el) => el.getAnimations()[0]).filter(Boolean);
  const topo = $("#topo"); const mural = $("#mural-hero");
  let y0 = scrollY, vel = 0, alvo = 1, taxa = 1, fila = false;
  const quadro = () => {
    fila = false;
    const y = scrollY, dy = y - y0; y0 = y;
    vel = vel * .8 + dy * .2;
    alvo = Math.max(-6, Math.min(6, 1 + vel / 6)); if (Math.abs(alvo) < 1) alvo = alvo < 0 ? -1 : 1;
    if (topo) { if (y > 260 && dy > 4 && !document.querySelector("dialog[open]")) topo.classList.add("escondido"); else if (dy < -4 || y <= 260) topo.classList.remove("escondido"); }
    if (mural) mural.style.setProperty("--giro", (y * .06).toFixed(1) + "deg");
    acalmar();
  };
  const acalmar = () => {
    taxa += (alvo - taxa) * .15; fitas.forEach((a) => (a.playbackRate = taxa));
    alvo += ((alvo < 0 ? -1 : 1) - alvo) * .06;
    if (Math.abs(taxa - alvo) > .02 || Math.abs(Math.abs(alvo) - 1) > .02) requestAnimationFrame(acalmar);
  };
  addEventListener("scroll", () => { if (!fila) { fila = true; requestAnimationFrame(quadro); } }, { passive: true });
}

/* ---------- 3. aparecer com spray ao entrar na tela ---------- */
const olho = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); olho.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
function revelar(raiz = document) {
  $$(".titulo, .kicker, .drop-txt, .sessoes-cab p, .balcao-cab p, .visita-card, .loja-cab .busca, .card, .look", raiz).forEach((el, i) => {
    if (el.dataset.revela || el.closest("dialog")) return;
    el.dataset.revela = "1"; el.style.setProperty("--i", String(i % 8)); olho.observe(el);
  });
  // risco de caneta embaixo dos títulos
  $$("section > div > .titulo, section > .titulo, .loja-cab .titulo, .drop-cab .titulo", raiz).forEach((t) => {
    if (t.querySelector(".risco")) return;
    t.insertAdjacentHTML("beforeend", `<svg class="risco" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 16 C 60 6, 120 22, 180 12 S 270 8, 296 14" pathLength="1"/></svg>`);
  });
}
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && (n.matches(".card, .look") ? revelar(n.parentElement) : n.querySelector && n.querySelector(".card, .look") && revelar(n))))).observe(document.body, { childList: true, subtree: true });

/* ---------- 4. drop andando de lado (computador) ---------- */
function dropLateral() {
  const drop = $("#drop"), trilho = $("#drop-trilho"); if (!drop || !trilho) return;
  const palco = document.createElement("div"); palco.className = "drop-palco"; drop.parentNode.insertBefore(palco, drop); palco.appendChild(drop);
  let sobra = 0, ligado = false;
  const medir = () => {
    ligado = innerWidth >= 1000;
    drop.classList.toggle("drop-preso", ligado);
    if (!ligado) { palco.style.height = ""; trilho.style.transform = ""; return; }
    trilho.style.transform = ""; sobra = Math.max(0, trilho.scrollWidth - trilho.clientWidth + 40);
    palco.style.height = `calc(100vh + ${sobra}px)`; mexer();
  };
  const mexer = () => {
    if (!ligado) return;
    const b = palco.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight)));
    trilho.style.transform = `translate3d(${-p * sobra}px,0,0)`;
    drop.style.setProperty("--prog", p.toFixed(3));
  };
  addEventListener("scroll", mexer, { passive: true }); addEventListener("resize", medir);
  new MutationObserver(() => requestAnimationFrame(medir)).observe(trilho, { childList: true });
  medir();
}

/* ---------- 5. cards: inclinar com brilho (mouse) e apertar (dedo) ---------- */
function cards() {
  if (fino) {
    document.addEventListener("pointermove", (ev) => {
      const c = ev.target.closest && ev.target.closest(".card"); if (!c || c.closest(".drop-preso")) return;
      const b = c.getBoundingClientRect(); const px = (ev.clientX - b.left) / b.width - .5, py = (ev.clientY - b.top) / b.height - .5;
      c.style.setProperty("--rx", (-py * 8).toFixed(2) + "deg"); c.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
      c.style.setProperty("--gx", (50 + px * 100).toFixed(1) + "%"); c.style.setProperty("--gy", (50 + py * 100).toFixed(1) + "%");
      c.classList.add("inclinado");
    });
    document.addEventListener("pointerout", (ev) => { const c = ev.target.closest && ev.target.closest(".card"); if (c && !c.contains(ev.relatedTarget)) { c.classList.remove("inclinado"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); } });
    // botões que puxam o mouse (ímã)
    $$(".parede-bts .bt, .visita-bts .bt").forEach((b) => {
      b.addEventListener("pointermove", (ev) => { const r = b.getBoundingClientRect(); b.style.translate = `${((ev.clientX - r.left) / r.width - .5) * 10}px ${((ev.clientY - r.top) / r.height - .5) * 8}px`; });
      b.addEventListener("pointerleave", () => (b.style.translate = ""));
    });
  } else {
    document.addEventListener("pointerdown", (ev) => { const c = ev.target.closest && ev.target.closest(".card, .chip, .tam, .bt"); if (c) vibrar(6); }, { passive: true });
  }
}

/* ---------- 6. peça voando pra sacola ---------- */
OE.mov.voarPraSacola = (img) => {
  if (!img) return;
  const alvo = [$("#bt-sacola2"), $("#bt-sacola")].find((b) => b && b.getBoundingClientRect().width > 0); if (!alvo) return;
  const de = img.getBoundingClientRect(), para = alvo.getBoundingClientRect();
  const c = img.cloneNode(); c.className = "voando"; c.removeAttribute("id");
  Object.assign(c.style, { left: de.left + "px", top: de.top + "px", width: de.width + "px", height: de.height + "px" });
  document.body.appendChild(c);
  const dx = para.left + para.width / 2 - (de.left + de.width / 2), dy = para.top + para.height / 2 - (de.top + de.height / 2);
  const a = c.animate([
    { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1, borderRadius: "14px" },
    { transform: `translate(${dx * .45}px, ${dy * .45 - 140}px) scale(.45) rotate(-14deg)`, opacity: 1, offset: .5, borderRadius: "40%" },
    { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(12deg)`, opacity: .3, borderRadius: "50%" }
  ], { duration: 780, easing: "cubic-bezier(.5,0,.3,1)" });
  a.onfinish = () => { c.remove(); alvo.animate([{ transform: "scale(1)" }, { transform: "scale(1.25) rotate(-8deg)" }, { transform: "scale(.92) rotate(4deg)" }, { transform: "scale(1)" }], { duration: 480 }); vibrar([15, 30, 15]); };
};

/* ---------- 7. janelas: puxar pra baixo pra fechar (celular) ----------
   Eventos de toque (não de ponteiro): assim dá pra segurar o gesto só quando
   a janela está no topo e o dedo desce; o resto continua rolando normal. */
function puxarPraFechar() {
  $$("dialog.folha, dialog.gaveta").forEach((d) => {
    const gaveta = d.classList.contains("gaveta");
    let ini = null, delta = 0, decidido = false, puxando = false;
    d.addEventListener("touchstart", (ev) => {
      if (ev.touches.length !== 1 || ev.target.closest("input, textarea, select, .adesivo")) { ini = null; return; }
      const t = ev.touches[0]; ini = { x: t.clientX, y: t.clientY, topo: d.scrollTop <= 0 }; delta = 0; decidido = false; puxando = false;
    }, { passive: true });
    d.addEventListener("touchmove", (ev) => {
      if (!ini) return; const t = ev.touches[0]; const dx = t.clientX - ini.x, dy = t.clientY - ini.y;
      if (!decidido) {
        if (Math.abs(dx) + Math.abs(dy) < 8) return;
        decidido = true;
        puxando = gaveta ? dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.3 && !ev.target.closest(".sac-lista .qtd") : ini.topo && dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.3;
      }
      if (!puxando) return;
      ev.preventDefault();
      delta = Math.max(0, gaveta ? dx : dy);
      d.style.transition = "none"; d.style.transform = gaveta ? `translateX(${delta}px)` : `translateY(${delta}px)`;
      d.style.opacity = String(Math.max(.5, 1 - delta / 600));
    }, { passive: false });
    const solta = () => {
      if (!ini) return; ini = null; if (!puxando) return; puxando = false;
      d.style.transition = "transform .25s cubic-bezier(.2,.9,.3,1), opacity .25s";
      if (delta > 110) { d.style.transform = gaveta ? "translateX(110%)" : "translateY(110%)"; setTimeout(() => { d.close(); d.style.transform = ""; d.style.transition = ""; d.style.opacity = ""; }, 230); vibrar(8); }
      else { d.style.transform = ""; d.style.opacity = ""; }
      delta = 0;
    };
    d.addEventListener("touchend", solta); d.addEventListener("touchcancel", solta);
  });
}

/* ---------- 8. contador da sacola que pula ---------- */
function contador() {
  [$("#sacola-n"), $("#sacola-n2")].forEach((el) => {
    if (!el) return; let antes = el.textContent;
    new MutationObserver(() => { if (el.textContent !== antes && +el.textContent > +antes) el.animate([{ transform: "translateY(-10px) scale(1.4)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1.5)" }); antes = el.textContent; }).observe(el, { childList: true, characterData: true, subtree: true });
  });
}

function iniciar() { spray(); rolagem(); revelar(); dropLateral(); cards(); puxarPraFechar(); contador(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(iniciar, 0)); else setTimeout(iniciar, 0);
})();
