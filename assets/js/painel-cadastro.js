/* ============================================================
   Onda do Estilo — Balcão: CADASTRO DE PRODUTO (passo a passo)
   bipa o código → fotos → que peça é → tamanhos → preço → legenda → no ar
   Tudo com o polegar no celular; no computador, teclado e pistola.
   O rascunho fica salvo: se o app fechar no meio, continua de onde parou.
   ============================================================ */
(() => {
"use strict";
const { $, $$, esc, ic } = OE.ui;
const R$ = OE.fmt.dinheiro;
const B = OE.balcao;
const KR = "onda:rascunho";
const PASSOS = [["codigo", "código"], ["fotos", "fotos"], ["peca", "peça"], ["tamanhos", "tamanhos"], ["preco", "preço"], ["legenda", "legenda"], ["noar", "no ar"]];
const CAT_EMOJI = { camisetas: "👕", bermudas: "🩳", calcas: "👖", tenis: "👟", chinelos: "🩴", bones: "🧢", acessorios: "👜" };
const CAT_NOME = { camisetas: "Camiseta", bermudas: "Bermuda", calcas: "Calça", tenis: "Tênis", chinelos: "Chinelo Slide", bones: "Boné", acessorios: "" };
const CAT_GRADE = { camisetas: "roupa", bermudas: "roupa", calcas: "jeans", tenis: "tenis", chinelos: "chinelo", bones: "unico", acessorios: "unico" };
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
const num = (v) => Number(String(v ?? "").replace(/\./g, "").replace(",", ".")) || 0;

/* ---------- fotos: reduz, gira ---------- */
B.foto = {
  ler(arquivo, max = 1080) {
    return new Promise((ok, erro) => {
      const img = new Image(); const url = URL.createObjectURL(arquivo);
      img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const W = Math.round(img.width * k), H = Math.round(img.height * k); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url); ok(c.toDataURL("image/webp", .82)); };
      img.onerror = () => { URL.revokeObjectURL(url); erro(new Error("não consegui ler essa foto")); }; img.src = url;
    });
  },
  girar(src) {
    return new Promise((ok) => { const img = new Image(); img.onload = () => { const c = document.createElement("canvas"); c.width = img.height; c.height = img.width; const x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2); x.rotate(Math.PI / 2); x.drawImage(img, -img.width / 2, -img.height / 2); ok(c.toDataURL("image/webp", .85)); }; img.onerror = () => ok(src); img.src = src; });
  }
};

/* ---------- rascunho ---------- */
function novoRascunho(base = {}) {
  return Object.assign({ passo: 0, cb: "", cbTam: "*", fotos: [], nome: "", marca: "", categoria: "", grade: [], preco: "", custo: "", precoDe: "", modo: "onda", clima: "", n: 0, hashtags: true, legOnda: "", legEu: "", publicado: true, novo: true, destaque: false, criado: null }, base);
}
let r = null, dlg = null, pararPistola = null;
const guardar = () => { if (r.criado) return descartar(); try { localStorage.setItem(KR, JSON.stringify(r)); } catch { try { localStorage.setItem(KR, JSON.stringify({ ...r, fotos: [] })); } catch {} } };
const descartar = () => localStorage.removeItem(KR);

/* produto "de mentira" com o que já foi preenchido (prévia e legenda) */
function comoProduto() {
  return { id: "previa", nome: r.nome || sugestaoNome() || "peça nova", marca: r.marca, categoria: r.categoria || "camisetas", preco: num(r.preco), precoDe: num(r.precoDe), fotos: r.fotos, grade: r.grade.length ? r.grade : [{ tam: "único", qtd: 1 }], novo: r.novo, publicado: true };
}
function sugestaoNome() { return [CAT_NOME[r.categoria] || "", r.marca].filter(Boolean).join(" "); }
const legenda = () => (r.modo === "eu" ? r.legEu : r.legOnda).trim();

/* ---------- abrir ---------- */
function abrir(opts = {}) {
  let salvo = null; try { salvo = JSON.parse(localStorage.getItem(KR)); } catch {}
  if (salvo && !salvo.criado && !opts.cb && (salvo.fotos.length || salvo.nome || salvo.cb)) {
    r = salvo; montar(); OE.ui.torrada("continuando o cadastro de onde parou ✌🏼");
  } else { r = novoRascunho({ cb: opts.cb || "", marca: opts.marca || "" }); montar(); }
  if (opts.cb) { r.passo = 0; verificarCodigo(); }
}
function montar() {
  B.fechar();
  dlg && dlg.remove();
  dlg = document.createElement("dialog"); dlg.className = "cad";
  document.body.appendChild(dlg); dlg.showModal();
  dlg.addEventListener("cancel", (ev) => { ev.preventDefault(); sair(); });
  pararPistola && pararPistola();
  pararPistola = OE.leitor.teclado((c) => { if (PASSOS[r.passo][0] === "codigo") { r.cb = c; verificarCodigo(); } else if (PASSOS[r.passo][0] === "tamanhos") biparTamanho(c); });
  pintar(0);
}
async function sair() {
  if (!r.criado && (r.fotos.length || r.nome || r.cb)) {
    if (!(await confirmarLocal("sair do cadastro?", "o rascunho fica guardado. da próxima vez que tocar em + produto, continua daqui.", "sair"))) return;
  } else descartar();
  pararPistola && pararPistola(); pararPistola = null;
  dlg.close(); dlg.remove(); dlg = null;
  if (location.hash.startsWith("#estoque/")) history.replaceState(null, "", "#estoque");
  B.repintar && B.repintar();
}
function confirmarLocal(titulo, texto, sim) {
  return new Promise((ok) => {
    const c = document.createElement("dialog"); c.className = "modal";
    c.innerHTML = `<div class="m-cab"><h2>${esc(titulo)}</h2></div><div class="m-corpo"><p style="margin:0">${esc(texto)}</p></div><div class="m-pe"><button class="bt vazado" data-r="0">ficar</button><button class="bt roxo" data-r="1">${esc(sim)}</button></div>`;
    document.body.appendChild(c); c.showModal();
    c.addEventListener("click", (ev) => { const b = ev.target.closest("[data-r]"); if (b) { c.close(); c.remove(); ok(b.dataset.r === "1"); } });
    c.addEventListener("cancel", () => { c.remove(); ok(false); });
  });
}

