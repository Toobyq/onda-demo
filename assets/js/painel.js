/* ============================================================
   Onda do Estilo — Balcão: moldura, entrada, Hoje e Pedidos
   As outras telas estão em painel-vender.js e painel-gestao.js
   ============================================================ */
(() => {
"use strict";
const { $, $$, esc, ic } = OE.ui;
const R$ = OE.fmt.dinheiro;
const B = (OE.balcao = { telas: {}, usuario: null });
const KU = "onda:usuario";

/* ---------- menu ---------- */
const MENU = [
  ["hoje", "hoje", "casa"], ["vender", "vender", "caixa"], ["pedidos", "pedidos", "sacola"], ["estoque", "estoque", "etiqueta"],
  ["clientes", "clientes", "pessoas"], ["caixa", "caixa", "relogio"], ["numeros", "números", "grafico"], ["divulgar", "divulgar", "megafone"], ["ajustes", "ajustes", "ajuste"]
];
const ABAS = [["hoje", "hoje", "casa"], ["pedidos", "pedidos", "sacola"], ["vender", "vender", "caixa"], ["estoque", "estoque", "etiqueta"], ["mais", "mais", "mais"]];
function contagens() {
  const e = OE.dados.get();
  return { pedidos: e.pedidos.filter((p) => p.status === "novo" || p.status === "pago").length, hoje: OE.auto.naoLidos() };
}
function pintarMenu(atual) {
  const c = contagens();
  $("#nav").innerHTML = MENU.map(([id, nome, i]) => `<a href="#${id}" ${id === atual ? 'aria-current="page"' : ""}>${ic[i]}<span>${nome}</span>${c[id] ? `<span class="bolinha">${c[id]}</span>` : ""}</a>`).join("");
  $("#abas").innerHTML = ABAS.map(([id, nome, i]) => {
    const on = id === atual || (id === "mais" && !ABAS.some((a) => a[0] === atual));
    return id === "mais" ? `<button id="bt-mais" ${on ? 'aria-current="page"' : ""}>${ic[i]}<span>${nome}</span></button>` :
      `<a href="#${id}" class="${id === "vender" ? "vender" : ""}" ${on ? 'aria-current="page"' : ""}>${ic[i]}<span>${nome}</span>${c[id] ? `<span class="bolinha">${c[id]}</span>` : ""}</a>`;
  }).join("");
  $("#bt-mais").addEventListener("click", () => B.modal(`<div class="m-cab"><h2>mais</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
    <div class="m-corpo lista">${MENU.filter((m) => !ABAS.some((a) => a[0] === m[0])).map(([id, nome, i]) => `<a class="item" href="#${id}" data-fechar><span class="ic-redondo">${ic[i]}</span><strong>${nome}</strong><span>${ic.seta}</span></a>`).join("")}
    <a class="item" href="index.html" target="_blank" rel="noopener"><span class="ic-redondo">${ic.sacola}</span><strong>ver o site</strong><span>↗</span></a>
    <button class="item" id="m-sair"><span class="ic-redondo">${ic.sair}</span><strong>trocar de pessoa</strong><span></span></button></div>`, (m) => $("#m-sair", m).addEventListener("click", sair)));
  const u = B.usuario; if (u) $("#bt-sair").innerHTML = `<span class="avatar">${esc(u.nome[0])}</span><span>${esc(u.nome)}<small>trocar de pessoa</small></span>`;
}

/* ---------- navegação ---------- */
let telaAtual = "hoje", parametro = "";
function ir() {
  if (!B.usuario) return;
  const [t, ...resto] = location.hash.replace(/^#/, "").split("/");
  telaAtual = B.telas[t] ? t : "hoje"; parametro = decodeURIComponent(resto.join("/"));
  pintar();
  $("#tela").focus({ preventScroll: true }); scrollTo(0, 0);
  movimentoDeTela();
}
/* ---------- movimento: tela entra deslizando, números sobem contando ---------- */
const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
function movimentoDeTela() {
  if (reduz) return;
  const el = $("#tela"); el.classList.remove("entra"); void el.offsetWidth; el.classList.add("entra");
  $$(".bloco b, .kpi b", el).forEach(B.contar);
}
B.contar = (b) => {
  if (reduz || !b) return;
  const txt = b.textContent; const m = txt.match(/-?[\d.]+(,\d+)?/); if (!m) return;
  const alvo = Number(m[0].replace(/\./g, "").replace(",", ".")); if (!isFinite(alvo) || alvo === 0) return;
  const dec = m[1] ? m[1].length - 1 : 0; const fmt = (v) => v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const t0 = performance.now(), dur = 700;
  const f = (t) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3); b.textContent = txt.replace(m[0], fmt(alvo * e)); if (k < 1) requestAnimationFrame(f); else b.textContent = txt; };
  requestAnimationFrame(f);
};
B.vibrar = (p = 10) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
document.addEventListener("pointerdown", (ev) => { if (ev.pointerType !== "mouse" && ev.target.closest && ev.target.closest(".bt, .abas a, .abas button, .item, .pdv-prod, .segmentos button")) B.vibrar(6); }, { passive: true });
/* janela do Balcão: no celular, puxa pra baixo pra fechar */
(() => {
  const d = $("#modal"); let ini = null, delta = 0, decidido = false, puxando = false;
  d.addEventListener("touchstart", (ev) => { if (ev.touches.length !== 1 || innerWidth >= 800 || ev.target.closest("input, textarea, select")) { ini = null; return; } const t = ev.touches[0]; ini = { x: t.clientX, y: t.clientY, topo: d.scrollTop <= 0 }; decidido = false; puxando = false; delta = 0; }, { passive: true });
  d.addEventListener("touchmove", (ev) => {
    if (!ini) return; const t = ev.touches[0]; const dx = t.clientX - ini.x, dy = t.clientY - ini.y;
    if (!decidido) { if (Math.abs(dx) + Math.abs(dy) < 8) return; decidido = true; puxando = ini.topo && dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.3; }
    if (!puxando) return; ev.preventDefault(); delta = Math.max(0, dy); d.style.transition = "none"; d.style.transform = `translateY(${delta}px)`;
  }, { passive: false });
  const solta = () => { if (!ini) return; ini = null; if (!puxando) return; puxando = false; d.style.transition = "transform .25s cubic-bezier(.2,.9,.3,1)"; if (delta > 110) { d.style.transform = "translateY(110%)"; setTimeout(() => { d.close(); d.style.transform = ""; d.style.transition = ""; }, 220); } else d.style.transform = ""; };
  d.addEventListener("touchend", solta); d.addEventListener("touchcancel", solta);
})();
function pintar() {
  pintarMenu(telaAtual);
  const el = $("#tela");
  const aviso = OE.dados.get().demo ? `<div class="aviso-topo"><span>🧪 <b>modo demonstração</b>: produtos e fotos são da loja; clientes e vendas são inventados.</span><a class="bt pequeno vazado" href="#ajustes/zerar">começar de verdade</a></div>` : "";
  el.innerHTML = aviso + B.telas[telaAtual].pintar(parametro);
  B.telas[telaAtual].ligar && B.telas[telaAtual].ligar(el, parametro);
}
B.repintar = () => { if (!$("#modal").open || telaAtual !== "vender") pintar(); else pintarMenu(telaAtual); };
window.addEventListener("hashchange", ir);

/* ---------- modal ---------- */
B.modal = (html, ligar, cls = "") => {
  const m = $("#modal"); m.className = "modal " + cls; m.innerHTML = html; m.onclose = null;
  if (!m.open) m.showModal();
  m.scrollTop = 0;
  ligar && ligar(m);
  return m;
};
B.fechar = () => $("#modal").open && $("#modal").close();
document.addEventListener("click", (ev) => { const f = ev.target.closest("[data-fechar]"); if (f && f.closest("dialog")) f.closest("dialog").close(); });
$("#modal").addEventListener("click", (ev) => { if (ev.target === $("#modal")) $("#modal").close(); });
B.confirmar = (titulo, texto, sim = "sim", perigo) => new Promise((ok) => {
  B.modal(`<div class="m-cab"><h2>${esc(titulo)}</h2></div><div class="m-corpo"><p style="margin:0">${texto}</p></div><div class="m-pe"><button class="bt vazado" id="c-nao">voltar</button><button class="bt ${perigo ? "" : "roxo"}" id="c-sim" style="${perigo ? "background:var(--vermelho);border-color:var(--vermelho)" : ""}">${esc(sim)}</button></div>`, (m) => {
    $("#c-nao", m).onclick = () => { m.close(); ok(false); }; $("#c-sim", m).onclick = () => { m.close(); ok(true); };
  });
});

/* ---------- entrada (quem tá no balcão) ---------- */
function entrar() {
  const e = OE.dados.get();
  $("#entrada").hidden = false; $("#app").hidden = true;
  $("#entrada-mural").innerHTML = OE.ui.mural({ semente: 5, aneis: 6, cores: ["#efeee9", "#8b8d90", "#b4a33f"] });
  // com a nuvem: o aparelho entra uma vez na conta da loja; depois é só o PIN
  if (OE.sync && OE.sync.ligado && !OE.sync.logado()) {
    $("#entrada-corpo").innerHTML = `<p style="margin:0">primeira vez neste aparelho? entra com o e-mail da loja.</p>
      <form id="f-nuvem" style="display:grid;gap:.7rem;width:100%;text-align:left"><label class="campo" style="color:#ddd">e-mail<input name="email" type="email" autocomplete="username" required></label>
      <label class="campo" style="color:#ddd">senha<input name="senha" type="password" autocomplete="current-password" required></label><p class="erro" id="nuvem-erro" role="alert" style="color:#ff8a7a;margin:0"></p>
      <button class="bt roxo">entrar</button></form><p class="dica">depois disso, cada um entra só com o PIN.</p>`;
    $("#f-nuvem").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target; const b = f.querySelector("button"); b.disabled = true; b.textContent = "entrando…";
      try { await OE.sync.entrar(f.email.value.trim(), f.senha.value); entrar(); }
      catch (er) { $("#nuvem-erro").textContent = er.message; b.disabled = false; b.textContent = "entrar"; }
    });
    return;
  }
  $("#entrada-corpo").innerHTML = `<p style="margin:0">quem tá no balcão?</p><div class="quem">${e.equipe.map((u) => `<button data-u="${esc(u.id)}">${esc(u.nome)}<small>${esc(u.papel)}</small></button>`).join("")}</div>
    ${e.demo ? `<p class="dica">demonstração: PIN da Julinha <b>1234</b>, do sócio <b>4321</b>. troca em Ajustes → equipe.</p>` : ""}`;
  $$("[data-u]").forEach((b) => b.addEventListener("click", () => pedirPin(e.equipe.find((u) => u.id === b.dataset.u))));
}
function pedirPin(u) {
  let pin = "";
  $("#entrada-corpo").innerHTML = `<p style="margin:0">fala, <b>${esc(u.nome)}</b> 👊🏼 teu PIN:</p><div class="pin-pontos" id="pontos">${"<i></i>".repeat(4)}</div>
    <div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((n) => n === "" ? "<span></span>" : `<button data-n="${n}" aria-label="${n === "⌫" ? "apagar" : n}">${n}</button>`).join("")}</div>
    <button class="bt vazado pequeno" id="voltar-quem">voltar</button>`;
  const pontos = () => $$("#pontos i").forEach((x, i) => x.classList.toggle("on", i < pin.length));
  const digitar = (n) => {
    if (n === "⌫") pin = pin.slice(0, -1); else if (pin.length < 4) pin += n;
    pontos();
    if (pin.length === 4) {
      if (pin === String(u.pin)) { localStorage.setItem(KU, JSON.stringify({ id: u.id, em: Date.now() })); setTimeout(() => iniciarApp(u), 120); }
      else { const p = $("#pontos"); p.classList.add("erro"); setTimeout(() => { p.classList.remove("erro"); pin = ""; pontos(); }, 400); }
    }
  };
  $$(".teclado button").forEach((b) => b.addEventListener("click", () => digitar(b.dataset.n)));
  document.onkeydown = (ev) => { if ($("#entrada").hidden) return; if (/^\d$/.test(ev.key)) digitar(ev.key); if (ev.key === "Backspace") digitar("⌫"); };
  $("#voltar-quem").addEventListener("click", entrar);
}
function sair() { localStorage.removeItem(KU); B.fechar(); B.usuario = null; entrar(); }
$("#bt-sair").addEventListener("click", sair);

