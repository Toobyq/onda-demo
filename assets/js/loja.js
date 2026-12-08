/* ============================================================
   Onda do Estilo — site de vendas (vitrine, sacola, pedido)
   ============================================================ */
(() => {
"use strict";
const { $, $$, esc, ic } = OE.ui;
const R$ = OE.fmt.dinheiro;
const PIX_EXEMPLO = "123e4567-e12b-12d1-a456-426655440000"; // chave de exemplo do manual do Banco Central (não é de ninguém)

let E = OE.dados.get();
const cfg = () => E.config;
const filtro = { cat: "", marca: "", tam: "", ord: "destaque", disp: false, q: "" };

/* ---------- partes fixas ---------- */
function pintarFixos() {
  $$("[data-letreiro]").forEach((el) => (el.innerHTML = OE.ui.letreiro()));
  $$("[data-ic]").forEach((el) => (el.innerHTML = ic[el.dataset.ic] || ""));
  const frases = ["nunca foi sorte, sempre foi streetwear", "produtos originais com preço justo", "envio pra todo 🇧🇷", "loja física em carlos barbosa - rs", "5% off no pix", "apoie o comércio local"];
  $("#fita1").innerHTML = [...frases, ...frases].map((f) => `<span>${esc(f)}</span>`).join("");
  const marcas = cfg().marcas || [];
  $("#fita2").innerHTML = [...marcas, ...marcas, ...marcas, ...marcas].map((f) => `<span>${esc(f)}</span>`).join("");
  $("#mural-hero").innerHTML = OE.ui.mural({ semente: 11, aneis: 6 });
  $("#mural-visita").innerHTML = OE.ui.mural({ semente: 29, aneis: 5, cores: ["#0c0c0e", "#8b8d90", "#b4a33f"] });
  const c = cfg();
  $("#visita-end").textContent = `📍 ${c.endereco ? c.endereco + " · " : ""}${c.cidade} - ${c.uf}`;
  $("#visita-hora").textContent = c.horario || "";
  $("#bt-zap").href = OE.zap(c.whatsapp, "fala! vim pelo site da Onda 👊🏼");
  $("#bt-grupo").href = c.grupoWhatsapp || "#";
  $("#bt-insta").href = `https://instagram.com/${c.instagram}`;
}

/* ---------- adesivos arrastáveis ---------- */
function arrastavel(el, caixa, aoTocar) {
  let ox = 0, oy = 0, movido = false, id = null;
  el.addEventListener("pointerdown", (ev) => {
    id = ev.pointerId; el.setPointerCapture(id); movido = false;
    const r = el.getBoundingClientRect(); ox = ev.clientX - r.left; oy = ev.clientY - r.top;
    el.classList.add("pegando"); el.style.zIndex = String(++arrastavel.z);
  });
  el.addEventListener("pointermove", (ev) => {
    if (ev.pointerId !== id) return;
    const b = caixa.getBoundingClientRect();
    const x = Math.max(-20, Math.min(b.width - el.offsetWidth + 20, ev.clientX - b.left - ox));
    const y = Math.max(-20, Math.min(b.height - el.offsetHeight + 20, ev.clientY - b.top - oy));
    if (Math.abs(x - el.offsetLeft) + Math.abs(y - el.offsetTop) > 3) movido = true;
    el.style.left = x + "px"; el.style.top = y + "px";
  });
  const solta = (ev) => { if (ev.pointerId !== id) return; el.classList.remove("pegando"); id = null; if (!movido && aoTocar) aoTocar(); };
  el.addEventListener("pointerup", solta); el.addEventListener("pointercancel", solta);
  el.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && aoTocar) { ev.preventDefault(); aoTocar(); } });
}
arrastavel.z = 10;

function adesivos() {
  const parede = $("#adesivos-parede");
  const naParede = [
    ["2k27", "ad-roxo ad-redondo", 78, 18, -12], ["original ✔", "ad-oliva ad-mono", 70, 72, 8], ["carlos barbosa", "ad-branco ad-mono ad-faixa", 12, 58, -6], ["👹", "ad-preto ad-redondo", 86, 46, 10]
  ];
  parede.innerHTML = "";
  naParede.forEach(([t, cls, x, y, rot]) => {
    const a = document.createElement("span"); a.className = "adesivo " + cls; a.textContent = t; a.tabIndex = -1;
    a.style.left = x + "%"; a.style.top = y + "%"; a.style.rotate = rot + "deg"; a.setAttribute("aria-hidden", "true"); a.style.setProperty("--n", String(naParede.findIndex((z) => z[0] === t)));
    parede.appendChild(a); arrastavel(a, parede);
  });
  if (innerWidth < 700) $$(".adesivo", parede).forEach((a, i) => { a.style.left = [72, 68, 4, 46][i] + "%"; a.style.top = [11, 82, 86, 6][i] + "%"; });

  // o balcão: marcas viram atalho para filtrar
  const tampo = $("#balcao-tampo"); tampo.innerHTML = "";
  const marcas = cfg().marcas || [];
  const cores = ["ad-preto", "ad-roxo", "ad-oliva", "ad-branco", "ad-vermelho", "ad-amarelo"];
  const extras = ["nunca foi sorte", "sempre foi streetwear", "preço justo", "envio pra todo 🇧🇷", "2k27", "lojinha du pessual", "😼", "apoie o comércio local", "chama no zap", "👹", "original", "style"];
  const itens = [...marcas.map((m) => ({ t: m, marca: m })), ...extras.map((t) => ({ t }))];
  const W = tampo.clientWidth || 900, H = tampo.clientHeight || 460;
  const col = Math.max(3, Math.round(W / 190)); const lin = Math.ceil(itens.length / col);
  itens.forEach((it, i) => {
    const a = document.createElement(it.marca ? "button" : "span");
    a.className = `adesivo ${cores[i % cores.length]} ${it.marca ? "ad-marca" : i % 3 === 0 ? "ad-mono ad-faixa" : i % 4 === 1 ? "ad-redondo ad-mono" : ""}`;
    a.textContent = it.t;
    if (it.marca) a.setAttribute("aria-label", `ver peças da ${it.marca}`); else a.setAttribute("aria-hidden", "true");
    const cx = (i % col + .15 + Math.random() * .55) / col, cy = (Math.floor(i / col) + .1 + Math.random() * .5) / lin;
    a.style.left = Math.round(cx * (W - 150)) + "px"; a.style.top = Math.round(cy * (H - 90)) + "px"; a.style.rotate = Math.round(Math.random() * 30 - 15) + "deg";
    tampo.appendChild(a);
    arrastavel(a, tampo, it.marca ? () => { filtro.marca = it.marca; $("#f-marca").value = it.marca; pintarGrade(); location.hash = "loja"; $("#loja").scrollIntoView({ behavior: "smooth" }); } : null);
  });
}

