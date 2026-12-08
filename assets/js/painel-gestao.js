/* ============================================================
   Onda do Estilo — Balcão: ESTOQUE, CLIENTES, CAIXA, NÚMEROS,
   DIVULGAR e AJUSTES
   ============================================================ */
(() => {
"use strict";
const { $, $$, esc, ic } = OE.ui;
const R$ = OE.fmt.dinheiro;
const B = OE.balcao;
const D = OE.util.DIA;
const num = (v) => Number(String(v ?? "").replace(/\./g, "").replace(",", ".")) || 0;
const num2 = (v) => Number(String(v ?? "").replace(",", ".")) || 0;

const PRESETS = (B.PRESETS = { roupa: ["P", "M", "G", "GG"], "roupa+": ["PP", "P", "M", "G", "GG", "XG"], jeans: ["38", "40", "42", "44", "46"], tenis: ["37", "38", "39", "40", "41", "42", "43", "44"], chinelo: ["37/38", "39/40", "41/42", "43/44"], unico: ["único"] });

/* ============================================================
   ESTOQUE
   ============================================================ */
B.telas.estoque = {
  pintar(param) {
    const e = OE.dados.get();
    if (param && OE.estoque.produto(param)) setTimeout(() => editarProduto(OE.estoque.produto(param)), 0);
    else if (param === "novo") setTimeout(() => OE.cadastro.abrir(), 0);
    const f = this._f || "todos"; const q = OE.util.semAcento(this._q || "");
    const parados = new Set(OE.auto.parados().map((p) => p.id));
    const min = (p) => p.minimo ?? e.config.estoqueMinimoPadrao ?? 2;
    const l = e.produtos.filter((p) => {
      const t = OE.estoque.totalEstoque(p);
      if (f === "zerados" && t > 0) return false;
      if (f === "baixo" && !(t > 0 && t <= min(p))) return false;
      if (f === "parados" && !parados.has(p.id)) return false;
      if (f === "fora" && p.publicado) return false;
      if (f === "conferir" && !p.exemplo) return false;
      return !q || OE.util.semAcento([p.nome, p.marca, p.cod, p.categoria, p.cb, ...(p.grade || []).map((g) => g.cb)].join(" ")).includes(q);
    });
    const pecas = e.produtos.reduce((s, p) => s + OE.estoque.totalEstoque(p), 0);
    const vCusto = e.produtos.reduce((s, p) => s + OE.estoque.totalEstoque(p) * (p.custo || 0), 0);
    const vVenda = e.produtos.reduce((s, p) => s + OE.estoque.totalEstoque(p) * p.preco, 0);
    const n = { zerados: e.produtos.filter((p) => !OE.estoque.totalEstoque(p)).length, baixo: e.produtos.filter((p) => { const t = OE.estoque.totalEstoque(p); return t > 0 && t <= min(p); }).length, parados: parados.size, conferir: e.produtos.filter((p) => p.exemplo).length };
    return `<div class="cab"><div><h1>estoque</h1><p>${e.produtos.length} produtos · ${pecas} peças · custo ${OE.fmt.curto(vCusto)} · vale ${OE.fmt.curto(vVenda)} na venda</p></div>
      <div class="cab-acoes"><button class="bt roxo" id="e-novo">${ic.mais} produto</button><button class="bt vazado" id="e-bipar">${ic.camera} bipar</button><button class="bt vazado" id="e-entrada">${ic.caixa} chegou mercadoria</button><button class="bt vazado" id="e-etq">${ic.imprimir} etiquetas</button></div></div>
    <div class="barra-busca"><label class="campo"><span class="so-leitor">buscar</span><input id="e-q" type="search" placeholder="🔎 buscar produto" value="${esc(this._q || "")}"></label></div>
    <div class="segmentos" id="e-segs">${[["todos", "todos"], ["baixo", "acabando"], ["zerados", "zerados"], ["parados", "parados"], ["fora", "fora do site"], ["conferir", "conferir preço"]].map(([id, nome]) => `<button data-f="${id}" aria-pressed="${f === id}">${nome}${n[id] ? `<i>${n[id]}</i>` : ""}</button>`).join("")}</div>
    <div class="tabela-wrap"><table><thead><tr><th>produto</th><th>tamanhos</th><th class="num">total</th><th class="num">preço</th><th class="num">margem</th><th>no site</th></tr></thead>
    <tbody>${l.map((p) => { const t = OE.estoque.totalEstoque(p); const mg = p.preco ? Math.round((1 - (p.custo || 0) / p.preco) * 100) : 0; return `<tr data-prod="${esc(p.id)}">
      <td><div class="prod-cel"><img src="${esc(p.fotos[0] || "")}" alt=""><span><b>${esc(p.nome)}</b><br><small class="mono">${esc(p.cod || "")} · ${esc(p.marca || "")}</small> ${p.exemplo ? '<span class="selo oliva">conferir preço</span>' : ""} ${parados.has(p.id) ? '<span class="selo claro">parado</span>' : ""}</span></div></td>
      <td><div class="grade-mini">${p.grade.map((g) => `<span class="${g.qtd === 0 ? "zero" : g.qtd === 1 ? "pouco" : ""}">${esc(g.tam)}·${g.qtd}</span>`).join("")}</div></td>
      <td class="num"><b style="color:${t === 0 ? "var(--vermelho)" : t <= min(p) ? "#9a7b00" : "inherit"}">${t}</b></td><td class="num">${R$(p.preco)}</td><td class="num">${mg}%</td>
      <td><label class="chave" onclick="event.stopPropagation()"><input type="checkbox" data-pub="${esc(p.id)}" ${p.publicado ? "checked" : ""} aria-label="mostrar no site"><span></span></label></td></tr>`; }).join("") || '<tr><td colspan="6" style="text-align:center;padding:2rem">nenhum produto</td></tr>'}</tbody></table></div>`;
  },
  ligar(el) {
    $("#e-novo", el).onclick = () => OE.cadastro.abrir();
    $("#e-bipar", el).onclick = () => biparNoEstoque();
    $("#e-entrada", el).onclick = () => entradaMercadoria();
    $("#e-etq", el).onclick = () => etiquetas();
    $("#e-segs", el).onclick = (ev) => { const b = ev.target.closest("[data-f]"); if (b) { this._f = b.dataset.f; B.pintar(); } };
    let t; $("#e-q", el).oninput = (ev) => { clearTimeout(t); t = setTimeout(() => { this._q = ev.target.value; B.pintar(); const i = $("#e-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    el.addEventListener("change", (ev) => { const c = ev.target.closest("[data-pub]"); if (!c) return; const p = OE.estoque.produto(c.dataset.pub); p.publicado = c.checked; OE.dados.salvar(); OE.ui.torrada(p.publicado ? "aparece no site ✔" : "saiu do site"); });
    el.addEventListener("click", (ev) => { const r = ev.target.closest("[data-prod]"); if (r) editarProduto(OE.estoque.produto(r.dataset.prod)); });
  }
};

/* reduz a foto no próprio aparelho (fica leve pro site) */
function lerFoto(arquivo) {
  return new Promise((ok, erro) => {
    const img = new Image(); const url = URL.createObjectURL(arquivo);
    img.onload = () => { const W = Math.min(900, img.width); const H = Math.round(img.height * W / img.width); const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url); ok(c.toDataURL("image/webp", .8)); };
    img.onerror = () => erro(new Error("não consegui ler a foto")); img.src = url;
  });
}

function editarProduto(p) {
  const e = OE.dados.get(); const novo = !p;
  const x = p ? JSON.parse(JSON.stringify(p)) : { id: "", nome: "", marca: "", categoria: "camisetas", preco: 0, custo: 0, precoDe: 0, descricao: "", fotos: [], grade: PRESETS.roupa.map((t) => ({ tam: t, qtd: 0 })), publicado: true, novo: true, destaque: false, minimo: e.config.estoqueMinimoPadrao };
  const vendas = p ? OE.numeros.periodo(Date.now() - 90 * D, Date.now() + D).pedidos.reduce((s, ped) => s + ped.itens.filter((l) => l.produtoId === p.id).reduce((a, l) => a + l.qtd, 0), 0) : 0;
  const espera = p ? OE.espera.pendentes(p.id).length : 0;
  const pintarGrade = () => x.grade.map((g, i) => `<label>${esc(g.tam)}<input type="number" min="0" inputmode="numeric" data-g="${i}" value="${g.qtd}"></label>`).join("");
  const pintarFotos = () => x.fotos.map((f, i) => `<figure><img src="${esc(f)}" alt="foto ${i + 1}"><button type="button" data-tira="${i}" aria-label="tirar foto">×</button></figure>`).join("") + `<label class="add">${ic.camera}<span>foto</span><input type="file" accept="image/*" multiple hidden id="p-foto"></label>`;
  B.modal(`<div class="m-cab"><h2>${novo ? "produto novo" : "produto"}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
  <form class="m-corpo form" id="f-prod">
    ${p ? `<div class="blocos" style="grid-template-columns:repeat(3,1fr)"><div class="bloco"><small>vendidos 90d</small><b>${vendas}</b></div><div class="bloco"><small>na fila</small><b>${espera}</b></div><div class="bloco"><small>código</small><b style="font-size:1.3rem">${esc(p.cod || "-")}</b></div></div>` : ""}
    ${p && p.exemplo ? '<p class="aviso-topo" style="margin:0">💡 preço de exemplo (não estava no Instagram). confere e salva que o aviso some.</p>' : ""}
    <div><span class="campo" style="margin-bottom:.4rem">fotos <small>a primeira é a capa. tira na hora pelo celular.</small></span><div class="fotos-edit" id="p-fotos">${pintarFotos()}</div></div>
    <label class="campo">nome<input name="nome" required value="${esc(x.nome)}" placeholder="Tênis Hocks Concorde Marrom"></label>
    <div class="duas"><label class="campo">marca<input name="marca" list="l-marcas" value="${esc(x.marca)}"><datalist id="l-marcas">${e.config.marcas.map((m) => `<option>${esc(m)}</option>`).join("")}</datalist></label>
      <label class="campo">categoria<select name="categoria">${e.config.categorias.map((c) => `<option value="${c.id}" ${x.categoria === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></label></div>
    <div class="tres"><label class="campo">preço<input name="preco" inputmode="decimal" required value="${x.preco || ""}"></label><label class="campo">custo<input name="custo" inputmode="decimal" value="${x.custo || ""}"></label><label class="campo">"de" (promo)<input name="precoDe" inputmode="decimal" value="${x.precoDe || ""}"></label></div>
    <p class="mono" id="p-margem" style="margin:-.4rem 0 0;font-size:.8rem"></p>
    <div><div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.4rem"><span class="campo">quantidade por tamanho</span>
      <select id="p-preset" class="bt vazado pequeno" aria-label="trocar grade"><option value="">trocar grade…</option><option value="roupa">P M G GG</option><option value="roupa+">PP ao XG</option><option value="jeans">38 ao 46</option><option value="tenis">37 ao 44</option><option value="chinelo">37/38 ao 43/44</option><option value="unico">tamanho único</option></select></div>
      <div class="grade-edit" id="p-grade">${pintarGrade()}</div></div>
    <div class="campo"><div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem;flex-wrap:wrap"><span>legenda <small>(no site aparece sem as hashtags)</small></span>
      <span style="display:flex;gap:.4rem;flex-wrap:wrap">${Object.entries(OE.legenda.CLIMAS).map(([k, c]) => `<button type="button" class="bt pequeno vazado" data-clima="${k}" title="a onda cria: ${c.nome}">${c.ic}</button>`).join("")}<button type="button" class="bt pequeno vazado" data-clima="" title="outra">🎲</button></span></div>
      <textarea name="legenda" rows="7" placeholder="escreve do teu jeito ou toca num emoji pra Onda criar">${esc(x.legenda || x.descricao || "")}</textarea></div>
    <details class="codigos"><summary>códigos de barras ${(x.cb || x.grade.some((g) => g.cb)) ? "✔" : ""}</summary>
      <p style="margin:.4rem 0;font-size:.8rem;color:#555">bipa a etiqueta da peça em cada tamanho. sem código, a etiqueta da loja (${esc(x.cod || "OE…")}-tamanho) também funciona.</p>
      <div class="codigos-l" id="p-codigos"></div></details>
    <div class="marcar"><label><input type="checkbox" name="publicado" ${x.publicado ? "checked" : ""}> mostrar no site</label><label><input type="checkbox" name="novo" ${x.novo ? "checked" : ""}> selo "novo"</label><label><input type="checkbox" name="destaque" ${x.destaque ? "checked" : ""}> destaque no drop</label></div>
    <label class="campo" style="max-width:220px">avisar quando ficar com<input name="minimo" type="number" min="0" value="${x.minimo ?? 2}"><small>peças ou menos (no total)</small></label>
  </form>
  <div class="m-pe">${p ? `<button class="bt vazado" id="p-apagar" style="color:var(--vermelho);border-color:var(--vermelho)">${ic.lixo}</button><button class="bt vazado" id="p-post">${ic.megafone} post</button>` : ""}<button class="bt roxo" id="p-salvar">salvar</button></div>`, (m) => {
    const f = $("#f-prod", m);
    const margem = () => { const pr = num2(f.preco.value), cu = num2(f.custo.value); $("#p-margem", m).textContent = pr && cu ? `margem ${Math.round((1 - cu / pr) * 100)}% · lucro ${R$(pr - cu)} por peça` : ""; };
    f.preco.oninput = f.custo.oninput = margem; margem();
    const lerGrade = () => $$("[data-g]", m).forEach((i) => (x.grade[+i.dataset.g].qtd = Math.max(0, parseInt(i.value) || 0)));
    $("#p-preset", m).onchange = (ev) => { const v = ev.target.value; if (!v) return; lerGrade(); const ant = Object.fromEntries(x.grade.map((g) => [g.tam, g.qtd])); lerCodigos(); const antCb = Object.fromEntries(x.grade.map((g) => [g.tam, g.cb || ""])); x.grade = PRESETS[v].map((t) => ({ tam: t, qtd: ant[t] || 0, cb: antCb[t] || "" })); $("#p-grade", m).innerHTML = pintarGrade(); pintarCodigos(); ev.target.value = ""; };
    const pintarCodigos = () => { $("#p-codigos", m).innerHTML = (x.grade.length > 1 ? [{ tam: "*", cb: x.cb || "" }] : []).concat(x.grade).map((g, i) => `<label class="cod-lin"><b>${g.tam === "*" ? "todos" : esc(g.tam)}</b><input data-cb="${g.tam === "*" ? "*" : esc(g.tam)}" value="${esc(g.tam === "*" ? x.cb || "" : g.cb || "")}" inputmode="numeric" placeholder="—"><button type="button" class="ic-bt" data-bipcb="${g.tam === "*" ? "*" : esc(g.tam)}" aria-label="bipar ${esc(g.tam)}">${ic.camera}</button></label>`).join(""); };
    const lerCodigos = () => $$("[data-cb]", m).forEach((i) => { const v = i.value.trim(); if (i.dataset.cb === "*") x.cb = v; else { const g = x.grade.find((y) => y.tam === i.dataset.cb); if (g) g.cb = v; } });
    pintarCodigos();
    m.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-bipcb]"); if (!b) return;
      OE.leitor.abrir({ titulo: `código ${b.dataset.bipcb === "*" ? "de todos os tamanhos" : "do " + b.dataset.bipcb}`, sub: x.nome, aoLer: (c) => { const o = OE.estoque.porCodigo(c); if (o && o.p.id !== x.id) return { ok: false, titulo: "esse código é de outro produto", texto: o.p.nome }; $(`[data-cb="${CSS.escape(b.dataset.bipcb)}"]`, m).value = c; return { ok: true, titulo: "código guardado ✔", texto: c }; } });
    });
    let nLeg = 0;
    m.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-clima]"); if (!b) return;
      lerGrade(); const prev = { ...x, nome: f.nome.value || x.nome, marca: f.marca.value, categoria: f.categoria.value, preco: num2(f.preco.value) };
      f.legenda.value = OE.legenda.gerar(prev, { clima: b.dataset.clima || undefined, n: ++nLeg }); f.legenda.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 300 });
    });
    const ligarFotos = () => {
      $("#p-foto", m).onchange = async (ev) => {
        for (const a of ev.target.files) { try { x.fotos.push(await lerFoto(a)); } catch (er) { OE.ui.torrada(er.message); } }
        $("#p-fotos", m).innerHTML = pintarFotos(); ligarFotos();
      };
      $$("[data-tira]", m).forEach((b) => (b.onclick = () => { x.fotos.splice(+b.dataset.tira, 1); $("#p-fotos", m).innerHTML = pintarFotos(); ligarFotos(); }));
    };
    ligarFotos();
    $("#p-salvar", m).onclick = () => {
      if (!f.nome.value.trim()) return OE.ui.torrada("coloca o nome");
      if (!num2(f.preco.value)) return OE.ui.torrada("coloca o preço");
      lerGrade();
      const alvo = p || { id: OE.util.uid("pr"), criadoEm: Date.now(), cod: OE.estoque.proximoCod(), grade: [] };
      // diferença de estoque vira movimento (fica registrado quem mexeu)
      const antes = Object.fromEntries((alvo.grade || []).map((g) => [g.tam, g.qtd]));
      lerCodigos();
      Object.assign(alvo, { nome: f.nome.value.trim(), marca: f.marca.value.trim(), categoria: f.categoria.value, preco: num2(f.preco.value), custo: num2(f.custo.value), precoDe: num2(f.precoDe.value), legenda: f.legenda.value.trim(), descricao: f.legenda.value.trim() ? "" : alvo.descricao || "", cb: x.cb || "", fotos: x.fotos, publicado: f.publicado.checked, novo: f.novo.checked, destaque: f.destaque.checked, minimo: parseInt(f.minimo.value) || 0 });
      delete alvo.exemplo; alvo.alteradoEm = Date.now();
      alvo.grade = x.grade.map((g) => ({ tam: g.tam, qtd: antes[g.tam] ?? 0, cb: g.cb || "" }));
      if (!p) e.produtos.unshift(alvo);
      x.grade.forEach((g) => { const d = g.qtd - (antes[g.tam] ?? 0); if (d) OE.estoque.mover(alvo, g.tam, d, novo ? "entrada" : "ajuste", "", B.usuario.nome); });
      try { OE.dados.salvar(); } catch {}
      m.close(); OE.ui.torrada(novo ? "produto criado ✔" + (alvo.publicado ? " já tá no site" : "") : "salvo ✔");
      if (location.hash.startsWith("#estoque/")) history.replaceState(null, "", "#estoque");
    };
    const ap = $("#p-apagar", m); ap && (ap.onclick = async () => {
      if (!(await B.confirmar("apagar produto?", `<b>${esc(p.nome)}</b> sai do sistema e do site. as vendas antigas continuam nos números.`, "apagar", true))) return;
      e.produtos = e.produtos.filter((y) => y.id !== p.id); OE.dados.salvar(); OE.ui.torrada("apagado");
    });
    const po = $("#p-post", m); po && (po.onclick = () => textoPronto("legenda pro post", OE.legenda.produto(p), `https://instagram.com/${e.config.instagram}`));
    m.onclose = () => { if (location.hash.startsWith("#estoque/")) history.replaceState(null, "", "#estoque"); };
  });
}

function entradaMercadoria() {
  const e = OE.dados.get(); let alvo = null;
  const lista = (q) => e.produtos.filter((p) => !q || OE.util.semAcento(p.nome + " " + p.marca + " " + p.cod).includes(OE.util.semAcento(q))).slice(0, 10).map((p) => `<button class="item" data-esc="${esc(p.id)}"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(p.nome)}</strong><small>${p.grade.map((g) => g.tam + ":" + g.qtd).join(" · ")}</small></span><span></span></button>`).join("");
  B.modal(`<div class="m-cab"><h2>chegou mercadoria</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo" id="ent"><button class="bt roxo" id="ent-bipar">${ic.camera} bipar as peças (mais rápido)</button><label class="campo">ou escolhe o produto<input id="ent-q" placeholder="buscar" autocomplete="off"></label><div class="lista" id="ent-l">${lista("")}</div>
    <p style="margin:0;font-size:.85rem">produto que nunca teve na loja? <a href="#estoque/novo" data-fechar>cadastra aqui</a></p></div>`, (m) => {
    $("#ent-q", m).oninput = (ev) => ($("#ent-l", m).innerHTML = lista(ev.target.value));
    $("#ent-bipar", m).onclick = () => { m.close(); biparNoEstoque(); };
    m.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-esc]"); if (!b) return; alvo = OE.estoque.produto(b.dataset.esc);
      $("#ent", m).innerHTML = `<div class="item" style="border:0;background:none;padding:0"><img src="${esc(alvo.fotos[0] || "")}" alt=""><span><strong>${esc(alvo.nome)}</strong><small>quantas peças chegaram de cada tamanho?</small></span><span></span></div>
        <div class="grade-edit">${alvo.grade.map((g, i) => `<label>${esc(g.tam)}<small style="font-weight:400">tem ${g.qtd}</small><input type="number" min="0" inputmode="numeric" data-ent="${i}" placeholder="+0"></label>`).join("")}</div>
        <label class="campo">custo por peça dessa remessa (opcional)<input id="ent-custo" inputmode="decimal" placeholder="${alvo.custo || ""}"></label>
        <button class="bt roxo" id="ent-ok">somar no estoque</button>`;
      $("#ent-ok", m).onclick = () => {
        let tot = 0;
        $$("[data-ent]", m).forEach((i) => { const q = parseInt(i.value) || 0; if (q > 0) { OE.estoque.mover(alvo, alvo.grade[+i.dataset.ent].tam, q, "entrada", "remessa", B.usuario.nome); tot += q; } });
        const c = num2($("#ent-custo", m).value); if (c) alvo.custo = c;
        if (!tot) return OE.ui.torrada("coloca pelo menos 1 peça");
        OE.dados.salvar(); m.close(); OE.ui.torrada(`+${tot} peças de ${alvo.nome} ✔`);
      };
    });
  });
}

/* bipar no estoque: cada peça bipada entra no estoque (chegou mercadoria) */
function biparNoEstoque() {
  const somados = {}; let total = 0;
  const somar = (p, tam) => {
    OE.estoque.mover(p, tam, 1, "entrada", "bipe", B.usuario.nome); OE.dados.salvar();
    const k = p.nome + " (" + tam + ")"; somados[k] = (somados[k] || 0) + 1; total++;
    return { ok: true, titulo: `+1 ${p.nome}`, texto: `${tam} · agora tem ${OE.estoque.disponivel(p, tam)}`, foto: p.fotos[0] };
  };
  OE.leitor.abrir({ titulo: "chegou mercadoria", sub: "bipa cada peça que chegou", continuo: true, rotuloFim: "pronto",
    aoLer(c) {
      const a = OE.estoque.porCodigo(c);
      if (!a) return { ok: false, titulo: "código novo", texto: c, acao: { rotulo: "cadastrar", fazer: () => OE.cadastro.abrir({ cb: c }) } };
      if (a.tam) return somar(a.p, a.tam);
      return { ok: true, titulo: a.p.nome, texto: "de qual tamanho?", foto: a.p.fotos[0], opcoes: a.p.grade.map((g) => ({ rotulo: g.tam, fazer: () => somar(a.p, g.tam) })) };
    },
    aoFechar() { if (total) { OE.ui.torrada(`+${total} ${total > 1 ? "peças" : "peça"} no estoque ✔`, 4000); B.repintar(); } }
  });
}
B.biparNoEstoque = biparNoEstoque;

/* etiquetas: preço, código de barras (bipa no Vender) e QR que abre a peça no site */
function etiquetas(pre = []) {
  const e = OE.dados.get(); const base = location.href.replace(/painel\.html.*$/, "index.html");
  const sel = new Set(pre);
  B.modal(`<div class="m-cab"><h2>etiquetas</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo"><p style="margin:0">marca os produtos. sai uma etiqueta por tamanho, com preço, código de barras (pra bipar no Vender) e QR que abre a peça no site.</p>
    <label class="marcar" style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" id="etq-qtd"> uma etiqueta pra cada peça do estoque</label>
    <div class="lista">${e.produtos.map((p) => `<label class="item"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(p.nome)}</strong><small>${esc(p.cod || "")} · ${R$(p.preco)} · ${p.grade.length} ${p.grade.length > 1 ? "tamanhos" : "tamanho"}</small></span><input type="checkbox" data-sel="${esc(p.id)}" ${sel.has(p.id) ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--roxo)"></label>`).join("")}</div></div>
    <div class="m-pe"><button class="bt roxo" id="etq-ok">${ic.imprimir} imprimir</button></div>`, (m) => {
    m.addEventListener("change", (ev) => { const c = ev.target.closest("[data-sel]"); if (c) c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); });
    $("#etq-ok", m).onclick = () => {
      if (!sel.size) return OE.ui.torrada("marca pelo menos um");
      const porPeca = $("#etq-qtd", m).checked;
      const html = [...sel].map(OE.estoque.produto).filter(Boolean).flatMap((p) => p.grade.flatMap((g) => Array.from({ length: porPeca ? Math.max(0, g.qtd) : 1 }, () => {
        const codigo = g.cb || p.cb || `${p.cod}${p.grade.length > 1 ? "-" + g.tam.replace("/", "") : ""}`;
        return `<div style="width:5.4cm;height:3.4cm;border:1px dashed #999;display:inline-flex;flex-direction:column;gap:3px;padding:5px 6px;margin:2px;font-family:Arial;vertical-align:top;box-sizing:border-box;overflow:hidden">
        <div style="display:flex;justify-content:space-between;font-size:7px;letter-spacing:2px"><b>ONDA DO ESTILO</b><span>${esc(p.cod || "")}</span></div>
        <div style="display:flex;gap:6px;flex:1;min-height:0"><div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;min-width:0"><div style="font-size:9px;font-weight:700;line-height:1.1;max-height:2.2em;overflow:hidden">${esc(p.nome)}</div><div style="font-size:8px">tam <b style="font-size:13px">${esc(g.tam)}</b></div><div style="font-size:17px;font-weight:900">${R$(p.preco)}</div></div>
        <div style="width:1.5cm">${OE.ui.qr(base + "#produto/" + p.id + "/" + encodeURIComponent(g.tam))}</div></div>
        <div style="height:.8cm">${OE.leitor.barras(codigo, { altura: 30 }).replace("<svg", '<svg style="width:100%;height:100%"')}</div></div>`;
      }))).join("");
      if (!html) return OE.ui.torrada("esses produtos estão sem peças no estoque");
      B.imprimir(html);
    };
  });
}
B.etiquetas = etiquetas;

/* ============================================================
   CLIENTES
   ============================================================ */
B.telas.clientes = {
  pintar(param) {
    const e = OE.dados.get();
    if (param && e.clientes.find((c) => c.id === param)) setTimeout(() => verCliente(param), 0);
    const q = OE.util.semAcento(this._q || ""); const ord = this._o || "total";
    let l = e.clientes.map((k) => ({ k, r: OE.clientes.resumo(k.id) })).filter(({ k }) => !q || OE.util.semAcento([k.nome, k.whatsapp, k.instagram, k.cidade].join(" ")).includes(q));
    l.sort((a, b) => ord === "total" ? b.r.total - a.r.total : ord === "recente" ? b.r.ultima - a.r.ultima : a.k.nome.localeCompare(b.k.nome));
    const ativos = e.clientes.filter((k) => Date.now() - OE.clientes.resumo(k.id).ultima < 60 * D).length;
    return `<div class="cab"><div><h1>clientes</h1><p>${e.clientes.length} cadastrados · ${ativos} compraram nos últimos 60 dias</p></div><div class="cab-acoes"><button class="bt roxo" id="k-novo">${ic.mais} cliente</button></div></div>
    <div class="barra-busca"><label class="campo"><span class="so-leitor">buscar</span><input id="k-q" type="search" placeholder="🔎 nome, whatsapp, @" value="${esc(this._q || "")}"></label>
      <select id="k-o" class="bt vazado pequeno" aria-label="ordenar"><option value="total" ${ord === "total" ? "selected" : ""}>quem mais compra</option><option value="recente" ${ord === "recente" ? "selected" : ""}>compra mais recente</option><option value="nome" ${ord === "nome" ? "selected" : ""}>nome</option></select></div>
    <div class="lista">${l.slice(0, 200).map(({ k, r }, i) => `<button class="item" data-k="${esc(k.id)}"><span class="avatar" style="${i < 3 && ord === "total" ? "background:var(--oliva);color:var(--tinta)" : ""}">${esc(k.nome[0])}</span><span><strong>${esc(k.nome)} ${i < 3 && ord === "total" && r.total ? "👑" : ""}</strong><small>${esc(OE.fmt.zap(k.whatsapp))}${k.cidade ? " · " + esc(k.cidade) : ""}${r.ultima ? " · última " + OE.fmt.relativo(r.ultima) : ""}</small></span><span class="dir"><b>${R$(r.total)}</b><small>${r.pedidos} compras</small></span></button>`).join("") || '<p class="vazio-p">ninguém por aqui</p>'}</div>`;
  },
  ligar(el) {
    let t; $("#k-q", el).oninput = (ev) => { clearTimeout(t); t = setTimeout(() => { this._q = ev.target.value; B.pintar(); const i = $("#k-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    $("#k-o", el).onchange = (ev) => { this._o = ev.target.value; B.pintar(); };
    $("#k-novo", el).onclick = () => editarCliente(null);
    el.addEventListener("click", (ev) => { const b = ev.target.closest("[data-k]"); if (b) verCliente(b.dataset.k); });
  }
};
function verCliente(id) {
  const k = OE.dados.get().clientes.find((c) => c.id === id); if (!k) return;
  const r = OE.clientes.resumo(id); const ps = OE.clientes.compras(id).sort((a, b) => b.criadoEm - a.criadoEm);
  const marcas = {}; ps.forEach((p) => p.itens.forEach((l) => (marcas[l.marca] = (marcas[l.marca] || 0) + l.qtd)));
  const fav = Object.entries(marcas).sort((a, b) => b[1] - a[1])[0];
  B.modal(`<div class="m-cab"><h2>${esc(k.nome)}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo">
      <div class="blocos" style="grid-template-columns:repeat(3,1fr)"><div class="bloco escuro"><small>já gastou</small><b>${OE.fmt.curto(r.total)}</b></div><div class="bloco"><small>compras</small><b>${r.pedidos}</b></div><div class="bloco"><small>ticket</small><b>${OE.fmt.curto(r.ticket)}</b></div></div>
      <div class="det"><div class="linha"><span>whatsapp</span><span>${esc(OE.fmt.zap(k.whatsapp)) || "-"}</span></div><div class="linha"><span>instagram</span><span>${k.instagram ? "@" + esc(k.instagram.replace(/^@/, "")) : "-"}</span></div>
        <div class="linha"><span>aniversário</span><span>${esc(k.nascimento || "-")}</span></div><div class="linha"><span>tamanhos</span><span>${k.tamanhos ? `camiseta ${esc(k.tamanhos.camiseta || "-")} · calça ${esc(k.tamanhos.calca || "-")} · tênis ${esc(k.tamanhos.tenis || "-")}` : "-"}</span></div>
        ${fav ? `<div class="linha"><span>marca favorita</span><span>${esc(fav[0])}</span></div>` : ""}${k.obs ? `<div class="linha"><span>obs</span><span>${esc(k.obs)}</span></div>` : ""}</div>
      <h3 class="sec-tit" style="margin:.4rem 0 0">compras</h3>
      <div class="lista">${ps.slice(0, 15).map((p) => `<button class="item" data-pp="${esc(p.id)}"><span class="ic-redondo ${p.origem === "site" ? "pedido" : ""}">${ic.sacola}</span><span><strong>#${p.numero} · ${p.itens.map((l) => esc(l.nome)).join(", ")}</strong><small>${OE.fmt.data(p.criadoEm)} · ${p.origem === "site" ? "site" : "balcão"}</small></span><span class="dir"><b>${R$(p.total)}</b></span></button>`).join("") || '<p class="vazio-p">ainda sem compras</p>'}</div>
    </div>
    <div class="m-pe"><button class="bt vazado" id="k-edit">editar</button>${k.whatsapp ? `<a class="bt zap" target="_blank" rel="noopener" href="${OE.zap(k.whatsapp, `fala ${k.nome.split(" ")[0]}! 👊🏼 `)}">${ic.zap} chamar</a>` : ""}</div>`, (m) => {
    $("#k-edit", m).onclick = () => editarCliente(k);
    m.addEventListener("click", (ev) => { const b = ev.target.closest("[data-pp]"); if (b) B.abrirPedido(OE.pedidos.achar(b.dataset.pp)); });
  });
}
function editarCliente(k) {
  const e = OE.dados.get(); const x = k || { tamanhos: {} };
  B.modal(`<div class="m-cab"><h2>${k ? "editar" : "cliente novo"}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <form class="m-corpo form" id="f-k"><label class="campo">nome<input name="nome" required value="${esc(x.nome || "")}"></label>
      <div class="duas"><label class="campo">whatsapp<input name="zap" inputmode="tel" value="${esc(OE.fmt.zap(x.whatsapp || ""))}"></label><label class="campo">instagram<input name="insta" value="${esc(x.instagram || "")}" autocapitalize="off"></label></div>
      <div class="duas"><label class="campo">aniversário<input name="nasc" placeholder="dd/mm/aaaa" value="${esc(x.nascimento || "")}"></label><label class="campo">cidade<input name="cidade" value="${esc(x.cidade || "")}"></label></div>
      <div class="tres"><label class="campo">camiseta<input name="tc" value="${esc((x.tamanhos || {}).camiseta || "")}"></label><label class="campo">calça<input name="tca" value="${esc((x.tamanhos || {}).calca || "")}"></label><label class="campo">tênis<input name="tt" value="${esc((x.tamanhos || {}).tenis || "")}"></label></div>
      <label class="campo">observação<textarea name="obs">${esc(x.obs || "")}</textarea></label></form>
    <div class="m-pe"><button class="bt roxo" id="k-ok">salvar</button></div>`, (m) => {
    $("#k-ok", m).onclick = () => {
      const f = $("#f-k", m); if (!f.nome.value.trim()) return OE.ui.torrada("coloca o nome");
      const z = OE.util.soDigitos(f.zap.value);
      const alvo = k || { id: OE.util.uid("c"), criadoEm: Date.now() };
      Object.assign(alvo, { nome: f.nome.value.trim(), whatsapp: z ? "55" + z.replace(/^55/, "") : "", instagram: f.insta.value.trim().replace(/^@/, ""), nascimento: f.nasc.value.trim(), cidade: f.cidade.value.trim(), tamanhos: { camiseta: f.tc.value.trim(), calca: f.tca.value.trim(), tenis: f.tt.value.trim() }, obs: f.obs.value.trim() });
      if (!k) e.clientes.push(alvo);
      OE.dados.salvar(); m.close(); OE.ui.torrada("salvo ✔");
    };
  });
}

/* ============================================================
   CAIXA
   ============================================================ */
B.telas.caixa = {
  pintar() {
    const e = OE.dados.get(); const c = e.caixa; const r = OE.caixa.resumo();
    const formas = Object.entries(r.porForma);
    return `<div class="cab"><div><h1>caixa</h1><p>${c.aberto ? `aberto às ${OE.fmt.hora(c.abertoEm)} por ${esc(c.quem || "")} com ${R$(c.fundo)} de troco` : "fechado. abre no começo do dia com o troco da gaveta."}</p></div>
      <div class="cab-acoes">${c.aberto ? `<button class="bt vazado" data-lanc="sangria">− sangria</button><button class="bt vazado" data-lanc="reforco">+ reforço</button><button class="bt roxo" id="cx-fechar">fechar caixa</button>` : `<button class="bt roxo" id="cx-abrir">abrir caixa</button>`}</div></div>
    <div class="blocos">
      <div class="bloco escuro"><small>vendido ${c.aberto ? "desde a abertura" : "hoje"}</small><b>${R$(r.total)}</b><span>${r.vendas} vendas</span></div>
      <div class="bloco roxo"><small>na gaveta agora</small><b>${R$(c.aberto ? r.gaveta : 0)}</b><span>troco + dinheiro − sangrias</span></div>
      ${["pix", "dinheiro", "debito", "credito"].map((f) => `<div class="bloco"><small>${B.FORMA[f]}</small><b>${R$(r.porForma[f] || 0)}</b></div>`).join("")}
      ${r.porForma.cartao ? `<div class="bloco"><small>cartão online</small><b>${R$(r.porForma.cartao)}</b></div>` : ""}
    </div>
    ${c.lancamentos.length ? `<h2 class="sec-tit">movimentos da gaveta</h2><div class="lista">${c.lancamentos.map((l) => `<div class="item"><span class="ic-redondo">${l.tipo === "sangria" ? ic.menos : ic.mais}</span><span><strong>${l.tipo} · ${R$(l.valor)}</strong><small>${esc(l.obs)} · ${OE.fmt.hora(l.em)} · ${esc(l.quem)}</small></span><span></span></div>`).join("")}</div>` : ""}
    <h2 class="sec-tit">fechamentos</h2>
    <div class="tabela-wrap"><table><thead><tr><th>dia</th><th>quem</th><th class="num">vendido</th><th class="num">esperado</th><th class="num">contado</th><th class="num">diferença</th></tr></thead>
    <tbody>${c.fechamentos.slice(0, 30).map((f) => `<tr><td>${OE.fmt.dataHora(f.ate)}</td><td>${esc(f.quem)}</td><td class="num">${R$(f.total)}</td><td class="num">${R$(f.esperado)}</td><td class="num">${R$(f.contado)}</td><td class="num" style="color:${Math.abs(f.diferenca) < .01 ? "var(--verde)" : "var(--vermelho)"}">${f.diferenca >= 0 ? "+" : ""}${R$(f.diferenca)}</td></tr>`).join("") || '<tr><td colspan="6" style="text-align:center;padding:1.5rem">nenhum fechamento ainda</td></tr>'}</tbody></table></div>`;
  },
  ligar(el) {
    const a = $("#cx-abrir", el); a && (a.onclick = () => B.modal(`<div class="m-cab"><h2>abrir caixa</h2></div><div class="m-corpo"><label class="campo">troco na gaveta<input id="cx-fundo" inputmode="decimal" placeholder="100,00" autofocus></label></div><div class="m-pe"><button class="bt vazado" data-fechar>voltar</button><button class="bt roxo" id="cx-ok">abrir</button></div>`, (m) => { $("#cx-ok", m).onclick = () => { OE.caixa.abrir(num2($("#cx-fundo", m).value), B.usuario.nome); m.close(); OE.ui.torrada("caixa aberto 💰 boas vendas!"); }; }));
    $$("[data-lanc]", el).forEach((b) => (b.onclick = () => { const t = b.dataset.lanc; B.modal(`<div class="m-cab"><h2>${t}</h2></div><div class="m-corpo form"><label class="campo">valor<input id="l-v" inputmode="decimal"></label><label class="campo">motivo<input id="l-o" placeholder="${t === "sangria" ? "depósito, pagar motoboy…" : "troco extra"}"></label></div><div class="m-pe"><button class="bt vazado" data-fechar>voltar</button><button class="bt roxo" id="l-ok">lançar</button></div>`, (m) => { $("#l-ok", m).onclick = () => { const v = num2($("#l-v", m).value); if (!v) return; OE.caixa.lancar(t, v, $("#l-o", m).value, B.usuario.nome); m.close(); }; }); }));
    const f = $("#cx-fechar", el); f && (f.onclick = () => {
      const r = OE.caixa.resumo();
      B.modal(`<div class="m-cab"><h2>fechar caixa</h2><button class="ic-bt" data-fechar>${ic.fechar}</button></div><div class="m-corpo">
        <div class="det">${Object.entries(r.porForma).map(([k, v]) => `<div class="linha"><span>${B.FORMA[k] || k}</span><span>${R$(v)}</span></div>`).join("")}<div class="linha total"><span>vendido</span><span>${R$(r.total)}</span></div></div>
        <p style="margin:0">conta o dinheiro da gaveta. o sistema espera <b>${R$(r.gaveta)}</b>.</p>
        <label class="campo">dinheiro contado<input id="cx-cont" inputmode="decimal"></label><p id="cx-dif" class="mono"></p></div>
        <div class="m-pe"><button class="bt roxo" id="cx-ok">fechar o dia</button></div>`, (m) => {
        $("#cx-cont", m).oninput = (ev) => { const d = num2(ev.target.value) - r.gaveta; $("#cx-dif", m).innerHTML = ev.target.value ? (Math.abs(d) < .01 ? "✔ bateu certinho" : `diferença de <b style="color:var(--vermelho)">${R$(d)}</b>`) : ""; };
        $("#cx-ok", m).onclick = () => { const fch = OE.caixa.fechar(num2($("#cx-cont", m).value), B.usuario.nome); m.close(); OE.ui.torrada(Math.abs(fch.diferenca) < .01 ? "caixa fechado, bateu certinho ✔" : "caixa fechado com diferença registrada"); };
      });
    });
  }
};

/* ============================================================
   NÚMEROS
   ============================================================ */
const PERIODOS = [["7", "7 dias"], ["mes", "este mês"], ["mesant", "mês passado"], ["30", "30 dias"], ["90", "90 dias"]];
function intervalo(id) {
  const h = OE.numeros.inicioDia() + D;
  if (id === "mes") return [OE.numeros.inicioMes(), h];
  if (id === "mesant") { const ini = new Date(OE.numeros.inicioMes()); ini.setMonth(ini.getMonth() - 1); return [ini.getTime(), OE.numeros.inicioMes()]; }
  return [h - Number(id) * D, h];
}
B.telas.numeros = {
  pintar() {
    const per = this._p || "30"; const [de, ate] = intervalo(per);
    const n = OE.numeros.periodo(de, ate); const ant = OE.numeros.periodo(de - (ate - de), de);
    const var_ = (a, b) => b ? Math.round((a / b - 1) * 100) : null;
    const seta = (v) => v === null ? "" : `<span class="${v >= 0 ? "sobe" : "desce"}">${v >= 0 ? "▲" : "▼"} ${Math.abs(v)}%</span>`;
    const vend = OE.numeros.maisVendidos(de, ate, 10); const marcas = OE.numeros.porMarca(de, ate);
    const maxM = Math.max(1, ...marcas.map((x) => x[1]));
    const formas = Object.entries(n.porForma).sort((a, b) => b[1] - a[1]); const maxF = Math.max(1, ...formas.map((x) => x[1]));
    const site = n.porOrigem.site || 0, balcao = n.porOrigem.balcao || 0;
    const dias = Math.min(90, Math.round((ate - de) / D));
    // horários de pico
    const horas = Array(24).fill(0); n.pedidos.filter((p) => p.origem === "balcao").forEach((p) => horas[new Date(p.criadoEm).getHours()]++);
    const pico = horas.indexOf(Math.max(...horas));
    return `<div class="cab"><div><h1>números</h1><p>comparando com o período anterior do mesmo tamanho</p></div><div class="cab-acoes"><button class="bt vazado" id="n-csv">${ic.copiar} planilha (CSV)</button></div></div>
    <div class="segmentos" id="n-per">${PERIODOS.map(([id, nome]) => `<button data-per="${id}" aria-pressed="${per === id}">${nome}</button>`).join("")}</div>
    <div class="blocos">
      <div class="bloco escuro"><small>faturamento</small><b>${OE.fmt.curto(n.fat)}</b><span>${seta(var_(n.fat, ant.fat))}</span></div>
      <div class="bloco"><small>lucro bruto</small><b>${OE.fmt.curto(n.lucro)}</b><span>margem ${n.fat ? Math.round(n.lucro / n.fat * 100) : 0}% ${seta(var_(n.lucro, ant.lucro))}</span></div>
      <div class="bloco"><small>ticket médio</small><b>${R$(n.ticket)}</b><span>${seta(var_(n.ticket, ant.ticket))}</span></div>
      <div class="bloco"><small>peças vendidas</small><b>${n.pecas}</b><span>${n.qtd} vendas ${seta(var_(n.pecas, ant.pecas))}</span></div>
    </div>
    <h2 class="sec-tit">vendas por dia</h2>${B.barrasDias(Math.max(7, Math.min(dias, 45)))}
    <div class="duas-col" style="margin-top:.5rem">
      <div><h2 class="sec-tit">mais vendidos</h2><div class="lista">${vend.map((v, i) => `<a class="item" href="#estoque/${v.id}"><img src="${esc(v.foto)}" alt=""><span><strong>${i + 1}. ${esc(v.nome)}</strong><small>${esc(v.marca || "")}</small></span><span class="dir"><b>${v.qtd} un</b><small>${R$(v.valor)}</small></span></a>`).join("") || '<p class="vazio-p">sem vendas</p>'}</div></div>
      <div>
        <h2 class="sec-tit">site × balcão</h2>
        <div class="grafico"><div class="barras-h"><div><span>site</span><i style="width:${site / Math.max(1, site + balcao) * 100}%"></i><b>${OE.fmt.curto(site)}</b></div><div><span>balcão</span><i style="width:${balcao / Math.max(1, site + balcao) * 100}%"></i><b>${OE.fmt.curto(balcao)}</b></div></div></div>
        <h2 class="sec-tit">por marca</h2><div class="grafico"><div class="barras-h">${marcas.map(([m, v]) => `<div><span>${esc(m)}</span><i style="width:${v / maxM * 100}%"></i><b>${OE.fmt.curto(v)}</b></div>`).join("")}</div></div>
        <h2 class="sec-tit">pagamento</h2><div class="grafico"><div class="barras-h">${formas.map(([f, v]) => `<div><span>${esc(B.FORMA[f] || f)}</span><i style="width:${v / maxF * 100}%"></i><b>${OE.fmt.curto(v)}</b></div>`).join("")}</div></div>
        ${horas.some((x) => x) ? `<p class="mono" style="font-size:.85rem">⏰ horário que mais vende no balcão: <b>${pico}h–${pico + 1}h</b></p>` : ""}
      </div>
    </div>`;
  },
  ligar(el) {
    $("#n-per", el).onclick = (ev) => { const b = ev.target.closest("[data-per]"); if (b) { this._p = b.dataset.per; B.pintar(); } };
    $("#n-csv", el).onclick = () => {
      const [de, ate] = intervalo(this._p || "30");
      const linhas = [["pedido", "data", "origem", "cliente", "produto", "marca", "tamanho", "qtd", "preço", "custo", "pagamento", "vendedor"]];
      OE.numeros.periodo(de, ate).pedidos.forEach((p) => p.itens.forEach((l) => linhas.push([p.numero, new Date(p.criadoEm).toLocaleString("pt-BR"), p.origem, p.cliente.nome, l.nome, l.marca, l.tam, l.qtd, String(l.preco).replace(".", ","), String(l.custo).replace(".", ","), p.pagamento.forma, p.vendedor || ""])));
      const csv = "﻿" + linhas.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `onda-vendas-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    };
  }
};

