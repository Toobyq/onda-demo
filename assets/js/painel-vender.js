/* ============================================================
   Onda do Estilo — Balcão: VENDER (frente de caixa)
   ============================================================ */
(() => {
"use strict";
const { $, $$, esc, ic } = OE.ui;
const R$ = OE.fmt.dinheiro;
const B = OE.balcao;
const PIX_EXEMPLO = "123e4567-e12b-12d1-a456-426655440000";

const venda = { itens: [], desc: 0, descTipo: "R$", forma: "pix", parcelas: 1, recebido: "", cliente: null, busca: "", cat: "" };
const subtotal = () => venda.itens.reduce((s, i) => s + i.preco * i.qtd, 0);
const desconto = () => { const s = subtotal(); const d = Number(String(venda.desc).replace(",", ".")) || 0; return Math.min(s, venda.descTipo === "%" ? Math.round(s * d) / 100 : d); };
const total = () => Math.max(0, subtotal() - desconto());

function produtosFiltrados() {
  const q = OE.util.semAcento(venda.busca).trim();
  return OE.dados.get().produtos.filter((p) => (!venda.cat || p.categoria === venda.cat) && (!q || OE.util.semAcento([p.nome, p.marca, p.cod].join(" ")).includes(q)))
    .sort((a, b) => (OE.estoque.totalEstoque(b) > 0) - (OE.estoque.totalEstoque(a) > 0) || a.nome.localeCompare(b.nome));
}
function htmlCarrinho(modalCar) {
  const c = venda.cliente;
  return `<div class="carrinho ${modalCar ? "modal-car" : ""}" id="carrinho">
    <h2>venda <span class="mono" style="font-size:.8rem">${venda.itens.reduce((s, i) => s + i.qtd, 0)} peças</span></h2>
    <div class="car-itens">${venda.itens.map((i, k) => `<div class="car-item"><img src="${esc(i.foto)}" alt=""><div><strong>${esc(i.nome)}</strong><small>${esc(i.tam)} · ${i.qtd}× ${R$(i.preco)}</small></div><button class="x" data-tirar="${k}" aria-label="tirar ${esc(i.nome)}">${ic.lixo}</button></div>`).join("") || '<p class="car-vazio">toca nas peças pra adicionar<br>ou digita o código da etiqueta</p>'}</div>
    ${venda.itens.length ? `
    <div style="display:grid;grid-template-columns:1fr auto;gap:.5rem;align-items:end"><label class="campo">desconto<input id="v-desc" inputmode="decimal" value="${esc(venda.desc || "")}" placeholder="0"></label>
      <button class="bt pequeno vazado" id="v-desc-tipo" style="color:#fff;border-color:#555;min-height:46px">${venda.descTipo}</button></div>
    <button class="bt pequeno vazado" id="v-cliente" style="color:#fff;border-color:#555;justify-content:flex-start">${ic.pessoas} ${c ? esc(c.nome) : "cliente (opcional)"}</button>
    <div class="formas" role="group" aria-label="forma de pagamento">${[["pix", "pix"], ["dinheiro", "dinheiro"], ["debito", "débito"], ["credito", "crédito"]].map(([id, n]) => `<button data-forma="${id}" aria-pressed="${venda.forma === id}">${n}</button>`).join("")}</div>
    ${venda.forma === "dinheiro" ? `<label class="campo">recebido em dinheiro<input id="v-receb" inputmode="decimal" value="${esc(venda.recebido)}" placeholder="${total().toFixed(2).replace(".", ",")}"></label>` : ""}
    ${venda.forma === "credito" ? `<label class="campo">parcelas<select id="v-parc">${[1, 2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${venda.parcelas === n ? "selected" : ""}>${n}× de ${R$(total() / n)}</option>`).join("")}</select></label>` : ""}
    <div class="linha"><span>subtotal</span><span>${R$(subtotal())}</span></div>
    ${desconto() ? `<div class="linha"><span>desconto</span><span>−${R$(desconto())}</span></div>` : ""}
    <div class="car-total"><span>total</span><b>${R$(total())}</b></div>
    ${venda.forma === "dinheiro" && Number(String(venda.recebido).replace(",", ".")) > total() ? `<div class="linha" style="color:var(--oliva-claro);font-weight:700;font-size:1rem"><span>troco</span><span>${R$(Number(String(venda.recebido).replace(",", ".")) - total())}</span></div>` : ""}
    <button class="bt roxo" id="v-fechar" style="min-height:56px;font-size:1.05rem">${venda.forma === "pix" ? "mostrar pix pro cliente" : "finalizar venda"} ${ic.seta}</button>
    <button class="bt pequeno vazado" id="v-limpar" style="color:#aaa;border-color:#444">limpar</button>` : ""}
  </div>`;
}
B.telas.vender = {
  pintar() {
    const e = OE.dados.get(); const cats = e.config.categorias;
    const caixa = e.caixa.aberto ? "" : `<div class="aviso-topo"><span>💰 o caixa está fechado. abre com o troco da gaveta pra fechar certinho no fim do dia.</span><a class="bt pequeno" href="#caixa">abrir caixa</a></div>`;
    return `${caixa}<div class="cab"><div><h1>vender</h1><p>bipa a etiqueta, busca pelo nome ou toca na peça</p></div></div>
    <div class="pdv"><div>
      <div class="barra-busca"><label class="campo"><span class="so-leitor">buscar</span><input id="v-busca" type="search" placeholder="🔎 hocks, camiseta, OE104 ou bipa" value="${esc(venda.busca)}" autocomplete="off"></label><button class="bt roxo bt-bipar" id="v-bipar" aria-label="bipar com a câmera">${ic.camera}<span>bipar</span></button></div>
      <div class="segmentos">${[["", "tudo"], ...cats.map((c) => [c.id, c.nome])].map(([id, n]) => `<button data-cat="${id}" aria-pressed="${venda.cat === id}">${n}</button>`).join("")}</div>
      <div class="pdv-produtos" id="v-prods">${produtosFiltrados().map((p) => { const t = OE.estoque.totalEstoque(p); return `<button class="pdv-prod ${t ? "" : "zero"}" data-add="${esc(p.id)}"><img src="${esc(p.fotos[0] || "")}" alt="" loading="lazy"><div><strong>${esc(p.nome)}</strong><b>${R$(p.preco)}</b> <small class="mono">${t} un</small></div></button>`; }).join("")}</div>
    </div>${htmlCarrinho()}</div>
    <div class="pdv-flutua ${venda.itens.length ? "ver" : ""}" id="v-flutua"><button class="bt roxo" style="width:100%;min-height:56px;justify-content:space-between" id="v-ver-car"><span>${ic.caixa} ${venda.itens.reduce((s, i) => s + i.qtd, 0)} peças</span><b>${R$(total())} →</b></button></div>`;
  },
  ligar(el) {
    const busca = $("#v-busca", el);
    if (!matchMedia("(pointer:coarse)").matches) busca.focus();
    busca.addEventListener("input", () => { venda.busca = busca.value; repintarProdutos(el); });
    busca.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter") return;
      const l = produtosFiltrados().filter((p) => OE.estoque.totalEstoque(p) > 0);
      const cod = OE.estoque.porCodigo(busca.value);
      if (cod) { bipe(busca.value); venda.busca = ""; busca.value = ""; repintarProdutos(el); return; }
      const p = l.length === 1 ? l[0] : null;
      if (p) { escolherTam(p); busca.select(); }
    });
    el.addEventListener("click", (ev) => {
      const a = ev.target.closest("[data-add]"); if (a) return escolherTam(OE.estoque.produto(a.dataset.add));
      const c = ev.target.closest("[data-cat]"); if (c) { venda.cat = c.dataset.cat; B.pintar(); }
    });
    ligarCarrinho(el);
    const vc = $("#v-ver-car", el); vc && vc.addEventListener("click", abrirCarrinhoModal);
    $("#v-bipar", el).addEventListener("click", () => OE.leitor.abrir({ titulo: "vender", sub: "bipa as peças do cliente", continuo: true, rotuloFim: "ver venda", aoLer: bipe, aoFechar: (n) => { if (n && innerWidth < 1100) abrirCarrinhoModal(); } }));
  }
};
function repintarProdutos(el) {
  const html = produtosFiltrados().map((p) => { const t = OE.estoque.totalEstoque(p); return `<button class="pdv-prod ${t ? "" : "zero"}" data-add="${esc(p.id)}"><img src="${esc(p.fotos[0] || "")}" alt="" loading="lazy"><div><strong>${esc(p.nome)}</strong><b>${R$(p.preco)}</b> <small class="mono">${t} un</small></div></button>`; }).join("");
  $("#v-prods", el).innerHTML = html || '<p class="vazio-p" style="grid-column:1/-1">nada com esse nome</p>';
}
function repintarCarrinho() {
  const m = $("#modal");
  if (m.open && $("#carrinho", m)) { $("#carrinho", m).outerHTML = htmlCarrinho(true); ligarCarrinho(m); }
  const el = $("#tela"); const c = $("#carrinho", el);
  if (c) { c.outerHTML = htmlCarrinho(); ligarCarrinho(el); }
  const f = $("#v-flutua", el); if (f) { f.classList.toggle("ver", venda.itens.length > 0); f.querySelector("button").innerHTML = `<span>${ic.caixa} ${venda.itens.reduce((s, i) => s + i.qtd, 0)} peças</span><b>${R$(total())} →</b>`; }
}
function ligarCarrinho(raiz) {
  const car = $("#carrinho", raiz); if (!car) return;
  car.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-tirar]"); if (t) { venda.itens.splice(+t.dataset.tirar, 1); repintarCarrinho(); return; }
    const f = ev.target.closest("[data-forma]"); if (f) { venda.forma = f.dataset.forma; repintarCarrinho(); return; }
  });
  const d = $("#v-desc", car); d && d.addEventListener("change", () => { venda.desc = d.value; repintarCarrinho(); });
  const dt = $("#v-desc-tipo", car); dt && dt.addEventListener("click", () => { venda.descTipo = venda.descTipo === "R$" ? "%" : "R$"; repintarCarrinho(); });
  const r = $("#v-receb", car); r && r.addEventListener("change", () => { venda.recebido = r.value; repintarCarrinho(); });
  const pc = $("#v-parc", car); pc && pc.addEventListener("change", () => { venda.parcelas = +pc.value; });
  const cl = $("#v-cliente", car); cl && cl.addEventListener("click", escolherCliente);
  const fe = $("#v-fechar", car); fe && fe.addEventListener("click", fechar);
  const li = $("#v-limpar", car); li && li.addEventListener("click", () => { limpar(); B.fechar(); B.pintar(); });
}
function abrirCarrinhoModal() { B.modal(`<div class="m-cab"><h2>venda</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div><div class="m-corpo">${htmlCarrinho(true)}</div>`, (m) => ligarCarrinho(m), "escuro"); }

/* bipe (câmera ou pistola): põe direto na venda */
function bipe(c) {
  const a = OE.estoque.porCodigo(c);
  if (!a) return { ok: false, titulo: "código não cadastrado", texto: c, acao: { rotulo: "cadastrar", fazer: () => OE.cadastro.abrir({ cb: c }) } };
  const add = (tam) => {
    const livre = OE.estoque.disponivel(a.p, tam) - venda.itens.filter((i) => i.produtoId === a.p.id && i.tam === tam).reduce((s, i) => s + i.qtd, 0);
    if (livre <= 0) return { ok: false, titulo: `${a.p.nome} (${tam})`, texto: "sem estoque desse tamanho no sistema", foto: a.p.fotos[0] };
    const x = venda.itens.find((i) => i.produtoId === a.p.id && i.tam === tam);
    if (x) x.qtd++; else venda.itens.push({ produtoId: a.p.id, nome: a.p.nome, foto: a.p.fotos[0] || "", tam, qtd: 1, preco: a.p.preco });
    repintarCarrinho(); pulsarCarrinho();
    if (!document.querySelector("dialog.leitor[open]")) OE.ui.torrada(`+ ${a.p.nome} (${tam})`, 1600);
    return { ok: true, titulo: `+ ${a.p.nome}`, texto: `${tam} · ${R$(a.p.preco)} · venda: ${R$(total())}`, foto: a.p.fotos[0] };
  };
  if (a.tam) return add(a.tam);
  return { ok: true, titulo: a.p.nome, texto: "qual tamanho?", foto: a.p.fotos[0], opcoes: a.p.grade.map((g) => ({ rotulo: g.tam, off: g.qtd <= 0, fazer: () => add(g.tam) })) };
}
B.telas.vender.bipe = (c) => { const r = bipe(c); if (r.opcoes) { const a = OE.estoque.porCodigo(c); escolherTam(a.p); } else if (r.ok === false) { OE.leitor.bip(false); OE.ui.torrada(r.titulo + (r.texto ? " · " + r.texto : ""), 3500); } else OE.leitor.bip(true); };
function pulsarCarrinho() {
  const alvos = [$("#carrinho .car-total b"), $("#v-flutua button")].filter(Boolean);
  alvos.forEach((el) => el.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 300, easing: "cubic-bezier(.2,.9,.3,1.4)" }));
}

function escolherTam(p) {
  if (!p) return;
  const reservado = (tam) => venda.itens.filter((i) => i.produtoId === p.id && i.tam === tam).reduce((s, i) => s + i.qtd, 0);
  const add = (tam) => {
    const x = venda.itens.find((i) => i.produtoId === p.id && i.tam === tam);
    if (x) x.qtd++; else venda.itens.push({ produtoId: p.id, nome: p.nome, foto: p.fotos[0] || "", tam, qtd: 1, preco: p.preco });
    B.fechar(); repintarCarrinho(); pulsarCarrinho(); OE.leitor.vibrar(12); OE.ui.torrada(`+ ${p.nome} (${tam})`, 1600);
  };
  const livres = p.grade.filter((g) => g.qtd - reservado(g.tam) > 0);
  if (p.grade.length === 1 && livres.length === 1) return add(livres[0].tam);
  B.modal(`<div class="m-cab"><h2>tamanho</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo"><div class="item" style="border:0;padding:0;background:none"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(p.nome)}</strong><small>${R$(p.preco)}</small></span><span></span></div>
    <div class="tams-escolha">${p.grade.map((g) => { const livre = g.qtd - reservado(g.tam); return `<button data-t="${esc(g.tam)}" ${livre > 0 ? "" : "disabled"}>${esc(g.tam)}<small>${livre > 0 ? livre + " un" : "zerado"}</small></button>`; }).join("")}</div></div>`,
    (m) => $$("[data-t]", m).forEach((b) => b.addEventListener("click", () => add(b.dataset.t))));
}

function escolherCliente() {
  const e = OE.dados.get();
  const pintarLista = (q) => {
    q = OE.util.semAcento(q);
    return e.clientes.filter((c) => !q || OE.util.semAcento(c.nome + " " + c.whatsapp + " " + (c.instagram || "")).includes(q)).slice(0, 12)
      .map((c) => `<button class="item" data-c="${esc(c.id)}"><span class="avatar">${esc(c.nome[0])}</span><span><strong>${esc(c.nome)}</strong><small>${esc(OE.fmt.zap(c.whatsapp))}${c.tamanhos && c.tamanhos.tenis ? ` · tênis ${esc(c.tamanhos.tenis)} · camiseta ${esc(c.tamanhos.camiseta || "")}` : ""}</small></span><span></span></button>`).join("");
  };
  B.modal(`<div class="m-cab"><h2>cliente</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo"><label class="campo">buscar ou cadastrar<input id="c-q" placeholder="nome ou whatsapp" autocomplete="off"></label>
    <div class="lista" id="c-lista">${pintarLista("")}</div>
    <details><summary style="font-weight:700;cursor:pointer">+ cliente novo</summary><div class="form" style="margin-top:.8rem"><label class="campo">nome<input id="c-nome"></label><label class="campo">whatsapp<input id="c-zap" inputmode="tel" placeholder="(54) 9…"></label><button class="bt roxo" id="c-novo">usar esse cliente</button></div></details>
    ${venda.cliente ? '<button class="bt vazado" id="c-tirar">vender sem cliente</button>' : ""}</div>`, (m) => {
    $("#c-q", m).addEventListener("input", (ev) => { $("#c-lista", m).innerHTML = pintarLista(ev.target.value); });
    m.addEventListener("click", (ev) => { const b = ev.target.closest("[data-c]"); if (b) { venda.cliente = e.clientes.find((c) => c.id === b.dataset.c); voltar(); } });
    $("#c-novo", m).addEventListener("click", () => { const n = $("#c-nome", m).value.trim(); if (!n) return OE.ui.torrada("coloca o nome"); const z = OE.util.soDigitos($("#c-zap", m).value); venda.cliente = { nome: n, whatsapp: z ? "55" + z.replace(/^55/, "") : "", novo: true }; voltar(); });
    const t = $("#c-tirar", m); t && t.addEventListener("click", () => { venda.cliente = null; voltar(); });
  });
  function voltar() { B.fechar(); if (innerWidth < 1100) abrirCarrinhoModal(); repintarCarrinho(); }
}

function fechar() {
  if (!venda.itens.length) return;
  const e = OE.dados.get(); const c = e.config;
  if (venda.forma === "dinheiro") { const r = Number(String(venda.recebido).replace(",", ".")) || 0; if (r && r < total()) return OE.ui.torrada("o valor recebido é menor que o total"); }
  if (venda.forma === "pix") {
    const chave = c.pix.chave || (e.demo ? PIX_EXEMPLO : "");
    const cod = chave ? OE.pix.codigo({ chave, nome: c.pix.nome, cidade: c.pix.cidade, valor: total(), txid: "BALCAO" + (e.seq + 1) }) : "";
    B.modal(`<div class="m-cab"><h2>pix ${R$(total())}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
      <div class="m-corpo"><div class="recibo">${cod ? `<p style="margin:0">mostra pro cliente escanear 📱</p>${OE.ui.qr(cod).replace("<svg", '<svg class="qr"')}<b style="font-family:var(--f-titulo);font-size:2.4rem;font-weight:400">${R$(total())}</b>${e.demo && !c.pix.chave ? '<small class="aviso-topo" style="margin:0">demonstração: chave de exemplo do Banco Central. cadastra a chave da loja em Ajustes.</small>' : ""}` : `<p>cadastra a chave pix da loja em <a href="#ajustes">ajustes</a> pra gerar o QR aqui.</p>`}</div></div>
      <div class="m-pe"><button class="bt vazado" data-fechar>voltar</button><button class="bt roxo" id="pix-ok">caiu! finalizar ✔</button></div>`, (m) => $("#pix-ok", m).addEventListener("click", registrar));
    return;
  }
  registrar();
}
function registrar() {
  const quem = B.usuario.nome;
  try {
    const ped = OE.pedidos.criar({ origem: "balcao", cliente: venda.cliente ? { nome: venda.cliente.nome, whatsapp: venda.cliente.whatsapp } : { nome: "balcão" }, itens: venda.itens.map((i) => ({ produtoId: i.produtoId, tam: i.tam, qtd: i.qtd })), desconto: desconto(), pagamento: { forma: venda.forma, status: "pago", parcelas: venda.forma === "credito" ? venda.parcelas : 1, recebido: Number(String(venda.recebido).replace(",", ".")) || 0 }, vendedor: quem });
    const troco = venda.forma === "dinheiro" && ped.pagamento.recebido > ped.total ? ped.pagamento.recebido - ped.total : 0;
    const zap = ped.cliente.whatsapp;
    const recibo = `valeu pela compra, ${(ped.cliente.nome || "").split(" ")[0]}! 🤙🏼\nOnda do Estilo · venda #${ped.numero}\n${ped.itens.map((l) => `• ${l.nome} (${l.tam}) ${R$(l.preco)}`).join("\n")}\n${ped.desconto ? "desconto −" + R$(ped.desconto) + "\n" : ""}total ${R$(ped.total)} no ${B.FORMA[ped.pagamento.forma]}${ped.pagamento.parcelas > 1 ? " " + ped.pagamento.parcelas + "×" : ""}\ntroca em até 7 dias com a etiqueta 😉\nposta e marca @${OE.dados.get().config.instagram} 👹`;
    limpar();
    caixinha();
    B.modal(`<div class="m-cab"><h2>vendido! 🔥</h2></div><div class="m-corpo vendido-corpo" style="text-align:center"><div class="vendido-carimbo" aria-hidden="true">vendido</div>
      <p class="mono" style="margin:0">venda #${ped.numero} · ${R$(ped.total)}</p>
      ${troco ? `<div><small class="mono">troco</small><div class="troco" style="color:var(--roxo)">${R$(troco)}</div></div>` : ""}
      <div class="texto-pronto" style="text-align:left">${esc(recibo)}</div></div>
      <div class="m-pe">${zap ? `<a class="bt zap" target="_blank" rel="noopener" href="${OE.zap(zap, recibo)}">${ic.zap} recibo no zap</a>` : `<button class="bt vazado" id="r-copiar">${ic.copiar} copiar recibo</button>`}<button class="bt roxo" data-fechar>nova venda</button></div>`, (m) => {
      const cp = $("#r-copiar", m); cp && cp.addEventListener("click", () => OE.ui.copiar(recibo));
      m.onclose = () => B.pintar();
    });
  } catch (err) { OE.ui.torrada(err.message, 5000); }
}
/* som de caixa registradora (dois "plins" + gaveta) e vibração */
function caixinha() {
  B.vibrar && B.vibrar([20, 40, 30]);
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [[1319, 0], [1760, .09]].forEach(([f, t]) => { const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(.22, a.currentTime + t + .01); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t + .5); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + .52); });
    const n = a.createBufferSource(), buf = a.createBuffer(1, a.sampleRate * .12, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3) * .4;
    n.buffer = buf; const gn = a.createGain(); gn.gain.value = .5; n.connect(gn).connect(a.destination); n.start(a.currentTime + .22);
  } catch {}
}
function limpar() { Object.assign(venda, { itens: [], desc: 0, descTipo: "R$", forma: "pix", parcelas: 1, recebido: "", cliente: null }); }
})();