/* ---------- moldura ---------- */
function pintar(dir = 1) {
  guardar();
  const [id] = PASSOS[r.passo];
  const ultimo = r.passo === PASSOS.length - 1;
  dlg.innerHTML = `<header class="cad-topo">
      <button class="cad-x" data-acao="sair" aria-label="sair do cadastro">${ic.fechar}</button>
      <ol class="cad-passos" aria-label="passos">${PASSOS.map(([pid, n], i) => `<li><button data-ir="${i}" class="${i === r.passo ? "on" : i < r.passo ? "ok" : ""}" ${r.criado ? "disabled" : ""} aria-label="passo ${i + 1}: ${n}" ${i === r.passo ? 'aria-current="step"' : ""}><i></i><span>${n}</span></button></li>`).join("")}</ol>
      <span class="cad-conta mono">${r.passo + 1}/${PASSOS.length}</span>
    </header>
    <section class="cad-corpo ${reduz ? "" : dir > 0 ? "vem-dir" : dir < 0 ? "vem-esq" : ""}" id="cad-corpo">${TELAS[id].html()}</section>
    ${r.criado ? "" : `<footer class="cad-pe">
      ${r.passo > 0 ? `<button class="bt vazado claro-borda" data-acao="voltar" aria-label="voltar">${ic.voltar}</button>` : ""}
      ${ultimo ? `<button class="bt roxo cad-noar" data-acao="publicar">${r.publicado ? "botar no ar 🔥" : "salvar no estoque"}</button>` : `<button class="bt roxo" data-acao="seguir">${TELAS[id].pular && TELAS[id].pular() ? "pular" : "seguir"} ${ic.seta}</button>`}
    </footer>`}`;
  dlg.querySelector("[data-acao=sair]").onclick = sair;
  dlg.querySelectorAll("[data-ir]").forEach((b) => (b.onclick = () => irPara(+b.dataset.ir)));
  const vt = dlg.querySelector("[data-acao=voltar]"); vt && (vt.onclick = () => irPara(r.passo - 1));
  const sg = dlg.querySelector("[data-acao=seguir]"); sg && (sg.onclick = () => irPara(r.passo + 1));
  const pb = dlg.querySelector("[data-acao=publicar]"); pb && (pb.onclick = publicar);
  TELAS[id].ligar && TELAS[id].ligar($("#cad-corpo", dlg));
}
function irPara(i) {
  if (i < 0 || i >= PASSOS.length) return;
  if (i > r.passo) { // só trava o que é obrigatório
    for (let k = r.passo; k < i; k++) { const erro = TELAS[PASSOS[k][0]].validar && TELAS[PASSOS[k][0]].validar(); if (erro) { r.passo !== k && (r.passo = k, pintar(0)); tremer(); OE.ui.torrada(erro); return; } }
  }
  if (PASSOS[i][0] === "tamanhos" && !r.grade.length) aplicarPreset(CAT_GRADE[r.categoria] || "roupa");
  if (PASSOS[i][0] === "legenda" && !r.legOnda) gerarLegenda(false);
  const dir = i > r.passo ? 1 : -1; r.passo = i; OE.leitor.vibrar(8); pintar(dir);
  dlg.querySelector(".cad-corpo").scrollTop = 0;
}
function tremer() { const c = $("#cad-corpo", dlg); c && c.animate([{ transform: "translateX(0)" }, { transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(0)" }], { duration: 260 }); OE.leitor.vibrar([40, 30, 40]); }

/* ============================================================
   PASSOS
   ============================================================ */
const TELAS = {};

/* 1. código de barras */
function verificarCodigo() {
  const achou = r.cb ? OE.estoque.porCodigo(r.cb) : null;
  r.achou = achou ? { id: achou.p.id, tam: achou.tam } : null;
  if (dlg) pintar(0);
}
TELAS.codigo = {
  pular: () => !r.cb,
  html() {
    const a = r.achou && OE.estoque.produto(r.achou.id);
    return `<h2 class="cad-tit">bipa a etiqueta</h2><p class="cad-sub">o código de barras que veio na peça. assim, depois, é só bipar pra vender ou contar o estoque.</p>
    ${r.cb ? `<div class="cad-cb ${a ? "repetido" : ""}"><div class="cad-cb-barras">${OE.leitor.barras(r.cb.length > 20 ? r.cb.slice(0, 20) : r.cb, { altura: 46, legenda: false })}</div><b class="mono">${esc(r.cb)}</b><button class="bt pequeno vazado" data-trocar>trocar</button></div>
      ${a ? `<div class="cad-achou"><img src="${esc(a.fotos[0] || "")}" alt=""><div><small class="mono">esse código já é de</small><strong>${esc(a.nome)}${r.achou.tam ? ` · ${esc(r.achou.tam)}` : ""}</strong><small>${a.grade.map((g) => `${g.tam}: ${g.qtd}`).join(" · ")}</small></div></div>
        <div class="cad-acoes-achou">${r.achou.tam ? `<button class="bt roxo" data-mais1>chegou mais 1 (${esc(r.achou.tam)})</button>` : ""}<button class="bt vazado claro-borda" data-abrir>abrir o produto</button><button class="bt vazado claro-borda" data-trocar>bipar outro</button></div>` : `<p class="cad-ok">✔ código novo. bora cadastrar!</p>`}`
    : `<button class="cad-bipar" data-camera>${ic.camera}<b>abrir a câmera</b><small>aponta pro código de barras da etiqueta</small><i class="cad-bipar-laser"></i></button>
      <form class="cad-digitar" data-form><label class="campo">ou digita / usa a pistola<input name="cb" inputmode="numeric" autocomplete="off" placeholder="7891234567890"></label><button class="bt vazado claro-borda">ok</button></form>
      <p class="cad-dica">sem código? toca em <b>pular</b>. a loja imprime uma etiqueta própria depois (Estoque → etiquetas).</p>`}`;
  },
  ligar(el) {
    const cam = $("[data-camera]", el);
    if (cam) cam.onclick = () => OE.leitor.abrir({ titulo: "bipa a etiqueta", sub: "código de barras da peça", aoLer: (c) => { r.cb = c; const a = OE.estoque.porCodigo(c); return a ? { ok: true, titulo: "já cadastrado", texto: a.p.nome, foto: a.p.fotos[0] } : { ok: true, titulo: "código novo ✔", texto: c }; }, aoFechar: () => verificarCodigo() });
    const f = $("[data-form]", el); if (f) { f.onsubmit = (ev) => { ev.preventDefault(); const v = f.cb.value.trim(); if (!v) return; r.cb = v; OE.leitor.bip(); verificarCodigo(); }; if (!matchMedia("(pointer:coarse)").matches) f.cb.focus(); }
    $$("[data-trocar]", el).forEach((b) => (b.onclick = () => { r.cb = ""; r.achou = null; pintar(0); }));
    const ab = $("[data-abrir]", el); ab && (ab.onclick = () => { const id = r.achou.id; r = novoRascunho(); descartar(); pararPistola && pararPistola(); dlg.close(); dlg.remove(); dlg = null; location.hash = "#estoque/" + id; });
    const m1 = $("[data-mais1]", el); m1 && (m1.onclick = () => { const p = OE.estoque.produto(r.achou.id); OE.estoque.mover(p, r.achou.tam, 1, "entrada", "bipe", B.usuario.nome); OE.dados.salvar(); OE.leitor.bip(); OE.ui.torrada(`+1 ${p.nome} (${r.achou.tam}) ✔`); r.cb = ""; r.achou = null; pintar(0); });
  },
  validar: () => (r.achou ? "esse código já tem dono. bipa outro ou abre o produto." : "")
};

/* 2. fotos */
TELAS.fotos = {
  pular: () => !r.fotos.length,
  html() {
    return `<h2 class="cad-tit">fotos</h2><p class="cad-sub">a primeira é a capa do site. arrasta pra mudar a ordem, toca pra girar ou tirar.</p>
    <div class="cad-fotos" id="cad-fotos">${r.fotos.map((f, i) => `<figure class="cad-foto" data-i="${i}" tabindex="0">${i === 0 ? '<span class="cad-capa">capa</span>' : ""}<img src="${esc(f)}" alt="foto ${i + 1}" draggable="false"></figure>`).join("")}
      <label class="cad-add">${ic.camera}<b>tirar foto</b><input type="file" accept="image/*" capture="environment" hidden data-arq></label>
      <label class="cad-add">${ic.mais}<b>da galeria</b><input type="file" accept="image/*" multiple hidden data-arq></label></div>
    <p class="cad-dica">dica: fundo liso (a parede branca da loja é perfeita), luz de frente e a peça inteira no quadro.</p>`;
  },
  ligar(el) {
    $$("[data-arq]", el).forEach((inp) => (inp.onchange = async () => {
      const arqs = [...inp.files]; if (!arqs.length) return;
      OE.ui.torrada(arqs.length > 1 ? `preparando ${arqs.length} fotos…` : "preparando a foto…", 1500);
      for (const a of arqs) { try { r.fotos.push(await B.foto.ler(a)); } catch (e) { OE.ui.torrada(e.message); } }
      OE.leitor.vibrar(15); pintar(0);
      const ult = $$(".cad-foto", dlg).pop(); ult && !reduz && ult.animate([{ transform: "scale(.4) rotate(-12deg)", opacity: 0 }, { transform: "scale(1.06) rotate(2deg)", opacity: 1 }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1.2)" });
    }));
    ordenavel($("#cad-fotos", el), (de, para) => { const [f] = r.fotos.splice(de, 1); r.fotos.splice(para, 0, f); pintar(0); }, (i) => acoesFoto(i));
  }
};
function acoesFoto(i) {
  const c = document.createElement("dialog"); c.className = "modal";
  c.innerHTML = `<div class="m-cab"><h2>foto ${i + 1}</h2><button class="ic-bt" data-f="x" aria-label="fechar">${ic.fechar}</button></div><div class="m-corpo" style="text-align:center"><img src="${esc(r.fotos[i])}" alt="" style="max-height:46vh;margin:auto;border-radius:12px"></div>
    <div class="m-pe">${i ? `<button class="bt vazado" data-f="capa">⭐ virar capa</button>` : ""}<button class="bt vazado" data-f="girar">↻ girar</button><button class="bt" data-f="tirar" style="background:var(--vermelho);border-color:var(--vermelho)">${ic.lixo} tirar</button></div>`;
  document.body.appendChild(c); c.showModal();
  const fim = () => { c.close(); c.remove(); pintar(0); };
  c.addEventListener("cancel", () => c.remove());
  c.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-f]"); if (!b && ev.target !== c) return; if (!b) return fim();
    const f = b.dataset.f;
    if (f === "capa") { const [x] = r.fotos.splice(i, 1); r.fotos.unshift(x); }
    if (f === "girar") { r.fotos[i] = await B.foto.girar(r.fotos[i]); }
    if (f === "tirar") r.fotos.splice(i, 1);
    fim();
  });
}
/* arrastar pra reordenar (dedo ou mouse); toque rápido abre as ações */
function ordenavel(grade, aoMover, aoTocar) {
  $$(".cad-foto", grade).forEach((el) => {
    let ini = null, arrastando = false, alvo = -1, id = null;
    el.addEventListener("pointerdown", (ev) => { id = ev.pointerId; ini = { x: ev.clientX, y: ev.clientY }; el.setPointerCapture(id); });
    el.addEventListener("pointermove", (ev) => {
      if (ev.pointerId !== id || !ini) return;
      const dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
      if (!arrastando && Math.hypot(dx, dy) > 8) { arrastando = true; el.classList.add("arrastando"); OE.leitor.vibrar(10); }
      if (!arrastando) return;
      el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08) rotate(${dx / 30}deg)`;
      alvo = -1; $$(".cad-foto", grade).forEach((o) => { o.classList.remove("alvo"); if (o === el) return; const b = o.getBoundingClientRect(); if (ev.clientX > b.left && ev.clientX < b.right && ev.clientY > b.top && ev.clientY < b.bottom) { alvo = +o.dataset.i; o.classList.add("alvo"); } });
    });
    const solta = (ev) => {
      if (ev.pointerId !== id) return; id = null;
      if (arrastando) { el.classList.remove("arrastando"); el.style.transform = ""; if (alvo >= 0) aoMover(+el.dataset.i, alvo); else $$(".alvo", grade).forEach((o) => o.classList.remove("alvo")); }
      else if (ev.type === "pointerup") aoTocar(+el.dataset.i);
      arrastando = false; ini = null; alvo = -1;
    };
    el.addEventListener("pointerup", solta); el.addEventListener("pointercancel", solta);
    el.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); aoTocar(+el.dataset.i); } });
  });
}

/* 3. que peça é */
TELAS.peca = {
  html() {
    const e = OE.dados.get();
    const marcas = [...new Set([...(e.config.marcas || []), ...e.produtos.map((p) => p.marca).filter(Boolean)])];
    const sug = sugestaoNome();
    return `<h2 class="cad-tit">que peça é?</h2>
    <div class="cad-grupo"><span class="cad-rot">categoria</span><div class="cad-cats">${e.config.categorias.map((c) => `<button data-cat="${c.id}" aria-pressed="${r.categoria === c.id}"><span>${CAT_EMOJI[c.id] || "🏷️"}</span>${esc(c.nome)}</button>`).join("")}</div></div>
    <div class="cad-grupo"><span class="cad-rot">marca</span><div class="cad-marcas">${marcas.map((m) => `<button class="adesivo-bt" data-marca="${esc(m)}" aria-pressed="${r.marca === m}">${esc(m)}</button>`).join("")}<input class="cad-marca-outra" data-outra placeholder="+ outra" value="${marcas.includes(r.marca) ? "" : esc(r.marca)}" aria-label="outra marca"></div></div>
    <label class="campo cad-nome">nome da peça<input data-nome value="${esc(r.nome)}" placeholder="${esc(sug || "Camiseta Chronic Script Preta")}" autocomplete="off" enterkeyhint="next"></label>
    ${sug && !r.nome ? `<button class="cad-sug" data-sug>usar "<b>${esc(sug)}</b>" e completar ✍️</button>` : ""}
    <p class="cad-dica">coloca a cor e o modelo no nome: ajuda o cliente a achar na busca.</p>`;
  },
  ligar(el) {
    el.addEventListener("click", (ev) => {
      const c = ev.target.closest("[data-cat]"); if (c) { const mudou = r.categoria !== c.dataset.cat; r.categoria = c.dataset.cat; if (mudou) r.grade = []; OE.leitor.vibrar(8); manter(el); return; }
      const m = ev.target.closest("[data-marca]"); if (m) { r.marca = r.marca === m.dataset.marca ? "" : m.dataset.marca; OE.leitor.vibrar(8); manter(el); return; }
      const s = ev.target.closest("[data-sug]"); if (s) { r.nome = sugestaoNome() + " "; manter(el); const i = $("[data-nome]", dlg); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
    });
    $("[data-nome]", el).oninput = (ev) => { r.nome = ev.target.value; guardar(); };
    $("[data-nome]", el).onkeydown = (ev) => { if (ev.key === "Enter") irPara(r.passo + 1); };
    $("[data-outra]", el).oninput = (ev) => { r.marca = ev.target.value.trim(); $$("[data-marca]", el).forEach((b) => b.setAttribute("aria-pressed", "false")); guardar(); };
  },
  validar: () => (!r.categoria ? "escolhe a categoria" : !r.nome.trim() ? "coloca o nome da peça" : "")
};
/* repinta o passo mantendo o foco/rolagem */
function manter(el) { const y = el.scrollTop; pintar(0); const c = $("#cad-corpo", dlg); c.classList.remove("vem-dir", "vem-esq"); c.scrollTop = y; }

/* 4. tamanhos e quantidades */
function aplicarPreset(k) {
  const ant = Object.fromEntries(r.grade.map((g) => [g.tam, g]));
  r.grade = (B.PRESETS[k] || B.PRESETS.roupa).map((t) => ({ tam: t, qtd: ant[t] ? ant[t].qtd : 0, cb: ant[t] ? ant[t].cb || "" : "" }));
  if (r.cbTam !== "*" && !r.grade.some((g) => g.tam === r.cbTam)) r.cbTam = "*";
  if (r.grade.length === 1) r.cbTam = "*";
}
let tamAtivo = "";
function biparTamanho(c) {
  const lc = OE.estoque.limpaCodigo;
  // código já usado em outro produto?
  const outro = OE.estoque.porCodigo(c);
  if (outro) { OE.leitor.bip(false); OE.ui.torrada(`esse código é de ${outro.p.nome}`); return { ok: false, titulo: "código de outro produto", texto: outro.p.nome, foto: outro.p.fotos[0] }; }
  let g = r.grade.find((x) => x.cb && lc(x.cb) === lc(c));
  if (!g && lc(r.cb) === lc(c)) g = r.cbTam === "*" ? (r.grade.find((x) => x.tam === tamAtivo) || r.grade[0]) : r.grade.find((x) => x.tam === r.cbTam);
  if (!g) { g = r.grade.find((x) => x.tam === tamAtivo && !x.cb) || r.grade.find((x) => !x.cb && lc(r.cb) !== lc(c)); if (g) g.cb = c; }
  if (!g) { OE.leitor.bip(false); return { ok: false, titulo: "não sei de que tamanho é", texto: "toca num tamanho antes de bipar" }; }
  g.qtd++; tamAtivo = g.tam; guardar();
  if (dlg && PASSOS[r.passo][0] === "tamanhos") { manter($("#cad-corpo", dlg)); const lin = $(`[data-lin="${CSS.escape(g.tam)}"]`, dlg); lin && !reduz && lin.animate([{ background: "rgba(180,163,63,.5)" }, { background: "transparent" }], { duration: 600 }); }
  return { ok: true, titulo: `+1 no ${g.tam}`, texto: `${g.qtd} ${g.qtd > 1 ? "peças" : "peça"} no ${g.tam}` };
}
TELAS.tamanhos = {
  html() {
    if (!tamAtivo || !r.grade.some((g) => g.tam === tamAtivo)) tamAtivo = (r.grade[0] || {}).tam || "";
    const tot = r.grade.reduce((s, g) => s + g.qtd, 0);
    const presets = [["roupa", "P M G GG"], ["roupa+", "PP ao XG"], ["jeans", "38 ao 46"], ["tenis", "37 ao 44"], ["chinelo", "37/38…"], ["unico", "único"]];
    const atual = presets.find(([k]) => (B.PRESETS[k] || []).join() === r.grade.map((g) => g.tam).join());
    return `<h2 class="cad-tit">quantas chegaram?</h2><p class="cad-sub">${tot} ${tot === 1 ? "peça" : "peças"} no total. toca no tamanho e usa + e −, ou bipa peça por peça.</p>
    <div class="cad-presets">${presets.map(([k, n]) => `<button data-preset="${k}" aria-pressed="${atual && atual[0] === k}">${n}</button>`).join("")}</div>
    ${r.cb && r.grade.length > 1 ? `<div class="cad-grupo"><span class="cad-rot">o código <b class="mono">${esc(r.cb)}</b> é de qual tamanho?</span><div class="cad-presets"><button data-cbtam="*" aria-pressed="${r.cbTam === "*"}">todos</button>${r.grade.map((g) => `<button data-cbtam="${esc(g.tam)}" aria-pressed="${r.cbTam === g.tam}">${esc(g.tam)}</button>`).join("")}</div></div>` : ""}
    <div class="cad-grade">${r.grade.map((g) => `<div class="cad-lin ${g.tam === tamAtivo ? "ativo" : ""}" data-lin="${esc(g.tam)}">
      <button class="cad-tam" data-ativo="${esc(g.tam)}">${esc(g.tam)}${g.cb || (r.cb && (r.cbTam === g.tam)) ? '<small>▮▮▯▮</small>' : ""}</button>
      <div class="cad-passo"><button data-d="-1" data-t="${esc(g.tam)}" aria-label="menos um ${esc(g.tam)}">${ic.menos}</button><output>${g.qtd}</output><button data-d="1" data-t="${esc(g.tam)}" aria-label="mais um ${esc(g.tam)}">${ic.mais}</button></div></div>`).join("")}</div>
    <button class="bt vazado claro-borda cad-bipar-pecas" data-bipar>${ic.camera} bipar peça por peça</button>`;
  },
  ligar(el) {
    el.addEventListener("click", (ev) => {
      const p = ev.target.closest("[data-preset]"); if (p) { aplicarPreset(p.dataset.preset); tamAtivo = ""; manter(el); return; }
      const ct = ev.target.closest("[data-cbtam]"); if (ct) { r.cbTam = ct.dataset.cbtam; manter(el); return; }
      const a = ev.target.closest("[data-ativo]"); if (a) { tamAtivo = a.dataset.ativo; OE.leitor.vibrar(6); manter(el); return; }
      const d = ev.target.closest("[data-d]"); if (d) {
        const g = r.grade.find((x) => x.tam === d.dataset.t); g.qtd = Math.max(0, g.qtd + +d.dataset.d); tamAtivo = g.tam; OE.leitor.vibrar(8); guardar();
        const o = d.parentElement.querySelector("output"); o.textContent = g.qtd; !reduz && o.animate([{ transform: `translateY(${+d.dataset.d > 0 ? 10 : -10}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 180 });
        $$(".cad-lin", el).forEach((l) => l.classList.toggle("ativo", l.dataset.lin === g.tam));
        const tot = r.grade.reduce((s, x) => s + x.qtd, 0); $(".cad-sub", el).textContent = `${tot} ${tot === 1 ? "peça" : "peças"} no total. toca no tamanho e usa + e −, ou bipa peça por peça.`;
      }
    });
    $("[data-bipar]", el).onclick = () => OE.leitor.abrir({ titulo: "bipa cada peça", sub: tamAtivo ? `código novo vai pro ${tamAtivo}` : "", continuo: true, rotuloFim: "pronto", aoLer: biparTamanho, aoFechar: () => manter($("#cad-corpo", dlg)) });
  },
  validar: () => (!r.grade.length ? "escolhe os tamanhos" : "")
};

