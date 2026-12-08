/* ============================================================
   Onda do Estilo — automações
   Rodam sozinhas: ao abrir o Balcão, a cada minuto e quando
   algo muda. Com a nuvem ligada, as mesmas regras rodam lá
   (supabase/automacoes.sql) mesmo com tudo fechado.
   Cada aviso tem uma "chave": o mesmo aviso não aparece duas vezes.
   ============================================================ */
(() => {
"use strict";
const OE = window.OE;
const { agora, DIA, soDigitos } = OE.util;

function avisar(chave, a) {
  const e = OE.dados.get();
  if (e.avisos.some((x) => x.chave === chave)) return null;
  const aviso = Object.assign({ id: OE.util.uid("a"), chave, em: agora(), tipo: "info", lido: false }, a);
  e.avisos.unshift(aviso);
  e.avisos = e.avisos.slice(0, 300);
  OE.auto.notificar && OE.auto.notificar(aviso);
  return aviso;
}

OE.auto = {
  notificar: null, // o Balcão liga isto (notificação do sistema + som)

  // chamado pelo núcleo quando entra um pedido
  pedidoNovo(p) {
    if (p.origem === "balcao") return;
    avisar("ped-" + p.id, { tipo: "pedido", titulo: `pedido #${p.numero} no site`, texto: `${p.cliente.nome} · ${OE.fmt.dinheiro(p.total)} · ${p.pagamento.forma}`, ir: "#pedidos/" + p.id });
  },

  // chamado pelo núcleo quando um tamanho esgotado volta a ter estoque
  voltouEstoque(p, tam) {
    const fila = OE.espera.pendentes(p.id, tam);
    if (!fila.length) return;
    avisar(`volta-${p.id}-${tam}-${agora()}`, { tipo: "espera", titulo: `${p.nome} ${tam} voltou`, texto: `${fila.length} ${fila.length > 1 ? "pessoas esperando" : "pessoa esperando"}. toca para avisar no WhatsApp.`, ir: "#divulgar/espera" });
  },

  // venda no balcão e no site ao mesmo tempo, da última peça
  conflito(ped, p, tam) {
    avisar(`conf-${ped.id}-${p.id}-${tam}`, { tipo: "alerta", titulo: `#${ped.numero}: ${p.nome} ${tam} pode ter acabado`, texto: "o site vendeu enquanto o balcão também vendia. confere a peça antes de separar.", ir: "#pedidos/" + ped.id });
  },

  rodar() {
    const e = OE.dados.get(); const c = e.config; let mudou = false;
    const t = agora();

    // 1. Pix do site não pago no prazo → cancela e devolve o estoque (com a nuvem, quem faz é o servidor)
    if (!(OE.sync && OE.sync.ligado)) e.pedidos.filter((p) => p.origem === "site" && p.status === "novo" && p.pagamento.forma === "pix" && p.pagamento.status === "pendente")
      .forEach((p) => {
        if (t - p.criadoEm > (c.pixValidadeMin || 60) * 60000) {
          OE.pedidos.cancelar(p, "automático", "pix não pago no prazo");
          avisar("exp-" + p.id, { tipo: "auto", titulo: `pedido #${p.numero} caiu`, texto: `o pix não foi pago em ${c.pixValidadeMin} min. as peças voltaram pro estoque.`, ir: "#pedidos/" + p.id });
          mudou = true;
        }
      });

    // 2. pedido pago esperando separação há mais de 1 dia
    e.pedidos.filter((p) => p.status === "pago" && t - (p.pagamento.pagoEm || p.criadoEm) > DIA)
      .forEach((p) => { if (avisar("atraso-" + p.id, { tipo: "alerta", titulo: `#${p.numero} pago há mais de 1 dia`, texto: `${p.cliente.nome} está esperando. bora separar?`, ir: "#pedidos/" + p.id })) mudou = true; });

    // 3. estoque baixo / esgotado (uma vez por semana por produto)
    const semana = Math.floor(t / (7 * DIA));
    e.produtos.filter((p) => p.publicado).forEach((p) => {
      const tot = OE.estoque.totalEstoque(p); const min = p.minimo ?? c.estoqueMinimoPadrao ?? 2;
      if (tot === 0) { if (avisar(`esg-${p.id}-${semana}`, { tipo: "estoque", titulo: `${p.nome} esgotou`, texto: "no site ele aparece como esgotado e com o botão 'avisa quando chegar'.", ir: "#estoque/" + p.id })) mudou = true; }
      else if (tot <= min) { if (avisar(`baixo-${p.id}-${semana}`, { tipo: "estoque", titulo: `${p.nome}: só ${tot} ${tot > 1 ? "peças" : "peça"}`, texto: "hora de pedir mais pro fornecedor?", ir: "#estoque/" + p.id })) mudou = true; }
    });

    // 4. aniversariantes de hoje
    const hoje = new Date(); const dm = String(hoje.getDate()).padStart(2, "0") + "/" + String(hoje.getMonth() + 1).padStart(2, "0");
    e.clientes.filter((k) => k.nascimento && k.nascimento.slice(0, 5) === dm && k.whatsapp).forEach((k) => {
      if (avisar(`niver-${k.id}-${hoje.getFullYear()}`, { tipo: "cliente", titulo: `${k.nome} faz aniversário hoje 🎂`, texto: "manda um cupom de presente?", zap: OE.zap(k.whatsapp, `feliz aniversário ${k.nome.split(" ")[0]}! 🎉 presente da Onda: 10% off em qualquer peça essa semana, é só mostrar essa msg 😼`) })) mudou = true;
    });

    // 5. resumo semanal: clientes sumidos e produtos parados (segunda-feira)
    if (hoje.getDay() === 1) {
      const sumidos = e.clientes.filter((k) => { const r = OE.clientes.resumo(k.id); return k.whatsapp && r.pedidos >= 2 && t - r.ultima > (c.diasClienteSumido || 60) * DIA; });
      if (sumidos.length && avisar(`sumidos-${semana}`, { tipo: "cliente", titulo: `${sumidos.length} clientes fiéis sumidos`, texto: `compraram 2+ vezes e não aparecem há ${c.diasClienteSumido} dias. a lista com mensagem pronta está em Divulgar.`, ir: "#divulgar/sumidos" })) mudou = true;
      const parados = OE.auto.parados();
      if (parados.length && avisar(`parados-${semana}`, { tipo: "estoque", titulo: `${parados.length} produtos parados`, texto: `sem vender há ${c.diasProdutoParado} dias. que tal uma promo relâmpago?`, ir: "#divulgar/parados" })) mudou = true;
    }
    if (mudou) OE.dados.salvar();
    return mudou;
  },

  parados() {
    const e = OE.dados.get(); const lim = (e.config.diasProdutoParado || 60) * DIA; const t = agora();
    return e.produtos.filter((p) => OE.estoque.totalEstoque(p) > 0 && t - Math.max(OE.numeros.ultimaVenda(p.id), p.criadoEm || 0) > lim);
  },
  sumidos() {
    const e = OE.dados.get(); const lim = (e.config.diasClienteSumido || 60) * DIA; const t = agora();
    return e.clientes.map((k) => ({ k, r: OE.clientes.resumo(k.id) })).filter(({ k, r }) => k.whatsapp && r.pedidos >= 2 && t - r.ultima > lim).sort((a, b) => b.r.total - a.r.total);
  },
  naoLidos: () => OE.dados.get().avisos.filter((a) => !a.lido).length
};

/* ---------- textos de divulgação no jeito da loja ----------
   Gerador de legenda: junta pedaços escritos no tom do Instagram da Onda
   (minúsculas, gíria, emoji no fim) conforme o produto, o estoque e o "clima".
   O mesmo número de sorteio (n) sempre dá o mesmo texto. */
const sorteio = (seed) => { let x = (seed * 9301 + 49297) % 233280 || 1; return (l) => { x = (x * 9301 + 49297) % 233280; return l[Math.floor((x / 233280) * l.length)]; }; };
const EMOJI_CAT = { camisetas: "👕", bermudas: "🩳", calcas: "👖", tenis: "👟", chinelos: "🩴", bones: "🧢", acessorios: "👜" };
const CLIMAS = {
  lancamento: { nome: "lançamento", ic: "🔥", abre: ["lançamento quente na casa 🔥", "chegou chegando na Onda 🚨", "acabou de chegar e já tá separado pra quem é style 😼", "novidade fresquinha no balcão 🔥", "chegou o que tava faltando no teu guarda-roupa 👀"] },
  hype: { nome: "hype", ic: "👹", abre: ["merece feed 🎯", "a braba chegou 👹", "essa aqui vai voar 🏃🏻‍♂️💨", "belíssimo & cheio de detalhes 💎", "olha o nível disso aqui 👹🔥"] },
  deboa: { nome: "de boa", ic: "😎", abre: ["peça coringa pro dia a dia 😎", "básico bem feito nunca sai de moda 🤙🏼", "conforto e estilo na mesma peça 😮‍💨", "pra usar de segunda a segunda 🔁", "aquele pra não tirar mais do corpo 🫶🏼"] },
  ultimas: { nome: "últimas", ic: "⚡", abre: ["⚡ últimas peças ⚡", "tá acabando, corre 🏃🏻‍♂️💨", "sobrou pouca, quem piscar perde 👀", "reposição? não sei quando… garante já ⚡"] }
};
const CORPO = {
  camisetas: ["malha que veste bem e não perde a forma", "estampa que fala por si", "pra montar o fit em 2 segundos", "combina com tudo que tu já tem"],
  bermudas: ["caimento soltinho do jeito certo", "pro calor da serra (quando ele aparece 😅)", "fit largo, do jeito que a gente gosta"],
  calcas: ["corte baggy do jeito certo", "a base de qualquer fit", "lavagem que faz a diferença no look"],
  tenis: ["pisante pra fechar o look", "conforto pro rolê inteiro", "detalhe em cada ângulo, dá zoom na foto 🔎"],
  chinelos: ["conforto absurdo pro pé", "o slide que combina com tudo", "pra sair de casa sem pensar muito"],
  bones: ["aba que fecha o fit", "ajuste atrás, serve em todo mundo", "o detalhe que muda o look inteiro"],
  acessorios: ["detalhe que faz diferença", "presente certo pra quem é style", "acompanha o rolê todo"]
};
const PRECO = ["saindo por {p}$", "por {p}$", "só {p}$", "{p}$ ou {pix}$ no pix"];
const CHAMA = ["chama e garante o teu 🫵🏼", "chama no direct ou garante no site 🛒", "corre no site que tá no link da bio 🔗", "vem provar na loja ou pede pelo site 📦", "manda um oi no zap que a gente separa 🤙🏼"];
function faixaTams(p) {
  const tams = (p.grade || []).filter((g) => g.qtd > 0 && g.tam !== "único").map((g) => g.tam);
  if (!tams.length) return "";
  if (tams.length > 2 && /^\d+/.test(tams[0])) return `do ${tams[0]} ao ${tams[tams.length - 1]}`;
  return tams.length > 1 ? tams.slice(0, -1).join(", ") + " e " + tams[tams.length - 1] : tams[0];
}
OE.legenda = {
  CLIMAS,
  climaSugerido(p) { const t = OE.estoque.totalEstoque(p); return t > 0 && t <= 2 ? "ultimas" : p.novo !== false ? "lancamento" : "hype"; },
  gerar(p, { clima, n = 0, hashtags = true } = {}) {
    const c = OE.dados.get().config; const r = sorteio(n + 7);
    const k = CLIMAS[clima] ? clima : OE.legenda.climaSugerido(p);
    const nome = (p.nome || "peça nova").toLowerCase();
    const pix = Math.round((p.preco || 0) * (1 - ((c.pix && c.pix.descontoPct) || 0) / 100));
    const corpo = r(CORPO[p.categoria] || CORPO.acessorios);
    const tams = faixaTams(p);
    const preco = p.preco ? r(PRECO).replace("{p}", Math.round(p.preco)).replace("{pix}", pix) : "";
    const linhas = [
      r(CLIMAS[k].abre), "",
      `${nome}${p.marca && !nome.includes(p.marca.toLowerCase()) ? " da " + p.marca : ""} ${EMOJI_CAT[p.categoria] || "🎯"}`,
      corpo + (r([0, 1]) ? " 🎯" : ""), "",
      [preco, tams ? "disponível " + tams : ""].filter(Boolean).join(", ") + (preco || tams ? "…" : ""),
      r(CHAMA), "",
      `📍loja física em ${(c.cidade || "").toLowerCase()} - ${(c.uf || "").toLowerCase()}`, "envio pra todo 🇧🇷"
    ];
    if (hashtags) linhas.push(".", ".", ".", [`#${(p.marca || "onda").toLowerCase().replace(/\W/g, "")}`, "#streetwear", `#${semEsp(c.cidade || "")}`, "#ondadoestilo", r(["#lojinhadupessual", "#style", "#fit", "#drip"])].join(" "));
    return linhas.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  },
  produto(p) { return p.legenda || OE.legenda.gerar(p); },
  // a legenda vai pro site sem hashtags, pontinhos e "link na bio"
  paraSite(txt) {
    return String(txt || "").split("\n").filter((l) => !/^\s*[.·]\s*$/.test(l) && !/^\s*#/.test(l) && !/link na bio/i.test(l)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  },
  doSite: (p) => (p.legenda ? OE.legenda.paraSite(p.legenda) : p.descricao || ""),
  grupo(lista) {
    const c = OE.dados.get().config;
    return `🚨 chegou novidade na Onda 🚨\n\n${lista.map((p) => `▪️ ${p.nome} — ${Math.round(p.preco)}$`).join("\n")}\n\ncorre que é peça única em vários tamanhos 🏃🏻‍♂️💨\nsite: ${location.origin}${location.pathname.replace(/[^/]*$/, "")}\n📍 ${c.cidade} · envio pra todo 🇧🇷`;
  },
  promo(p, pct) {
    const novo = Math.round(p.preco * (1 - pct / 100));
    return `⚡ promo relâmpago ⚡\n${p.nome.toLowerCase()} de ${Math.round(p.preco)}$ por ${novo}$ só até domingo 😼\nchama no direct ou garante no site 🫵🏼`;
  },
  espera(p, tam, nome) { return `fala ${(nome || "").split(" ")[0]}! 👊🏼 o ${p.nome} no ${tam} que tu pediu pra avisar CHEGOU na Onda 🔥 quer que eu separe pra ti?`; },
  sumido(k) { return `salve ${k.nome.split(" ")[0]}! 👊🏼 faz tempo que tu não aparece aqui na Onda… chegou muita coisa nova da Hocks, Chronic e WATS 👀 dá uma olhada: ${location.origin}${location.pathname.replace(/[^/]*$/, "")}`; }
};
function semEsp(s) { return OE.util.semAcento(s).replace(/\W/g, ""); }
})();