/* ---------- avisos: notificação + som quando chega pedido ---------- */
function som() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [0, .14, .28].forEach((t, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = [660, 880, 1320][i]; g.gain.setValueAtTime(.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(.25, a.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t + .22); o.connect(g).connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + .25); });
  } catch {}
}
OE.auto.notificar = (a) => {
  if (!B.usuario) return;
  if (a.tipo === "pedido") som();
  if (!["pedido", "espera", "alerta"].includes(a.tipo)) return; // o resto fica só na lista de automações
  OE.ui.torrada(`${a.titulo}${a.texto ? " · " + a.texto : ""}`, 5000);
  if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
    try { const n = new Notification(a.titulo, { body: a.texto || "", icon: "assets/icones/balcao-192.png", tag: a.chave }); n.onclick = () => { focus(); location.hash = a.ir || "#hoje"; }; } catch {}
  }
};
let pedidosVistos = new Set();
function olharPedidosNovos() {
  // pedido que chegou pelo site em outra aba/aparelho: o núcleo daqui não viu ser criado
  OE.dados.get().pedidos.forEach((p) => { if (!pedidosVistos.has(p.id)) { if (pedidosVistos.size && p.origem === "site") OE.auto.pedidoNovo(p); pedidosVistos.add(p.id); } });
}

