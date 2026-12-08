window.ROTEIRO = {
  "vozes": { "a": "Zephyr", "b": "Puck" },
  "nomes": { "a": "Zé", "b": "Puck" },
  "secoes": [
    {
      "id": "inicio",
      "aba": "começo",
      "falas": [
        { "v": "a", "t": "E aí, Julinha! E aí, sócio! Essa aqui é a proposta do site e do sistema da Onda do Estilo.", "foco": "#hero" },
        { "v": "b", "t": "Dá pra ler, dá pra escutar, que é o que tu tá fazendo agora, e dá pra mexer. Esses quatro botões grandes abrem tudo funcionando de verdade.", "foco": "#botoes" },
        { "v": "a", "t": "O site da loja, que é o que o cliente vê. O Balcão, que é o painel de vocês. E dois atalhos: cadastrar produto e vender bipando o código de barras.", "foco": "#botoes" },
        { "v": "b", "t": "Logo abaixo tem um vídeo de dois minutos mostrando tudo rodando. E nas abas lá em cima, cada parte explicada, com o investimento no final.", "foco": "#video" }
      ]
    },
    {
      "id": "site",
      "aba": "o site",
      "titulo": "Um site com a cara da parede da loja",
      "chamada": "Não é um modelo pronto com o logo trocado. O letreiro, o mural e os adesivos vêm da loja de verdade.",
      "cards": [
        { "id": "s1", "ic": "🎨", "t": "Identidade da loja", "d": "Letreiro pintado, mural em caligrafite, fotos com fita e spray que o cliente pinta com o dedo." },
        { "id": "s2", "ic": "🔥", "t": "Drop da semana", "d": "As novidades em destaque, andando de lado na rolagem. Peça nova entra no site assim que é cadastrada." },
        { "id": "s3", "ic": "🛍️", "t": "Loja completa", "d": "Filtros por categoria, marca e tamanho, looks montados e o \"avisa quando chegar\" pra peça esgotada." },
        { "id": "s4", "ic": "⚡", "t": "Pix com 5% off", "d": "Pix direto na chave da loja, sem taxa, com QR e contagem (ou pelo Mercado Pago, que confirma sozinho, a 0,99%). Cartão pelo Mercado Pago ou combinar no zap." },
        { "id": "s5", "ic": "🚚", "t": "Frete por CEP", "d": "Carlos Barbosa, região e retirada na loja. O cliente acompanha o pedido numa linha do tempo." },
        { "id": "s6", "ic": "📱", "t": "Celular primeiro", "d": "Feito pro dedo: sacola que puxa pra fechar, peça que voa pra sacola, abre rápido até no 4G." }
      ],
      "falas": [
        { "v": "b", "t": "Primeiro, o site. A ideia foi trazer a parede da loja pra internet: o letreiro pintado, o mural, as fotos com fita.", "foco": "#s1" },
        { "v": "a", "t": "E o cliente brinca com isso. Passa o dedo e pinta de spray. Rolando, o drop da semana anda de lado, e as peças novas entram sozinhas, assim que vocês cadastram.", "foco": "#s2" },
        { "v": "b", "t": "Tem a loja completa, com filtro por tamanho, looks montados, e o avisa quando chegar, pra quem quer um tamanho que esgotou.", "foco": "#s3" },
        { "v": "a", "t": "Na hora de pagar, o Pix cai direto na conta da loja, sem taxa nenhuma, e o cliente ganha cinco por cento de desconto. Também tem cartão pelo Mercado Pago, ou combinar pelo zap.", "foco": "#s4" },
        { "v": "b", "t": "O frete é calculado pelo CEP, e o cliente acompanha o pedido. Tudo pensado pro celular, que é de onde vem quase todo cliente do Instagram.", "foco": "#s6" }
      ]
    },
    {
      "id": "balcao",
      "aba": "o balcão",
      "titulo": "O Balcão: a loja inteira na palma da mão",
      "chamada": "Um painel só de vocês, no celular e no computador, com quem e PIN. Site e loja física usam o mesmo estoque.",
      "cards": [
        { "id": "b1", "ic": "☀️", "t": "Hoje", "d": "Vendas do dia, pedidos novos do site, peças acabando e o que precisa de atenção, numa tela só." },
        { "id": "b2", "ic": "💸", "t": "Vender (caixa)", "d": "Bipa a peça, escolhe a forma de pagamento e pronto. Dinheiro, Pix, débito e crédito separados no caixa." },
        { "id": "b3", "ic": "📦", "t": "Estoque único", "d": "Vendeu no balcão, baixa no site na hora. Grade por tamanho, entrada de mercadoria bipando." },
        { "id": "b4", "ic": "🧾", "t": "Pedidos do site", "d": "Cada pedido com status: pago, separando, enviado, entregue. O cliente vê a mesma linha do tempo." },
        { "id": "b5", "ic": "👥", "t": "Clientes e números", "d": "Quem compra mais, o que mais vende, quanto entrou no mês e o caixa de cada dia." },
        { "id": "b6", "ic": "📣", "t": "Divulgar", "d": "Textos prontos no jeito da loja pro Instagram, grupo do zap, promoção e peça que voltou." }
      ],
      "falas": [
        { "v": "a", "t": "Agora o lado de vocês: o Balcão. É o painel da loja, que abre no celular e no computador, cada um com o seu PIN.", "foco": "#b1" },
        { "v": "b", "t": "A tela Hoje mostra as vendas do dia, os pedidos novos do site e o que tá acabando. Bateu o olho, sabe como tá a loja.", "foco": "#b1" },
        { "v": "a", "t": "O melhor: o estoque é um só. Vendeu uma peça no balcão, ela baixa no site na mesma hora. Nada de vender pela internet o que já saiu da prateleira.", "foco": "#b3" },
        { "v": "b", "t": "E ainda tem os pedidos do site com status, os clientes, os números do mês, o caixa do dia, e textos prontos pra divulgar no Instagram e no grupo do zap.", "foco": "#b5" }
      ]
    },
    {
      "id": "cadastro",
      "aba": "bipar e cadastrar",
      "titulo": "Chegou mercadoria? Bipa, fotografa e tá no ar",
      "chamada": "A câmera do celular vira leitor de código de barras. Sem comprar aparelho. Se tiver leitor de pistola, funciona também.",
      "cards": [
        { "id": "c1", "ic": "📷", "t": "Câmera = leitor", "d": "Aponta pro código de barras da etiqueta e bip! Funciona no iPhone, no Android e no computador." },
        { "id": "c2", "ic": "🖼️", "t": "Fotos na hora", "d": "Tira ou escolhe as fotos, arrasta pra mudar a ordem, gira, escolhe a capa. O sistema deixa leve sozinho." },
        { "id": "c3", "ic": "👟", "t": "Grade automática", "d": "Escolheu tênis, já vem do 37 ao 44. Camiseta, do P ao GG. Só ajusta as quantidades." },
        { "id": "c4", "ic": "💰", "t": "Preço é com vocês", "d": "Teclado grandão pra digitar o preço. Nada de preço automático: quem decide é a loja." },
        { "id": "c5", "ic": "✍️", "t": "Legenda: a onda cria ou tu escreve", "d": "Escolhe o clima (lançamento, hype, de boa, últimas) e a legenda sai pronta. Não curtiu? Joga o dado 🎲." },
        { "id": "c6", "ic": "🏷️", "t": "Etiquetas", "d": "Imprime etiqueta com código de barras e QR pra cada tamanho. Depois, é só bipar pra vender." }
      ],
      "falas": [
        { "v": "b", "t": "Essa parte foi pedido especial: cadastrar produto. A câmera do celular vira leitor de código de barras. Aponta pra etiqueta, e bip.", "foco": "#c1" },
        { "v": "a", "t": "Depois tira as fotos, escolhe a categoria, e a grade de tamanhos já vem pronta. Tênis do trinta e sete ao quarenta e quatro, camiseta do P ao GG.", "foco": "#c3" },
        { "v": "b", "t": "O preço é com vocês: digita num teclado grandão, sem complicação.", "foco": "#c4" },
        { "v": "a", "t": "E a legenda pro Instagram? Tem duas opções. A onda cria, no clima que tu escolher, lançamento, hype, de boa ou últimas peças. Ou tu escreve do teu jeito.", "foco": "#c5" },
        { "v": "b", "t": "Publicou, já tá no site. E o sistema imprime as etiquetas com código de barras. Na hora de vender, é só bipar.", "foco": "#c6" }
      ]
    },
    {
      "id": "comparar",
      "aba": "vs. genérico",
      "titulo": "Feito pra Onda × um sistema genérico",
      "chamada": "Os sistemas prontos são bons e baratos de começar. O que eles não dão é a cara da loja, o estoque junto e alguém daqui que ajusta.",
      "falas": [
        { "v": "a", "t": "Mas, sendo bem sincero: por que não usar um sistema pronto, tipo Nuvemshop e Bling?", "foco": "#tabela" },
        { "v": "b", "t": "Pra ter loja virtual e caixa juntos, a conta fica em torno de trezentos reais por mês, mais uma porcentagem de cada venda. E o site é um modelo igual ao de milhares de lojas.", "foco": "#tabela" },
        { "v": "a", "t": "Aqui a mensalidade é menor, não tem porcentagem sobre as vendas, o Pix cai direto, e o site é da Onda, de mais ninguém.", "foco": "#tabela" },
        { "v": "b", "t": "E tem uma pessoa da região que conhece a loja, atende no zap e ajusta o que precisar. Sistema pronto tem chamado e fila.", "foco": "#justo" }
      ]
    },
    {
      "id": "investimento",
      "aba": "investimento",
      "titulo": "Investimento",
      "chamada": "Preço de cliente fundador: a Onda é a primeira loja com este sistema.",
      "falas": [
        { "v": "b", "t": "Bora falar de valor. A implantação, que é o sistema completo no ar, com os dados de vocês e treinamento, sai de oito mil e novecentos por cinco mil e quatrocentos reais.", "foco": "#implantacao" },
        { "v": "a", "t": "No Pix à vista, tem cinco por cento de desconto: cinco mil, cento e trinta. Também dá pra pagar no débito, no crédito em até três vezes sem acréscimo, ou em até dez vezes, ou com entrada e parcelas.", "foco": "#formas" },
        { "v": "b", "t": "Depois, a mensalidade é de cento e quarenta e nove reais, e o primeiro mês é grátis. Ela cobre hospedagem, banco de dados, domínio, cópia de segurança, suporte e duas horas de ajustes por mês.", "foco": "#mensalidade" },
        { "v": "a", "t": "E se o valor ou a forma não couber agora, faz a contraproposta. A gente acerta até ficar bom pros dois.", "foco": "#contra" }
      ]
    },
    {
      "id": "passos",
      "aba": "próximos passos",
      "titulo": "Do sim ao site no ar: 7 dias",
      "chamada": "A demonstração já está pronta. Falta só colocar os dados de verdade da loja e ligar tudo.",
      "falas": [
        { "v": "a", "t": "E o prazo? A demonstração já tá pronta. Depois do aceite e com os dados de vocês, o site e o Balcão ficam no ar em até sete dias.", "foco": "#linha" },
        { "v": "b", "t": "Precisamos da chave Pix, endereço e horário, os preços das peças e escolher o domínio. Aí tem uma hora de treinamento na loja, e trinta dias de ajustes finos sem custo.", "foco": "#linha" },
        { "v": "a", "t": "Bora colocar a Onda no ar?", "foco": "#aceite" }
      ]
    }
  ],
  "video": [
    { "cena": "abertura", "falas": [
      { "v": "a", "t": "Essa é a Onda do Estilo, em Carlos Barbosa. Streetwear de verdade, da parede pintada ao tênis na prateleira." },
      { "v": "b", "t": "E agora a loja ganha um site e um sistema com a mesma pegada. Bora ver?" } ] },
    { "cena": "site", "falas": [
      { "v": "a", "t": "O site abre com o letreiro da parede da loja. O cliente passa o dedo e pinta de spray. Rolando, o drop da semana anda de lado." } ] },
    { "cena": "sacola", "falas": [
      { "v": "b", "t": "Abriu uma peça, escolheu o tamanho, e ela voa pra sacola. O estoque é o mesmo da loja: acabou no balcão, sai do site na hora." } ] },
    { "cena": "pix", "falas": [
      { "v": "a", "t": "No celular, o cliente fecha em três passos. Pix com cinco por cento de desconto, direto na conta da loja e sem taxa. Ou cartão, ou combina no zap." } ] },
    { "cena": "hoje", "falas": [
      { "v": "b", "t": "Do outro lado, o Balcão, o painel de vocês. Vendas do dia, pedidos do site e o que tá acabando, numa tela só." } ] },
    { "cena": "bipar", "falas": [
      { "v": "a", "t": "Pra vender na loja, aponta a câmera pro código de barras. Bip! A peça entra na venda. Com leitor de pistola, funciona igual." } ] },
    { "cena": "cadastro", "falas": [
      { "v": "b", "t": "Chegou mercadoria? Bipa o código, tira as fotos, a grade de tamanhos vem pronta, e o preço vocês digitam num teclado grandão." } ] },
    { "cena": "legenda", "falas": [
      { "v": "a", "t": "A legenda do Instagram, a onda escreve no clima que tu escolher. Não curtiu? Joga o dado. Ou escreve do teu jeito." } ] },
    { "cena": "publicar", "falas": [
      { "v": "b", "t": "Publicou, tá no site, com festa e tudo. E as etiquetas com código de barras saem prontas pra imprimir." } ] },
    { "cena": "fim", "falas": [
      { "v": "a", "t": "Funciona no iPhone, no Android e no computador, sem baixar nada." },
      { "v": "b", "t": "Site com a cara da loja, estoque único e venda vinte e quatro horas. No ar em sete dias. Bora colocar a Onda no ar?" } ] }
  ]
};
