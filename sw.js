/* Onda do Estilo — service worker: site e Balcão abrem sem internet.
   Internet primeiro (sempre a versão mais nova); sem conexão, usa a cópia guardada.
   Mudou algum arquivo? Suba a VERSAO para os aparelhos pegarem a nova. */
const VERSAO = "onda-v2.1";
const ARQUIVOS = ["./", "index.html", "painel.html", "manifest-loja.webmanifest", "manifest-balcao.webmanifest",
  "assets/css/base.css", "assets/css/loja.css", "assets/css/painel.css",
  "assets/js/config.js", "assets/js/demo.js", "assets/js/dados.js", "assets/js/automacoes.js", "assets/js/ui.js", "assets/js/vendor/qrcode.js",
  "assets/js/sync.js", "assets/js/loja.js", "assets/js/movimento.js", "assets/js/painel.js", "assets/js/painel-vender.js", "assets/js/painel-gestao.js",
  "assets/js/leitor.js", "assets/js/painel-cadastro.js", "assets/js/vendor/barcode-detector.js", "assets/js/vendor/zxing_reader.wasm",
  "assets/icones/loja-192.png", "assets/icones/balcao-192.png", "assets/icones/loja-32.png",
  "assets/fotos/bermuda-jeans.webp","assets/fotos/bone-chronic.webp","assets/fotos/calca-preta.webp","assets/fotos/carteira-chronic.webp","assets/fotos/classico-brasileiro.webp","assets/fotos/compton.webp","assets/fotos/fivepanel-lrg.webp","assets/fotos/hocks-bold.webp","assets/fotos/hocks-concorde-2.webp","assets/fotos/hocks-concorde.webp","assets/fotos/hocks-flat.webp","assets/fotos/jovem-talento.webp","assets/fotos/kit-wats.webp","assets/fotos/look-baggy.webp","assets/fotos/look-chronic.webp","assets/fotos/look-roxo.webp","assets/fotos/look-ruinas.webp","assets/fotos/look-vermelho.webp","assets/fotos/punc-resort.webp","assets/fotos/slide-acolchoado.webp","assets/fotos/slide-faixa.webp","assets/fotos/wats-mix.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const local = url.origin === location.origin;
  const fonte = url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
  if (!local && !fonte) return; // nuvem, CEP e pagamento sempre direto na rede
  e.respondWith(caches.open(VERSAO).then((c) =>
    fetch(e.request, local ? { cache: "no-cache" } : undefined)
      .then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => c.match(e.request, { ignoreSearch: local }))
  ));
});
/* Avisos vindos da nuvem (Web Push): pedido novo chega mesmo com o celular bloqueado. */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Onda do Estilo", {
    body: d.corpo || "", icon: "assets/icones/balcao-192.png", badge: "assets/icones/balcao-192.png",
    tag: d.tag || "onda", renotify: true, vibrate: [200, 100, 200], data: { url: d.url || "./painel.html#pedidos" }
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./painel.html#hoje";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    const w = ws.find((c) => c.url.includes("painel.html"));
    if (w) { w.navigate(url).catch(() => {}); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