/* ---------- início ---------- */
function iniciarApp(u) {
  B.usuario = u; document.onkeydown = null;
  $("#entrada").hidden = true; $("#app").hidden = false;
  pedidosVistos = new Set(OE.dados.get().pedidos.map((p) => p.id));
  OE.auto.rodar();
  ir();
}
function iniciar() {
  $$("[data-letreiro]").forEach((el) => (el.innerHTML = OE.ui.letreiro()));
  const e = OE.dados.get();
  let salvo = null; try { salvo = JSON.parse(localStorage.getItem(KU)); } catch {}
  const u = salvo && e.equipe.find((x) => x.id === salvo.id);
  // fica logado por 12 horas no mesmo aparelho
  if (u && Date.now() - salvo.em < 12 * 3600000) iniciarApp(u); else entrar();
  OE.dados.aoMudar((origem) => {
    if (!B.usuario) return;
    if (origem !== "local") { olharPedidosNovos(); OE.auto.rodar(); }
    B.repintar();
  });
  setInterval(() => { if (B.usuario && OE.auto.rodar()) B.repintar(); }, 60000);
  // pistola de leitura (USB/Bluetooth) em qualquer tela do Balcão
  OE.leitor && OE.leitor.teclado((c) => {
    if (!B.usuario || document.querySelector("dialog.cad[open]")) return;
    if (telaAtual === "vender") return B.telas.vender.bipe(c);
    const a = OE.estoque.porCodigo(c);
    if (a) { OE.leitor.bip(true); location.hash = "#estoque/" + a.p.id; }
    else { OE.leitor.bip(false); B.confirmar("código novo", `o código <b>${esc(c)}</b> não é de nenhum produto. quer cadastrar?`, "cadastrar").then((ok) => ok && OE.cadastro.abrir({ cb: c })); }
  });
  if (OE.sync && OE.sync.ligado) OE.sync.aoMudarStatus(() => { if (B.usuario && telaAtual === "hoje" && !$("#modal").open) pintar(); });
  OE.ui.registrarSW();
  OE.sync && OE.sync.iniciarBalcao && OE.sync.iniciarBalcao();
}