/* 5. preço (teclado grande, do jeito da maquininha) */
TELAS.preco = {
  html() {
    const c = OE.dados.get().config; const v = num(r.preco);
    const pix = v * (1 - (c.pix.descontoPct || 0) / 100); const parc = (c.cartao && c.cartao.parcelasSemJuros) || 3;
    const cu = num(r.custo);
    return `<h2 class="cad-tit">preço</h2>
    <div class="cad-visor" aria-live="polite"><small>R$</small><b id="cad-valor">${r.preco ? esc(r.preco) : "0"}</b><i class="cad-cursor"></i></div>
    <p class="cad-sub" id="cad-pixinfo" style="text-align:center">${v ? `no pix ${R$(pix)} · ou ${parc}× de ${R$(v / parc)}` : "digita o preço de venda"}</p>
    <div class="cad-teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, ",", 0, "⌫"].map((n) => `<button data-k="${n}" aria-label="${n === "⌫" ? "apagar" : n}">${n}</button>`).join("")}</div>
    <details class="cad-mais" ${r.custo || r.precoDe ? "open" : ""}><summary>custo e promoção (opcional)</summary>
      <div class="cad-duas"><label class="campo">custo da peça<input data-campo="custo" inputmode="decimal" value="${esc(r.custo)}" placeholder="0,00"></label><label class="campo">preço "de" (riscado)<input data-campo="precoDe" inputmode="decimal" value="${esc(r.precoDe)}" placeholder="0,00"></label></div>
      <p class="mono cad-margem" id="cad-margem">${v && cu ? `margem ${Math.round((1 - cu / v) * 100)}% · lucro ${R$(v - cu)} por peça` : ""}</p></details>`;
  },
  ligar(el) {
    const atual = () => {
      const c = OE.dados.get().config; const v = num(r.preco); const cu = num(r.custo); const parc = (c.cartao && c.cartao.parcelasSemJuros) || 3;
      $("#cad-valor", el).textContent = r.preco || "0";
      $("#cad-pixinfo", el).textContent = v ? `no pix ${R$(v * (1 - (c.pix.descontoPct || 0) / 100))} · ou ${parc}× de ${R$(v / parc)}` : "digita o preço de venda";
      $("#cad-margem", el).textContent = v && cu ? `margem ${Math.round((1 - cu / v) * 100)}% · lucro ${R$(v - cu)} por peça` : "";
      guardar();
    };
    const tecla = (k) => {
      let s = r.preco;
      if (k === "⌫") s = s.slice(0, -1);
      else if (k === ",") { if (!s.includes(",")) s = (s || "0") + ","; }
      else { if (s.includes(",") && s.split(",")[1].length >= 2) return; if (s === "0") s = ""; if (s.replace(",", "").length >= 7) return; s += k; }
      r.preco = s; OE.leitor.vibrar(6); atual();
      const b = $("#cad-valor", el); !reduz && b.animate([{ transform: "scale(1.08)" }, { transform: "none" }], { duration: 120 });
    };
    $$("[data-k]", el).forEach((b) => (b.onclick = () => tecla(String(b.dataset.k))));
    $$("[data-campo]", el).forEach((i) => (i.oninput = () => { r[i.dataset.campo] = i.value; atual(); }));
    const kd = (ev) => { if (!dlg || PASSOS[r.passo][0] !== "preco" || /INPUT|TEXTAREA/.test(ev.target.tagName)) return; if (/^\d$/.test(ev.key)) tecla(ev.key); else if (ev.key === "," || ev.key === ".") tecla(","); else if (ev.key === "Backspace") tecla("⌫"); else if (ev.key === "Enter") irPara(r.passo + 1); };
    document.removeEventListener("keydown", TELAS.preco._kd || (() => {})); TELAS.preco._kd = kd; document.addEventListener("keydown", kd);
  },
  validar: () => (!num(r.preco) ? "coloca o preço de venda" : "")
};

