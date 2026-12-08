/* ============================================================
   Onda do Estilo — leitor de código de barras (Balcão)
   • câmera do celular/computador: usa o leitor nativo do navegador
     (Chrome/Android) e, onde não existe (iPhone/Safari, Firefox),
     o ZXing em WebAssembly que fica guardado no próprio site
     (assets/js/vendor, MIT) — funciona sem internet;
   • leitor USB/Bluetooth (pistola): ele "digita" o código e dá Enter;
   • desenha código de barras (Code 128) para as etiquetas da loja.
   ============================================================ */
(() => {
"use strict";
const OE = window.OE;
const { $, esc, ic } = OE.ui;
const FORMATOS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "itf", "qr_code"];
const BASE = (document.currentScript && document.currentScript.src.replace(/leitor\.js.*$/, "")) || "assets/js/";

/* ---------- som e vibração ---------- */
let audio = null;
function bip(ok = true) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notas = ok ? [[1568, 0, .07]] : [[220, 0, .12], [196, .15, .14]];
    notas.forEach(([f, t, d]) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = ok ? "square" : "sawtooth"; o.frequency.value = f; g.gain.setValueAtTime(.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.12, audio.currentTime + t + .01); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + t + d); o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + d + .02); });
  } catch {}
  vibrar(ok ? 30 : [60, 40, 60]);
}
function vibrar(p = 12) { try { navigator.vibrate && navigator.vibrate(p); } catch {} }

/* ---------- detector ---------- */
let detectorPromessa = null;
function carregarScript(src) { return new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => erro(new Error("não consegui carregar o leitor")); document.head.appendChild(s); }); }
function detector() {
  if (detectorPromessa) return detectorPromessa;
  detectorPromessa = (async () => {
    if ("BarcodeDetector" in window && !OE.leitor._forcarZxing) {
      try {
        const sup = await window.BarcodeDetector.getSupportedFormats();
        if (sup.includes("ean_13") && sup.includes("code_128")) return { d: new window.BarcodeDetector({ formats: FORMATOS.filter((f) => sup.includes(f)) }), tipo: "nativo" };
      } catch {}
    }
    if (!window.BarcodeDetectionAPI) await carregarScript(BASE + "vendor/barcode-detector.js");
    const api = window.BarcodeDetectionAPI;
    api.setZXingModuleOverrides({ locateFile: (arq, pre) => (arq.endsWith(".wasm") ? BASE + "vendor/zxing_reader.wasm" : pre + arq) });
    return { d: new api.BarcodeDetector({ formats: FORMATOS }), tipo: "zxing" };
  })();
  detectorPromessa.catch(() => (detectorPromessa = null));
  return detectorPromessa;
}

/* ---------- câmera ---------- */
const temCamera = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext;

/**
 * Abre o leitor em tela cheia.
 * aoLer(codigo) → { ok, titulo, texto, foto } | Promise — o que aparece no cartão do último bipe.
 * continuo: true = continua lendo (bipar várias peças); false = fecha no primeiro código aceito.
 */
