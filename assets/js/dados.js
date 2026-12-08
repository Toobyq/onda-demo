/* ============================================================
   Onda do Estilo — núcleo de dados (site + Balcão usam o mesmo)
   Guarda tudo no aparelho (localStorage). Site e sistema abertos
   no mesmo navegador conversam na hora; com a nuvem ligada
   (sync.js), computador e celulares veem os mesmos dados.
   ============================================================ */
(() => {
"use strict";
const OE = (window.OE = window.OE || {});
const CHAVE = "onda:estado";
const VERSAO = 3;

/* ---------- utilidades ---------- */
const agora = () => Date.now();
const DIA = 86400000;
const uid = (p = "") => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const clone = (o) => JSON.parse(JSON.stringify(o));
const soDigitos = (s) => String(s || "").replace(/\D/g, "");
const semAcento = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
OE.util = { agora, DIA, uid, clone, soDigitos, semAcento };

/* ---------- formatos ---------- */
const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
OE.fmt = {
  dinheiro: (v) => BRL.format(Number(v) || 0),
  curto: (v) => { v = Number(v) || 0; return v >= 1000 ? "R$ " + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(".", ",") + " mil" : BRL.format(v); },
  data: (t) => new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
  dataHora: (t) => new Date(t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
  hora: (t) => new Date(t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
  zap: (n) => { const d = soDigitos(n).replace(/^55/, ""); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : n || ""; },
  relativo: (t) => {
    const s = Math.round((agora() - t) / 1000);
    if (s < 60) return "agora";
    if (s < 3600) return `há ${Math.round(s / 60)} min`;
    if (s < DIA / 1000) return `há ${Math.round(s / 3600)} h`;
    const d = Math.round(s / 86400); return d === 1 ? "ontem" : `há ${d} dias`;
  }
};

/* ---------- estado ---------- */
function vazio() {
  return {
    versao: VERSAO, criadoEm: agora(), demo: false, seq: 1000,
    config: clone(window.OE_CONFIG || {}),
    produtos: [], pedidos: [], clientes: [], movimentos: [], espera: [], avisos: [], lidos: {},
    caixa: { aberto: false, abertoEm: 0, fundo: 0, lancamentos: [], fechamentos: [] },
    equipe: [{ id: "julinha", nome: "Julinha", papel: "dona", pin: "1234" }, { id: "socio", nome: "Sócio", papel: "sócio", pin: "4321" }]
  };
}
let estado = null;
const ouvintes = new Set();

function carregar() {
  try { estado = JSON.parse(localStorage.getItem(CHAVE)); } catch { estado = null; }
  if (!estado || estado.versao !== VERSAO) {
    estado = vazio();
    const nuvem = (window.OE_CONFIG || {}).nuvem || {};
    if (OE.demo && !nuvem.url) OE.demo.preencher(estado); // com a nuvem ligada os dados vêm de lá
    salvar(true);
  }
  // valores novos do config.js que a loja ainda não tem
  estado.config = Object.assign(clone(window.OE_CONFIG || {}), estado.config || {});
  return estado;
}
function salvar(silencioso) {
  estado.alteradoEm = agora();
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { console.warn("Sem espaço para salvar", e); }
  if (!silencioso) avisarMudanca("local");
}
function avisarMudanca(origem) { ouvintes.forEach((f) => { try { f(origem); } catch (e) { console.error(e); } }); }
// Outra aba (site ↔ Balcão) mudou os dados: recarrega e avisa a tela.
window.addEventListener("storage", (e) => { if (e.key === CHAVE && e.newValue) { try { estado = JSON.parse(e.newValue); avisarMudanca("outra-aba"); } catch {} } });

OE.dados = {
  get: () => estado || carregar(),
  salvar,
  aoMudar: (f) => { ouvintes.add(f); return () => ouvintes.delete(f); },
  substituir: (novo, origem = "nuvem") => { estado = novo; try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch {} avisarMudanca(origem); },
  zerar: (comExemplo) => { estado = vazio(); if (comExemplo && OE.demo) OE.demo.preencher(estado); salvar(); },
  // Sai da demonstração: apaga clientes, vendas e caixa de exemplo; mantém produtos (estoque zerado), fotos, looks, ajustes e equipe.
  comecarDeVerdade() {
    const e = OE.dados.get(); const cfg = e.config, equipe = e.equipe, looks = e.looks;
    const produtos = e.produtos.map((p) => ({ ...p, grade: (p.grade || []).map((g) => ({ ...g, qtd: 0 })), criadoEm: Date.now() }));
    estado = vazio(); Object.assign(estado, { config: cfg, equipe, produtos, looks, demo: false }); salvar();
  },
  exportar: () => JSON.stringify(estado, null, 1)
};

/* ---------- produtos e estoque ---------- */
const produto = (id) => OE.dados.get().produtos.find((p) => p.id === id);
const totalEstoque = (p) => (p.grade || []).reduce((s, g) => s + Math.max(0, g.qtd || 0), 0);
const disponivel = (p, tam) => { const g = (p.grade || []).find((x) => x.tam === tam); return g ? Math.max(0, g.qtd) : 0; };
function mover(p, tam, qtd, motivo, ref, quem) {
  const g = p.grade.find((x) => x.tam === tam);
  if (!g) throw new Error(`Tamanho ${tam} não existe em ${p.nome}`);
  const antes = g.qtd;
  g.qtd = Math.max(0, g.qtd + qtd);
  OE.dados.get().movimentos.push({ id: uid("m"), em: agora(), produtoId: p.id, tam, qtd, motivo, ref: ref || "", quem: quem || "" });
  if (antes <= 0 && g.qtd > 0) OE.auto && OE.auto.voltouEstoque(p, tam);
}
/* código de barras: cada tamanho pode ter o seu (g.cb), o produto pode ter um só pra todos (p.cb)
   e a etiqueta da loja usa o código interno com o tamanho (OE101-M). */
const limpaCodigo = (c) => String(c || "").trim().toUpperCase().replace(/\s+/g, "");
function porCodigo(cod) {
  const c = limpaCodigo(cod); if (!c) return null;
  for (const p of OE.dados.get().produtos) {
    const g = (p.grade || []).find((x) => limpaCodigo(x.cb) === c); if (g) return { p, tam: g.tam };
    if (limpaCodigo(p.cb) === c) return { p, tam: p.grade.length === 1 ? p.grade[0].tam : "" };
    const cod2 = limpaCodigo(p.cod);
    if (cod2 && c === cod2) return { p, tam: p.grade.length === 1 ? p.grade[0].tam : "" };
    if (cod2 && c.startsWith(cod2 + "-")) { const t = c.slice(cod2.length + 1); const g2 = p.grade.find((x) => limpaCodigo(x.tam).replace("/", "") === t.replace("/", "")); if (g2) return { p, tam: g2.tam }; }
  }
  return null;
}
const proximoCod = () => "OE" + (Math.max(100, ...OE.dados.get().produtos.map((p) => parseInt(String(p.cod || "").replace(/\D/g, "")) || 0)) + 1);
OE.estoque = { produto, totalEstoque, disponivel, mover, porCodigo, limpaCodigo, proximoCod };

/* vitrine do site: só o que está publicado; esgotado aparece marcado */
OE.vitrine = () => OE.dados.get().produtos.filter((p) => p.publicado).map((p) => ({ ...p, estoque: totalEstoque(p) }));

/* ---------- frete ---------- */
OE.frete = {
  opcoes(endereco, subtotal) {
    const f = OE.dados.get().config.frete || {};
    const ops = [];
    const cidade = semAcento(endereco && endereco.cidade);
    const uf = (endereco && endereco.uf || "").toUpperCase();
    const gratis = f.gratisAcima && subtotal >= f.gratisAcima;
    if (f.retirada) ops.push({ id: "retirada", nome: "retirar na loja", detalhe: `${OE.dados.get().config.cidade} · pronto em até 2 h`, valor: 0 });
    if (!endereco || !uf) return ops;
    if (f.local && f.local.ativo && f.local.cidades.some((c) => semAcento(c) === cidade))
      ops.push({ id: "local", nome: "motoboy da loja", detalhe: f.local.prazo, valor: gratis ? 0 : f.local.valor });
    else if (f.regiao && f.regiao.ativo && f.regiao.cidades.some((c) => semAcento(c) === cidade))
      ops.push({ id: "regiao", nome: "entrega na região", detalhe: f.regiao.prazo, valor: gratis ? 0 : f.regiao.valor });
    if (f.correios && f.correios.ativo) {
      const v = (f.correios.porUf || {})[uf] ?? f.correios.outros;
      ops.push({ id: "correios", nome: "correios", detalhe: f.correios.prazo, valor: gratis ? 0 : v });
    }
    return ops;
  },
  async buscarCep(cep) {
    cep = soDigitos(cep);
    if (cep.length !== 8) throw new Error("CEP precisa ter 8 números");
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const j = await r.json();
    if (j.erro) throw new Error("CEP não encontrado");
    return { cep, rua: j.logradouro, bairro: j.bairro, cidade: j.localidade, uf: j.uf };
  }
};

/* ---------- Pix copia e cola (BR Code do Banco Central) — mesma função do Sulco ---------- */
const emv = (id, v) => id + String(v.length).padStart(2, "0") + v;
const ascii = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .@-]/g, "").trim();
function crc16(t) {
  let crc = 0xffff;
  for (const b of new TextEncoder().encode(t)) { crc ^= b << 8; for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff; }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
OE.pix = {
  codigo({ chave, nome, cidade, valor = 0, txid = "***" }) {
    if (!chave || !nome || !cidade) return "";
    const corpo = emv("00", "01") + emv("26", emv("00", "br.gov.bcb.pix") + emv("01", chave)) + emv("52", "0000") + emv("53", "986") +
      (valor ? emv("54", Number(valor).toFixed(2)) : "") + emv("58", "BR") + emv("59", ascii(nome).slice(0, 25)) +
      emv("60", ascii(cidade).slice(0, 15)) + emv("62", emv("05", ascii(txid).replace(/ /g, "").slice(0, 25) || "***")) + "6304";
    return corpo + crc16(corpo);
  },
  daLoja(valor, txid) { const c = OE.dados.get().config.pix || {}; return OE.pix.codigo({ chave: c.chave, nome: c.nome, cidade: c.cidade, valor, txid }); },
  _crc: crc16
};

/* ---------- clientes ---------- */
OE.clientes = {
  acharOuCriar({ nome, whatsapp, instagram }) {
    const e = OE.dados.get(); const z = soDigitos(whatsapp);
    let c = z ? e.clientes.find((x) => soDigitos(x.whatsapp) === z) : null;
    if (!c && nome) c = e.clientes.find((x) => !x.whatsapp && semAcento(x.nome) === semAcento(nome));
    if (!c) { c = { id: uid("c"), nome: nome || "cliente", whatsapp: z, instagram: instagram || "", criadoEm: agora(), tamanhos: {} }; e.clientes.push(c); }
    else { if (nome && c.nome === "cliente") c.nome = nome; if (instagram && !c.instagram) c.instagram = instagram; }
    return c;
  },
  compras: (id) => OE.dados.get().pedidos.filter((p) => p.clienteId === id && p.status !== "cancelado"),
  resumo(id) {
    const ps = OE.clientes.compras(id);
    const total = ps.reduce((s, p) => s + p.total, 0);
    const ultima = ps.reduce((m, p) => Math.max(m, p.criadoEm), 0);
    return { pedidos: ps.length, total, ultima, ticket: ps.length ? total / ps.length : 0 };
  }
};

/* ---------- pedidos (site, balcão, WhatsApp) ---------- */
const STATUS = ["novo", "pago", "separado", "enviado", "entregue", "cancelado"];
const ROTULO = { novo: "aguardando pagamento", pago: "pago · separar", separado: "separado", enviado: "a caminho", entregue: "entregue", cancelado: "cancelado" };
function criarPedido({ origem, cliente, itens, frete, pagamento, desconto = 0, obs = "", vendedor = "" }) {
  const e = OE.dados.get();
  if (!itens || !itens.length) throw new Error("A sacola está vazia");
  // confere estoque de tudo antes de mexer em qualquer coisa
  for (const it of itens) {
    const p = produto(it.produtoId); if (!p) throw new Error("Produto não encontrado");
    if (disponivel(p, it.tam) < it.qtd) throw new Error(`${p.nome} ${it.tam}: só ${disponivel(p, it.tam)} em estoque`);
  }
  const c = OE.clientes.acharOuCriar(cliente || {});
  const linhas = itens.map((it) => { const p = produto(it.produtoId); return { produtoId: p.id, nome: p.nome, marca: p.marca, foto: (p.fotos || [])[0] || "", tam: it.tam, qtd: it.qtd, preco: p.preco, custo: p.custo || 0 }; });
  const subtotal = linhas.reduce((s, l) => s + l.preco * l.qtd, 0);
  let descPix = 0;
  if (origem === "site" && pagamento.forma === "pix") descPix = Math.round(subtotal * ((e.config.pix && e.config.pix.descontoPct) || 0)) / 100;
  const valorFrete = (frete && frete.valor) || 0;
  const total = Math.max(0, Math.round((subtotal - desconto - descPix + valorFrete) * 100) / 100);
  const numero = ++e.seq;
  const ped = {
    id: uid("p"), numero, origem, criadoEm: agora(), clienteId: c.id,
    cliente: { nome: c.nome, whatsapp: c.whatsapp }, itens: linhas, subtotal, desconto: desconto + descPix, frete: frete || { id: "balcao", nome: "balcão", valor: 0 },
    total, pagamento: Object.assign({ status: "pendente" }, pagamento), status: "novo", historico: [{ em: agora(), status: "novo", quem: vendedor || origem }],
    obs, vendedor, rastreio: ""
  };
  for (const l of linhas) mover(produto(l.produtoId), l.tam, -l.qtd, origem === "balcao" ? "venda" : "reserva", "#" + numero, vendedor);
  e.pedidos.push(ped);
  if (pagamento.status === "pago") marcarPago(ped, vendedor, true);
  if (origem === "balcao") { ped.status = "entregue"; ped.historico.push({ em: agora(), status: "entregue", quem: vendedor }); }
  OE.auto && OE.auto.pedidoNovo(ped);
  salvar();
  return ped;
}
function marcarPago(ped, quem, semSalvar) {
  ped.pagamento.status = "pago"; ped.pagamento.pagoEm = agora(); ped.alteradoEm = agora();
  if (ped.status === "novo") { ped.status = "pago"; ped.historico.push({ em: agora(), status: "pago", quem: quem || "" }); }
  if (!semSalvar) salvar();
}
function avancar(ped, status, quem, extra = {}) {
  if (!STATUS.includes(status)) throw new Error("status inválido");
  if (ped.status === "cancelado") throw new Error("Pedido cancelado");
  if (status === "cancelado") return cancelar(ped, quem, extra.motivo);
  if (status !== "novo" && ped.pagamento.status !== "pago" && ped.origem !== "balcao") marcarPago(ped, quem, true);
  Object.assign(ped, extra);
  ped.status = status; ped.alteradoEm = agora(); ped.historico.push({ em: agora(), status, quem: quem || "" });
  salvar();
}
function cancelar(ped, quem, motivo) {
  if (ped.status === "cancelado") return;
  for (const l of ped.itens) { const p = produto(l.produtoId); if (p) mover(p, l.tam, +l.qtd, "devolucao", "#" + ped.numero + " cancelado", quem); }
  ped.status = "cancelado"; ped.motivo = motivo || ""; ped.alteradoEm = agora(); ped.historico.push({ em: agora(), status: "cancelado", quem: quem || "", motivo });
  if (ped.pagamento.status === "pago") ped.pagamento.status = "estornar";
  salvar();
}
// pedido que veio da nuvem (site): o servidor já conferiu preço e reservou na vitrine
function importarSite(row) {
  const e = OE.dados.get();
  if (e.pedidos.some((p) => p.nuvemId === row.id)) return null;
  const c = OE.clientes.acharOuCriar(row.cliente || {});
  const ped = {
    id: "s" + row.id.slice(0, 8), nuvemId: row.id, numero: row.numero, origem: "site", criadoEm: Date.parse(row.criado_em) || agora(), clienteId: c.id,
    cliente: { nome: c.nome, whatsapp: c.whatsapp }, itens: row.itens.map((l) => { const p = produto(l.produtoId); return { ...l, custo: p ? p.custo || 0 : 0 }; }),
    subtotal: +row.subtotal, desconto: +row.desconto, frete: row.frete, total: +row.total, pagamento: row.pagamento, status: row.status,
    historico: row.historico || [], obs: row.obs || "", vendedor: "", rastreio: row.rastreio || "", alteradoEm: agora()
  };
  if (ped.status !== "cancelado") for (const l of ped.itens) {
    const p = produto(l.produtoId); if (!p) continue;
    if (disponivel(p, l.tam) < l.qtd) OE.auto && OE.auto.conflito && OE.auto.conflito(ped, p, l.tam);
    if (p.grade.some((g) => g.tam === l.tam)) mover(p, l.tam, -l.qtd, "reserva", "#" + ped.numero, "site");
  }
  e.pedidos.push(ped);
  e.seq = Math.max(e.seq, 0);
  OE.auto && OE.auto.pedidoNovo(ped);
  return ped;
}
OE.pedidos = {
  STATUS, ROTULO, criar: criarPedido, marcarPago, avancar, cancelar, importarSite,
  achar: (id) => OE.dados.get().pedidos.find((p) => p.id === id || String(p.numero) === String(id)),
  validos: () => OE.dados.get().pedidos.filter((p) => p.status !== "cancelado"),
  // mensagem pronta para o WhatsApp do cliente, no jeito de falar da loja
  mensagem(ped) {
    const n = (ped.cliente.nome || "").split(" ")[0] || "";
    const itens = ped.itens.map((l) => `• ${l.nome} (${l.tam})${l.qtd > 1 ? " ×" + l.qtd : ""}`).join("\n");
    const m = {
      novo: `fala ${n}! 👊🏼 recebemos teu pedido #${ped.numero} aqui na Onda:\n${itens}\ntotal ${OE.fmt.dinheiro(ped.total)}. assim que o pix cair a gente já separa 😼`,
      pago: `${n}, pagamento do pedido #${ped.numero} confirmado ✅ já tá sendo separado com carinho aqui na lojinha 🫡`,
      separado: ped.frete.id === "retirada" ? `${n}, teu pedido #${ped.numero} tá separado e te esperando aqui na loja 📍 ${OE.dados.get().config.cidade}. só chegar!` : `${n}, pedido #${ped.numero} separado e embalado 📦 sai hoje!`,
      enviado: `${n}, teu pedido #${ped.numero} tá a caminho 🚚${ped.rastreio ? "\nrastreio: " + ped.rastreio : ""}\nqualquer coisa chama!`,
      entregue: `${n}, chegou aí? 🙌🏼 obrigado pela preferência! posta com a gente e marca @${OE.dados.get().config.instagram} que a gente reposta 😼`,
      cancelado: `${n}, o pedido #${ped.numero} foi cancelado. se quiser refazer é só chamar 🤙🏼`
    };
    return m[ped.status] || m.novo;
  }
};

/* ---------- WhatsApp ---------- */
OE.zap = (numero, texto) => `https://wa.me/${soDigitos(numero)}${texto ? "?text=" + encodeURIComponent(texto) : ""}`;

/* ---------- lista de espera ("avisa quando chegar") ---------- */
OE.espera = {
  entrar(produtoId, tam, nome, whatsapp) {
    const e = OE.dados.get();
    if (e.espera.some((x) => x.produtoId === produtoId && x.tam === tam && soDigitos(x.whatsapp) === soDigitos(whatsapp) && !x.avisado)) return;
    e.espera.push({ id: uid("w"), produtoId, tam, nome, whatsapp: soDigitos(whatsapp), em: agora(), avisado: false });
    salvar();
  },
  pendentes: (produtoId, tam) => OE.dados.get().espera.filter((x) => !x.avisado && x.produtoId === produtoId && (!tam || x.tam === tam))
};

/* ---------- números ---------- */
OE.numeros = {
  periodo(de, ate) {
    const ps = OE.pedidos.validos().filter((p) => p.criadoEm >= de && p.criadoEm < ate && (p.pagamento.status === "pago" || p.origem === "balcao"));
    const fat = ps.reduce((s, p) => s + p.total - (p.frete.valor || 0), 0);
    const custo = ps.reduce((s, p) => s + p.itens.reduce((a, l) => a + l.custo * l.qtd, 0), 0);
    const pecas = ps.reduce((s, p) => s + p.itens.reduce((a, l) => a + l.qtd, 0), 0);
    const porForma = {}, porOrigem = {};
    ps.forEach((p) => { porForma[p.pagamento.forma] = (porForma[p.pagamento.forma] || 0) + p.total; porOrigem[p.origem] = (porOrigem[p.origem] || 0) + p.total; });
    return { pedidos: ps, qtd: ps.length, fat, custo, lucro: fat - custo, pecas, ticket: ps.length ? fat / ps.length : 0, porForma, porOrigem };
  },
  inicioDia: (t = agora()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); },
  inicioMes: (t = agora()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(1); return d.getTime(); },
  maisVendidos(de, ate, n = 8) {
    const m = {};
    OE.numeros.periodo(de, ate).pedidos.forEach((p) => p.itens.forEach((l) => { m[l.produtoId] = m[l.produtoId] || { id: l.produtoId, nome: l.nome, marca: l.marca, foto: l.foto, qtd: 0, valor: 0 }; m[l.produtoId].qtd += l.qtd; m[l.produtoId].valor += l.qtd * l.preco; }));
    return Object.values(m).sort((a, b) => b.qtd - a.qtd).slice(0, n);
  },
  porMarca(de, ate) {
    const m = {};
    OE.numeros.periodo(de, ate).pedidos.forEach((p) => p.itens.forEach((l) => { const k = l.marca || "outras"; m[k] = (m[k] || 0) + l.qtd * l.preco; }));
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  },
  ultimaVenda(produtoId) {
    const ms = OE.dados.get().movimentos;
    for (let i = ms.length - 1; i >= 0; i--) if (ms[i].produtoId === produtoId && (ms[i].motivo === "venda" || ms[i].motivo === "reserva")) return ms[i].em;
    return 0;
  }
};

/* ---------- caixa do balcão ---------- */
OE.caixa = {
  abrir(fundo, quem) { const c = OE.dados.get().caixa; c.aberto = true; c.abertoEm = agora(); c.fundo = Number(fundo) || 0; c.lancamentos = []; c.quem = quem || ""; salvar(); },
  lancar(tipo, valor, obs, quem) { OE.dados.get().caixa.lancamentos.push({ id: uid("l"), em: agora(), tipo, valor: Number(valor) || 0, obs: obs || "", quem: quem || "" }); salvar(); },
  resumo() {
    const c = OE.dados.get().caixa;
    const de = c.aberto ? c.abertoEm : OE.numeros.inicioDia();
    const ps = OE.pedidos.validos().filter((p) => p.pagamento.status === "pago" && (p.pagamento.pagoEm || p.criadoEm) >= de);
    const porForma = {}; ps.forEach((p) => { porForma[p.pagamento.forma] = (porForma[p.pagamento.forma] || 0) + p.total; });
    const sangria = c.lancamentos.filter((l) => l.tipo === "sangria").reduce((s, l) => s + l.valor, 0);
    const reforco = c.lancamentos.filter((l) => l.tipo === "reforco").reduce((s, l) => s + l.valor, 0);
    const dinheiro = (porForma.dinheiro || 0);
    return { de, porForma, total: ps.reduce((s, p) => s + p.total, 0), vendas: ps.length, gaveta: c.fundo + dinheiro + reforco - sangria, sangria, reforco };
  },
  fechar(contado, quem) {
    const c = OE.dados.get().caixa; const r = OE.caixa.resumo();
    c.fechamentos.unshift({ id: uid("f"), de: c.abertoEm, ate: agora(), fundo: c.fundo, esperado: r.gaveta, contado: Number(contado) || 0, diferenca: (Number(contado) || 0) - r.gaveta, porForma: r.porForma, total: r.total, quem: quem || "" });
    c.aberto = false; c.lancamentos = []; salvar();
    return c.fechamentos[0];
  }
};

/* ---------- sacola do site (fica só no aparelho do cliente) ---------- */
const KS = "onda:sacola";
OE.sacola = {
  itens: () => { try { return JSON.parse(localStorage.getItem(KS)) || []; } catch { return []; } },
  gravar: (l) => { localStorage.setItem(KS, JSON.stringify(l)); window.dispatchEvent(new Event("sacola")); },
  por(produtoId, tam, qtd = 1) {
    const l = OE.sacola.itens(); const x = l.find((i) => i.produtoId === produtoId && i.tam === tam);
    const p = produto(produtoId); const max = p ? disponivel(p, tam) : 0;
    if (x) x.qtd = Math.min(max, x.qtd + qtd); else l.push({ produtoId, tam, qtd: Math.min(max, qtd) });
    OE.sacola.gravar(l.filter((i) => i.qtd > 0));
  },
  mudar(i, qtd) { const l = OE.sacola.itens(); if (!l[i]) return; l[i].qtd = qtd; OE.sacola.gravar(l.filter((x) => x.qtd > 0)); },
  limpar: () => OE.sacola.gravar([]),
  // junta com os dados atuais (preço e estoque podem ter mudado)
  linhas() {
    return OE.sacola.itens().map((i) => { const p = produto(i.produtoId); if (!p) return null; const max = disponivel(p, i.tam); return { ...i, p, max, qtd: Math.min(i.qtd, max), preco: p.preco }; }).filter(Boolean);
  }
};
})();