/* ============================================================
   DIVULGAR
   ============================================================ */
function textoPronto(titulo, txt, abrir) {
  B.modal(`<div class="m-cab"><h2>${esc(titulo)}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo"><textarea class="texto-pronto" id="tp" style="min-height:260px;width:100%;font:inherit">${esc(txt)}</textarea><small>dá pra editar antes de copiar.</small></div>
    <div class="m-pe"><button class="bt roxo" id="tp-c">${ic.copiar} copiar</button>${navigator.share ? `<button class="bt vazado" id="tp-s">compartilhar</button>` : ""}${abrir ? `<a class="bt vazado" href="${esc(abrir)}" target="_blank" rel="noopener">abrir ↗</a>` : ""}</div>`, (m) => {
    $("#tp-c", m).onclick = () => OE.ui.copiar($("#tp", m).value, "copiado ✔ agora é só colar");
    const s = $("#tp-s", m); s && (s.onclick = () => navigator.share({ text: $("#tp", m).value }).catch(() => {}));
  });
}
B.telas.divulgar = {
  pintar(param) {
    const e = OE.dados.get();
    const fila = e.espera.filter((w) => !w.avisado);
    const prontos = fila.filter((w) => { const p = OE.estoque.produto(w.produtoId); return p && OE.estoque.disponivel(p, w.tam) > 0; });
    const sumidos = OE.auto.sumidos(); const parados = OE.auto.parados();
    const hoje = new Date(); const prox7 = e.clientes.filter((k) => { if (!k.nascimento) return false; const [d, mo] = k.nascimento.split("/").map(Number); for (let i = 0; i < 7; i++) { const x = new Date(hoje.getTime() + i * D); if (x.getDate() === d && x.getMonth() + 1 === mo) return true; } return false; });
    const site = location.href.replace(/painel\.html.*$/, "");
    if (param) setTimeout(() => { const s = document.getElementById("d-" + param); s && s.scrollIntoView({ behavior: "smooth" }); }, 50);
    return `<div class="cab"><div><h1>divulgar</h1><p>textos prontos no jeito da Onda falar. copia, cola e posta.</p></div></div>
    <div class="blocos">
      <button class="bloco roxo" id="d-post" style="text-align:left;cursor:pointer"><small>instagram</small><b style="font-size:1.4rem">legenda de post</b><span>escolhe a peça, o texto sai pronto</span></button>
      <button class="bloco escuro" id="d-grupo" style="text-align:left;cursor:pointer"><small>grupo do zap</small><b style="font-size:1.4rem">chegou novidade</b><span>lista das peças novas com preço</span></button>
      <button class="bloco" id="d-qr" style="text-align:left;cursor:pointer"><small>balcão</small><b style="font-size:1.4rem">cartaz com QR</b><span>pro cliente abrir o site na loja</span></button>
      <a class="bloco oliva" href="${esc(e.config.grupoWhatsapp || "#")}" target="_blank" rel="noopener"><small>atalho</small><b style="font-size:1.4rem">abrir o grupo</b><span>WhatsApp</span></a>
    </div>
    <h2 class="sec-tit" id="d-espera">avisa quando chegar ${prontos.length ? `<span class="selo verde">${prontos.length} pra avisar</span>` : ""}</h2>
    <div class="lista">${fila.map((w) => { const p = OE.estoque.produto(w.produtoId); if (!p) return ""; const tem = OE.estoque.disponivel(p, w.tam) > 0; return `<div class="item"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(w.nome)} · ${esc(p.nome)} ${esc(w.tam)}</strong><small>${tem ? "✔ chegou! já dá pra avisar" : "ainda sem estoque"} · pediu ${OE.fmt.relativo(w.em)}</small></span><span class="dir">${tem ? `<a class="bt zap pequeno" data-avisar="${esc(w.id)}" target="_blank" rel="noopener" href="${OE.zap(w.whatsapp, OE.legenda.espera(p, w.tam, w.nome))}">${ic.zap} avisar</a>` : `<span class="selo claro">na fila</span>`}</span></div>`; }).join("") || '<p class="vazio-p">ninguém na fila. quando um tamanho esgota, o site mostra “avisa quando chegar”.</p>'}</div>
    <h2 class="sec-tit" id="d-sumidos">clientes fiéis sumidos</h2>
    <div class="lista">${sumidos.slice(0, 10).map(({ k, r }) => `<div class="item"><span class="avatar">${esc(k.nome[0])}</span><span><strong>${esc(k.nome)}</strong><small>${r.pedidos} compras · ${R$(r.total)} · última ${OE.fmt.relativo(r.ultima)}</small></span><span class="dir"><a class="bt zap pequeno" target="_blank" rel="noopener" href="${OE.zap(k.whatsapp, OE.legenda.sumido(k))}">${ic.zap} chamar</a></span></div>`).join("") || '<p class="vazio-p">nenhum cliente fiel sumido 🙌</p>'}</div>
    <h2 class="sec-tit" id="d-parados">produtos parados</h2>
    <div class="lista">${parados.map((p) => `<div class="item"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(p.nome)}</strong><small>${OE.estoque.totalEstoque(p)} peças paradas · ${R$(p.preco)}</small></span><span class="dir"><button class="bt pequeno" data-promo="${esc(p.id)}">${ic.raio} promo</button></span></div>`).join("") || '<p class="vazio-p">tudo girando 🔥</p>'}</div>
    <h2 class="sec-tit">aniversários (7 dias)</h2>
    <div class="lista">${prox7.map((k) => `<div class="item"><span class="avatar">🎂</span><span><strong>${esc(k.nome)}</strong><small>${esc(k.nascimento.slice(0, 5))}</small></span><span class="dir">${k.whatsapp ? `<a class="bt zap pequeno" target="_blank" rel="noopener" href="${OE.zap(k.whatsapp, `feliz aniversário ${k.nome.split(" ")[0]}! 🎉 presente da Onda: 10% off em qualquer peça essa semana, é só mostrar essa msg 😼`)}">${ic.zap} parabéns</a>` : ""}</span></div>`).join("") || '<p class="vazio-p">ninguém de aniversário essa semana</p>'}</div>
    <p class="mono" style="font-size:.8rem;margin-top:1.5rem">link do site: <a href="${esc(site)}" target="_blank" rel="noopener">${esc(site)}</a></p>`;
  },
  ligar(el) {
    const e = OE.dados.get();
    $("#d-post", el).onclick = () => escolherProduto("qual peça?", (p) => textoPronto("legenda pro post", OE.legenda.produto(p), `https://instagram.com/${e.config.instagram}`));
    $("#d-grupo", el).onclick = () => { const l = e.produtos.filter((p) => p.publicado && p.novo && OE.estoque.totalEstoque(p) > 0); textoPronto("mensagem pro grupo", OE.legenda.grupo(l.length ? l : e.produtos.filter((p) => p.publicado).slice(0, 6)), e.config.grupoWhatsapp); };
    $("#d-qr", el).onclick = () => {
      const site = location.href.replace(/painel\.html.*$/, "index.html");
      B.imprimir(`<div style="font-family:Arial;text-align:center;padding:30px;border:4px solid #000;border-radius:24px;width:13cm;margin:0 auto"><div style="font-size:42px;font-weight:900;line-height:.9">ONDA DO<br>ESTILO</div><div style="letter-spacing:10px;font-size:12px;margin:8px 0 20px">STREETWEAR</div><div style="width:8cm;margin:0 auto">${OE.ui.qr(site)}</div><div style="font-size:22px;font-weight:700;margin-top:16px">a loja inteira no teu celular</div><div style="font-size:15px;margin-top:6px">5% off no pix · envio pra todo o Brasil · avisa quando chegar</div></div>`);
    };
    el.addEventListener("click", (ev) => {
      const a = ev.target.closest("[data-avisar]"); if (a) { const w = e.espera.find((x) => x.id === a.dataset.avisar); if (w) { w.avisado = true; w.avisadoEm = Date.now(); setTimeout(() => OE.dados.salvar(), 300); } }
      const p = ev.target.closest("[data-promo]"); if (p) { const pr = OE.estoque.produto(p.dataset.promo); textoPronto("promo relâmpago", OE.legenda.promo(pr, 15), e.config.grupoWhatsapp); }
    });
  }
};
function escolherProduto(titulo, cb) {
  const e = OE.dados.get();
  B.modal(`<div class="m-cab"><h2>${esc(titulo)}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div><div class="m-corpo lista">${e.produtos.filter((p) => p.publicado).map((p) => `<button class="item" data-esc="${esc(p.id)}"><img src="${esc(p.fotos[0] || "")}" alt=""><span><strong>${esc(p.nome)}</strong><small>${R$(p.preco)} · ${OE.estoque.totalEstoque(p)} un</small></span><span></span></button>`).join("")}</div>`,
    (m) => m.addEventListener("click", (ev) => { const b = ev.target.closest("[data-esc]"); if (b) cb(OE.estoque.produto(b.dataset.esc)); }));
}

