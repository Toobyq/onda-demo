/* ============================================================
   Onda do Estilo — nuvem (Supabase, plano grátis)
   Sem url/chave em config.js = modo demonstração (tudo no aparelho).
   Com a nuvem:
   • SITE: lê a vitrine, faz pedido por criar_pedido (o servidor confere
     preço, estoque e frete) e acompanha por ver_pedido.
   • BALCÃO: computador e celulares da loja entram na mesma conta e
     veem os mesmos dados; pedidos do site entram sozinhos; mudanças
     de status voltam pro cliente; a vitrine é publicada sozinha.
   Fala direto com a API REST do Supabase (sem biblioteca extra).
   Mesmo jeito da Doce Pedaço (já testado no ar).
   ============================================================ */
(() => {
"use strict";
const OE = window.OE;
const N = (window.OE_CONFIG && window.OE_CONFIG.nuvem) || {};
const URL_BASE = String(N.url || "").replace(/\/+$/, "");
const CHAVE = N.chave || "";
const K_SESSAO = "onda:sessao", K_META = "onda:sync", K_MEUS = "onda:meus-pedidos";
const ler = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
const gravar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ligado = !!(URL_BASE && CHAVE);

let sessao = ler(K_SESSAO, null);
let meta = ler(K_META, { versao: 0, pendente: false });
let status = ligado ? "sem-login" : "desligado";
const ouvStatus = new Set();
function mudar(st, det) { status = st; ouvStatus.forEach((f) => f(st, det)); }

/* ---------- autenticação (equipe) ---------- */
async function auth(caminho, corpo) {
  const r = await fetch(`${URL_BASE}/auth/v1/${caminho}`, { method: "POST", headers: { apikey: CHAVE, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(traduzir(j.error_description || j.msg || j.message || j.error || `erro ${r.status}`));
  return j;
}
function traduzir(m) {
  const t = String(m);
  if (/invalid login/i.test(t)) return "e-mail ou senha errados";
  if (/rate limit/i.test(t)) return "muitas tentativas, espera um minuto";
  if (/Failed to fetch/i.test(t)) return "sem internet";
  return t;
}
function guardar(j) { sessao = { token: j.access_token, refresh: j.refresh_token, expira: Date.now() + (j.expires_in || 3600) * 1000 - 60000, usuario: j.user && j.user.id, email: j.user && j.user.email }; gravar(K_SESSAO, sessao); }
async function token() {
  if (!sessao) return null;
  if (Date.now() < sessao.expira) return sessao.token;
  try { guardar(await auth("token?grant_type=refresh_token", { refresh_token: sessao.refresh })); return sessao.token; }
  catch (e) { if (navigator.onLine) { sessao = null; gravar(K_SESSAO, null); mudar("sem-login"); } throw e; }
}

/* ---------- API ---------- */
async function rest(metodo, caminho, corpo, extra = {}, comLogin = true) {
  const t = comLogin ? await token() : null;
  if (comLogin && !t) throw new Error("sem login");
  const r = await fetch(`${URL_BASE}/rest/v1/${caminho}`, {
    method: metodo, body: corpo === undefined ? undefined : JSON.stringify(corpo),
    headers: { apikey: CHAVE, Authorization: `Bearer ${t || CHAVE}`, "Content-Type": "application/json", Prefer: "return=representation", ...extra }
  });
  const txt = await r.text();
  if (!r.ok) { let m = txt; try { m = JSON.parse(txt).message || txt; } catch {} throw new Error(m.slice(0, 200)); }
  return txt ? JSON.parse(txt) : null;
}
const rpc = (fn, args, comLogin = false) => rest("POST", "rpc/" + fn, args, {}, comLogin);

/* ============================================================
   SITE
   ============================================================ */
function aplicarVitrine(v) {
  if (!v) return;
  const e = OE.dados.get();
  const novo = { ...e, demo: false, config: Object.assign({}, window.OE_CONFIG, v.config || {}), produtos: (v.produtos || []).map((p) => ({ ...p, publicado: true })), looks: v.looks || [], pedidos: [], clientes: [], movimentos: [], avisos: [] };
  OE.dados.substituir(novo, "nuvem");
}
async function buscarVitrine() {
  const [l] = await rest("GET", "vitrine?id=eq.1&select=dados,atualizado_em", undefined, {}, false);
  if (l) aplicarVitrine(l.dados);
}
const MSG = { acabou: "uma peça acabou agora há pouco 😕 atualizamos a sacola", whatsapp: "confere o whatsapp com DDD", nome: "coloca teu nome", muitos: "tu já tem pedidos esperando pagamento. paga ou chama no zap 😉", frete: "esse jeito de entrega não atende teu endereço", endereco: "falta o endereço", pagamento: "essa forma de pagamento não está disponível", fechado: "a loja online está fechada agora" };
function erroSite(e) { const k = Object.keys(MSG).find((x) => String(e.message).includes(x)); return new Error(k ? MSG[k] : traduzir(e.message)); }

/* ============================================================
   BALCÃO
   ============================================================ */
// junta quando dois aparelhos mexeram ao mesmo tempo (movimentos de estoque não se perdem)
function mesclar(local, remoto) {
  const r = JSON.parse(JSON.stringify(remoto));
  const quando = (x) => x.alteradoEm || x.em || x.criadoEm || 0;
  const porId = (a = [], b = []) => { const m = new Map(a.map((x) => [x.id, x])); for (const x of b) { const y = m.get(x.id); if (!y || quando(x) > quando(y)) m.set(x.id, x); } return [...m.values()]; };
  // estoque: grade remota + movimentos que só este aparelho fez
  const remMov = new Set((remoto.movimentos || []).map((m) => m.id));
  const meus = (local.movimentos || []).filter((m) => !remMov.has(m.id));
  const prodsLocais = new Map((local.produtos || []).map((p) => [p.id, p]));
  r.produtos = (remoto.produtos || []).map((p) => { const l = prodsLocais.get(p.id); const base = l && quando(l) > quando(p) ? { ...l, grade: JSON.parse(JSON.stringify(p.grade)) } : p; return base; });
  for (const p of local.produtos || []) if (!r.produtos.some((x) => x.id === p.id)) r.produtos.push(p);
  for (const m of meus) { const p = r.produtos.find((x) => x.id === m.produtoId); const g = p && p.grade.find((x) => x.tam === m.tam); if (g && !(p.criadoEm && !remoto.produtos.some((x) => x.id === p.id))) g.qtd = Math.max(0, g.qtd + m.qtd); }
  r.movimentos = [...(remoto.movimentos || []), ...meus].sort((a, b) => a.em - b.em);
  for (const k of ["pedidos", "clientes", "espera", "avisos"]) r[k] = porId(remoto[k], local[k]);
  r.config = { ...remoto.config, ...local.config };
  r.caixa = quando(local.caixa || {}) > quando(remoto.caixa || {}) ? local.caixa : remoto.caixa;
  r.seq = Math.max(local.seq || 0, remoto.seq || 0);
  return r;
}

let rodada = null, deNovo = false, sujo = false, mudancas = 0, timer = null, ultimaVitrine = ler("onda:vitrine-pub", "");
function sincronizar() {
  if (!ligado || !sessao) return Promise.resolve();
  if (rodada) { deNovo = true; return rodada; }
  rodada = (async () => {
    if (!navigator.onLine) return mudar("offline");
    mudar("enviando");
    try {
      for (let t = 0; t < 4; t++) {
        sujo = false;
        const marca = mudancas; // mudança feita no aparelho durante a ida à nuvem não pode se perder
        const [remoto] = await rest("GET", "estado?id=eq.1&select=dados,versao");
        const local = OE.dados.get();
        if (!remoto) { await rest("POST", "estado", { id: 1, dados: local, versao: 1 }); meta = { versao: 1, pendente: mudancas !== marca }; break; }
        if (remoto.versao > meta.versao) {
          if (!meta.pendente) { meta = { versao: remoto.versao, pendente: false }; OE.dados.substituir(remoto.dados, "nuvem"); break; }
          const novo = mesclar(local, remoto.dados);
          const r = await rest("PATCH", `estado?id=eq.1&versao=eq.${remoto.versao}`, { dados: novo, versao: remoto.versao + 1, atualizado_em: new Date().toISOString() });
          if (!r.length) continue;
          const mexeuAqui = mudancas !== marca;
          meta = { versao: remoto.versao + 1, pendente: mexeuAqui };
          OE.dados.substituir(mexeuAqui ? mesclar(OE.dados.get(), novo) : novo, "nuvem"); break;
        }
        if (meta.pendente) {
          const r = await rest("PATCH", `estado?id=eq.1&versao=eq.${meta.versao}`, { dados: local, versao: meta.versao + 1, atualizado_em: new Date().toISOString() });
          if (!r.length) { meta.versao = -1; continue; } // outro aparelho gravou antes: na próxima volta, mescla
          meta = { versao: meta.versao + 1, pendente: mudancas !== marca };
        }
        break;
      }
      gravar(K_META, meta);
      let mexeu = false;
      try { mexeu = (await subirFotos()) | (await trazerDoSite()) | (await atualizarStatusDaNuvem()); await mandarStatus(); await publicarVitrine(); }
      catch (e) { console.warn("[site]", e); }
      if (mexeu) { OE.dados.salvar(); } // vira pendente e sobe na próxima volta
      if (sujo || meta.pendente) { clearTimeout(timer); timer = setTimeout(sincronizar, 1500); }
      mudar(meta.pendente ? "enviando" : "ok");
    } catch (e) { console.warn("[sync]", e); mudar(navigator.onLine ? "erro" : "offline", e.message); }
  })().finally(() => { rodada = null; if (deNovo) { deNovo = false; sincronizar(); } });
  return rodada;
}

/* pedidos e "avisa quando chegar" que entraram pelo site */
async function trazerDoSite() {
  let mexeu = false;
  const novos = await rest("GET", "pedidos_site?importado=eq.false&order=criado_em.asc&select=*");
  if (novos.length) {
    novos.forEach((row) => { if (OE.pedidos.importarSite(row)) mexeu = true; });
    await rest("PATCH", `pedidos_site?id=in.(${novos.map((r) => r.id).join(",")})`, { importado: true }, { Prefer: "return=minimal" });
  }
  const fila = await rest("GET", "espera_site?importado=eq.false&select=*");
  if (fila.length) {
    fila.forEach((w) => { OE.dados.get().espera.push({ id: "w" + w.id.slice(0, 8), produtoId: w.produto_id, tam: w.tam, nome: w.nome, whatsapp: w.whatsapp, em: Date.parse(w.criado_em), avisado: false }); });
    await rest("PATCH", `espera_site?id=in.(${fila.map((r) => r.id).join(",")})`, { importado: true }, { Prefer: "return=minimal" });
    mexeu = true;
  }
  return mexeu;
}
/* o que mudou lá (Mercado Pago confirmou, pix venceu) */
async function atualizarStatusDaNuvem() {
  const abertos = OE.dados.get().pedidos.filter((p) => p.nuvemId && (p.status === "novo" || p.status === "pago"));
  if (!abertos.length) return false;
  const rows = await rest("GET", `pedidos_site?id=in.(${abertos.map((p) => p.nuvemId).join(",")})&select=id,status,pagamento,historico`);
  let mexeu = false;
  for (const row of rows) {
    const p = abertos.find((x) => x.nuvemId === row.id);
    if (row.status === "cancelado" && p.status !== "cancelado") { OE.pedidos.cancelar(p, "automático", (row.historico.at(-1) || {}).motivo || "cancelado no site"); p._enviado = assinatura(p); mexeu = true; }
    else if (row.pagamento && row.pagamento.status === "pago" && p.pagamento.status !== "pago") {
      p.pagamento = { ...p.pagamento, ...row.pagamento }; OE.pedidos.marcarPago(p, "mercado pago", true); p._enviado = assinatura(p); mexeu = true;
      OE.auto && OE.auto.notificar && OE.auto.notificar({ tipo: "pedido", chave: "mp-" + p.id, titulo: `#${p.numero} pago ✔`, texto: `${p.cliente.nome} pagou ${OE.fmt.dinheiro(p.total)} no ${p.pagamento.forma}. bora separar!` });
    }
  }
  return mexeu;
}
/* o que a loja mudou aqui volta pro cliente ver */
const assinatura = (p) => [p.status, p.rastreio, p.pagamento.status, p.historico.length].join("|");
async function mandarStatus() {
  for (const p of OE.dados.get().pedidos.filter((x) => x.nuvemId && x._enviado !== assinatura(x) && x.historico.length > 1)) {
    await rest("PATCH", `pedidos_site?id=eq.${p.nuvemId}`, { status: p.status, rastreio: p.rastreio || "", pagamento: p.pagamento, historico: p.historico, atualizado_em: new Date().toISOString() }, { Prefer: "return=minimal" });
    p._enviado = assinatura(p);
  }
}
/* fotos tiradas no celular sobem pro armazenamento e viram link */
async function subirFotos() {
  let mexeu = false;
  for (const p of OE.dados.get().produtos) for (let i = 0; i < (p.fotos || []).length; i++) {
    const f = p.fotos[i]; if (!f.startsWith("data:")) continue;
    const blob = await (await fetch(f)).blob();
    const nome = `${p.id}-${Date.now().toString(36)}${i}.webp`;
    const r = await fetch(`${URL_BASE}/storage/v1/object/fotos/${encodeURIComponent(nome)}`, { method: "POST", headers: { apikey: CHAVE, Authorization: `Bearer ${await token()}`, "Content-Type": blob.type, "x-upsert": "true", "cache-control": "31536000" }, body: blob });
    if (!r.ok) throw new Error("foto: " + r.status);
    p.fotos[i] = `${URL_BASE}/storage/v1/object/public/fotos/${encodeURIComponent(nome)}`; mexeu = true;
  }
  return mexeu;
}
/* o site só recebe o que é público: sem custo, sem clientes, sem PIN */
function montarVitrine() {
  const e = OE.dados.get(); const c = e.config;
  const loja = {}; ["nome", "frase", "selo", "instagram", "whatsapp", "grupoWhatsapp", "cidade", "uf", "endereco", "horario", "pixValidadeMin", "marcas", "categorias", "frete", "cartao"].forEach((k) => (loja[k] = c[k]));
  loja.pix = { chave: c.pix.chave, nome: c.pix.nome, cidade: c.pix.cidade, descontoPct: c.pix.descontoPct };
  return {
    config: loja, looks: e.looks || [],
    produtos: e.produtos.filter((p) => p.publicado && !(p.fotos || []).some((f) => f.startsWith("data:"))).map((p) => ({ id: p.id, cod: p.cod, nome: p.nome, marca: p.marca, categoria: p.categoria, preco: p.preco, precoDe: p.precoDe || 0, descricao: OE.legenda ? OE.legenda.doSite(p) : p.descricao || "", fotos: p.fotos || [], grade: p.grade.map((g) => ({ tam: g.tam, qtd: Math.max(0, g.qtd) })), novo: !!p.novo, destaque: !!p.destaque, criadoEm: p.criadoEm || 0 }))
  };
}
async function publicarVitrine() {
  const v = montarVitrine(); const j = JSON.stringify(v);
  if (j === ultimaVitrine) return;
  await rpc("publicar_vitrine", { d: v }, true);
  ultimaVitrine = j; gravar("onda:vitrine-pub", j);
}

/* ============================================================
   interface
   ============================================================ */
OE.sync = {
  ligado,
  status: () => status, aoMudarStatus: (f) => ouvStatus.add(f),
  logado: () => !!sessao, email: () => sessao && sessao.email,

  /* ---- site ---- */
  iniciarSite() {
    if (!ligado) return;
    buscarVitrine().catch((e) => console.warn("[vitrine]", e));
    setInterval(() => document.visibilityState === "visible" && buscarVitrine().catch(() => {}), 60000);
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && buscarVitrine().catch(() => {}));
  },
  async criarPedido(d) {
    try {
      const r = await rpc("criar_pedido", { p: d });
      const meus = ler(K_MEUS, []); meus.unshift({ id: r.id, token: r.token, numero: r.numero }); gravar(K_MEUS, meus.slice(0, 20));
      buscarVitrine().catch(() => {});
      return r;
    } catch (e) { buscarVitrine().catch(() => {}); throw erroSite(e); }
  },
  async verPedido(id, tk) {
    const meu = ler(K_MEUS, []).find((x) => x.id === id);
    const tok = tk || (meu && meu.token);
    if (!tok) return null;
    if (tk && !meu) { const meus = ler(K_MEUS, []); meus.unshift({ id, token: tk }); gravar(K_MEUS, meus.slice(0, 20)); }
    return rpc("ver_pedido", { pid: id, ptoken: tok });
  },
  async pagar(id) {
    const meu = ler(K_MEUS, []).find((x) => x.id === id); if (!meu) throw new Error("pedido não encontrado neste aparelho");
    const r = await fetch(`${URL_BASE}/functions/v1/pagar`, { method: "POST", headers: { apikey: CHAVE, Authorization: `Bearer ${CHAVE}`, "Content-Type": "application/json" }, body: JSON.stringify({ id, token: meu.token }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.url) throw new Error(j.erro || "o pagamento online não respondeu");
    location.href = j.url;
  },
  entrarEspera: (d) => rpc("entrar_espera", { p: d }).catch((e) => { throw erroSite(e); }),

  /* ---- Balcão ---- */
  async entrar(email, senha) {
    guardar(await auth("token?grant_type=password", { email, password: senha }));
    const eq = await rest("GET", `equipe?usuario=eq.${sessao.usuario}&select=nome`);
    if (!eq.length) { OE.sync.sair(); throw new Error("essa conta ainda não foi liberada na equipe da loja"); }
    meta = { versao: 0, pendente: false }; gravar(K_META, meta);
    const [remoto] = await rest("GET", "estado?id=eq.1&select=dados,versao");
    if (remoto) { meta.versao = remoto.versao; gravar(K_META, meta); OE.dados.substituir(remoto.dados, "nuvem"); }
    else { // primeira vez: sobe o que está neste aparelho (sem clientes e vendas inventados; produtos e fotos ficam, com estoque zerado)
      const e = OE.dados.get(); if (e.demo) { gravar("onda:antes-da-nuvem", e); OE.dados.comecarDeVerdade(); }
      meta.pendente = true; gravar(K_META, meta);
    }
    OE.sync.iniciarBalcao(); return true;
  },
  sair() { sessao = null; gravar(K_SESSAO, null); meta = { versao: 0, pendente: false }; gravar(K_META, meta); mudar("sem-login"); },
  _ouvindo: false,
  iniciarBalcao() {
    if (!ligado || !sessao) return;
    sincronizar();
    if (this._ouvindo) return; this._ouvindo = true;
    OE.dados.aoMudar((origem) => { if (origem !== "local") return; mudancas++; meta.pendente = true; sujo = true; gravar(K_META, meta); clearTimeout(timer); timer = setTimeout(sincronizar, 1200); });
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && sincronizar());
    addEventListener("online", sincronizar); addEventListener("offline", () => mudar("offline"));
    setInterval(() => document.visibilityState === "visible" && sincronizar(), 15000); // pedido novo do site aparece em até 15 s
  },
  agora: sincronizar,
  _mesclar: mesclar, _montarVitrine: montarVitrine
};
})();