function abrir({ titulo = "bipa o código", sub = "aponta pra etiqueta", continuo = false, aoLer, aoFechar, rotuloFim = "pronto" } = {}) {
  const d = document.createElement("dialog"); d.className = "leitor";
  d.innerHTML = `<video playsinline muted autoplay></video>
    <div class="leitor-cab"><div><b>${esc(titulo)}</b><small>${esc(sub)}</small></div><button class="leitor-x" data-sair aria-label="fechar">${ic.fechar}</button></div>
    <div class="leitor-mira" aria-hidden="true"><i></i><i></i><i></i><i></i><b class="laser"></b></div>
    <div class="leitor-msg" role="status" aria-live="polite"></div>
    <div class="leitor-ultimo" id="lt-ultimo"></div>
    <form class="leitor-pe" id="lt-form">
      <button type="button" class="leitor-bt" id="lt-luz" hidden aria-label="lanterna">🔦</button>
      <label class="leitor-digitar"><span class="so-leitor">digitar o código</span><input id="lt-cod" inputmode="numeric" autocomplete="off" placeholder="ou digita o código"></label>
      <button class="leitor-bt" aria-label="usar código digitado">${ic.check}</button>
      ${continuo ? `<button type="button" class="leitor-bt fim" data-sair>${esc(rotuloFim)} <span id="lt-n">0</span></button>` : ""}
    </form>`;
  document.body.appendChild(d); d.showModal();
  const video = $("video", d), msg = $(".leitor-msg", d), mira = $(".leitor-mira", d);
  let stream = null, vivo = true, ultimo = "", semVer = 0, lidos = 0, ocupado = false, timer = null;
  const canvas = document.createElement("canvas"); const ctx = canvas.getContext("2d", { willReadFrequently: true });

  const fechar = () => { if (!vivo) return; vivo = false; clearTimeout(timer); stream && stream.getTracks().forEach((t) => t.stop()); d.close(); d.remove(); aoFechar && aoFechar(lidos); };
  d.addEventListener("cancel", (ev) => { ev.preventDefault(); fechar(); });
  d.addEventListener("click", (ev) => { if (ev.target.closest("[data-sair]")) fechar(); });

  async function entregar(cod, deOnde) {
    cod = String(cod || "").trim(); if (!cod || ocupado) return;
    // a mesma etiqueta parada na frente da câmera conta uma vez; tirou do quadro e passou de novo, conta de novo
    if (deOnde === "camera") { if (cod === ultimo) return; ultimo = cod; }
    ocupado = true;
    let r = { ok: true }; try { r = (await (aoLer && aoLer(cod))) || { ok: true }; } catch (e) { r = { ok: false, titulo: e.message }; }
    ocupado = false; if (!vivo) return;
    mostrar(r);
  }
  function mostrar(r) {
    bip(r.ok !== false);
    d.classList.remove("acertou", "errou"); void d.offsetWidth; d.classList.add(r.ok !== false ? "acertou" : "errou");
    if (r.ok !== false && !r.opcoes) lidos++;
    const n = $("#lt-n", d); if (n) { n.textContent = lidos; n.animate([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], { duration: 260 }); }
    $("#lt-ultimo", d).innerHTML = `<div class="lt-cartao ${r.ok === false ? "ruim" : ""}">${r.foto ? `<img src="${esc(r.foto)}" alt="">` : `<span class="lt-ic">${r.ok === false ? "?" : "✔"}</span>`}<span><b>${esc(r.titulo || cod)}</b><small>${esc(r.texto || cod)}</small></span>${r.acao ? `<button type="button" class="bt pequeno claro" id="lt-acao">${esc(r.acao.rotulo)}</button>` : ""}</div>${r.opcoes ? `<div class="lt-opcoes">${r.opcoes.map((o, i) => `<button type="button" data-op="${i}" ${o.off ? "disabled" : ""}>${esc(o.rotulo)}</button>`).join("")}</div>` : ""}`;
    const ac = $("#lt-acao", d); ac && (ac.onclick = () => { fechar(); r.acao.fazer(); });
    d.querySelectorAll("[data-op]").forEach((b) => (b.onclick = async () => { const x = await r.opcoes[+b.dataset.op].fazer(); if (x) mostrar(x); }));
    if (r.ok !== false && !continuo && !r.opcoes) setTimeout(fechar, 450);
  }

  $("#lt-form", d).addEventListener("submit", (ev) => { ev.preventDefault(); const i = $("#lt-cod", d); entregar(i.value, "digitado"); i.value = ""; });

  async function ligarCamera() {
    if (!temCamera()) { msg.textContent = window.isSecureContext ? "esse aparelho não deixou usar a câmera. digita o código ou usa a pistola de leitura." : "a câmera só funciona no site com https (no ar). por enquanto, digita o código."; d.classList.add("sem-camera"); $("#lt-cod", d).focus(); return; }
    msg.textContent = "abrindo a câmera…";
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (!vivo) return stream.getTracks().forEach((t) => t.stop());
      video.srcObject = stream; await video.play().catch(() => {});
      const trilha = stream.getVideoTracks()[0];
      const cap = trilha.getCapabilities ? trilha.getCapabilities() : {};
      if (cap.torch) { const b = $("#lt-luz", d); b.hidden = false; let on = false; b.onclick = () => { on = !on; trilha.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); b.classList.toggle("on", on); }; }
      if (cap.focusMode && cap.focusMode.includes("continuous")) trilha.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
      msg.textContent = "";
    } catch (e) {
      d.classList.add("sem-camera");
      msg.textContent = /Permission|NotAllowed/i.test(e.name + e.message) ? "a câmera foi bloqueada. libera nas configurações do navegador ou digita o código." : "não achei câmera. digita o código ou usa a pistola de leitura.";
      return;
    }
    let det;
    try { det = (await detector()).d; } catch (e) { msg.textContent = e.message + ". digita o código."; return; }
    const ler = async () => {
      if (!vivo) return;
      if (video.readyState >= 2 && !ocupado) {
        // lê só o que aparece dentro da mira (o vídeo está em "cover": converte a mira da tela pro quadro da câmera)
        const vw = video.videoWidth, vh = video.videoHeight, vb = video.getBoundingClientRect(), mb = mira.getBoundingClientRect();
        const k = Math.max(vb.width / vw, vb.height / vh), ox = (vb.width - vw * k) / 2, oy = (vb.height - vh * k) / 2;
        let x = (mb.left - vb.left - ox) / k, y = (mb.top - vb.top - oy) / k, w = mb.width / k, h = mb.height / k;
        x = 0; w = vw; // a largura toda da câmera (a etiqueta costuma passar da borda da tela quando a pessoa chega perto)
        y -= h * .3; h *= 1.6; // e um pouco acima e abaixo da mira (etiqueta torta)
        x = Math.max(0, x); y = Math.max(0, y); w = Math.min(vw - x, w); h = Math.min(vh - y, h);
        const esc2 = Math.min(1, 960 / w); canvas.width = Math.round(w * esc2); canvas.height = Math.round(h * esc2);
        ctx.drawImage(video, x, y, w, h, 0, 0, canvas.width, canvas.height);
        let achou = "";
        try { const r = await det.detect(canvas); achou = (r && r[0] && r[0].rawValue) || ""; } catch {}
        if (achou) { semVer = 0; entregar(achou, "camera"); } else if (++semVer >= 5) ultimo = ""; // sumiu da mira por uns quadros: libera bipar a mesma de novo
      }
      timer = setTimeout(ler, 140);
    };
    ler();
  }
  ligarCamera();
  return { fechar, entregar, mostrar };
}