/* ============================================================
   AJUSTES
   ============================================================ */
B.telas.ajustes = {
  pintar(param) {
    const e = OE.dados.get(); const c = e.config; const f = c.frete;
    if (param === "zerar") setTimeout(zerar, 0);
    const uso = (() => { try { return Math.round((localStorage.getItem("onda:estado") || "").length / 1024); } catch { return 0; } })();
    return `<div class="cab"><div><h1>ajustes</h1><p>tudo aqui muda o site na hora.</p></div><div class="cab-acoes"><button class="bt roxo" id="a-salvar">salvar ajustes</button></div></div>
    <form class="form" id="f-aj" style="max-width:820px">
      <h2 class="sec-tit">loja</h2>
      <div class="duas"><label class="campo">whatsapp da loja<input name="whatsapp" value="${esc(OE.fmt.zap(c.whatsapp))}"></label><label class="campo">instagram<input name="instagram" value="${esc(c.instagram)}"></label></div>
      <label class="campo">endereço (rua e número)<input name="endereco" value="${esc(c.endereco || "")}" placeholder="Rua …, 123 · Centro"></label>
      <div class="tres"><label class="campo">cidade<input name="cidade" value="${esc(c.cidade)}"></label><label class="campo">UF<input name="uf" value="${esc(c.uf)}" maxlength="2"></label><label class="campo">CEP da loja<input name="cepLoja" value="${esc(c.cepLoja || "")}"></label></div>
      <label class="campo">horário<input name="horario" value="${esc(c.horario || "")}"></label>
      <label class="campo">link do grupo do WhatsApp<input name="grupoWhatsapp" value="${esc(c.grupoWhatsapp || "")}"></label>
      <h2 class="sec-tit">pix</h2>
      <div class="duas"><label class="campo">chave pix<input name="pixChave" value="${esc(c.pix.chave || "")}" placeholder="CNPJ, e-mail, telefone ou aleatória"><small>${c.pix.chave ? "" : "sem chave: no modo demonstração o QR usa a chave de exemplo do Banco Central."}</small></label><label class="campo">desconto no pix do site (%)<input name="pixDesc" type="number" min="0" max="30" value="${c.pix.descontoPct}"></label></div>
      <div class="duas"><label class="campo">nome no banco<input name="pixNome" value="${esc(c.pix.nome)}"></label><label class="campo">cidade no banco<input name="pixCidade" value="${esc(c.pix.cidade)}"></label></div>
      ${c.pix.chave ? `<button type="button" class="bt vazado pequeno" id="a-pix-teste">testar: pix de R$ 1,00</button>` : ""}
      <h2 class="sec-tit">entrega</h2>
      <div class="marcar"><label><input type="checkbox" name="retirada" ${f.retirada ? "checked" : ""}> retirar na loja</label><label><input type="checkbox" name="localOn" ${f.local.ativo ? "checked" : ""}> motoboy</label><label><input type="checkbox" name="regiaoOn" ${f.regiao.ativo ? "checked" : ""}> região</label><label><input type="checkbox" name="correiosOn" ${f.correios.ativo ? "checked" : ""}> correios</label></div>
      <div class="tres"><label class="campo">motoboy (R$)<input name="localV" inputmode="decimal" value="${f.local.valor}"></label><label class="campo">região (R$)<input name="regiaoV" inputmode="decimal" value="${f.regiao.valor}"></label><label class="campo">frete grátis acima de<input name="gratis" inputmode="decimal" value="${f.gratisAcima || ""}"></label></div>
      <label class="campo">cidades da região (separa por vírgula)<input name="regiaoC" value="${esc(f.regiao.cidades.join(", "))}"></label>
      <label class="campo">correios por estado<input name="correiosUf" value="${esc(Object.entries(f.correios.porUf).map(([k, v]) => k + " " + v).join(", "))}"><small>ex: RS 26, SC 32 · outros estados: <input name="correiosOutros" inputmode="decimal" value="${f.correios.outros}" style="width:70px;min-height:30px;border:1px solid #999;border-radius:6px"></small></label>
      <h2 class="sec-tit">automações</h2>
      <div class="duas"><label class="campo">pix do site vence em (min)<input name="pixVal" type="number" min="10" value="${c.pixValidadeMin}"></label><label class="campo">meta do mês (R$)<input name="meta" inputmode="decimal" value="${c.metaMes}"></label></div>
      <div class="duas"><label class="campo">cliente sumido depois de (dias)<input name="sumido" type="number" value="${c.diasClienteSumido}"></label><label class="campo">produto parado depois de (dias)<input name="parado" type="number" value="${c.diasProdutoParado}"></label></div>
      <h2 class="sec-tit">equipe</h2>
      ${e.equipe.map((u, i) => `<div class="tres"><label class="campo">nome<input name="eqN${i}" value="${esc(u.nome)}"></label><label class="campo">função<input name="eqP${i}" value="${esc(u.papel)}"></label><label class="campo">PIN (4 números)<input name="eqPin${i}" inputmode="numeric" maxlength="4" value="${esc(u.pin)}"></label></div>`).join("")}
    </form>
    <h2 class="sec-tit">app e dados</h2>
    <div class="cab-acoes">
      <button class="bt vazado" id="a-instalar">${ic.mais} instalar o Balcão neste aparelho</button>
      <button class="bt vazado" id="a-backup">${ic.copiar} baixar cópia (backup)</button>
      <label class="bt vazado">restaurar cópia<input type="file" accept=".json" id="a-rest" hidden></label>
      <button class="bt vazado" id="a-zerar" style="color:var(--vermelho);border-color:var(--vermelho)">começar do zero</button>
      ${!e.demo ? `<button class="bt vazado" id="a-demo">voltar pra demonstração</button>` : ""}
    </div>
    <p class="mono" style="font-size:.78rem;margin-top:1rem">nuvem: ${OE.sync && OE.sync.ligado ? "ligada ✔ (computador e celulares sincronizados)" : "desligada · os dados ficam neste aparelho (veja docs/NUVEM.md)"} · ${uso} KB usados</p>`;
  },
  ligar(el) {
    const e = OE.dados.get();
    $("#a-salvar", el).onclick = () => {
      const f = $("#f-aj", el); const c = e.config;
      const z = OE.util.soDigitos(f.whatsapp.value);
      Object.assign(c, { whatsapp: z ? "55" + z.replace(/^55/, "") : "", instagram: f.instagram.value.trim().replace(/^@/, ""), endereco: f.endereco.value.trim(), cidade: f.cidade.value.trim(), uf: f.uf.value.trim().toUpperCase(), cepLoja: OE.util.soDigitos(f.cepLoja.value), horario: f.horario.value.trim(), grupoWhatsapp: f.grupoWhatsapp.value.trim(), pixValidadeMin: parseInt(f.pixVal.value) || 60, metaMes: num(f.meta.value), diasClienteSumido: parseInt(f.sumido.value) || 60, diasProdutoParado: parseInt(f.parado.value) || 60 });
      Object.assign(c.pix, { chave: f.pixChave.value.trim(), descontoPct: Math.max(0, Math.min(30, parseInt(f.pixDesc.value) || 0)), nome: f.pixNome.value.trim(), cidade: f.pixCidade.value.trim() });
      const fr = c.frete; fr.retirada = f.retirada.checked; fr.local.ativo = f.localOn.checked; fr.regiao.ativo = f.regiaoOn.checked; fr.correios.ativo = f.correiosOn.checked;
      fr.local.valor = num2(f.localV.value); fr.regiao.valor = num2(f.regiaoV.value); fr.gratisAcima = num2(f.gratis.value);
      fr.regiao.cidades = f.regiaoC.value.split(",").map((s) => s.trim()).filter(Boolean);
      fr.correios.porUf = Object.fromEntries(f.correiosUf.value.split(",").map((s) => s.trim().split(/\s+/)).filter((x) => x.length === 2).map(([k, v]) => [k.toUpperCase(), num2(v)]));
      fr.correios.outros = num2(f.correiosOutros.value) || fr.correios.outros;
      for (let i = 0; i < e.equipe.length; i++) { const pin = OE.util.soDigitos(f["eqPin" + i].value); if (pin.length !== 4) return OE.ui.torrada("o PIN precisa ter 4 números"); Object.assign(e.equipe[i], { nome: f["eqN" + i].value.trim() || e.equipe[i].nome, papel: f["eqP" + i].value.trim(), pin }); }
      OE.dados.salvar(); OE.ui.torrada("ajustes salvos ✔ o site já mudou");
    };
    const pt = $("#a-pix-teste", el); pt && (pt.onclick = () => { const cod = OE.pix.daLoja(1, "TESTE"); B.modal(`<div class="m-cab"><h2>teste do pix</h2><button class="ic-bt" data-fechar>${ic.fechar}</button></div><div class="m-corpo"><div class="recibo">${OE.ui.qr(cod).replace("<svg", '<svg class="qr"')}<p>paga R$ 1,00 pelo app do banco. se cair na conta da loja, está tudo certo.</p></div></div>`); });
    $("#a-instalar", el).onclick = () => OE.ui.instalar();
    $("#a-backup", el).onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([OE.dados.exportar()], { type: "application/json" })); a.download = `onda-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); };
    $("#a-rest", el).onchange = async (ev) => {
      const arq = ev.target.files[0]; if (!arq) return;
      try { const j = JSON.parse(await arq.text()); if (!j.produtos || !j.pedidos) throw new Error(); if (await B.confirmar("restaurar cópia?", `troca TUDO deste aparelho pela cópia de ${new Date(j.alteradoEm || j.criadoEm).toLocaleString("pt-BR")}.`, "restaurar", true)) { OE.dados.substituir(j, "local"); OE.dados.salvar(); OE.ui.torrada("cópia restaurada ✔"); } }
      catch { OE.ui.torrada("esse arquivo não é uma cópia do Balcão"); }
    };
    $("#a-zerar", el).onclick = zerar;
    const d = $("#a-demo", el); d && (d.onclick = async () => { if (await B.confirmar("voltar pra demonstração?", "apaga os dados deste aparelho e coloca os exemplos de volta.", "voltar", true)) { OE.dados.zerar(true); location.hash = "#hoje"; } });
  }
};
async function zerar() {
  if (location.hash === "#ajustes/zerar") history.replaceState(null, "", "#ajustes");
  const e = OE.dados.get();
  const ok = await B.confirmar("começar de verdade?", `apaga os clientes e as vendas de exemplo. <b>os ${e.produtos.length} produtos e as fotos ficam</b>, com o estoque zerado, pra vocês conferirem preço e contarem as peças. os ajustes (pix, frete, equipe) também ficam.`, "começar do zero", true);
  if (!ok) return;
  OE.dados.comecarDeVerdade(); OE.ui.torrada("pronto! agora é contar as peças em Estoque → chegou mercadoria"); location.hash = "#estoque";
}
})();
