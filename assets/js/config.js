/* ============================================================
   Onda do Estilo — configuração da loja
   O que está aqui é o PONTO DE PARTIDA. Depois, a Julinha e o
   sócio mudam tudo pelo sistema (Balcão → Ajustes) sem mexer
   em código. Campos marcados "conferir" ainda são palpite.
   ============================================================ */
window.OE_CONFIG = {
  nome: "Onda do Estilo",
  frase: "nunca foi sorte, sempre foi streetwear",
  selo: "produtos originais com preço justo",
  instagram: "ondadoestilo",
  whatsapp: "5554997013141",               // do Linktree da loja
  grupoWhatsapp: "https://chat.whatsapp.com/HJxxXXhsCN70ooHeSL5kBn",
  cidade: "Carlos Barbosa",
  uf: "RS",
  cepLoja: "95185000",                    // conferir: CEP da rua da loja
  endereco: "",                            // conferir: rua e número da loja física
  horario: "seg a sex 9h–12h · 13h30–19h · sáb 9h–13h", // conferir

  // Pix: chave e nome como aparecem no banco (o painel muda isso em Ajustes)
  pix: { chave: "", nome: "ONDA DO ESTILO", cidade: "CARLOS BARBOSA", descontoPct: 5 },

  // Cartão online: Mercado Pago (ligado quando houver conta e a função na nuvem)
  cartao: { ativo: false, parcelasSemJuros: 3, maxParcelas: 6 },

  // Frete: valores de partida, a loja ajusta em Ajustes → Entrega
  frete: {
    retirada: true,
    local: { ativo: true, cidades: ["Carlos Barbosa"], valor: 10, prazo: "no mesmo dia ou no seguinte" },
    regiao: { ativo: true, cidades: ["Garibaldi", "Bento Gonçalves", "Farroupilha", "Caxias do Sul", "Barão", "Salvador do Sul", "Boa Vista do Sul", "Roca Sales", "Teutônia", "Estrela", "Lajeado"], valor: 22, prazo: "1 a 2 dias úteis" },
    correios: { ativo: true, porUf: { RS: 26, SC: 32, PR: 32, SP: 36, RJ: 38, MG: 38, ES: 40 }, outros: 48, prazo: "3 a 9 dias úteis" },
    gratisAcima: 399
  },

  // Automação: tempo para o Pix ser pago antes de o pedido cair e o estoque voltar
  pixValidadeMin: 60,
  estoqueMinimoPadrao: 2,
  diasClienteSumido: 60,
  diasProdutoParado: 60,
  metaMes: 30000,

  // Nuvem (Supabase). Vazio = modo demonstração: tudo fica neste aparelho.
  nuvem: { url: "", chave: "" },

  marcas: ["Hocks", "Chronic", "WATS", "LRG", "Rocks", "Punc", "Compton"],
  categorias: [
    { id: "camisetas", nome: "camisetas" },
    { id: "bermudas", nome: "bermudas" },
    { id: "calcas", nome: "calças" },
    { id: "tenis", nome: "tênis" },
    { id: "chinelos", nome: "chinelos" },
    { id: "bones", nome: "bonés" },
    { id: "acessorios", nome: "acessórios" }
  ]
};