/* ---------- cards ---------- */
function precoPix(p) { const d = (cfg().pix && cfg().pix.descontoPct) || 0; return p.preco * (1 - d / 100); }
function card(p) {
  const tot = OE.estoque.totalEstoque(p);
  const selos = [];
  if (tot === 0) selos.push('<span class="selo">esgotado</span>');
  else if (p.novo) selos.push('<span class="selo roxo">novo</span>');
  if (tot > 0 && tot <= 2) selos.push('<span class="selo vermelho">últimas</span>');
  if (p.precoDe && p.precoDe > p.preco) selos.push('<span class="selo oliva">promo</span>');
  const tams = (p.grade || []).filter((g) => g.tam !== "único").map((g) => `<i class="${g.qtd > 0 ? "" : "off"}">${esc(g.tam)}</i>`).join("");
  return `<button class="card ${tot === 0 ? "esgotado" : ""}" data-p="${esc(p.id)}" aria-label="${esc(p.nome)}, ${R$(p.preco)}${tot === 0 ? ", esgotado" : ""}">
    <div class="card-foto"><img src="${esc((p.fotos || [])[0] || "")}" alt="" loading="lazy">${(p.fotos || [])[1] ? `<img class="foto2" src="${esc(p.fotos[1])}" alt="" loading="lazy">` : ""}<div class="card-selos">${selos.join("")}</div></div>
    <div class="card-info"><small>${esc(p.marca || "")}</small><strong>${esc(p.nome)}</strong>
      <div class="card-preco">${p.precoDe > p.preco ? `<s>${R$(p.precoDe)}</s>` : ""}<b>${R$(p.preco)}</b><span>${R$(precoPix(p))} no pix</span></div>
      ${tams ? `<div class="card-tams">${tams}</div>` : ""}</div></button>`;
}

function pintarDrop() {
  const l = OE.vitrine().filter((p) => p.novo || p.destaque).sort((a, b) => (b.novo ? 1 : 0) - (a.novo ? 1 : 0) || b.estoque - a.estoque);
  $("#drop-trilho").innerHTML = l.map(card).join("");
}

function pintarFiltros() {
  const v = OE.vitrine();
  const cats = (cfg().categorias || []).filter((c) => v.some((p) => p.categoria === c.id));
  $("#f-cat").innerHTML = [`<button class="chip" data-cat="" aria-pressed="${!filtro.cat}">tudo</button>`, ...cats.map((c) => `<button class="chip" data-cat="${esc(c.id)}" aria-pressed="${filtro.cat === c.id}">${esc(c.nome)}</button>`)].join("");
  const marcas = [...new Set(v.map((p) => p.marca).filter(Boolean))].sort();
  $("#f-marca").innerHTML = '<option value="">todas as marcas</option>' + marcas.map((m) => `<option ${filtro.marca === m ? "selected" : ""}>${esc(m)}</option>`).join("");
  const tams = [...new Set(v.flatMap((p) => p.grade.map((g) => g.tam)).filter((t) => t !== "único"))];
  const ordem = ["PP", "P", "M", "G", "GG", "XG"];
  tams.sort((a, b) => { const ia = ordem.indexOf(a), ib = ordem.indexOf(b); if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); return parseFloat(a) - parseFloat(b); });
  $("#f-tam").innerHTML = '<option value="">qualquer tamanho</option>' + tams.map((t) => `<option ${filtro.tam === t ? "selected" : ""}>${esc(t)}</option>`).join("");
}

