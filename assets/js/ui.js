/* ============================================================
   Onda do Estilo — peças de tela comuns (site e Balcão)
   ============================================================ */
(() => {
"use strict";
const OE = (window.OE = window.OE || {});

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
OE.ui = { $, $$, esc };

/* aviso rápido */
let tmr;
OE.ui.torrada = (msg, ms = 3200) => {
  let t = $(".torrada");
  if (!t) { t = document.createElement("div"); t.className = "torrada"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(() => t.classList.add("ver"));
  clearTimeout(tmr); tmr = setTimeout(() => t.classList.remove("ver"), ms);
};

/* copiar texto */
OE.ui.copiar = async (txt, msg = "copiado ✔") => {
  try { await navigator.clipboard.writeText(txt); }
  catch { const a = document.createElement("textarea"); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); }
  OE.ui.torrada(msg);
};

/* QR Code em SVG (biblioteca qrcode-generator, MIT) */
OE.ui.qr = (txt, cor = "#0c0c0e") => {
  if (!window.qrcode || !txt) return "";
  const q = window.qrcode(0, "M"); q.addData(txt); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="${cor}"/></svg>`;
};

/* letreiro (logo da parede) em HTML */
OE.ui.letreiro = (cls = "") => `<span class="letreiro ${cls}" aria-label="Onda do Estilo Streetwear"><b>Onda do</b><b>Est<span class="i">i</span>lo</b><small>Streetwear</small></span>`;

/* ------------------------------------------------------------
   MURAL: ornamento em "caligrafite" desenhado por código,
   inspirado no mural do provador (grafite, cinza e oliva).
   Cada semente gera um desenho diferente, sempre simétrico.
   ------------------------------------------------------------ */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
OE.ui.mural = ({ semente = 7, aneis = 6, cores = ["#1c1c20", "#8b8d90", "#b4a33f"], fundo = "none", espinhos = true } = {}) => {
  const r = rng(semente); const C = 500; let defs = "", corpo = "";
  const f = (n) => n.toFixed(1);
  // um "traço de letra": curvas grossas com gancho na ponta
  const glifo = (w, h) => {
    let d = ""; const partes = 2 + Math.floor(r() * 3);
    for (let i = 0; i < partes; i++) {
      const x0 = (r() - .5) * w, y0 = (r() - .5) * h;
      const x1 = (r() - .5) * w * 1.4, y1 = (r() - .5) * h * 1.4;
      const x2 = (r() - .5) * w * 1.4, y2 = (r() - .5) * h * 1.4;
      const x3 = (r() - .5) * w, y3 = (r() - .5) * h;
      d += `M${f(x0)} ${f(y0)}C${f(x1)} ${f(y1)} ${f(x2)} ${f(y2)} ${f(x3)} ${f(y3)}`;
      if (r() < .6) d += `q${f(w * .18)} ${f(-h * .25)} ${f(w * .3)} ${f(-h * .05)}`; // gancho
    }
    if (r() < .5) { const x = (r() - .5) * w, y = (r() - .5) * h; d += `M${f(x)} ${f(y)}h.1`; } // pingo
    return d;
  };
  for (let a = 0; a < aneis; a++) {
    const R = 70 + a * (380 / aneis); const larg = 380 / aneis * .9;
    const n = 8 * (1 + Math.floor(a * .9)); const passo = 360 / n;
    const comp = 2 * Math.PI * R / n;
    const id = `g${semente}-${a}`;
    const cor = cores[(a + (r() < .3 ? 1 : 0)) % cores.length];
    const esp = 3 + r() * (a < 2 ? 3.5 : 6);
    defs += `<g id="${id}"><path d="${glifo(comp * .45, larg * .8)}" transform="translate(${f(comp * .22)} 0)"/><path d="${glifo(comp * .45, larg * .8)}" transform="translate(${f(comp * .22)} 0) scale(-1 1) translate(${f(-comp * .44)} 0)" opacity=".85"/></g>`;
    let anel = "";
    for (let k = 0; k < n; k++) anel += `<use href="#${id}" transform="rotate(${f(k * passo)} ${C} ${C}) translate(${C} ${f(C - R)})"/>`;
    corpo += `<g fill="none" stroke="${cor}" stroke-width="${f(esp)}" stroke-linecap="round" stroke-linejoin="round">${anel}</g>`;
    if (a % 2 === 1) corpo += `<circle cx="${C}" cy="${C}" r="${f(R + larg * .5)}" fill="none" stroke="${cores[0]}" stroke-width="2" stroke-dasharray="2 9" opacity=".55"/>`;
  }
  if (espinhos) { // as "chamas" com gancho da borda do mural
    const n = 28; let ps = "";
    for (let k = 0; k < n; k++) {
      const L = 40 + r() * 50;
      ps += `<path transform="rotate(${f(k * 360 / n + r() * 4)} ${C} ${C})" d="M${C} ${C - 455}q-6 ${f(-L * .6)} 10 ${f(-L)}q-14 ${f(L * .2)} -2 ${f(L * .45)}"/>`;
    }
    corpo += `<g fill="none" stroke="${cores[1]}" stroke-width="7" stroke-linecap="round">${ps}</g>`;
  }
  corpo += `<circle cx="${C}" cy="${C}" r="38" fill="none" stroke="${cores[2]}" stroke-width="9"/><circle cx="${C}" cy="${C}" r="12" fill="${cores[0]}"/>`;
  return `<svg viewBox="-60 -60 1120 1120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${fundo !== "none" ? `<rect x="-60" y="-60" width="1120" height="1120" fill="${fundo}"/>` : ""}<defs>${defs}</defs>${corpo}</svg>`;
};

/* ícones (traço simples, 24×24) */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
OE.ui.ic = {
  sacola: I('<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>'),
  busca: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  fechar: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  zap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>',
  insta: I('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  pin: I('<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'),
  caminhao: I('<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
  check: I('<path d="m5 12 5 5L20 7"/>'),
  mais: I('<path d="M12 5v14M5 12h14"/>'),
  menos: I('<path d="M5 12h14"/>'),
  sino: I('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  casa: I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>'),
  caixa: I('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M8 7V4h8v3"/>'),
  etiqueta: I('<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.5"/>'),
  pessoas: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'),
  grafico: I('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  megafone: I('<path d="M3 10v4l11 5V5L3 10z"/><path d="M14 8a4 4 0 0 1 0 8M6 15l1 5h3l-1-4"/>'),
  ajuste: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  raio: I('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>'),
  seta: I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  voltar: I('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
  copiar: I('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  lixo: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  imprimir: I('<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>'),
  camera: I('<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  relogio: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  sair: I('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>')
};

/* instalar como app (Android/Chrome); no iPhone mostra o passo a passo */
let promptInstalar = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); promptInstalar = e; document.documentElement.classList.add("pode-instalar"); });
OE.ui.instalar = async () => {
  if (promptInstalar) { promptInstalar.prompt(); await promptInstalar.userChoice; promptInstalar = null; return true; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  OE.ui.torrada(ios ? "no iPhone: toca em Compartilhar ⬆️ e depois em “Adicionar à Tela de Início”" : "no menu do navegador, escolhe “Instalar app” ou “Adicionar à tela inicial”", 6500);
  return false;
};
OE.ui.instalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

/* service worker (app abre sem internet) */
OE.ui.registrarSW = () => { if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {}); };
})();