/* ============================================================
   HOJE
   ============================================================ */
function barrasDias(dias = 14) {
  const hoje = OE.numeros.inicioDia(); const vals = [];
  for (let i = dias - 1; i >= 0; i--) { const de = hoje - i * OE.util.DIA; vals.push({ de, v: OE.numeros.periodo(de, de + OE.util.DIA).fat }); }
  const max = Math.max(1, ...vals.map((x) => x.v)); const W = 700, H = 160, w = W / dias;
  const barras = vals.map((x, i) => { const h = Math.max(2, x.v / max * (H - 24)); const d = new Date(x.de); const dom = d.getDay() === 0; return `<g><rect x="${i * w + 4}" y="${H - h}" width="${w - 8}" height="${h}" rx="5" fill="${i === dias - 1 ? "#6e3cf0" : dom ? "#d9d7cf" : "#0c0c0e"}"><title>${OE.fmt.data(x.de)}: ${R$(x.v)}</title></rect>${i === dias - 1 || x.v === max ? `<text x="${i * w + w / 2}" y="${H - h - 6}" text-anchor="middle" font-size="13" font-family="Space Mono" font-weight="700" fill="${i === dias - 1 ? "#6e3cf0" : "#0c0c0e"}">${OE.fmt.curto(x.v).replace("R$ ", "")}</text>` : ""}</g>`; }).join("");
  return `<div class="grafico"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="vendas dos últimos ${dias} dias">${barras}</svg><div class="leg"><span>${OE.fmt.data(vals[0].de)}</span><span>hoje</span></div></div>`;
}
B.barrasDias = barrasDias;
const ICONE_AVISO = { pedido: "sacola", estoque: "etiqueta", alerta: "sino", cliente: "pessoas", espera: "sino", auto: "raio", info: "sino" };
function itemAviso(a) {
  return `<button class="item ${a.lido ? "" : "nao-lido"}" data-aviso="${esc(a.id)}"><span class="ic-redondo ${a.tipo}">${ic[ICONE_AVISO[a.tipo] || "sino"]}</span><span><strong>${esc(a.titulo)}</strong><small>${esc(a.texto || "")}</small></span><span class="dir"><small>${OE.fmt.relativo(a.em)}</small>${a.zap ? `<span class="selo verde">zap</span>` : ""}</span></button>`;
}
B.telas.hoje = {
  pintar() {
    const e = OE.dados.get(); const u = B.usuario; const hoje = OE.numeros.inicioDia(); const D = OE.util.DIA;
    const h = OE.numeros.periodo(hoje, hoje + D);
    const semPassada = OE.numeros.periodo(hoje - 7 * D, hoje - 6 * D);
    const mes = OE.numeros.periodo(OE.numeros.inicioMes(), hoje + D);
    const meta = e.config.metaMes || 0; const pct = meta ? Math.min(100, mes.fat / meta * 100) : 0;
    const diasMes = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate(); const diaHoje = new Date().getDate();
    const ritmo = mes.fat / diaHoje * diasMes;
    const separar = e.pedidos.filter((p) => p.status === "pago");
    const pixEsperando = e.pedidos.filter((p) => p.status === "novo");
    const avisos = e.avisos.slice(0, 8);
    const espera = e.espera.filter((w) => !w.avisado && (() => { const p = OE.estoque.produto(w.produtoId); return p && OE.estoque.disponivel(p, w.tam) > 0; })());
    const vend = OE.numeros.maisVendidos(hoje - 7 * D, hoje + D, 5);
    const hora = new Date().getHours();
    const dif = semPassada.fat ? Math.round((h.fat / semPassada.fat - 1) * 100) : null;
    const notif = "Notification" in window && Notification.permission === "default";
    return `<div class="cab"><div><h1>${hora < 12 ? "bom dia" : hora < 18 ? "boa tarde" : "boa noite"},<br>${esc(u.nome.toLowerCase())} 👊🏼</h1><p>${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p></div>
      <div class="cab-acoes">${OE.sync && OE.sync.ligado ? `<span class="selo ${OE.sync.status() === "ok" ? "verde" : OE.sync.status() === "erro" || OE.sync.status() === "offline" ? "vermelho" : "claro"}" title="sincronização">${{ ok: "nuvem ✔", enviando: "sincronizando…", offline: "sem internet", erro: "erro na nuvem", "sem-login": "nuvem: entrar" }[OE.sync.status()] || ""}</span>` : ""}<a class="bt roxo" href="#vender">${ic.caixa} nova venda</a><a class="bt vazado" href="#estoque/novo">${ic.camera} + produto</a>${notif ? `<button class="bt vazado" id="bt-notif">${ic.sino} ligar avisos</button>` : ""}</div></div>
    <div class="blocos">
      <div class="bloco escuro"><small>vendido hoje</small><b>${R$(h.fat)}</b><span>${h.qtd} ${h.qtd === 1 ? "venda" : "vendas"} · ${h.pecas} peças ${dif !== null ? `· <span class="${dif >= 0 ? "sobe" : "desce"}">${dif >= 0 ? "▲" : "▼"} ${Math.abs(dif)}%</span> vs. sem. passada` : ""}</span></div>
      <div class="bloco"><small>mês · meta ${OE.fmt.curto(meta)}</small><b>${OE.fmt.curto(mes.fat)}</b><div class="barra-meta"><i style="width:${pct}%"></i></div><span>no ritmo: ${OE.fmt.curto(ritmo)} até o fim do mês</span></div>
      <a class="bloco roxo" href="#pedidos/pago"><small>pra separar</small><b>${separar.length}</b><span>${separar.length ? "pedidos pagos esperando" : "tudo em dia ✔"}</span></a>
      <a class="bloco oliva" href="#pedidos/novo"><small>pix aguardando</small><b>${pixEsperando.length}</b><span>${pixEsperando.length ? R$(pixEsperando.reduce((s, p) => s + p.total, 0)) + " a receber" : "nenhum"}</span></a>
    </div>
    <div class="duas-col">
      <div>
        <h2 class="sec-tit">pra fazer agora</h2>
        <div class="lista">
          ${separar.map((p) => `<a class="item" href="#pedidos/${p.id}"><span class="ic-redondo pedido">${ic.sacola}</span><span><strong>separar #${p.numero} · ${esc(p.cliente.nome)}</strong><small>${p.itens.map((l) => esc(l.nome) + " (" + esc(l.tam) + ")").join(", ")} · ${esc(p.frete.nome)}</small></span><span class="dir"><b>${R$(p.total)}</b><small>${OE.fmt.relativo(p.pagamento.pagoEm || p.criadoEm)}</small></span></a>`).join("")}
          ${pixEsperando.map((p) => `<a class="item" href="#pedidos/${p.id}"><span class="ic-redondo estoque">${ic.relogio}</span><span><strong>pix do #${p.numero} · ${esc(p.cliente.nome)}</strong><small>caiu no banco? confirma pra liberar a separação</small></span><span class="dir"><b>${R$(p.total)}</b><small>${OE.fmt.relativo(p.criadoEm)}</small></span></a>`).join("")}
          ${espera.map((w) => { const p = OE.estoque.produto(w.produtoId); return `<a class="item" href="#divulgar/espera"><span class="ic-redondo espera">${ic.sino}</span><span><strong>avisar ${esc(w.nome)}</strong><small>${esc(p.nome)} ${esc(w.tam)} voltou pro estoque</small></span><span class="dir"><span class="selo verde">zap</span></span></a>`; }).join("")}
          ${!separar.length && !pixEsperando.length && !espera.length ? `<p class="vazio-p">nada pendente. bora postar alguma coisa? <a href="#divulgar">divulgar →</a></p>` : ""}
        </div>
        <h2 class="sec-tit">últimos 14 dias</h2>${barrasDias(14)}
      </div>
      <div>
        <h2 class="sec-tit">automações ${OE.auto.naoLidos() ? `<span class="selo roxo">${OE.auto.naoLidos()} novas</span>` : ""}</h2>
        <div class="lista" id="avisos">${avisos.map(itemAviso).join("") || '<p class="vazio-p">nenhum aviso ainda</p>'}</div>
        ${e.avisos.length > 8 ? `<button class="bt vazado pequeno" id="todos-avisos" style="margin-top:.6rem">ver todos (${e.avisos.length})</button>` : ""}
        <h2 class="sec-tit">mais vendidos da semana</h2>
        <div class="lista">${vend.map((v, i) => `<a class="item" href="#estoque/${v.id}"><img src="${esc(v.foto)}" alt=""><span><strong>${i + 1}. ${esc(v.nome)}</strong><small>${esc(v.marca || "")}</small></span><span class="dir"><b>${v.qtd} un</b><small>${R$(v.valor)}</small></span></a>`).join("") || '<p class="vazio-p">sem vendas na semana</p>'}</div>
      </div>
    </div>`;
  },
  ligar(el) {
    const n = $("#bt-notif", el); n && n.addEventListener("click", async () => { await Notification.requestPermission(); pintar(); });
    el.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-aviso]"); if (!b) return;
      const a = OE.dados.get().avisos.find((x) => x.id === b.dataset.aviso); if (!a) return;
      a.lido = true; OE.dados.salvar(true);
      if (a.zap) window.open(a.zap, "_blank"); else if (a.ir) location.hash = a.ir; else pintar();
    });
    const t = $("#todos-avisos", el); t && t.addEventListener("click", () => {
      const e = OE.dados.get();
      B.modal(`<div class="m-cab"><h2>avisos</h2><button class="ic-bt" data-fechar>${ic.fechar}</button></div><div class="m-corpo lista">${e.avisos.map(itemAviso).join("")}</div><div class="m-pe"><button class="bt vazado" id="ler-todos">marcar todos como lidos</button></div>`, (m) => {
        $("#ler-todos", m).onclick = () => { e.avisos.forEach((a) => (a.lido = true)); OE.dados.salvar(); m.close(); };
        m.addEventListener("click", (ev) => { const b = ev.target.closest("[data-aviso]"); if (!b) return; const a = e.avisos.find((x) => x.id === b.dataset.aviso); a.lido = true; OE.dados.salvar(true); m.close(); if (a.zap) window.open(a.zap, "_blank"); else if (a.ir) location.hash = a.ir; });
      });
    });
  }
};

/* ============================================================
   PEDIDOS
   ============================================================ */
const SEG = [["abertos", "em aberto"], ["novo", "aguardando pix"], ["pago", "separar"], ["separado", "separados"], ["enviado", "a caminho"], ["entregue", "entregues"], ["cancelado", "cancelados"]];
const FORMA = { pix: "pix", cartao: "cartão online", zap: "combinar no zap", dinheiro: "dinheiro", debito: "débito", credito: "crédito" };
B.FORMA = FORMA;
const corStatus = { novo: "oliva", pago: "roxo", separado: "", enviado: "", entregue: "verde", cancelado: "vermelho" };
B.telas.pedidos = {
  pintar(param) {
    const e = OE.dados.get();
    const umPedido = param && OE.pedidos.achar(param);
    if (umPedido) setTimeout(() => abrirPedido(umPedido), 0);
    const seg = SEG.some((s) => s[0] === param) ? param : (this._seg || "abertos"); this._seg = seg;
    const filtroSite = this._origem || "site";
    const base = e.pedidos.filter((p) => filtroSite === "todos" || p.origem === filtroSite);
    const n = (s) => base.filter((p) => s === "abertos" ? ["novo", "pago", "separado", "enviado"].includes(p.status) : p.status === s).length;
    const lista = base.filter((p) => seg === "abertos" ? ["novo", "pago", "separado", "enviado"].includes(p.status) : p.status === seg).sort((a, b) => b.criadoEm - a.criadoEm).slice(0, 120);
    return `<div class="cab"><div><h1>pedidos</h1><p>do site entram sozinhos. pix vencido cai em ${e.config.pixValidadeMin} min e devolve o estoque.</p></div>
      <div class="cab-acoes"><select id="f-origem" class="bt vazado pequeno" aria-label="origem"><option value="site" ${filtroSite === "site" ? "selected" : ""}>só do site</option><option value="balcao" ${filtroSite === "balcao" ? "selected" : ""}>só do balcão</option><option value="todos" ${filtroSite === "todos" ? "selected" : ""}>todos</option></select></div></div>
      <div class="segmentos" id="segs">${SEG.map(([id, nome]) => `<button data-seg="${id}" aria-pressed="${seg === id}">${nome}${n(id) && id !== "entregue" && id !== "cancelado" ? `<i>${n(id)}</i>` : ""}</button>`).join("")}</div>
      <div class="pedidos">${lista.map(cardPedido).join("") || '<p class="vazio-p" style="grid-column:1/-1">nenhum pedido aqui</p>'}</div>`;
  },
  ligar(el) {
    $("#segs", el).addEventListener("click", (ev) => { const b = ev.target.closest("[data-seg]"); if (b) { this._seg = b.dataset.seg; history.replaceState(null, "", "#pedidos/" + b.dataset.seg); pintar(); } });
    $("#f-origem", el).addEventListener("change", (ev) => { this._origem = ev.target.value; pintar(); });
    el.addEventListener("click", (ev) => { const c = ev.target.closest("[data-ped]"); if (c) abrirPedido(OE.pedidos.achar(c.dataset.ped)); });
  }
};
function cardPedido(p) {
  return `<button class="ped-card" data-ped="${esc(p.id)}"><div class="ped-topo"><div><b>#${p.numero}</b><small>${esc(p.cliente.nome)} · ${OE.fmt.relativo(p.criadoEm)}</small></div><span class="selo ${corStatus[p.status]}">${esc(OE.pedidos.ROTULO[p.status])}</span></div>
    <div class="ped-fotos">${p.itens.slice(0, 5).map((l) => `<img src="${esc(l.foto)}" alt="${esc(l.nome)}">`).join("")}</div>
    <div class="ped-pe"><small>${esc(FORMA[p.pagamento.forma] || p.pagamento.forma)} · ${esc(p.frete.nome)}</small><b>${R$(p.total)}</b></div></button>`;
}
function abrirPedido(p) {
  if (!p) return;
  const quem = B.usuario.nome;
  const end = p.frete.endereco;
  const prox = { novo: ["pago", "confirmar pagamento ✔"], pago: ["separado", "marcar separado 📦"], separado: [p.frete.id === "retirada" ? "entregue" : "enviado", p.frete.id === "retirada" ? "cliente retirou 🤝" : "marcar enviado 🚚"], enviado: ["entregue", "marcar entregue ✔"] }[p.status];
  B.modal(`<div class="m-cab"><h2>#${p.numero}</h2><button class="ic-bt" data-fechar aria-label="fechar">${ic.fechar}</button></div>
  <div class="m-corpo">
    <div style="display:flex;gap:.5rem;flex-wrap:wrap"><span class="selo ${corStatus[p.status]}">${esc(OE.pedidos.ROTULO[p.status])}</span><span class="selo claro">${p.origem === "site" ? "site" : "balcão"}</span><span class="selo claro">${esc(FORMA[p.pagamento.forma] || "")} · ${p.pagamento.status}</span></div>
    <div class="det"><strong>${esc(p.cliente.nome)}</strong>${p.cliente.whatsapp ? `<a href="${OE.zap(p.cliente.whatsapp)}" target="_blank" rel="noopener">${esc(OE.fmt.zap(p.cliente.whatsapp))}</a>` : ""}
      <small>${esc(p.frete.nome)}${end ? ` · ${esc([end.rua, end.num, end.bairro, end.cidade + "-" + end.uf, end.cep].filter(Boolean).join(", "))}${end.ref ? " (" + esc(end.ref) + ")" : ""}` : ""}</small>
      ${p.obs ? `<small>📝 ${esc(p.obs)}</small>` : ""}</div>
    <div class="lista">${p.itens.map((l) => `<div class="item"><img src="${esc(l.foto)}" alt=""><span><strong>${esc(l.nome)}</strong><small>tam ${esc(l.tam)} · ${l.qtd} un</small></span><span class="dir"><b>${R$(l.preco * l.qtd)}</b></span></div>`).join("")}</div>
    <div class="det">${p.desconto ? `<div class="linha"><span>desconto</span><span>−${R$(p.desconto)}</span></div>` : ""}<div class="linha"><span>frete</span><span>${R$(p.frete.valor || 0)}</span></div><div class="linha total"><span>total</span><span>${R$(p.total)}</span></div></div>
    ${p.status === "separado" && p.frete.id !== "retirada" ? `<label class="campo">código de rastreio (opcional)<input id="rastreio" value="${esc(p.rastreio)}" placeholder="AA123456789BR"></label>` : ""}
    <ul class="historico">${p.historico.map((h) => `<li><time>${OE.fmt.dataHora(h.em)}</time><span>${esc(OE.pedidos.ROTULO[h.status] || h.status)}${h.quem ? " · " + esc(h.quem) : ""}${h.motivo ? " · " + esc(h.motivo) : ""}</span></li>`).join("")}</ul>
  </div>
  <div class="m-pe">
    ${prox ? `<button class="bt roxo" id="p-prox">${prox[1]}</button>` : ""}
    ${p.cliente.whatsapp ? `<a class="bt zap" id="p-zap" target="_blank" rel="noopener" href="${OE.zap(p.cliente.whatsapp, OE.pedidos.mensagem(p))}">${ic.zap} avisar no zap</a>` : ""}
    ${end ? `<button class="bt vazado" id="p-etq">${ic.imprimir} etiqueta</button>` : ""}
    ${p.status !== "cancelado" && p.status !== "entregue" ? `<button class="bt vazado" id="p-cancelar" style="color:var(--vermelho);border-color:var(--vermelho)">cancelar</button>` : ""}
  </div>`, (m) => {
    const px = $("#p-prox", m);
    px && px.addEventListener("click", () => {
      const extra = {}; const r = $("#rastreio", m); if (r) extra.rastreio = r.value.trim();
      OE.pedidos.avancar(p, prox[0], quem, extra);
      OE.ui.torrada(`#${p.numero}: ${OE.pedidos.ROTULO[p.status]} ✔`);
      abrirPedido(p); // mostra o botão do zap já com a mensagem nova
    });
    const c = $("#p-cancelar", m);
    c && c.addEventListener("click", async () => { if (await B.confirmar(`cancelar #${p.numero}?`, "as peças voltam pro estoque na hora." + (p.pagamento.status === "pago" ? " <b>o pagamento já entrou: lembra de devolver o dinheiro.</b>" : ""), "cancelar pedido", true)) { OE.pedidos.cancelar(p, quem, "cancelado no balcão"); OE.ui.torrada("pedido cancelado, estoque devolvido"); } });
    const et = $("#p-etq", m); et && et.addEventListener("click", () => etiquetaEnvio(p));
    m.onclose = () => { if (/^#pedidos\/p/.test(location.hash) || location.hash === "#pedidos/" + p.numero) history.replaceState(null, "", "#pedidos"); };
  });
}
B.abrirPedido = abrirPedido;
function etiquetaEnvio(p) {
  const c = OE.dados.get().config; const e = p.frete.endereco || {};
  B.imprimir(`<div style="font-family:Arial,sans-serif;width:10cm;border:2px solid #000;padding:14px;border-radius:8px">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px">destinatário</div>
    <div style="font-size:20px;font-weight:700;margin:4px 0">${esc(p.cliente.nome)}</div>
    <div style="font-size:15px">${esc(e.rua || "")}, ${esc(e.num || "")}<br>${esc(e.bairro || "")}<br>${esc(e.cidade || "")} - ${esc(e.uf || "")}<br><b>CEP ${esc(e.cep || "")}</b></div>
    <hr style="border:0;border-top:1px dashed #000;margin:12px 0">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:2px">remetente</div>
    <div style="font-size:13px">${esc(c.nome)} · ${esc(c.endereco || "")} ${esc(c.cidade)} - ${esc(c.uf)} · CEP ${esc(c.cepLoja || "")}</div>
    <div style="font-size:12px;margin-top:8px">pedido #${p.numero} · ${p.itens.reduce((s, l) => s + l.qtd, 0)} peças</div></div>`);
}
B.imprimir = (html) => {
  let d = document.querySelector(".imprimir"); if (!d) { d = document.createElement("div"); d.className = "imprimir"; document.body.appendChild(d); }
  d.innerHTML = html; setTimeout(() => print(), 50);
};

function pintarEm() { pintar(); }
B.pintar = pintarEm;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else setTimeout(iniciar, 0);
})();