function filtrados() {
  const q = OE.util.semAcento(filtro.q).trim();
  let l = OE.vitrine().filter((p) => {
    if (filtro.cat && p.categoria !== filtro.cat) return false;
    if (filtro.marca && p.marca !== filtro.marca) return false;
    if (filtro.tam && !p.grade.some((g) => g.tam === filtro.tam && g.qtd > 0)) return false;
    if (filtro.disp && p.estoque === 0) return false;
    if (q) {
      const txt = OE.util.semAcento([p.nome, p.marca, p.categoria, p.descricao, p.grade.map((g) => g.tam).join(" ")].join(" "));
      if (!q.split(/\s+/).every((w) => txt.includes(w))) return false;
    }
    return true;
  });
  const o = filtro.ord;
  l.sort((a, b) => (b.estoque > 0) - (a.estoque > 0) ||
    (o === "menor" ? a.preco - b.preco : o === "maior" ? b.preco - a.preco : o === "novo" ? (b.criadoEm || 0) - (a.criadoEm || 0) : ((b.destaque ? 2 : 0) + (b.novo ? 1 : 0)) - ((a.destaque ? 2 : 0) + (a.novo ? 1 : 0))));
  return l;
}
function pintarGrade() {
  $$("#f-cat .chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === filtro.cat)));
  const l = filtrados();
  $("#loja-conta").textContent = `${l.length} ${l.length === 1 ? "peça" : "peças"}${filtro.marca ? " · " + filtro.marca : ""}${filtro.tam ? " · tam " + filtro.tam : ""}`;
  $("#grade").innerHTML = l.length ? l.map(card).join("") :
    `<div class="vazio"><p class="titulo">não achei 😕</p><p>tenta outra palavra ou chama no zap que a gente procura pra ti.</p><a class="bt zap" href="${OE.zap(cfg().whatsapp, `fala! tô procurando: ${filtro.q || ""}`)}" target="_blank" rel="noopener">${ic.zap} perguntar no zap</a></div>`;
}

function pintarSessoes() {
  const looks = E.looks || OE.demo.LOOKS || [];
  $("#sessoes-grade").innerHTML = looks.map((l, i) => `<button class="look" data-look="${i}"><img src="${esc(l.foto)}" alt="look da sessão: ${esc(l.legenda)}" loading="lazy"><figcaption>${esc(l.legenda)}</figcaption>${(l.produtos || []).length ? `<span class="selo roxo">${l.produtos.length} peças</span>` : ""}</button>`).join("");
}

/* ---------- janela do produto ---------- */
let pdTam = "";
function abrirProduto(id, tamInicial) {
  const p = OE.estoque.produto(id); if (!p || !p.publicado) return;
  const tot = OE.estoque.totalEstoque(p);
  pdTam = tamInicial || (p.grade.length === 1 && p.grade[0].qtd > 0 ? p.grade[0].tam : "");
  const d = $("#dlg-produto");
  const c = cfg();
  const parc = c.cartao && c.cartao.parcelasSemJuros ? `ou ${c.cartao.parcelasSemJuros}× de ${R$(p.preco / c.cartao.parcelasSemJuros)} sem juros` : "";
  const combina = OE.vitrine().filter((x) => x.id !== p.id && x.estoque > 0 && (x.categoria !== p.categoria)).sort(() => Math.random() - .5).slice(0, 6);
  d.innerHTML = `<button class="ic-bt fechar" data-fechar aria-label="fechar">${ic.fechar}</button>
  <div class="pd">
    <div><div class="pd-fotos" id="pd-fotos">${(p.fotos || []).map((f, i) => `<img src="${esc(f)}" alt="${esc(p.nome)} foto ${i + 1}">`).join("")}</div>
      ${(p.fotos || []).length > 1 ? `<div class="pd-pontos">${p.fotos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}</div>
    <div class="pd-info">
      <div><span class="selo claro">${esc(p.marca || "")}</span> ${tot === 0 ? '<span class="selo">esgotado</span>' : tot <= 2 ? '<span class="selo vermelho">últimas peças</span>' : ""}
      <h2 id="pd-nome">${esc(p.nome)}</h2></div>
      <div class="pd-preco"><b>${R$(p.preco)}</b><span class="pix">${R$(precoPix(p))} no pix</span><span>${parc}</span></div>
      <div><p class="mono" style="margin:0 0 .5rem;font-size:.8rem">tamanho ${p.grade.length > 1 ? "· toca no riscado pra ser avisado" : ""}</p>
      <div class="tams" id="pd-tams">${p.grade.map((g) => `<button class="tam ${g.qtd > 0 ? "" : "off"}" data-tam="${esc(g.tam)}" aria-pressed="${pdTam === g.tam}" aria-label="tamanho ${esc(g.tam)}${g.qtd > 0 ? "" : ", esgotado"}">${esc(g.tam)}${g.qtd === 1 ? "<small>1</small>" : ""}</button>`).join("")}</div></div>
      <div id="pd-espera"></div>
      <div class="pd-bts">
        <button class="bt roxo" id="pd-por" ${tot === 0 ? "disabled" : ""}>${ic.sacola} por na sacola</button>
        <a class="bt zap" id="pd-zap" target="_blank" rel="noopener">${ic.zap} comprar pelo zap</a>
      </div>
      <p class="pd-desc">${esc(OE.legenda.doSite(p))}</p>
      <div class="pd-garantias"><div>${ic.check}<span>original</span></div><div>${ic.caminhao}<span>envio pra todo 🇧🇷</span></div><div>${ic.voltar}<span>7 dias pra trocar</span></div></div>
    </div>
  </div>
  ${combina.length ? `<div class="combina"><h3>combina com</h3><div class="combina-l">${combina.map(card).join("")}</div></div>` : ""}`;
  const atualizarZap = () => { $("#pd-zap").href = OE.zap(c.whatsapp, `fala! quero o ${p.nome}${pdTam ? " no " + pdTam : ""} (${R$(p.preco)}). ainda tem? 👊🏼`); };
  atualizarZap();
  $("#pd-tams").addEventListener("click", (ev) => {
    const b = ev.target.closest(".tam"); if (!b) return;
    pdTam = b.dataset.tam; OE.mov && OE.mov.vibrar(8);
    $$(".tam", d).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    atualizarZap();
    if (b.classList.contains("off")) mostrarEspera(p, pdTam); else $("#pd-espera").innerHTML = "";
    $("#pd-por").disabled = b.classList.contains("off");
  });
  $("#pd-por").addEventListener("click", () => {
    if (!pdTam) { OE.ui.torrada("escolhe o tamanho primeiro 👆"); $("#pd-tams").animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 280 }); return; }
    OE.sacola.por(p.id, pdTam, 1);
    // o topo pode estar escondido pela rolagem: volta na hora, pra peça voar até a sacola que o cliente vê
    const topo = $("#topo");
    if (topo && topo.classList.contains("escondido")) { topo.style.transition = "none"; topo.classList.remove("escondido"); void topo.offsetWidth; topo.style.transition = ""; }
    const foto = $("#pd-fotos img", d);
    if (OE.mov && OE.mov.voarPraSacola && foto) { const r = foto.getBoundingClientRect(); const c = foto.cloneNode(); d.close(); Object.defineProperty(c, "getBoundingClientRect", { value: () => r }); OE.mov.voarPraSacola(c); }
    else d.close();
    OE.ui.torrada(`${p.nome} (${pdTam}) na sacola 🛍️`);
    const bt = $("#bt-sacola"); bt.classList.remove("pulou"); void bt.offsetWidth; bt.classList.add("pulou");
  });
  const fotos = $("#pd-fotos");
  fotos && fotos.addEventListener("scroll", () => { const i = Math.round(fotos.scrollLeft / fotos.clientWidth); $$(".pd-pontos i", d).forEach((x, k) => x.classList.toggle("on", k === i)); }, { passive: true });
  if (tamInicial && OE.estoque.disponivel(p, tamInicial) === 0) mostrarEspera(p, tamInicial);
  abrir(d);
  history.replaceState(null, "", "#produto/" + p.id);
}
function mostrarEspera(p, tam) {
  $("#pd-espera").innerHTML = `<form class="espera-box" id="f-espera"><h3>🔔 avisa quando chegar o ${esc(tam)}</h3>
    <div class="ck-grade duas"><label class="campo">nome<input name="nome" required autocomplete="given-name"></label><label class="campo">whatsapp<input name="zap" required inputmode="tel" autocomplete="tel" placeholder="(54) 9…"></label></div>
    <button class="bt roxo">me avisa</button><small>a loja te chama no zap assim que repor. sem spam.</small></form>`;
  $("#f-espera").addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target;
    if (OE.util.soDigitos(f.zap.value).length < 10) { OE.ui.torrada("confere o número com DDD"); return; }
    const zap = "55" + OE.util.soDigitos(f.zap.value).replace(/^55/, "");
    if (OE.sync && OE.sync.ligado) OE.sync.entrarEspera({ produtoId: p.id, tam, nome: f.nome.value.trim(), whatsapp: zap }).catch((er) => OE.ui.torrada(er.message));
    else OE.espera.entrar(p.id, tam, f.nome.value.trim(), zap);
    $("#pd-espera").innerHTML = `<p class="espera-box">✔ fechou, ${esc(f.nome.value.split(" ")[0])}! tu tá na fila do ${esc(tam)}. quando chegar a gente te chama.</p>`;
  });
}

/* ---------- sacola ---------- */
function contarSacola() {
  const n = OE.sacola.itens().reduce((s, i) => s + i.qtd, 0);
  $("#sacola-n").textContent = n; $("#sacola-n").hidden = !n; $("#sacola-n2").textContent = n;
}
function abrirSacola() {
  const d = $("#dlg-sacola"); const ls = OE.sacola.linhas();
  const sub = ls.reduce((s, l) => s + l.preco * l.qtd, 0);
  const lim = cfg().frete && cfg().frete.gratisAcima;
  d.innerHTML = `<div class="jan-cab"><h2>sacola</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
  ${ls.length ? `<div class="sac-lista">${ls.map((l, i) => `<div class="sac-item"><img src="${esc(l.p.fotos[0])}" alt=""><div><strong>${esc(l.p.nome)}</strong><small>tam ${esc(l.tam)} · ${R$(l.preco)}</small>${l.max === 0 ? '<div class="erro">esgotou 😕</div>' : ""}
      <div class="qtd"><button data-q="${i}" data-d="-1" aria-label="menos um">${ic.menos}</button><span>${l.qtd}</span><button data-q="${i}" data-d="1" aria-label="mais um" ${l.qtd >= l.max ? "disabled" : ""}>${ic.mais}</button></div></div><b>${R$(l.preco * l.qtd)}</b></div>`).join("")}</div>
    <div class="sac-pe">
      ${lim ? `<div class="frete-barra"><span>${sub >= lim ? "🎉 <b>frete grátis</b> liberado" : `faltam <b>${R$(lim - sub)}</b> pro frete grátis`}</span><i><b style="width:${Math.min(100, sub / lim * 100)}%"></b></i></div>` : ""}
      <div class="linha total"><span>subtotal</span><span>${R$(sub)}</span></div>
      <div class="linha" style="color:var(--roxo);font-weight:700;font-size:.9rem"><span>no pix</span><span>${R$(sub * (1 - (cfg().pix.descontoPct || 0) / 100))}</span></div>
      <button class="bt roxo" id="sac-fim" ${ls.some((l) => l.qtd > 0) ? "" : "disabled"}>finalizar pedido ${ic.seta}</button>
      <button class="bt vazado pequeno" data-fechar>continuar olhando</button>
    </div>` : `<div class="sac-vazia"><div class="mural-mini">${OE.ui.mural({ semente: 3, aneis: 3, espinhos: false })}</div><p class="titulo" style="font-size:2rem">sacola vazia</p><p>bora encher isso aí 😼</p><button class="bt" data-fechar>ver as peças</button></div>`}`;
  $$("[data-q]", d).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.q; const l = ls[i]; OE.sacola.mudar(i, l.qtd + +b.dataset.d); abrirSacola(); }));
  const fim = $("#sac-fim", d); fim && fim.addEventListener("click", () => { d.close(); abrirCheckout(); });
  abrir(d);
}

/* ---------- finalizar (3 passos) ---------- */
const CK_K = "onda:cliente";
let ck = null;
function abrirCheckout() {
  const salvo = (() => { try { return JSON.parse(localStorage.getItem(CK_K)) || {}; } catch { return {}; } })();
  pintarCheckout._ult = 0;
  ck = { passo: 1, nome: salvo.nome || "", zap: salvo.zap || "", insta: salvo.insta || "", end: salvo.end || null, freteId: "", pag: "pix", obs: "" };
  pintarCheckout(); abrir($("#dlg-checkout"));
}
function totais() {
  const ls = OE.sacola.linhas().filter((l) => l.qtd > 0);
  const sub = ls.reduce((s, l) => s + l.preco * l.qtd, 0);
  const ops = OE.frete.opcoes(ck.end, sub);
  const fr = ops.find((o) => o.id === ck.freteId) || null;
  const desc = ck.pag === "pix" ? Math.round(sub * (cfg().pix.descontoPct || 0)) / 100 : 0;
  return { ls, sub, ops, fr, desc, total: sub - desc + (fr ? fr.valor : 0) };
}
function pintarCheckout(msgErro) {
  const d = $("#dlg-checkout"); const t = totais(); const c = cfg();
  const passos = ["você", "entrega", "pagamento"].map((n, i) => `<span class="${ck.passo === i + 1 ? "on" : ck.passo > i + 1 ? "ok" : ""}">${i + 1}. ${n}</span>`).join("");
  let corpo = "";
  if (ck.passo === 1) corpo = `<h3>quem tá levando?</h3>
    <div class="ck-grade"><label class="campo">teu nome<input id="ck-nome" value="${esc(ck.nome)}" autocomplete="name" required></label>
    <label class="campo">whatsapp<input id="ck-zap" value="${esc(ck.zap)}" inputmode="tel" autocomplete="tel" placeholder="(54) 9 9999-9999" required><small>é por aqui que a loja te avisa de cada passo do pedido.</small></label>
    <label class="campo">instagram (opcional)<input id="ck-insta" value="${esc(ck.insta)}" placeholder="@teu.user" autocapitalize="off"></label></div>`;
  if (ck.passo === 2) corpo = `<h3>como chega até ti?</h3>
    <div class="ck-grade duas"><label class="campo">CEP<input id="ck-cep" inputmode="numeric" autocomplete="postal-code" value="${esc(ck.end ? ck.end.cep : "")}" placeholder="95185-000"></label>
    <div class="campo" style="align-content:end"><button class="bt vazado" id="ck-buscar">calcular frete</button></div></div>
    ${ck.end ? `<p class="mono" style="margin:0;font-size:.85rem">📍 ${esc([ck.end.rua, ck.end.bairro, ck.end.cidade + " - " + ck.end.uf].filter(Boolean).join(", "))}</p>
      <div class="ck-grade duas"><label class="campo">número e complemento<input id="ck-num" value="${esc(ck.end.num || "")}" placeholder="123, ap 4"></label><label class="campo">referência (opcional)<input id="ck-ref" value="${esc(ck.end.ref || "")}"></label></div>` : ""}
    <div class="opcoes">${t.ops.map((o) => `<label class="opcao"><input type="radio" name="frete" value="${o.id}" ${ck.freteId === o.id ? "checked" : ""}><span><b style="font-family:var(--f-texto)">${esc(o.nome)}</b><small>${esc(o.detalhe)}</small></span><b>${o.valor ? R$(o.valor) : "grátis"}</b></label>`).join("")}</div>
    ${!ck.end ? '<p style="margin:0;font-size:.85rem;color:#555">vai retirar na loja? já pode escolher acima. pra entrega, coloca o CEP.</p>' : ""}`;
  if (ck.passo === 3) {
    const demo = E.demo;
    corpo = `<h3>como vai pagar?</h3>
    <div class="opcoes">
      <label class="opcao"><input type="radio" name="pag" value="pix" ${ck.pag === "pix" ? "checked" : ""}><span><b style="font-family:var(--f-texto)">pix · ${c.pix.descontoPct}% off</b><small>${nuvem() && c.cartao.ativo ? "paga no Mercado Pago e confirma sozinho." : "QR Code na hora."} o pedido segura as peças por ${c.pixValidadeMin} min.</small></span><b>${R$(t.sub * (1 - c.pix.descontoPct / 100))}</b></label>
      ${cartaoOn() ? `<label class="opcao"><input type="radio" name="pag" value="cartao" ${ck.pag === "cartao" ? "checked" : ""}><span><b style="font-family:var(--f-texto)">cartão de crédito</b><small>até ${c.cartao.parcelasSemJuros}× sem juros · pagamento seguro Mercado Pago</small></span><b>${R$(t.sub)}</b></label>` : ""}
      <label class="opcao"><input type="radio" name="pag" value="zap" ${ck.pag === "zap" ? "checked" : ""}><span><b style="font-family:var(--f-texto)">combinar no zap</b><small>a loja te chama pra fechar o pagamento</small></span><b>${ic.zap}</b></label>
    </div>
    <label class="campo">alguma observação? (opcional)<textarea id="ck-obs" placeholder="ex: é presente, entregar depois das 18h">${esc(ck.obs)}</textarea></label>
    ${demo ? `<p class="aviso-demo">⚠️ <b>modo demonstração</b>: nenhum pagamento é cobrado de verdade. o Pix usa a chave de exemplo do Banco Central e o cartão é aprovado na hora.</p>` : ""}`;
  }
  const resumo = `<div class="resumo">${t.ls.map((l) => `<div class="linha"><span>${l.qtd}× ${esc(l.p.nome)} <small class="mono">(${esc(l.tam)})</small></span><span>${R$(l.preco * l.qtd)}</span></div>`).join("")}
    ${t.desc ? `<div class="linha" style="color:var(--roxo)"><span>desconto pix</span><span>−${R$(t.desc)}</span></div>` : ""}
    ${t.fr ? `<div class="linha"><span>${esc(t.fr.nome)}</span><span>${t.fr.valor ? R$(t.fr.valor) : "grátis"}</span></div>` : ""}
    <div class="linha total" style="border-top:2px solid var(--tinta);padding-top:.5rem"><span>total</span><span>${R$(t.total)}</span></div></div>`;
  const mudouPasso = pintarCheckout._ult !== ck.passo; pintarCheckout._ult = ck.passo;
  d.innerHTML = `<div class="jan-cab"><h2>finalizar</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="ck ${mudouPasso ? "passo-novo" : ""}"><div class="passos">${passos}</div>${corpo}${msgErro ? `<p class="erro" role="alert">${esc(msgErro)}</p>` : ""}${resumo}
    <div class="ck-bts">${ck.passo > 1 ? `<button class="bt vazado" id="ck-volta">${ic.voltar} voltar</button>` : ""}<button class="bt roxo" id="ck-vai">${ck.passo < 3 ? "continuar " + ic.seta : ck.pag === "zap" ? "mandar pedido no zap" : ck.pag === "cartao" ? "pagar com cartão" : "gerar pix"}</button></div></div>`;

  const lerCampos = () => {
    if (ck.passo === 1) { ck.nome = $("#ck-nome").value.trim(); ck.zap = $("#ck-zap").value.trim(); ck.insta = $("#ck-insta").value.trim(); }
    if (ck.passo === 2 && ck.end) { ck.end.num = ($("#ck-num") || {}).value || ""; ck.end.ref = ($("#ck-ref") || {}).value || ""; }
    if (ck.passo === 3) ck.obs = $("#ck-obs").value.trim();
  };
  $$('input[name="frete"]', d).forEach((r) => r.addEventListener("change", () => { lerCampos(); ck.freteId = r.value; pintarCheckout(); }));
  $$('input[name="pag"]', d).forEach((r) => r.addEventListener("change", () => { lerCampos(); ck.pag = r.value; pintarCheckout(); }));
  const buscar = async (ev) => {
    ev && ev.preventDefault();
    const b = $("#ck-buscar"); b.disabled = true; b.textContent = "buscando…";
    try { ck.end = await OE.frete.buscarCep($("#ck-cep").value); const ops = OE.frete.opcoes(ck.end, t.sub); ck.freteId = (ops.find((o) => o.id !== "retirada") || ops[0] || {}).id || ""; pintarCheckout(); }
    catch (e) { pintarCheckout(e.message === "Failed to fetch" ? "sem internet pra buscar o CEP" : e.message); }
  };
  const bb = $("#ck-buscar"); bb && bb.addEventListener("click", buscar);
  const cep = $("#ck-cep"); cep && cep.addEventListener("keydown", (ev) => { if (ev.key === "Enter") buscar(ev); });
  cep && cep.addEventListener("input", () => { if (OE.util.soDigitos(cep.value).length === 8 && (!ck.end || ck.end.cep !== OE.util.soDigitos(cep.value))) buscar(); });
  const volta = $("#ck-volta"); volta && volta.addEventListener("click", () => { lerCampos(); ck.passo--; pintarCheckout(); });
  $("#ck-vai").addEventListener("click", () => {
    lerCampos();
    if (ck.passo === 1) {
      if (ck.nome.length < 2) return pintarCheckout("coloca teu nome");
      if (OE.util.soDigitos(ck.zap).length < 10) return pintarCheckout("confere o whatsapp com DDD");
      localStorage.setItem(CK_K, JSON.stringify({ nome: ck.nome, zap: ck.zap, insta: ck.insta, end: ck.end }));
      ck.passo = 2; return pintarCheckout();
    }
    if (ck.passo === 2) {
      if (!ck.freteId) return pintarCheckout("escolhe como vai receber");
      if (ck.freteId !== "retirada" && (!ck.end || !ck.end.num)) return pintarCheckout("coloca o número da casa");
      localStorage.setItem(CK_K, JSON.stringify({ nome: ck.nome, zap: ck.zap, insta: ck.insta, end: ck.end }));
      ck.passo = 3; return pintarCheckout();
    }
    finalizar();
  });
  const foco = $("input:not([type=radio]), textarea", d); foco && !matchMedia("(pointer:coarse)").matches && foco.focus();
}
const nuvem = () => !!(OE.sync && OE.sync.ligado);
const cartaoOn = () => !nuvem() || !!(cfg().cartao && cfg().cartao.ativo);
async function finalizar() {
  const t = totais(); const c = cfg();
  if (nuvem()) {
    const bt = $("#ck-vai"); bt.disabled = true; bt.textContent = "enviando…";
    try {
      const r = await OE.sync.criarPedido({ cliente: { nome: ck.nome, whatsapp: "55" + OE.util.soDigitos(ck.zap).replace(/^55/, ""), instagram: ck.insta }, forma: ck.pag,
        itens: t.ls.map((l) => ({ produtoId: l.produtoId, tam: l.tam, qtd: l.qtd })), frete: { id: t.fr.id, nome: t.fr.nome, endereco: t.fr.id === "retirada" ? null : ck.end }, obs: ck.obs });
      OE.sacola.limpar(); $("#dlg-checkout").close();
      if (ck.pag === "cartao" || (ck.pag === "pix" && c.cartao.ativo)) { OE.ui.torrada("abrindo o pagamento seguro…"); return OE.sync.pagar(r.id).catch((e) => { OE.ui.torrada(e.message, 6000); abrirPedido(r.id, true); }); }
      if (ck.pag === "zap") window.open(OE.zap(c.whatsapp, `fala! fiz o pedido #${r.numero} no site 👊🏼\n${t.ls.map((l) => `• ${l.p.nome} (${l.tam})`).join("\n")}\ntotal ${R$(r.total)} · ${t.fr.nome}\nbora combinar o pagamento?`), "_blank");
      return abrirPedido(r.id, true);
    } catch (e) { return pintarCheckout(e.message); }
  }
  try {
    const ped = OE.pedidos.criar({
      origem: "site",
      cliente: { nome: ck.nome, whatsapp: "55" + OE.util.soDigitos(ck.zap).replace(/^55/, ""), instagram: ck.insta },
      itens: t.ls.map((l) => ({ produtoId: l.produtoId, tam: l.tam, qtd: l.qtd })),
      frete: Object.assign({}, t.fr, { endereco: t.fr.id === "retirada" ? null : ck.end }),
      pagamento: { forma: ck.pag, status: ck.pag === "cartao" && E.demo ? "pago" : "pendente", parcelas: 1 },
      obs: ck.obs
    });
    OE.sacola.limpar();
    const meus = JSON.parse(localStorage.getItem("onda:meus-pedidos") || "[]"); meus.unshift(ped.id); localStorage.setItem("onda:meus-pedidos", JSON.stringify(meus.slice(0, 20)));
    $("#dlg-checkout").close();
    if (ck.pag === "zap") {
      const txt = `fala! fiz o pedido #${ped.numero} no site 👊🏼\n${ped.itens.map((l) => `• ${l.nome} (${l.tam})`).join("\n")}\ntotal ${R$(ped.total)} · ${ped.frete.nome}\nbora combinar o pagamento?`;
      window.open(OE.zap(c.whatsapp, txt), "_blank");
    }
    abrirPedido(ped.id, true);
  } catch (e) { pintarCheckout(e.message); }
}