/* 6. legenda: a Onda cria ou você escreve */
function gerarLegenda(animar = true) {
  r.legOnda = OE.legenda.gerar(comoProduto(), { clima: r.clima, n: r.n, hashtags: r.hashtags });
  if (!r.clima) r.clima = OE.legenda.climaSugerido(comoProduto());
  if (animar && dlg) {
    const t = $("#cad-leg", dlg); if (!t) return;
    if (reduz) { t.value = r.legOnda; return; }
    const alvo = r.legOnda; let i = 0; t.value = ""; const passo = Math.max(2, Math.round(alvo.length / 45));
    clearInterval(gerarLegenda._t); gerarLegenda._t = setInterval(() => { i += passo; t.value = alvo.slice(0, i); t.scrollTop = t.scrollHeight; if (i >= alvo.length) { clearInterval(gerarLegenda._t); t.value = alvo; } }, 16);
  }
}
TELAS.legenda = {
  html() {
    const cl = OE.legenda.CLIMAS;
    return `<h2 class="cad-tit">legenda</h2>
    <div class="cad-modo" role="tablist"><button role="tab" data-modo="onda" aria-selected="${r.modo === "onda"}">✨ a onda cria</button><button role="tab" data-modo="eu" aria-selected="${r.modo === "eu"}">✍️ eu escrevo</button><i></i></div>
    ${r.modo === "onda" ? `<div class="cad-climas">${Object.entries(cl).map(([k, c]) => `<button data-clima="${k}" aria-pressed="${r.clima === k}">${c.ic} ${c.nome}</button>`).join("")}<button data-outra class="cad-dado" aria-label="sortear outra legenda">🎲 outra</button></div>` : ""}
    <label class="campo cad-leg-campo"><span class="so-leitor">legenda</span><textarea id="cad-leg" rows="11" placeholder="${r.modo === "eu" ? "escreve do teu jeito… o que é a peça, tamanhos, preço, chama no zap 🫵🏼" : ""}">${esc(r.modo === "eu" ? r.legEu : r.legOnda)}</textarea></label>
    <div class="cad-leg-pe">${r.modo === "onda" ? `<label class="cad-chave"><input type="checkbox" data-hash ${r.hashtags ? "checked" : ""}><span></span> hashtags</label>` : `<button class="bt pequeno vazado claro-borda" data-copiar-onda>usar a da onda como base</button>`}<button class="bt pequeno vazado claro-borda" data-copiar>${ic.copiar} copiar</button></div>
    <p class="cad-dica">no site, aparece sem as hashtags. no Instagram, cola inteira.</p>`;
  },
  ligar(el) {
    const t = $("#cad-leg", el);
    t.oninput = () => { if (r.modo === "eu") r.legEu = t.value; else r.legOnda = t.value; guardar(); };
    el.addEventListener("click", (ev) => {
      const m = ev.target.closest("[data-modo]"); if (m) { r.modo = m.dataset.modo; OE.leitor.vibrar(8); manter(el); if (r.modo === "eu" && !matchMedia("(pointer:coarse)").matches) $("#cad-leg", dlg).focus(); return; }
      const c = ev.target.closest("[data-clima]"); if (c) { r.clima = c.dataset.clima; r.n++; manter(el); gerarLegenda(true); return; }
      if (ev.target.closest("[data-outra]")) { r.n++; const d = ev.target.closest("[data-outra]"); !reduz && d.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 400 }); gerarLegenda(true); OE.leitor.vibrar(10); return; }
      if (ev.target.closest("[data-copiar]")) { OE.ui.copiar(legenda(), "legenda copiada ✔ cola no Instagram"); return; }
      if (ev.target.closest("[data-copiar-onda]")) { r.legEu = r.legOnda; manter(el); }
    });
    const h = $("[data-hash]", el); h && (h.onchange = () => { r.hashtags = h.checked; gerarLegenda(true); });
  }
};