/* ---------- pistola de leitura (USB/Bluetooth) ----------
   Ela digita muito rápido e termina com Enter. Fora de campos de texto,
   pega o código e chama fn(código). Dentro de um campo, deixa o campo tratar. */
function teclado(fn) {
  let buf = "", ultimo = 0;
  const h = (ev) => {
    const alvo = ev.target; if (alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName))) return;
    if (document.querySelector("dialog.leitor[open]")) return;
    const t = performance.now(); if (t - ultimo > 80) buf = ""; ultimo = t;
    if (ev.key === "Enter") { if (buf.length >= 4) { ev.preventDefault(); const c = buf; buf = ""; fn(c); } buf = ""; return; }
    if (ev.key.length === 1) buf += ev.key;
  };
  document.addEventListener("keydown", h, true);
  return () => document.removeEventListener("keydown", h, true);
}

/* ---------- Code 128 (B) em SVG para as etiquetas ---------- */
const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
function barras(texto, { altura = 40, legenda = true } = {}) {
  const t = String(texto).replace(/[^\x20-\x7e]/g, "");
  const cods = [104, ...[...t].map((c) => c.charCodeAt(0) - 32)];
  cods.push(cods.reduce((s, v, i) => s + v * (i || 1), 0) % 103, 106);
  let x = 10, d = ""; // 10 módulos de margem em branco de cada lado
  cods.forEach((c) => { [...C128[c]].forEach((w, i) => { w = +w; if (i % 2 === 0) d += `M${x} 0h${w}v${altura}h-${w}z`; x += w; }); });
  const W = x + 10, H = altura + (legenda ? 14 : 0);
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="código de barras ${esc(t)}"><rect width="${W}" height="${H}" fill="#fff"/><path d="${d}" fill="#000"/>${legenda ? `<text x="${W / 2}" y="${H - 2}" font-family="monospace" font-size="11" text-anchor="middle">${esc(t)}</text>` : ""}</svg>`;
}

OE.leitor = { abrir, teclado, bip, vibrar, detector, temCamera, barras, _forcarZxing: false };
})();