/* ---------- acompanhar pedido ---------- */
let relogio = null;
let vigia = null;
async function abrirPedido(id, novo, token) {
  clearInterval(vigia);
  if (nuvem()) {
    let r = null; try { r = await OE.sync.verPedido(id, token); } catch (e) { OE.ui.torrada("sem conexão pra ver o pedido"); }
    if (!r) { if (!$("#dlg-pedido").open) OE.ui.torrada("não achei esse pedido neste aparelho"); return; }
    pintarPedido(r, novo);
    vigia = setInterval(async () => { if (!$("#dlg-pedido").open) return clearInterval(vigia); try { const x = await OE.sync.verPedido(id); if (x && (x.status !== r.status || x.pagamento.status !== r.pagamento.status)) { r = x; pintarPedido(x); } } catch {} }, 15000);
    return;
  }
  pintarPedido(OE.pedidos.achar(id), novo);
}
function pintarPedido(p, novo) {
  const d = $("#dlg-pedido"); if (!p) return; const id = p.id;
  const c = cfg();
  clearInterval(relogio);
  const etapas = p.status === "cancelado" ? [["novo", "pedido feito"], ["cancelado", "cancelado"]] :
    [["novo", "pedido feito"], ["pago", "pagamento confirmado"], ["separado", p.frete.id === "retirada" ? "pronto pra retirar" : "separado e embalado"], ["enviado", p.frete.id === "retirada" ? "retirado" : "a caminho"], ["entregue", "entregue"]].filter((x, i) => !(p.frete.id === "retirada" && x[0] === "enviado"));
  const idx = OE.pedidos.STATUS.indexOf(p.status);
  const quando = (s) => { const h = p.historico.find((x) => x.status === s); return h ? OE.fmt.dataHora(h.em) : ""; };
  const pixPendente = p.pagamento.forma === "pix" && p.pagamento.status === "pendente" && p.status === "novo";
  let pixHtml = "";
  if (pixPendente && nuvem() && c.cartao.ativo) {
    pixHtml = `<div class="pix-box"><b>falta pagar: ${R$(p.total)}</b><button class="bt roxo" id="bt-mp">pagar agora</button><small>pix no Mercado Pago, confirma sozinho</small></div>`;
  } else if (pixPendente) {
    const chave = c.pix.chave || (E.demo ? PIX_EXEMPLO : "");
    const codigo = chave ? OE.pix.codigo({ chave, nome: c.pix.nome, cidade: c.pix.cidade, valor: p.total, txid: "OE" + p.numero }) : "";
    pixHtml = codigo ? `<div class="pix-box"><b>paga com pix: ${R$(p.total)}</b>${OE.ui.qr(codigo)}<div class="pix-codigo" id="pix-cod">${esc(codigo)}</div>
      <button class="bt roxo" id="bt-copiar">${ic.copiar} copiar pix copia e cola</button>
      <span class="relogio" id="relogio"></span>
      <a class="bt zap pequeno" target="_blank" rel="noopener" href="${OE.zap(c.whatsapp, `fala! paguei o pix do pedido #${p.numero} (${R$(p.total)}) 👊🏼 segue o comprovante:`)}">${ic.zap} já paguei, mandar comprovante</a>
      ${E.demo ? '<small class="aviso-demo">demonstração: chave de exemplo do Banco Central, não pague. no Balcão, toca em "confirmar pix" pra ver o pedido andar.</small>' : ""}</div>`
      : `<div class="pix-box"><b>a loja te manda o pix no zap</b><a class="bt zap" target="_blank" rel="noopener" href="${OE.zap(c.whatsapp, `fala! fiz o pedido #${p.numero}, me passa o pix? 👊🏼`)}">${ic.zap} chamar no zap</a></div>`;
  }
  d.innerHTML = `<div class="jan-cab"><h2>${novo ? "valeu! 🤙🏼" : "teu pedido"}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
  <div class="ped ${novo ? "ped-novo" : ""}">
    <p class="ped-num"><small>${esc(OE.pedidos.ROTULO[p.status])}</small>pedido #${p.numero}</p>
    ${pixHtml}
    <ol class="linha-tempo">${etapas.map(([s, n]) => { const i = OE.pedidos.STATUS.indexOf(s); const ok = p.status === "cancelado" ? true : i <= idx; return `<li class="${ok ? "ok" : ""} ${s === p.status ? "agora" : ""}"><span><b>${esc(n)}</b><small>${quando(s)}</small></span></li>`; }).join("")}</ol>
    ${p.rastreio ? `<p class="mono">rastreio: <b>${esc(p.rastreio)}</b></p>` : ""}
    <div class="resumo" style="text-align:left">${p.itens.map((l) => `<div class="linha"><span>${l.qtd}× ${esc(l.nome)} <small class="mono">(${esc(l.tam)})</small></span><span>${R$(l.preco * l.qtd)}</span></div>`).join("")}
      ${p.desconto ? `<div class="linha" style="color:var(--roxo)"><span>desconto</span><span>−${R$(p.desconto)}</span></div>` : ""}
      <div class="linha"><span>${esc(p.frete.nome)}</span><span>${p.frete.valor ? R$(p.frete.valor) : "grátis"}</span></div>
      <div class="linha total"><span>total</span><span>${R$(p.total)}</span></div></div>
    <p style="font-size:.85rem;color:#555">guarda esse link pra acompanhar: <a href="#pedido/${esc(p.id)}">#pedido/${p.numero}</a>. a loja também te avisa no zap.</p>
    <button class="bt vazado" data-fechar>voltar pra loja</button>
  </div>`;
  const mp = $("#bt-mp", d); mp && mp.addEventListener("click", () => OE.sync.pagar(p.id).catch((e) => OE.ui.torrada(e.message)));
  const cp = $("#bt-copiar", d); cp && cp.addEventListener("click", () => OE.ui.copiar($("#pix-cod").textContent, "pix copiado! cola no app do banco 🏦"));
  if (pixPendente) {
    const fim = p.criadoEm + c.pixValidadeMin * 60000;
    const tick = () => { const s = Math.max(0, Math.round((fim - Date.now()) / 1000)); const el = $("#relogio"); if (el) el.textContent = s ? `⏳ as peças ficam reservadas por ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "⌛ prazo encerrado"; };
    tick(); relogio = setInterval(tick, 1000);
  }
  if (!d.open) abrir(d);
  if (novo) confete();
  history.replaceState(null, "", "#pedido/" + id);
}

