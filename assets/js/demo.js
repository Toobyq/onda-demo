/* ============================================================
   Onda do Estilo — dados de exemplo (modo demonstração)
   Produtos e fotos são os do Instagram da loja. Preços que
   apareceram nos posts estão certos; os outros são palpite e
   vêm marcados com "exemplo: true" (o Balcão mostra um selo
   "conferir preço"). Clientes e vendas são INVENTADOS, só para
   o sistema não abrir vazio. "Começar do zero" apaga tudo isso.
   ============================================================ */
(() => {
"use strict";
const OE = (window.OE = window.OE || {});

// gerador com semente fixa: a demonstração sempre fica igual
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const F = (n) => "assets/fotos/" + n + ".webp";
const T_ROUPA = ["P", "M", "G", "GG"];
const T_TENIS = ["38", "39", "40", "41", "42", "43"];
const T_JEANS = ["38", "40", "42", "44", "46"];
const g = (tams, qtds) => tams.map((t, i) => ({ tam: t, qtd: qtds[i] ?? 2 }));

const PRODUTOS = [
  { id: "hocks-concorde", nome: "Tênis Hocks Concorde Marrom", marca: "Hocks", categoria: "tenis", preco: 485, custo: 290, fotos: [F("hocks-concorde"), F("hocks-concorde-2")], descricao: "Tons de marrom, camurça e detalhes em azul claro. Belíssimo & cheio de detalhes.", grade: g(["39", "40", "41", "42", "43"], [1, 2, 0, 2, 1]), destaque: true, novo: true },
  { id: "hocks-bold", nome: "Tênis Hocks Bold Preto Spectro", marca: "Hocks", categoria: "tenis", preco: 459, custo: 275, fotos: [F("hocks-bold")], descricao: "Conforto & presença. Solado amarelo e cabedal preto com H vazado.", grade: g(T_TENIS, [0, 1, 2, 2, 1, 1]), destaque: true, exemplo: true },
  { id: "hocks-flat", nome: "Tênis Hocks Flat Core+ Hightech", marca: "Hocks", categoria: "tenis", preco: 399, custo: 235, fotos: [F("hocks-flat")], descricao: "Sucesso de vendas. Preto com sola branca, clássico de skate.", grade: g(T_TENIS, [1, 1, 2, 3, 2, 0]), exemplo: true },
  { id: "slide-faixa", nome: "Chinelo Slide Hocks Faixa", marca: "Hocks", categoria: "chinelos", preco: 150, custo: 82, fotos: [F("slide-faixa")], descricao: "Confortável, bonito & naquele precinho especial. Faixa roxa com velcro.", grade: g(["37/38", "39/40", "41/42", "43/44"], [3, 4, 4, 2]), novo: true },
  { id: "slide-acolchoado", nome: "Chinelo Slide Hocks Faixa Acolchoado", marca: "Hocks", categoria: "chinelos", preco: 200, custo: 112, fotos: [F("slide-acolchoado")], descricao: "A versão acolchoada do slide, pra andar o dia inteiro.", grade: g(["37/38", "39/40", "41/42", "43/44"], [2, 3, 3, 1]) },
  { id: "fivepanel-lrg", nome: "Boné Fivepanel LRG Off-White", marca: "LRG", categoria: "bones", preco: 189, custo: 98, fotos: [F("fivepanel-lrg")], descricao: "Coleção verão 2k27. Aba reta, fecho regulável.", grade: g(["único"], [5]), novo: true, destaque: true },
  { id: "bone-chronic", nome: "Boné Chronic Script Preto", marca: "Chronic", categoria: "bones", preco: 169, custo: 88, fotos: [F("bone-chronic")], descricao: "Bordado script em branco, aba curva.", grade: g(["único"], [4]), exemplo: true },
  { id: "carteira-chronic", nome: "Carteira Chronic", marca: "Chronic", categoria: "acessorios", preco: 100, custo: 48, fotos: [F("carteira-chronic")], descricao: "Aqui até tua carteira é style pra guardar as notas 💸", grade: g(["único"], [8]) },
  { id: "jovem-talento", nome: "Camisa Hocks Jovem Talento 10", marca: "Hocks", categoria: "camisetas", preco: 229, custo: 120, fotos: [F("jovem-talento")], descricao: "Camisa de time estilo skate club, preta com detalhes azul-claro.", grade: g(T_ROUPA, [1, 2, 2, 1]), destaque: true, exemplo: true, novo: true },
  { id: "chronic-odio-podio", nome: "Camiseta Chronic Do Ódio ao Pódio", marca: "Chronic", categoria: "camisetas", preco: 159, custo: 78, fotos: [F("look-chronic")], descricao: "Oversized preta, estampa script no peito.", grade: g(T_ROUPA, [2, 3, 3, 2]), exemplo: true, novo: true },
  { id: "classico-brasileiro", nome: "Camiseta Clássico Brasileiro", marca: "Chronic", categoria: "camisetas", preco: 149, custo: 72, fotos: [F("classico-brasileiro")], descricao: "Off-white com estampa de copos clássicos de boteco.", grade: g(T_ROUPA, [0, 2, 1, 0]), exemplo: true },
  { id: "punc-resort", nome: "Camiseta Punc Resort Club", marca: "Punc", categoria: "camisetas", preco: 159, custo: 76, fotos: [F("punc-resort")], descricao: "Branca, brasão verde estilo clube de campo, est. 2017.", grade: g(T_ROUPA, [1, 2, 2, 1]), exemplo: true },
  { id: "kit-wats", nome: "Camiseta WATS College Preta", marca: "WATS", categoria: "camisetas", preco: 139, custo: 66, fotos: [F("kit-wats"), F("wats-mix")], descricao: "Preta com WATS college em roxo e amarelo.", grade: g(T_ROUPA, [2, 3, 2, 2]), exemplo: true },
  { id: "compton", nome: "Camiseta Compton All We Need Is Money", marca: "WATS", categoria: "camisetas", preco: 149, custo: 70, fotos: [F("compton")], descricao: "Preta, letreiro gótico e nota estampada.", grade: g(T_ROUPA, [1, 1, 2, 1]), exemplo: true },
  { id: "bermuda-wats", nome: "Bermuda Moletom WATS", marca: "WATS", categoria: "bermudas", preco: 179, custo: 86, fotos: [F("wats-mix")], descricao: "Moletom leve, cordão e bolso lateral.", grade: g(T_ROUPA, [1, 2, 2, 1]), exemplo: true },
  { id: "bermuda-jeans", nome: "Bermuda Jeans Baggy Azul", marca: "Chronic", categoria: "bermudas", preco: 219, custo: 108, fotos: [F("bermuda-jeans")], descricao: "Jorts largo, lavagem média, bordado no bolso.", grade: g(T_JEANS, [1, 2, 2, 1, 0]), exemplo: true },
  { id: "calca-preta", nome: "Calça Jeans Baggy Preta", marca: "Chronic", categoria: "calcas", preco: 289, custo: 140, fotos: [F("calca-preta")], descricao: "Black jeans larga, bordado dourado no bolso de trás.", grade: g(T_JEANS, [1, 2, 2, 1, 1]), exemplo: true, destaque: true },
  { id: "calca-baggy-azul", nome: "Calça Jeans Baggy Lavada", marca: "Hocks", categoria: "calcas", preco: 279, custo: 135, fotos: [F("look-baggy")], descricao: "Lavagem clara, modelagem bem larga.", grade: g(T_JEANS, [0, 1, 2, 1, 1]), exemplo: true },
  { id: "moletom-chronic", nome: "Moletom Chronic Script Marinho", marca: "Chronic", categoria: "camisetas", preco: 329, custo: 160, fotos: [F("look-roxo")], descricao: "Moletom careca marinho, bordado script.", grade: g(T_ROUPA, [0, 1, 1, 1]), exemplo: true }
];

const LOOKS = [
  { foto: F("look-ruinas"), legenda: "versão brasileira, verão 2k27 ☀️", produtos: ["calca-preta", "fivepanel-lrg", "hocks-flat"] },
  { foto: F("look-chronic"), legenda: "do ódio ao pódio · Chronic", produtos: ["chronic-odio-podio", "bone-chronic", "calca-preta"] },
  { foto: F("look-roxo"), legenda: "sessão sempre muito style", produtos: ["moletom-chronic", "calca-preta", "hocks-bold"] },
  { foto: F("look-baggy"), legenda: "baggy até o chão", produtos: ["calca-baggy-azul", "hocks-concorde"] },
  { foto: F("jovem-talento"), legenda: "jovem talento · Hocks", produtos: ["jovem-talento", "bermuda-wats"] },
  { foto: F("calca-preta"), legenda: "detalhe que faz a diferença", produtos: ["calca-preta", "slide-faixa"] }
];

const NOMES = ["Lucas Ferronato", "Matheus Zanella", "Gabriel Bortolini", "Eduarda Basso", "Vinícius Tonet", "Pedro Henrique Dal Pizzol", "Kauã Bertoldi", "Rafaela Giacomin", "Arthur Sartori", "Bruno Pagnussatti", "João Vitor Casagrande", "Enzo Lazzari", "Leonardo Brandalise", "Yasmin Toigo", "Gustavo Menegotto", "Felipe Stringhini", "Nicolas Pasqualotto", "Júlia Benincá", "Thiago Fontana", "Diego Scopel", "Samuel Bonatto", "Murilo Marcon", "Caio Rech", "Isabela Tomasi", "Henrique Zatti", "Leandro Chiaradia", "Otávio Peretti", "Vitória Dalcin", "Igor Bianchi", "Eric Mantovani", "Rodrigo Pilonetto", "Bernardo Gazzola", "Alana Fiorentin", "Davi Lunardi", "Fernando Cavalli", "Luan Rossetto", "Camila Tessaro", "Wesley Moraes", "Ana Clara Bisol", "Renan Tumelero"];
const CIDADES = [["Carlos Barbosa", "RS"], ["Carlos Barbosa", "RS"], ["Carlos Barbosa", "RS"], ["Garibaldi", "RS"], ["Bento Gonçalves", "RS"], ["Caxias do Sul", "RS"], ["Farroupilha", "RS"], ["Roca Sales", "RS"], ["Porto Alegre", "RS"], ["Florianópolis", "SC"], ["Curitiba", "PR"], ["São Paulo", "SP"]];

OE.demo = {
  LOOKS,
  preencher(e) {
    const r = rng(20261207);
    const pick = (l) => l[Math.floor(r() * l.length)];
    const agora = Date.now(); const DIA = 86400000;
    e.demo = true;
    e.produtos = PRODUTOS.map((p, i) => ({ ...JSON.parse(JSON.stringify(p)), publicado: true, minimo: 2, criadoEm: agora - (120 - i * 3) * DIA, cod: "OE" + String(101 + i) }));
    e.looks = LOOKS;
    // clientes inventados
    e.clientes = NOMES.map((n, i) => {
      const [cidade, uf] = CIDADES[i % CIDADES.length];
      const nasc = new Date(2000 + Math.floor(r() * 9), Math.floor(r() * 12), 1 + Math.floor(r() * 28));
      return { id: "c" + i, nome: n, whatsapp: "5554999" + String(100000 + Math.floor(r() * 899999)).slice(0, 6), instagram: n.split(" ")[0].toLowerCase() + "." + n.split(" ").slice(-1)[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), cidade, uf, criadoEm: agora - (150 - i) * DIA, nascimento: nasc.toLocaleDateString("pt-BR"), tamanhos: { camiseta: pick(["M", "G", "GG"]), calca: pick(["40", "42", "44"]), tenis: pick(["39", "40", "41", "42", "43"]) } };
    });
    // aniversário de alguém hoje, para a automação aparecer
    const h = new Date(agora); e.clientes[3].nascimento = String(h.getDate()).padStart(2, "0") + "/" + String(h.getMonth() + 1).padStart(2, "0") + "/2004";
    // 4 clientes fiéis "sumidos" (compram cedo e depois somem)
    const sumidos = new Set(["c5", "c11", "c17", "c26"]);
    // vendas dos últimos 100 dias
    const parados = new Set(["moletom-chronic", "calca-baggy-azul"]);
    const vendaveis = e.produtos.filter((p) => !parados.has(p.id));
    e.pedidos = []; e.movimentos = []; let seq = 1000;
    for (let d = 100; d >= 1; d--) {
      const dia = new Date(agora - d * DIA); const dow = dia.getDay();
      if (dow === 0) continue;
      const n = Math.round((dow === 6 ? 5 : dow === 5 ? 4 : 2.5) * (0.5 + r()) * (d < 30 ? 1.25 : 1));
      for (let k = 0; k < n; k++) {
        const hora = 9 + Math.floor(r() * 9) + (dow === 6 ? -2 : 0);
        const t = new Date(dia); t.setHours(Math.max(9, hora), Math.floor(r() * 60), 0, 0);
        let cli = r() < 0.75 ? pick(e.clientes) : null;
        if (cli && sumidos.has(cli.id) && d < 75) cli = null;
        const site = r() < 0.32;
        const nItens = r() < 0.7 ? 1 : r() < 0.8 ? 2 : 3;
        const itens = [];
        for (let j = 0; j < nItens; j++) { const p = pick(vendaveis); const tam = pick(p.grade).tam; itens.push({ produtoId: p.id, nome: p.nome, marca: p.marca, foto: p.fotos[0], tam, qtd: 1, preco: p.preco, custo: p.custo }); }
        const sub = itens.reduce((s, l) => s + l.preco, 0);
        const forma = site ? (r() < 0.7 ? "pix" : "cartao") : pick(["pix", "pix", "debito", "credito", "credito", "dinheiro"]);
        const desc = !site && r() < 0.15 ? Math.round(sub * 0.05) : site && forma === "pix" ? Math.round(sub * 5) / 100 : 0;
        const cidade = cli ? cli.cidade : "Carlos Barbosa";
        const frete = site ? (cidade === "Carlos Barbosa" ? (r() < 0.6 ? { id: "retirada", nome: "retirar na loja", valor: 0 } : { id: "local", nome: "motoboy da loja", valor: 10 }) : { id: "correios", nome: "correios", valor: cli && cli.uf === "RS" ? 26 : 34 }) : { id: "balcao", nome: "balcão", valor: 0 };
        const num = ++seq; const tt = t.getTime();
        e.pedidos.push({ id: "p" + num, numero: num, origem: site ? "site" : "balcao", criadoEm: tt, clienteId: cli ? cli.id : "", cliente: cli ? { nome: cli.nome, whatsapp: cli.whatsapp } : { nome: "balcão", whatsapp: "" }, itens, subtotal: sub, desconto: desc, frete, total: sub - desc + frete.valor, pagamento: { forma, status: "pago", pagoEm: tt + 60000, parcelas: forma === "credito" || forma === "cartao" ? pick([1, 2, 3]) : 1 }, status: "entregue", historico: [{ em: tt, status: "entregue", quem: "" }], obs: "", vendedor: pick(["Julinha", "Sócio"]), rastreio: "" });
        itens.forEach((l) => e.movimentos.push({ id: "m" + num + l.produtoId, em: tt, produtoId: l.produtoId, tam: l.tam, qtd: -1, motivo: site ? "reserva" : "venda", ref: "#" + num }));
      }
    }
    // pedidos do site em andamento agora
    const vivo = (min, cliIdx, prodIds, forma, status, frete) => {
      const cli = e.clientes[cliIdx]; const num = ++seq; const tt = agora - min * 60000;
      const itens = prodIds.map(([id, tam]) => { const p = e.produtos.find((x) => x.id === id); return { produtoId: id, nome: p.nome, marca: p.marca, foto: p.fotos[0], tam, qtd: 1, preco: p.preco, custo: p.custo }; });
      const sub = itens.reduce((s, l) => s + l.preco, 0); const desc = forma === "pix" ? Math.round(sub * 5) / 100 : 0;
      const ped = { id: "p" + num, numero: num, origem: "site", criadoEm: tt, clienteId: cli.id, cliente: { nome: cli.nome, whatsapp: cli.whatsapp }, itens, subtotal: sub, desconto: desc, frete, total: sub - desc + frete.valor, pagamento: { forma, status: status === "novo" ? "pendente" : "pago", pagoEm: status === "novo" ? 0 : tt + 120000 }, status, historico: [{ em: tt, status: "novo", quem: "site" }], obs: "", vendedor: "", rastreio: status === "enviado" ? "AB123456789BR" : "" };
      if (status !== "novo") ped.historico.push({ em: tt + 120000, status: "pago", quem: "site" });
      if (status === "separado" || status === "enviado") ped.historico.push({ em: tt + 3600000, status: "separado", quem: "Julinha" });
      if (status === "enviado") ped.historico.push({ em: tt + 7200000, status: "enviado", quem: "Sócio" });
      e.pedidos.push(ped);
      e.avisos.push({ id: "a" + num, chave: "ped-" + ped.id, em: tt, tipo: "pedido", titulo: `pedido #${num} no site`, texto: `${cli.nome} · ${ped.total.toFixed(2).replace(".", ",")}`, ir: "#pedidos/" + ped.id, lido: status !== "novo" && status !== "pago" });
    };
    vivo(12, 8, [["fivepanel-lrg", "único"], ["kit-wats", "G"]], "pix", "novo", { id: "correios", nome: "correios", valor: 26 });
    vivo(95, 0, [["hocks-concorde", "42"]], "cartao", "pago", { id: "retirada", nome: "retirar na loja", valor: 0 });
    vivo(60 * 20, 9, [["slide-faixa", "41/42"], ["carteira-chronic", "único"]], "pix", "separado", { id: "correios", nome: "correios", valor: 32 });
    vivo(60 * 40, 5, [["jovem-talento", "M"]], "pix", "enviado", { id: "regiao", nome: "entrega na região", valor: 22 });
    e.seq = seq;
    // lista de espera de tamanhos esgotados
    e.espera = [
      { id: "w1", produtoId: "hocks-concorde", tam: "41", nome: "Igor Bianchi", whatsapp: e.clientes[28].whatsapp, em: agora - 3 * DIA, avisado: false },
      { id: "w2", produtoId: "hocks-concorde", tam: "41", nome: "Murilo Marcon", whatsapp: e.clientes[21].whatsapp, em: agora - 2 * DIA, avisado: false },
      { id: "w3", produtoId: "classico-brasileiro", tam: "P", nome: "Yasmin Toigo", whatsapp: e.clientes[13].whatsapp, em: agora - DIA, avisado: false }
    ];
    e.pedidos.sort((a, b) => a.criadoEm - b.criadoEm);
    e.movimentos.sort((a, b) => a.em - b.em);
  }
};
})();