/* 7. conferir e botar no ar */
TELAS.noar = {
  html() {
    if (r.criado) return telaPronto();
    const p = comoProduto(); const tot = r.grade.reduce((s, g) => s + g.qtd, 0);
    const falta = [!r.fotos.length && ["fotos", 1], !r.nome.trim() && ["nome", 2], !num(r.preco) && ["preço", 4]].filter(Boolean);
    const sel = tot === 0 ? '<span class="selo">esgotado</span>' : r.novo ? '<span class="selo roxo">novo</span>' : "";
    return `<h2 class="cad-tit">confere e bota no ar</h2>
    <div class="cad-previa-palco"><article class="cad-card" id="cad-card">
      <div class="cad-card-foto">${p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="">` : `<div class="cad-sem-foto">${ic.camera}<small>sem foto</small></div>`}<div class="cad-card-selos">${sel}${num(r.precoDe) > num(r.preco) ? '<span class="selo oliva">promo</span>' : ""}</div><i class="cad-brilho"></i></div>
      <div class="cad-card-info"><small>${esc(p.marca || "")}</small><strong>${esc(p.nome)}</strong><div class="cad-card-preco">${num(r.precoDe) > num(r.preco) ? `<s>${R$(num(r.precoDe))}</s>` : ""}<b>${R$(p.preco)}</b></div>
      <div class="cad-card-tams">${r.grade.filter((g) => g.tam !== "único").map((g) => `<i class="${g.qtd ? "" : "off"}">${esc(g.tam)}</i>`).join("")}</div></div></article></div>
    ${falta.length ? `<div class="cad-falta">falta: ${falta.map(([n, i]) => `<button data-ir2="${i}">${n}</button>`).join(" ")}</div>` : ""}
    <div class="cad-resumo mono"><span>${tot} ${tot === 1 ? "peça" : "peças"}</span><span>${r.cb ? "código " + esc(r.cb) : "sem código (etiqueta da loja)"}</span><span>${legenda() ? "legenda ✔" : "sem legenda"}</span></div>
    <div class="cad-chaves">
      <label class="cad-chave"><input type="checkbox" data-op="publicado" ${r.publicado ? "checked" : ""}><span></span> mostrar no site</label>
      <label class="cad-chave"><input type="checkbox" data-op="novo" ${r.novo ? "checked" : ""}><span></span> selo "novo"</label>
      <label class="cad-chave"><input type="checkbox" data-op="destaque" ${r.destaque ? "checked" : ""}><span></span> destaque no drop</label>
    </div>`;
  },
  ligar(el) {
    if (r.criado) return ligarPronto(el);
    $$("[data-op]", el).forEach((c) => (c.onchange = () => { r[c.dataset.op] = c.checked; OE.leitor.vibrar(8); pintar(0); }));
    $$("[data-ir2]", el).forEach((b) => (b.onclick = () => irPara(+b.dataset.ir2)));
    inclinar($("#cad-card", el));
  }
};
/* cartão que inclina com o dedo/mouse (e balança sozinho no celular) */
function inclinar(card) {
  if (!card || reduz) return;
  const palco = card.parentElement;
  const mexe = (x, y) => { card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 14}deg)`; card.style.setProperty("--bx", `${50 + x * 60}%`); card.style.setProperty("--by", `${50 + y * 60}%`); };
  palco.addEventListener("pointermove", (ev) => { const b = palco.getBoundingClientRect(); mexe((ev.clientX - b.left) / b.width - .5, (ev.clientY - b.top) / b.height - .5); });
  palco.addEventListener("pointerleave", () => (card.style.transform = ""));
  card.animate([{ transform: "rotateY(-14deg) rotateX(6deg)" }, { transform: "rotateY(10deg) rotateX(-4deg)" }, { transform: "none" }], { duration: 1400, easing: "ease-in-out" });
}