/* confete com as cores da loja */
function confete() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"); cv.className = "confete"; document.body.appendChild(cv);
  const x = cv.getContext("2d"); cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; x.scale(devicePixelRatio, devicePixelRatio);
  const cores = ["#6e3cf0", "#b4a33f", "#0c0c0e", "#efeee9", "#e0402f"];
  const ps = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 4, c: cores[Math.floor(Math.random() * cores.length)], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let t = 0; (function f() { x.clearRect(0, 0, innerWidth, innerHeight); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += .45; p.vx *= .99; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++t < 150) requestAnimationFrame(f); else cv.remove(); })();
}

/* ---------- janelas ---------- */
function abrir(d) {
  $$("dialog[open]").forEach((x) => x !== d && x.close());
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
document.addEventListener("click", (ev) => {
  const f = ev.target.closest("[data-fechar]"); if (f) { f.closest("dialog").close(); return; }
  const c = ev.target.closest("[data-p]"); if (c) { abrirComTransicao(c); return; }
  const l = ev.target.closest("[data-look]"); if (l) { abrirLook(+l.dataset.look); return; }
});
$$("dialog").forEach((d) => {
  d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); }); // toque fora fecha
  d.addEventListener("close", () => { if (/^#(produto|pedido|look)\//.test(location.hash) && !$$("dialog[open]").length) history.replaceState(null, "", location.pathname + location.search); clearInterval(relogio); });
});
/* a foto do card "vira" a foto grande do produto (View Transitions; sem suporte, abre normal) */
function abrirComTransicao(card) {
  const img = card.querySelector(".card-foto img");
  if (!document.startViewTransition || !img || matchMedia("(prefers-reduced-motion: reduce)").matches || $$("dialog[open]").length) return abrirProduto(card.dataset.p);
  img.style.viewTransitionName = "foto-peca";
  try {
    const t = document.startViewTransition(() => { img.style.viewTransitionName = ""; abrirProduto(card.dataset.p); const g = $("#pd-fotos img"); if (g) g.style.viewTransitionName = "foto-peca"; });
    t.finished.finally(() => { const g = $("#pd-fotos img"); if (g) g.style.viewTransitionName = ""; });
  } catch { img.style.viewTransitionName = ""; abrirProduto(card.dataset.p); }
}
function abrirLook(i) {
  const looks = E.looks || OE.demo.LOOKS; const l = looks[i]; if (!l) return;
  const ps = (l.produtos || []).map(OE.estoque.produto).filter((p) => p && p.publicado);
  const d = $("#dlg-produto");
  d.innerHTML = `<button class="ic-bt fechar" data-fechar aria-label="fechar">${ic.fechar}</button><div class="pd"><div class="pd-fotos"><img src="${esc(l.foto)}" alt="look: ${esc(l.legenda)}"></div>
    <div class="pd-info"><span class="selo roxo">shop the look</span><h2>${esc(l.legenda)}</h2><p>as peças desse look que tão na loja:</p><div class="grade" style="grid-template-columns:repeat(2,1fr)">${ps.map(card).join("") || "<p>essas peças esgotaram 😕</p>"}</div></div></div>`;
  abrir(d);
}

/* ---------- rotas por # ---------- */
function rota() {
  const h = decodeURIComponent(location.hash);
  let m;
  if ((m = h.match(/^#produto\/([^/]+)(?:\/(.+))?/))) abrirProduto(m[1], m[2]);
  else if ((m = h.match(/^#pedido\/([^/]+)(?:\/(.+))?/))) abrirPedido(m[1], false, m[2]);
  else if (h === "#sacola") abrirSacola();
}
window.addEventListener("hashchange", rota);

/* ---------- eventos ---------- */
function ligar() {
  $("#bt-sacola").addEventListener("click", abrirSacola);
  $("#bt-sacola2").addEventListener("click", abrirSacola);
  $("#bt-busca").addEventListener("click", () => { $("#loja").scrollIntoView({ behavior: "smooth" }); setTimeout(() => $("#busca").focus(), 450); });
  $("#f-cat").addEventListener("click", (ev) => { const b = ev.target.closest(".chip"); if (!b) return; filtro.cat = b.dataset.cat; pintarGrade(); });
  $("#f-marca").addEventListener("change", (ev) => { filtro.marca = ev.target.value; pintarGrade(); });
  $("#f-tam").addEventListener("change", (ev) => { filtro.tam = ev.target.value; pintarGrade(); });
  $("#f-ord").addEventListener("change", (ev) => { filtro.ord = ev.target.value; pintarGrade(); });
  $("#f-disp").addEventListener("change", (ev) => { filtro.disp = ev.target.checked; pintarGrade(); });
  let tb; $("#busca").addEventListener("input", (ev) => { clearTimeout(tb); tb = setTimeout(() => { filtro.q = ev.target.value; pintarGrade(); }, 120); });
  $("#bt-instalar").addEventListener("click", (ev) => { ev.preventDefault(); OE.ui.instalar(); });
  window.addEventListener("sacola", contarSacola);
  // mudou no Balcão (outra aba ou nuvem): atualiza estoque e o pedido aberto
  OE.dados.aoMudar((origem) => {
    if (origem === "local") return;
    E = OE.dados.get(); pintarDrop(); pintarFiltros(); pintarGrade(); contarSacola();
    const m = location.hash.match(/^#pedido\/([^/]+)/); if (m && $("#dlg-pedido").open && !nuvem()) abrirPedido(m[1]);
  });
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(adesivos, 300); });
}

function iniciar() {
  E = OE.dados.get();
  pintarFixos(); adesivos(); pintarDrop(); pintarFiltros(); pintarGrade(); pintarSessoes(); contarSacola(); ligar();
  if (OE.auto && !(OE.sync && OE.sync.ligado)) OE.auto.rodar(); // demonstração: pix vencido libera estoque mesmo sem o Balcão aberto (na nuvem, quem faz é o servidor)
  rota();
  OE.ui.registrarSW();
  if (OE.sync) OE.sync.iniciarSite && OE.sync.iniciarSite();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