function publicar() {
  const erro = ["peca", "preco"].map((k) => TELAS[k].validar()).find(Boolean);
  if (erro) { OE.ui.torrada(erro); irPara(PASSOS.findIndex(([k]) => k === (TELAS.peca.validar() ? "peca" : "preco"))); return; }
  const e = OE.dados.get();
  const p = { id: OE.util.uid("pr"), cod: OE.estoque.proximoCod(), criadoEm: Date.now(), alteradoEm: Date.now(), nome: r.nome.trim(), marca: r.marca.trim(), categoria: r.categoria, preco: num(r.preco), custo: num(r.custo), precoDe: num(r.precoDe), descricao: "", legenda: legenda(), fotos: r.fotos.slice(), publicado: r.publicado, novo: r.novo, destaque: r.destaque, minimo: e.config.estoqueMinimoPadrao ?? 2,
    cb: r.cb && r.cbTam === "*" ? r.cb : "", grade: r.grade.map((g) => ({ tam: g.tam, qtd: 0, cb: g.cb || (r.cb && r.cbTam === g.tam ? r.cb : "") })) };
  e.produtos.unshift(p);
  r.grade.forEach((g) => { if (g.qtd > 0) OE.estoque.mover(p, g.tam, g.qtd, "entrada", "cadastro", B.usuario.nome); });
  OE.dados.salvar();
  r.criado = p.id; descartar();
  pintar(0);
  festa();
}
function telaPronto() {
  const p = OE.estoque.produto(r.criado); if (!p) return "";
  return `<div class="cad-pronto"><div class="cad-carimbo" aria-hidden="true">${p.publicado ? "no ar!" : "salvo!"}</div>
    <img class="cad-pronto-foto" src="${esc(p.fotos[0] || "")}" alt="" ${p.fotos[0] ? "" : "hidden"}>
    <h2 class="cad-tit" style="text-align:center">${esc(p.nome)}</h2><p class="cad-sub" style="text-align:center">${p.publicado ? "já aparece no site" : "guardado no estoque (fora do site)"} · ${esc(p.cod)} · ${R$(p.preco)}</p>
    <div class="cad-pronto-bts">
      <button class="bt roxo" data-p="outra">${ic.mais} cadastrar outra peça</button>
      ${p.legenda ? `<button class="bt vazado claro-borda" data-p="post">${ic.insta} copiar legenda e abrir o insta</button>` : ""}
      <button class="bt vazado claro-borda" data-p="etiqueta">${ic.imprimir} imprimir etiquetas</button>
      ${p.publicado ? `<a class="bt vazado claro-borda" href="index.html#produto/${esc(p.id)}" target="_blank" rel="noopener">ver no site ↗</a>` : ""}
      <button class="bt pequeno vazado claro-borda" data-p="fim">fechar</button></div></div>`;
}
function ligarPronto(el) {
  el.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-p]"); if (!b) return; const p = OE.estoque.produto(r.criado);
    if (b.dataset.p === "outra") { const marca = r.marca; r = novoRascunho({ marca }); pintar(1); }
    if (b.dataset.p === "post") { OE.ui.copiar(p.legenda, "legenda copiada ✔ cola no post"); setTimeout(() => window.open(`https://instagram.com/${OE.dados.get().config.instagram}`, "_blank"), 600); }
    if (b.dataset.p === "etiqueta") { const id = p.id; fecharTudo(); B.etiquetas && B.etiquetas([id]); }
    if (b.dataset.p === "fim") fecharTudo();
  });
}
function fecharTudo() { pararPistola && pararPistola(); pararPistola = null; r = null; descartar(); dlg && (dlg.close(), dlg.remove()); dlg = null; if (location.hash.startsWith("#estoque/")) history.replaceState(null, "", "#estoque"); B.repintar && B.repintar(); }

/* comemoração: spray com as cores da loja + carimbo */
function festa() {
  OE.leitor.vibrar([20, 40, 60]);
  try { const a = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = f; const t = a.currentTime + i * .07; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .32); }); } catch {}
  if (reduz || !dlg) return;
  const cv = document.createElement("canvas"); cv.className = "cad-spray"; dlg.appendChild(cv);
  const x = cv.getContext("2d"); const W = cv.width = dlg.clientWidth, H = cv.height = dlg.clientHeight;
  const cores = ["#6e3cf0", "#b4a33f", "#efeee9", "#d8cb6e", "#a98bff"];
  const ps = Array.from({ length: 220 }, () => { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 11; return { x: W / 2, y: H * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: 1 + Math.random() * 4, c: cores[Math.floor(Math.random() * cores.length)], vida: 60 + Math.random() * 50 }; });
  let t = 0; (function f() { x.clearRect(0, 0, W, H); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .22; p.vx *= .97; p.vida--; if (p.vida > 0) { x.globalAlpha = Math.min(1, p.vida / 30); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } }); if (++t < 120 && dlg) requestAnimationFrame(f); else cv.remove(); })();
}

OE.cadastro = { abrir };
})();
