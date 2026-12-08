import {
  alimentoDoSnap, alimentoDoUsuario, alimentoPorId, ativos, diaVivo, game, ganchos, ID_AGUA, indice, itensDaRefeicao, perfil, pesoAtual, pesos,
  refeicoesAtivas, regVazio, state, TABS, uso
} from "./estado.js";
import {
  agendarEnvio, apagarTudoNoServidor, atualizarDia, buscarDia, carregar, carregarFila, CFG, configured, errMsg, gravar, pendentes, todosOsItens
} from "./dados.js";
import { avaliarMissoes, avaliarSemana, gramasDe, nutrientesDe, pesoPorImc, REFEICOES, refeicaoDaHora, refeicaoDe, RITMOS, idade } from "./calculos.js";
import { arredQtd, buscar, interpretar, modoTexto, porcaoPara, trocarUnidade, UNIDADES } from "./texto.js";
import { estaPronto, headerHtml, PASSOS, perfilDoDraft, skeleton, viewAuth, viewHoje, viewMissoes, viewPerfil, viewProgresso, viewSetup } from "./telas.js";
import { FECHA_FORA, itemDoPrato, linhaPrato, listaPrato, porcaoSugerida, pratoBusca, resumoPrato, sheetItemCorpo, SHEETS } from "./paineis.js";
import { arred, clamp, clone, dataCurta, esc, fmt1, fmtInt, fmtKg, hojeISO, inicioSemana, lsGet, lsSet, noop, parseNum, plural, rid, rotuloDia, somaDias, validISO } from "./util.js";

const CORES_CONFETE = ["#15724A", "#F2A600", "#6A4CE2", "#E24D8B", "#1C77C9", "#3DBA7C"];
const OFF_URL = "https://world.openfoodfacts.org/api/v2/product/";

/* ---------- Utilidades de tela ---------- */
function setHtml(id, h) { const e = document.getElementById(id); if (e) e.innerHTML = h; }
function inputVal(id) { const e = document.getElementById(id); return e ? e.value : ""; }
function reduzMovimento() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
function toqueFino() { return window.matchMedia && window.matchMedia("(pointer: fine)").matches; }
function tabFromHash() { const h = (location.hash || "").replace("#", ""); return TABS.indexOf(h) !== -1 ? h : "hoje"; }
function toast(msg) {
  if (!msg) return;
  state.toasts.push(msg);
  if (!state.toastTimer) proximoToast();
}
function proximoToast() {
  const el = document.getElementById("toast"), msg = state.toasts.shift();
  if (!msg) { el.hidden = true; el.textContent = ""; state.toastTimer = null; return; }
  el.textContent = msg;
  el.hidden = false;
  el.classList.remove("entra");
  void el.offsetWidth;
  el.classList.add("entra");
  state.toastTimer = setTimeout(proximoToast, state.toasts.length ? 2000 : 2800);
}
function arm(b, texto) {
  if (b.getAttribute("data-armed") === "1") return true;
  b.setAttribute("data-armed", "1");
  b.setAttribute("data-old", b.textContent);
  b.textContent = texto || "Toque de novo para confirmar";
  setTimeout(disarm.bind(null, b), 3500);
  return false;
}
function disarm(b) { if (b.isConnected && b.getAttribute("data-armed") === "1") { b.removeAttribute("data-armed"); b.textContent = b.getAttribute("data-old"); } }

/* ---------- Animação: comida voando para o prato, confete ---------- */
function voar(emoji, r1, atraso) {
  const alvo = document.getElementById("miniPrato");
  if (!alvo || !r1 || reduzMovimento()) { pularPrato(); return; }
  const r2 = alvo.getBoundingClientRect();
  const g = document.createElement("span");
  g.className = "fantasma";
  g.textContent = emoji;
  g.style.left = (r1.left + r1.width / 2 - 20) + "px";
  g.style.top = (r1.top + r1.height / 2 - 20) + "px";
  document.getElementById("fx").appendChild(g);
  const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2);
  const anim = g.animate([
    { transform: "translate(0,0) scale(1)", opacity: 1 },
    { transform: "translate(" + (dx * 0.55).toFixed(1) + "px," + (dy * 0.55 - 80).toFixed(1) + "px) scale(1.3)", opacity: 1, offset: 0.55 },
    { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.4)", opacity: 0.2 }
  ], { duration: 640, delay: atraso || 0, easing: "cubic-bezier(.45,0,.55,1)", fill: "backwards" });
  anim.onfinish = pousou;
}
function pousou(ev) {
  const el = ev.target && ev.target.effect ? ev.target.effect.target : null;
  if (el) el.remove();
  pularPrato();
}
function pularPrato() {
  const p = document.getElementById("miniPrato");
  if (!p) return;
  p.classList.remove("pulo");
  void p.offsetWidth;
  p.classList.add("pulo");
}
function confete() {
  if (reduzMovimento()) return;
  const fx = document.getElementById("fx");
  for (let i = 0; i < 28; i += 1) {
    const c = document.createElement("i");
    c.className = "confete";
    c.style.background = CORES_CONFETE[i % CORES_CONFETE.length];
    c.style.left = (50 + (Math.random() - 0.5) * 24) + "vw";
    fx.appendChild(c);
    const dx = (Math.random() - 0.5) * 360, dy = -160 - Math.random() * 240, rot = Math.random() * 720 - 360;
    const a = c.animate([
      { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
      { transform: "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) rotate(" + (rot / 2).toFixed(0) + "deg)", opacity: 1, offset: 0.45 },
      { transform: "translate(" + (dx * 1.25).toFixed(0) + "px," + (dy + 560).toFixed(0) + "px) rotate(" + rot.toFixed(0) + "deg)", opacity: 0 }
    ], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(.2,.6,.4,1)" });
    a.onfinish = sumir;
  }
}
function sumir(ev) { const el = ev.target && ev.target.effect ? ev.target.effect.target : null; if (el) el.remove(); }
function limparNovo() { state.pratoNovo = false; }

/* ---------- Celebração: missões, desafios, conquistas e nível ---------- */
function diasComHoje() {
  const dias = {}, hoje = hojeISO();
  for (const iso of Object.keys(state.reg.dia)) dias[iso] = state.reg.dia[iso];
  dias[hoje] = diaVivo(hoje);
  return dias;
}
function fotoGame() {
  if (!perfil()) return null;
  const g = game(), ok = {}, conq = {}, des = {};
  for (const r of avaliarMissoes(diaVivo(hojeISO()))) if (r.ok) ok[r.id] = r;
  for (const c of g.conquistas) if (c.ok) conq[c.id] = 1;
  for (const r of avaliarSemana(diasComHoje(), pesos(), inicioSemana(hojeISO()))) if (r.ok) des[r.id] = r;
  return { nivel: g.nivel.nivel, titulo: g.nivel.titulo, ok: ok, conq: conq, des: des };
}
function celebrar(antes) {
  if (!antes) return;
  const depois = fotoGame();
  if (!depois) return;
  let festa = false;
  for (const id of Object.keys(depois.ok)) {
    if (antes.ok[id]) continue;
    const r = depois.ok[id];
    toast(r.emoji + " " + r.nome + ": missão cumprida, +" + r.xp + " XP");
    festa = true;
  }
  for (const id of Object.keys(depois.des)) {
    if (antes.des[id]) continue;
    const r = depois.des[id];
    toast(r.emoji + " Desafio da semana: " + r.nome + ", +" + r.xp + " XP");
    festa = true;
  }
  for (const c of game().conquistas) {
    if (!c.ok || antes.conq[c.id]) continue;
    toast(c.emoji + " Conquista desbloqueada: " + c.nome);
    festa = true;
  }
  if (depois.nivel > antes.nivel) { state.sheet = { type: "nivel", nivel: depois.nivel, titulo: depois.titulo }; renderSheet(); festa = true; }
  if (festa) confete();
}

/* ---------- Render ---------- */
function renderHeader() {
  const pronto = estaPronto();
  document.getElementById("top").innerHTML = headerHtml();
  document.getElementById("tabs").hidden = !pronto;
  for (const a of document.querySelectorAll(".tabs a")) {
    if (a.getAttribute("data-tab") === state.tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
  renderSync();
}
function renderSync() {
  const el = document.getElementById("sync"), pend = pendentes();
  let msg = "";
  if (state.uid && state.loaded) {
    if (navigator.onLine === false || state.offline) msg = "Sem internet. " + (pend ? plural(pend, "# alteração espera", "# alterações esperam") + " para subir quando a conexão voltar." : "O que você registrar fica guardado neste aparelho.");
    else if (state.syncErr && pend) msg = "Não deu para enviar " + plural(pend, "# alteração", "# alterações") + " (" + state.syncErr + "). Tentando de novo.";
  }
  el.textContent = msg;
  el.hidden = !msg;
}
function renderView() {
  const view = document.getElementById("view");
  let h;
  if (state.setupErr) h = '<section class="card"><h2>App ainda não configurado</h2><p class="nota">Preencha o arquivo config.js com a URL e a chave publicável do Supabase. Se já preencheu, confira a internet: a biblioteca do Supabase pode não ter carregado.</p></section>';
  else if (!state.authReady) h = skeleton();
  else if (!state.uid) h = viewAuth();
  else if (state.loadErr) h = '<section class="card"><h2>Não deu para abrir seus dados</h2><p class="nota">Confira a internet e tente de novo.</p><p class="hint">' + esc(state.loadErr) + '</p><button class="btn" data-act="recarregar">Tentar de novo</button></section>';
  else if (!state.loaded) h = skeleton();
  else if (state.step !== null) h = viewSetup();
  else if (state.tab === "progresso") h = viewProgresso();
  else if (state.tab === "missoes") h = viewMissoes();
  else if (state.tab === "perfil") h = viewPerfil();
  else h = viewHoje();
  view.innerHTML = h;
  document.body.setAttribute("data-tela", estaPronto() ? state.tab : "fora");
}
function renderSheet() {
  const root = document.getElementById("sheetRoot"), s = state.sheet;
  if (!s || !SHEETS[s.type]) { root.innerHTML = ""; document.body.classList.remove("travado"); return; }
  const inner = SHEETS[s.type]();
  if (!inner) { state.sheet = null; root.innerHTML = ""; document.body.classList.remove("travado"); return; }
  root.innerHTML = '<div class="overlay" id="overlay">' + inner + "</div>";
  document.body.classList.add("travado");
  if (!s.focado) {
    s.focado = true;
    const campo = root.querySelector('input[type="text"]:not([readonly]):not(.qin), input[type="search"]');
    if (campo && (s.type !== "add" || toqueFino())) campo.focus();
    else { const x = root.querySelector(".xbtn, .btn"); if (x) x.focus({ preventScroll: true }); }
  }
}
function renderAll() { renderHeader(); renderView(); renderSheet(); }
function done(msg) { pararCamera(); state.sheet = null; renderSheet(); renderView(); renderHeader(); if (msg) toast(msg); }
function closeSheet() { pararCamera(); state.sheet = null; renderSheet(); }

/* ---------- Sessão ---------- */
function setSession(session) {
  const uid = session && session.user ? session.user.id : null;
  state.email = session && session.user ? session.user.email || "" : "";
  if (uid === state.uid) return;
  state.uid = uid;
  state.reg = regVazio(); state.loaded = false; state.loadErr = null; state.offline = false; state.queue = {}; state.diasBuscados = {};
  state.ver += 1; state.verAli += 1; state.step = null; state.draft = null; state.sheet = null; state.dia = hojeISO(); state.seguirHoje = true;
  if (uid) carregarFila();
  renderAll();
  if (uid) carregar();
}
function onAuth(event, session) {
  if (event === "PASSWORD_RECOVERY") { state.recovery = true; state.authMsg = ""; }
  setSession(session);
  if (state.recovery) renderView();
}
function depoisDeCarregar(origem) {
  if (!perfil()) { if (state.step === null) iniciarWizard(false); }
  else if (state.step !== null && !state.editando) { state.step = null; state.draft = null; }
  renderAll();
  if (origem === "offline") toast("Sem internet: mostrando o que está salvo neste aparelho.");
  agendarEnvio(0);
}
function authError(msg) {
  const m = String(msg || "");
  if (/invalid login credentials/i.test(m)) return "E-mail ou senha incorretos.";
  if (/already registered|already exists/i.test(m)) return "Esse e-mail já tem conta. Use Já tenho conta.";
  if (/at least 6|password should/i.test(m)) return "A senha precisa ter pelo menos 6 caracteres.";
  if (/not confirmed/i.test(m)) return "Confirme seu e-mail antes de entrar. Veja sua caixa de entrada.";
  if (/email rate limit|over_email_send/i.test(m)) return "O app atingiu o limite de e-mails por hora. Tente de novo mais tarde.";
  if (/rate limit|too many/i.test(m)) return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  if (/valid email|invalid email/i.test(m)) return "Esse e-mail não parece válido.";
  return m || "Não deu certo. Tente de novo.";
}
// A conta é criada já confirmada pela função "cadastro" do Supabase, sem depender de e-mail.
async function criarConta(email, pass) {
  let r;
  try {
    r = await fetch(CFG.supabaseUrl + "/functions/v1/cadastro", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey },
      body: JSON.stringify({ email: email, senha: pass })
    });
  } catch (e) { return "Não deu para criar a conta agora. Confira a internet e tente de novo."; }
  if (r.ok) return "";
  let corpo = null;
  try { corpo = await r.json(); } catch (e) { noop(); }
  const cod = corpo && corpo.erro;
  if (cod === "ja_existe") return "Esse e-mail já tem conta. Use Já tenho conta.";
  if (cod === "email_invalido") return "Esse e-mail não parece válido.";
  if (cod === "senha_curta") return "A senha precisa ter entre 6 e 72 caracteres.";
  return "Não deu para criar a conta (" + (cod || "erro " + r.status) + "). Tente de novo.";
}
async function doAuth(form) {
  const email = inputVal("aEmail").trim(), pass = inputVal("aPass"), btn = form.querySelector('button[type="submit"]');
  state.authEmail = email;
  if (!email || pass.length < 6) { state.authMsg = "Preencha o e-mail e uma senha de pelo menos 6 caracteres."; renderView(); return; }
  btn.disabled = true;
  if (state.authMode === "criar") {
    const falha = await criarConta(email, pass);
    if (falha) { state.authMsg = falha; renderView(); return; }
  }
  let r;
  try { r = await state.sb.auth.signInWithPassword({ email: email, password: pass }); } catch (e) { r = { error: e }; }
  if (r.error) { state.authMsg = authError(r.error.message); renderView(); return; }
  state.authMsg = "";
}
function actAuthMode(b) { state.authMode = b.getAttribute("data-v"); state.authMsg = ""; state.authEmail = inputVal("aEmail"); renderView(); }
async function actForgot() {
  const email = inputVal("aEmail").trim();
  if (!email) { state.authMsg = "Digite seu e-mail acima e toque de novo em Esqueci a senha."; renderView(); return; }
  state.authEmail = email;
  const r = await state.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  state.authMsg = r.error ? authError(r.error.message) : "Se esse e-mail tiver conta, chegou um link para criar uma senha nova.";
  renderView();
}
async function doNewPass(form) {
  const pass = inputVal("aPass"), btn = form.querySelector('button[type="submit"]');
  if (pass.length < 6) { state.authMsg = "A senha precisa ter pelo menos 6 caracteres."; renderView(); return; }
  btn.disabled = true;
  const r = await state.sb.auth.updateUser({ password: pass });
  if (r.error) { state.authMsg = authError(r.error.message); renderView(); return; }
  state.recovery = false; state.authMsg = "";
  toast("Senha atualizada");
  renderAll();
}
async function actSair() { state.recovery = false; await state.sb.auth.signOut(); }

/* ---------- Montar o plano ---------- */
function draftNovo() { return { nome: "", sexo: "", nasc: "", altura: "", peso: "", atividade: "leve", objetivo: "perder", ritmo: 0.5, pesoMeta: "", dieta: "equilibrada" }; }
function draftDoPerfil(p) {
  return {
    nome: p.nome || "", sexo: p.sexo, nasc: p.nasc, altura: String(p.altura || ""), peso: String(pesoAtual()).replace(".", ","), atividade: p.atividade,
    objetivo: p.objetivo, ritmo: p.ritmo || 0.5, pesoMeta: p.pesoMeta ? String(p.pesoMeta).replace(".", ",") : "", dieta: p.dieta
  };
}
function iniciarWizard(editar) {
  state.editando = !!editar;
  state.draft = editar ? draftDoPerfil(perfil()) : draftNovo();
  state.step = 0;
  state.wizMsg = "";
}
function validarPasso() {
  const d = state.draft, passo = PASSOS[state.step];
  if (passo === "voce") {
    if (!d.sexo) return "Escolha o sexo biológico: a fórmula de gasto muda entre os dois.";
    if (!validISO(d.nasc)) return "Informe a data de nascimento.";
    const anos = idade(d.nasc, hojeISO());
    if (anos < 18 || anos > 110) return "Os cálculos do app são para adultos, de 18 anos para cima.";
    const alt = parseNum(d.altura);
    if (!(alt >= 120 && alt <= 230)) return "Informe a altura em centímetros, entre 120 e 230.";
    const kg = parseNum(d.peso);
    if (!(kg >= 30 && kg <= 350)) return "Informe o peso em quilos, entre 30 e 350.";
  }
  if (passo === "objetivo" && d.objetivo !== "manter" && String(d.pesoMeta).trim()) {
    const meta = parseNum(d.pesoMeta), kg = parseNum(d.peso);
    if (!(meta >= 30 && meta <= 350)) return "O peso meta precisa estar entre 30 e 350 kg.";
    if (d.objetivo === "perder" && meta >= kg) return "Para perder peso, a meta precisa ser menor que o peso atual.";
    if (d.objetivo === "ganhar" && meta <= kg) return "Para ganhar massa, a meta precisa ser maior que o peso atual.";
    const minimo = Math.ceil(pesoPorImc(18.5, parseNum(d.altura)) * 10) / 10;
    if (d.objetivo === "perder" && meta < minimo) return "Essa meta deixaria o IMC abaixo de 18,5. Escolha pelo menos " + fmtKg(minimo) + ".";
  }
  return "";
}
function actWSet(b) {
  const k = b.getAttribute("data-k"), v = b.getAttribute("data-v"), d = state.draft;
  d[k] = k === "ritmo" ? Number(v) : v;
  if (k === "objetivo" && v !== "manter" && RITMOS[v].indexOf(Number(d.ritmo)) === -1) d.ritmo = v === "ganhar" ? 0.25 : 0.5;
  state.wizMsg = "";
  renderView();
}
function actWSeguir() {
  const erro = validarPasso();
  if (erro) { state.wizMsg = erro; renderView(); return; }
  state.wizMsg = "";
  if (state.step < PASSOS.length - 1) { state.step += 1; renderView(); window.scrollTo(0, 0); return; }
  concluirWizard();
}
function actWVoltar() { if (state.step > 0) { state.step -= 1; state.wizMsg = ""; renderView(); window.scrollTo(0, 0); } }
function actWCancelar() { state.step = null; state.draft = null; state.editando = false; location.hash = "#perfil"; renderAll(); }
function concluirWizard() {
  const d = state.draft, kg = arred(parseNum(d.peso), 1), atual = perfil(), novo = perfilDoDraft(d), hoje = hojeISO();
  const cfg = Object.assign({ id: "perfil", copo: 250, missoes: {}, habitos: [] }, atual ? clone(atual) : {}, novo);
  if (!atual || atual.objetivo !== novo.objetivo || Number(atual.pesoMeta || 0) !== Number(novo.pesoMeta || 0)) { cfg.pesoInicial = kg; cfg.inicio = hoje; }
  gravar("config", cfg);
  const ps = pesos(), ultimo = ps.length ? ps[ps.length - 1] : null;
  if (!ultimo || Math.abs(ultimo.kg - kg) >= 0.05) gravar("peso", Object.assign({}, state.reg.peso[hoje] && !state.reg.peso[hoje].apagado ? state.reg.peso[hoje] : {}, { id: hoje, kg: kg }));
  const editou = state.editando;
  state.step = null; state.draft = null; state.editando = false;
  atualizarDia(hoje);
  state.tab = editou ? "perfil" : "hoje";
  if (location.hash !== "#" + state.tab) history.replaceState(null, "", "#" + state.tab);
  renderAll();
  window.scrollTo(0, 0);
  toast(editou ? "Plano atualizado" : "Plano pronto. Agora é jogar comida no prato!");
}
function actEditarPlano() { iniciarWizard(true); renderAll(); window.scrollTo(0, 0); }

/* ---------- Dias ---------- */
async function irParaDia(iso) {
  const hoje = hojeISO();
  if (iso > hoje) iso = hoje;
  state.dia = iso; state.seguirHoje = iso === hoje;
  renderHeader(); renderView();
  if (state.janela && iso < state.janela && state.diasBuscados[iso] !== true && state.diasBuscados[iso] !== "buscando" && !state.offline) {
    state.diasBuscados[iso] = "buscando";
    const ok = await buscarDia(iso);
    if (!ok) delete state.diasBuscados[iso];
    if (state.dia === iso) { renderView(); renderHeader(); }
  }
}
function actDiaAnt() { irParaDia(somaDias(state.dia, -1)); }
function actDiaProx() { irParaDia(somaDias(state.dia, 1)); }
function actDiaHoje() { irParaDia(hojeISO()); }
function actVerDia(b) { irParaDia(b.getAttribute("data-dia")); if (state.tab !== "hoje") location.hash = "#hoje"; }

/* ---------- Água e hábitos ---------- */
function definirAgua(ml) {
  const antes = fotoGame();
  atualizarDia(state.dia, { agua: Math.max(0, Math.round(ml)) });
  renderView(); renderHeader();
  celebrar(antes);
}
function actAgua(b) { const d = diaVivo(state.dia); definirAgua((d.agua || 0) + Number(b.getAttribute("data-ml"))); }
function actCopo(b) {
  const i = Number(b.getAttribute("data-i")), tam = Number(b.getAttribute("data-tam")), d = diaVivo(state.dia);
  const cheios = Math.floor((d.agua || 0) / tam + 1e-9);
  definirAgua(i === cheios - 1 ? i * tam : (i + 1) * tam);
}
function actHabito(b) {
  const id = b.getAttribute("data-id"), hoje = hojeISO(), d = diaVivo(hoje), hab = Object.assign({}, d.hab || {});
  if (hab[id]) delete hab[id]; else hab[id] = 1;
  const antes = fotoGame();
  atualizarDia(hoje, { hab: hab });
  renderView(); renderHeader();
  celebrar(antes);
}

/* ---------- Jogar no prato ---------- */
function abrirAdd(ref, itens) {
  state.sheet = { type: "add", ref: ref || refeicaoDaHora(new Date().getHours(), refeicoesAtivas()), itens: itens || [], q: "", modo: null, parse: null, res: null, cod: null, novo: null };
  renderSheet();
}
function actAdd(b) { abrirAdd(b.getAttribute("data-ref"), []); }
function sheetAdd() { return state.sheet && state.sheet.type === "add" ? state.sheet : null; }
function atualizarPrato(soResumo) {
  const s = sheetAdd();
  if (!s) return;
  setHtml("pratoResumo", resumoPrato(s));
  if (!soResumo) setHtml("pratoLista", listaPrato(s));
}
function prepararBusca(s) {
  const q = s.q.trim();
  s.parse = null; s.res = null;
  if (!q) return;
  if (modoTexto(q) === "texto") s.parse = interpretar(q, indice(), uso());
  else s.res = buscar(indice(), q, uso(), 12);
}
function atualizarBusca() {
  state.buscaTimer = null;
  const s = sheetAdd();
  if (!s) return;
  prepararBusca(s);
  setHtml("pratoBusca", pratoBusca(s));
}
function juntarNoPrato(it) {
  const s = sheetAdd();
  for (const x of s.itens) {
    if (x.a.id === it.a.id && x.uni === it.uni && x.gpu === it.gpu) { x.qtd = arredQtd(Number(x.qtd) + Number(it.qtd), x.uni); return x; }
  }
  s.itens.push(it);
  return it;
}
function retangulo(el) { return el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; }
function actPor(b) {
  const s = sheetAdd(), a = alimentoPorId(b.getAttribute("data-id"));
  if (!s || !a) return;
  voar(a.emoji || "🍽️", retangulo(b), 0);
  juntarNoPrato(itemDoPrato(a, porcaoSugerida(a), rid()));
  atualizarPrato();
}
function actPorTudo() {
  const s = sheetAdd();
  if (!s || !s.parse) return;
  let n = 0;
  for (let i = 0; i < s.parse.length; i += 1) {
    const x = s.parse[i], a = x.opcoes[x.escolha || 0];
    if (!a) continue;
    voar(a.emoji || "🍽️", retangulo(document.querySelector('[data-pl="' + i + '"]')), n * 110);
    juntarNoPrato(itemDoPrato(a, porcaoPara(a, x.uni, x.qtd), rid()));
    n += 1;
  }
  s.q = "";
  const campo = document.getElementById("qTexto");
  if (campo) campo.value = "";
  atualizarPrato();
  atualizarBusca();
}
function actPorCombo(b) {
  const s = sheetAdd(), c = state.reg.combo[b.getAttribute("data-id")];
  if (!s || !c) return;
  voar(c.emoji || "🍱", retangulo(b), 0);
  for (const it of c.itens || []) {
    const orig = alimentoPorId(it.a.id);
    juntarNoPrato({ k: rid(), a: clone(it.a), porcoes: orig ? orig.porcoes : [[it.uni, it.gpu]], qtd: it.qtd, uni: it.uni, gpu: it.gpu });
  }
  atualizarPrato();
}
function actRepetir(b) {
  const s = sheetAdd();
  if (!s) return;
  const ontem = somaDias(state.dia, -1), itens = itensDaRefeicao(ontem, s.ref);
  if (!itens.length) { toast(rotuloDia(ontem, hojeISO()) + " não teve nada no " + refeicaoDe(s.ref).nome.toLowerCase() + "."); return; }
  voar("🔁", retangulo(b), 0);
  for (const it of itens) {
    const orig = alimentoPorId(it.a.id);
    juntarNoPrato({ k: rid(), a: clone(it.a), porcoes: orig ? orig.porcoes : [[it.uni, it.gpu]], qtd: it.qtd, uni: it.uni, gpu: it.gpu });
  }
  atualizarPrato();
}
function actTirar(b) {
  const s = sheetAdd(), k = b.getAttribute("data-k");
  if (!s) return;
  const resto = [];
  for (const it of s.itens) if (it.k !== k) resto.push(it);
  s.itens = resto;
  atualizarPrato();
}
function alvoQtd(k) {
  const s = state.sheet;
  if (!s) return null;
  if (k === "item" && s.type === "item") return { it: s.it, porcoes: s.a.porcoes };
  if (s.type !== "add") return null;
  for (const it of s.itens) if (it.k === k) return { it: it, porcoes: it.porcoes };
  return null;
}
function passoQtd(it) { return it.uni === "g" || it.uni === "ml" ? (it.qtd >= 200 ? 25 : 10) : it.qtd < 1 ? 0.25 : 0.5; }
function mudarQtd(k, sinal) {
  const alvo = alvoQtd(k);
  if (!alvo) return;
  const it = alvo.it, passo = passoQtd(it), minimo = it.uni === "g" || it.uni === "ml" ? 5 : 0.25;
  it.qtd = arredQtd(Math.max(minimo, Number(it.qtd) + sinal * passo), it.uni);
  if (k === "item") renderSheet(); else atualizarPrato();
}
function actQMais(b) { mudarQtd(b.getAttribute("data-k"), 1); }
function actQMenos(b) { mudarQtd(b.getAttribute("data-k"), -1); }
function onQtdDigitada(t) {
  const k = t.getAttribute("data-q"), alvo = alvoQtd(k), v = parseNum(t.value);
  if (!alvo || !(v > 0) || v > 100000) return;
  alvo.it.qtd = v;
  if (k === "item") { setHtml("itCorpo", sheetItemCorpo(state.sheet)); return; }
  const span = document.getElementById("npk-" + k);
  if (span) span.textContent = linhaPrato(alvo.it);
  atualizarPrato(true);
}
function onUnidade(t) {
  const k = t.getAttribute("data-u"), alvo = alvoQtd(k), uni = t.value;
  if (!alvo || !UNIDADES[uni]) return;
  Object.assign(alvo.it, trocarUnidade({ porcoes: alvo.porcoes }, alvo.it, uni));
  if (k === "item") renderSheet(); else atualizarPrato();
}
function actAddRef(b) {
  const s = sheetAdd();
  if (!s) return;
  s.ref = b.getAttribute("data-v");
  for (const x of b.parentNode.children) x.setAttribute("aria-pressed", String(x === b));
  atualizarPrato(true);
  if (!s.q.trim() && !s.modo) setHtml("pratoBusca", pratoBusca(s));
}
function actJogar() {
  const s = sheetAdd();
  if (!s || !s.itens.length) return;
  const antes = fotoGame(), iso = state.dia, agora = Date.now();
  let agua = 0, n = 0;
  for (const it of s.itens) {
    if (it.a.id === ID_AGUA) { agua += gramasDe(it); continue; }
    gravar("item", { id: rid(), dia: iso, ref: s.ref, a: it.a, qtd: it.qtd, uni: it.uni, gpu: it.gpu, t: agora + n });
    n += 1;
  }
  const salvo = state.reg.dia[iso];
  atualizarDia(iso, agua ? { agua: ((salvo && salvo.agua) || 0) + Math.round(agua) } : null);
  const ref = refeicaoDe(s.ref).nome.toLowerCase();
  pararCamera();
  state.sheet = null;
  state.pratoNovo = true;
  if (state.tab !== "hoje") { state.tab = "hoje"; history.replaceState(null, "", "#hoje"); }
  renderAll();
  setTimeout(limparNovo, 900);
  const partes = [];
  if (n) partes.push(plural(n, "# item", "# itens") + " no " + ref);
  if (agua) partes.push(fmtInt(agua) + " ml de água");
  toast(partes.join(" e "));
  celebrar(antes);
}
function actModo(b) {
  const s = sheetAdd();
  if (!s) return;
  const v = b.getAttribute("data-v") || null;
  if (v !== "codigo") pararCamera();
  if (v === "novo") s.novo = { nome: b.getAttribute("data-nome") || (s.res ? s.q.trim() : ""), base: "100", uni: "porcao" };
  if (v === "codigo") s.cod = null;
  s.modo = v;
  if (!v) prepararBusca(s);
  setHtml("pratoBusca", pratoBusca(s));
  const box = document.getElementById("pratoBusca");
  const campo = box ? box.querySelector('input[type="text"]') : null;
  if (campo && toqueFino()) campo.focus();
  if (box && v) box.scrollIntoView({ block: "nearest", behavior: reduzMovimento() ? "auto" : "smooth" });
}
function lerCamposAlimento() {
  return {
    nome: inputVal("fNome").trim(), porcao: inputVal("fPorcao"), uni: inputVal("fUni") || "porcao", kcal: inputVal("fKcal"), p: inputVal("fP"), c: inputVal("fC"),
    g: inputVal("fG"), f: inputVal("fF"), na: inputVal("fNa")
  };
}
function actFBase(b) {
  const s = state.sheet;
  if (!s || !s.novo) return;
  Object.assign(s.novo, lerCamposAlimento(), { base: b.getAttribute("data-v") });
  if (s.type === "add") setHtml("pratoBusca", pratoBusca(s)); else renderSheet();
}
// Lê o formulário de alimento e devolve os valores por 100 g, ou uma mensagem de erro.
function validarAlimento(v, base) {
  if (!v.nome) return { erro: "Dê um nome ao alimento." };
  const porcao = parseNum(v.porcao);
  if (base === "porcao" && !(porcao > 0 && porcao <= 2000)) return { erro: "Informe quantos gramas tem a porção." };
  const kcal = parseNum(v.kcal);
  if (!(kcal >= 0)) return { erro: "Informe as calorias." };
  const fator = base === "porcao" ? 100 / porcao : 1;
  const num = { kcal: kcal * fator, p: (parseNum(v.p) || 0) * fator, c: (parseNum(v.c) || 0) * fator, g: (parseNum(v.g) || 0) * fator, f: (parseNum(v.f) || 0) * fator, na: (parseNum(v.na) || 0) * fator };
  if (num.kcal > 950) return { erro: "Confira as calorias: passa de 900 kcal em 100 g, o que não existe." };
  if (num.p + num.c + num.g > 105) return { erro: "Confira os nutrientes: a soma passa de 100 g em 100 g de alimento." };
  const porcoes = porcao > 0 ? v.uni + ":" + arred(porcao, 1) : "porcao:100";
  return { nome: v.nome.slice(0, 60), kcal: Math.round(num.kcal), p: arred(num.p, 1), c: arred(num.c, 1), g: arred(num.g, 1), f: arred(num.f, 1), na: Math.round(num.na), porcoes: porcoes };
}
function salvarAlimentoNovo(dados, extra) {
  const rec = Object.assign({ id: "u_" + rid(), emoji: "🍽️", cat: 11 }, dados, extra || {});
  gravar("alimento", rec);
  return alimentoPorId(rec.id) || alimentoDoUsuario(rec);
}
function submitNovoAli(form) {
  const s = sheetAdd();
  if (!s) return;
  const v = validarAlimento(lerCamposAlimento(), s.novo ? s.novo.base : "100");
  if (v.erro) { toast(v.erro); return; }
  const a = salvarAlimentoNovo(v, { cod: (s.novo && s.novo.cod) || "", marca: (s.novo && s.novo.marca) || "" });
  voar("🍽️", retangulo(form.querySelector('button[type="submit"]')), 0);
  juntarNoPrato(itemDoPrato(a, porcaoPara(a, null, null), rid()));
  s.modo = null; s.novo = null; s.q = "";
  const campo = document.getElementById("qTexto");
  if (campo) campo.value = "";
  atualizarPrato();
  atualizarBusca();
  toast("Alimento salvo em Meus alimentos");
}
function submitRapido(form) {
  const s = sheetAdd();
  if (!s) return;
  const kcal = parseNum(inputVal("rKcal"));
  if (!(kcal > 0 && kcal < 10000)) { toast("Informe as calorias."); return; }
  const nome = inputVal("rNome").trim() || "Lançamento rápido";
  const a = { id: "rapido", n: nome.slice(0, 60), e: "⚡", cat: 12, k: kcal, p: parseNum(inputVal("rP")) || 0, c: parseNum(inputVal("rC")) || 0, g: parseNum(inputVal("rG")) || 0, f: 0, na: 0, fv: 0 };
  voar("⚡", retangulo(form.querySelector('button[type="submit"]')), 0);
  s.itens.push({ k: rid(), a: a, porcoes: [["porcao", 100]], qtd: 1, uni: "porcao", gpu: 100 });
  s.modo = null;
  prepararBusca(s);
  atualizarPrato();
  setHtml("pratoBusca", pratoBusca(s));
}
function submitSalvarCombo() {
  const s = sheetAdd();
  if (!s || !s.itens.length) return;
  const nome = inputVal("sNome").trim();
  if (!nome) { toast("Dê um nome à refeição."); return; }
  const antes = fotoGame(), itens = [];
  for (const it of s.itens) itens.push({ a: it.a, qtd: it.qtd, uni: it.uni, gpu: it.gpu });
  gravar("combo", { id: "c_" + rid(), nome: nome.slice(0, 40), emoji: refeicaoDe(s.ref).emoji, ref: s.ref, itens: itens });
  s.modo = null;
  setHtml("pratoBusca", pratoBusca(s));
  toast("Refeição salva");
  celebrar(antes);
}

/* ---------- Código de barras (câmera onde o navegador deixa, números em qualquer um) ---------- */
function pararCamera() {
  state.scan.ativo = false;
  if (state.scan.stream) for (const t of state.scan.stream.getTracks()) t.stop();
  state.scan.stream = null;
}
async function ligarCamera() {
  const s = sheetAdd();
  if (!s) return;
  try { state.scan.detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] }); } catch (e) {
    s.cod = { estado: "camera", msg: "Este navegador não lê códigos pela câmera. Digite os números." };
    setHtml("pratoBusca", pratoBusca(s));
    return;
  }
  try { state.scan.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); } catch (e) {
    s.cod = { estado: "camera", msg: "Sem acesso à câmera. Libere a câmera para este site ou digite os números." };
    setHtml("pratoBusca", pratoBusca(s));
    return;
  }
  if (state.sheet !== s || s.modo !== "codigo") { pararCamera(); return; }
  state.scan.ativo = true;
  s.cod = null;
  setHtml("pratoBusca", pratoBusca(s));
  const v = document.getElementById("scanVideo");
  if (!v) { pararCamera(); return; }
  v.srcObject = state.scan.stream;
  try { await v.play(); } catch (e) { noop(); }
  requestAnimationFrame(lerQuadro);
}
function lerQuadro(ts) {
  if (!state.scan.ativo) return;
  const v = document.getElementById("scanVideo");
  if (v && !state.scan.ocupado && ts - state.scan.ultimo > 280 && v.readyState >= 2) {
    state.scan.ultimo = ts;
    state.scan.ocupado = true;
    state.scan.detector.detect(v).then(onCodigos, onCodigosErro);
  }
  requestAnimationFrame(lerQuadro);
}
function onCodigos(lista) {
  state.scan.ocupado = false;
  if (!state.scan.ativo || !lista || !lista.length) return;
  const num = String(lista[0].rawValue || "").replace(/\D/g, "");
  if (num.length < 8) return;
  pararCamera();
  if (navigator.vibrate) navigator.vibrate(40);
  buscarCodigo(num);
}
function onCodigosErro() { state.scan.ocupado = false; }
function actCamera(b) {
  const s = sheetAdd();
  if (!s) return;
  if (b.getAttribute("data-v") === "parar") { pararCamera(); setHtml("pratoBusca", pratoBusca(s)); return; }
  ligarCamera();
}
function alimentoDoOff(p, num) {
  const n = p.nutriments || {};
  let kcal = Number(n["energy-kcal_100g"]);
  if (!(kcal >= 0) && Number(n.energy_100g) > 0) kcal = Number(n.energy_100g) / 4.184;
  if (!(kcal >= 0)) return null;
  const porcao = Number(p.serving_quantity) || 0;
  return {
    nome: String(p.product_name_pt || p.product_name || "Produto " + num).trim().slice(0, 60), marca: String(p.brands || "").split(",")[0].trim().slice(0, 40), cod: num,
    kcal: Math.round(kcal), p: arred(Number(n.proteins_100g) || 0, 1), c: arred(Number(n.carbohydrates_100g) || 0, 1), g: arred(Number(n.fat_100g) || 0, 1),
    f: arred(Number(n.fiber_100g) || 0, 1), na: Math.round((Number(n.sodium_100g) || 0) * 1000), porcao: porcao > 0 && porcao < 2000 ? Math.round(porcao) : 0
  };
}
async function buscarCodigo(num) {
  const s = sheetAdd();
  if (!s) return;
  s.modo = "codigo";
  for (const r of ativos("alimento")) {
    if (r.cod !== num) continue;
    const a = alimentoPorId(r.id);
    juntarNoPrato(itemDoPrato(a, porcaoPara(a, null, null), rid()));
    s.modo = null; s.cod = null;
    pularPrato();
    atualizarPrato();
    setHtml("pratoBusca", pratoBusca(s));
    toast(a.nome + " foi para o prato");
    return;
  }
  s.cod = { estado: "buscando", num: num };
  setHtml("pratoBusca", pratoBusca(s));
  let j = null;
  try {
    const r = await fetch(OFF_URL + encodeURIComponent(num) + ".json?fields=product_name,product_name_pt,brands,nutriments,serving_quantity");
    if (r.status === 404) j = { status: 0 };
    else if (!r.ok) throw new Error("erro " + r.status);
    else j = await r.json();
  } catch (e) {
    if (state.sheet === s) { s.cod = { estado: "erro", num: num, msg: errMsg(e) }; setHtml("pratoBusca", pratoBusca(s)); }
    return;
  }
  if (state.sheet !== s) return;
  const ali = j && j.status === 1 && j.product ? alimentoDoOff(j.product, num) : null;
  if (!ali && j && j.status === 1 && j.product) {
    s.modo = "novo";
    s.novo = { nome: String(j.product.product_name_pt || j.product.product_name || "").slice(0, 60), cod: num, base: "100", uni: "porcao" };
    toast("Achei o produto, mas sem tabela nutricional. Complete com a embalagem.");
  } else s.cod = ali ? { estado: "achou", num: num, ali: ali } : { estado: "nao", num: num };
  setHtml("pratoBusca", pratoBusca(s));
}
function submitCodigo() {
  const num = inputVal("cNum").replace(/\D/g, "");
  if (num.length < 8 || num.length > 14) { toast("O código tem de 8 a 14 números."); return; }
  pararCamera();
  buscarCodigo(num);
}
function actCodPor(b) {
  const s = sheetAdd();
  if (!s || !s.cod || !s.cod.ali) return;
  const x = s.cod.ali;
  const a = salvarAlimentoNovo({ nome: x.nome, kcal: x.kcal, p: x.p, c: x.c, g: x.g, f: x.f, na: x.na, porcoes: x.porcao ? "porcao:" + x.porcao : "porcao:100" }, { cod: x.cod, marca: x.marca, emoji: "🏷️" });
  voar("🏷️", retangulo(b), 0);
  juntarNoPrato(itemDoPrato(a, porcaoPara(a, null, null), rid()));
  s.modo = null; s.cod = null;
  atualizarPrato();
  setHtml("pratoBusca", pratoBusca(s));
}
function actCodCorrigir() {
  const s = sheetAdd();
  if (!s || !s.cod || !s.cod.ali) return;
  const x = s.cod.ali;
  s.novo = { nome: x.nome, marca: x.marca, cod: x.cod, base: "100", uni: "porcao", porcao: x.porcao || "", kcal: x.kcal, p: x.p, c: x.c, g: x.g, f: x.f, na: x.na };
  s.modo = "novo";
  setHtml("pratoBusca", pratoBusca(s));
}

/* ---------- Item já registrado ---------- */
function actItem(b) {
  const it = state.reg.item[b.getAttribute("data-id")];
  if (!it || it.apagado) return;
  state.sheet = { type: "item", id: it.id, it: { a: it.a, qtd: it.qtd, uni: it.uni, gpu: it.gpu, ref: it.ref }, a: alimentoDoSnap(it.a) };
  renderSheet();
}
function actItemRef(b) {
  const s = state.sheet;
  if (!s || s.type !== "item") return;
  s.it.ref = b.getAttribute("data-v");
  for (const x of b.parentNode.children) x.setAttribute("aria-pressed", String(x === b));
}
function actItemSalvar() {
  const s = state.sheet, orig = s && state.reg.item[s.id];
  if (!orig) { closeSheet(); return; }
  if (!(Number(s.it.qtd) > 0)) { toast("Informe a quantidade."); return; }
  const antes = fotoGame();
  gravar("item", Object.assign({}, orig, { qtd: s.it.qtd, uni: s.it.uni, gpu: s.it.gpu, ref: s.it.ref }));
  atualizarDia(orig.dia);
  done("Item atualizado");
  celebrar(antes);
}
function actItemDel(b) {
  const s = state.sheet, orig = s && state.reg.item[s.id];
  if (!orig || !arm(b, "Toque de novo para apagar")) return;
  gravar("item", Object.assign({}, orig, { apagado: true }));
  atualizarDia(orig.dia);
  done("Item apagado");
}

/* ---------- Peso ---------- */
function actPeso(b) {
  const id = b.getAttribute("data-id"), hoje = hojeISO();
  let p = id ? state.reg.peso[id] : state.reg.peso[hoje];
  if (p && p.apagado) p = null;
  state.sheet = { type: "peso", existe: !!p, dia: p ? p.id : hoje, kg: p ? String(p.kg).replace(".", ",") : "", cintura: p && p.cintura ? String(p.cintura).replace(".", ",") : "" };
  renderSheet();
}
function submitPeso() {
  const s = state.sheet, dia = inputVal("pDia"), kg = parseNum(inputVal("pKg")), cint = parseNum(inputVal("pCint"));
  if (!validISO(dia) || dia > hojeISO()) { toast("Escolha um dia até hoje."); return; }
  if (!(kg >= 25 && kg <= 400)) { toast("Informe o peso em quilos, como 72,5."); return; }
  if (inputVal("pCint").trim() && !(cint >= 40 && cint <= 250)) { toast("A cintura vai em centímetros, entre 40 e 250."); return; }
  const antes = fotoGame();
  const rec = { id: dia, kg: arred(kg, 1) };
  if (cint > 0) rec.cintura = arred(cint, 1);
  gravar("peso", rec);
  atualizarDia(hojeISO());
  done(s.existe ? "Pesagem atualizada" : "Peso registrado: " + fmtKg(rec.kg));
  celebrar(antes);
}
function actPesoDel(b) {
  const s = state.sheet, p = s && state.reg.peso[s.dia];
  if (!p || !arm(b, "Toque de novo para apagar")) return;
  gravar("peso", Object.assign({}, p, { apagado: true }));
  atualizarDia(hojeISO());
  done("Pesagem apagada");
}

/* ---------- Metas, perfil e configurações ---------- */
function salvarPerfil(mudanca) {
  const cfg = Object.assign(clone(perfil()), mudanca);
  gravar("config", cfg);
  atualizarDia(hojeISO());
}
function actMetas() { state.sheet = { type: "metas" }; renderSheet(); }
function submitMetas() {
  const kcal = parseNum(inputVal("mKcal")), p = parseNum(inputVal("mP")), c = parseNum(inputVal("mC")), g = parseNum(inputVal("mG")), agua = parseNum(inputVal("mAgua"));
  if (inputVal("mKcal").trim() && !(kcal >= 800 && kcal <= 6000)) { toast("As calorias precisam ficar entre 800 e 6.000."); return; }
  if (inputVal("mP").trim() && !(p >= 20 && p <= 400)) { toast("A proteína precisa ficar entre 20 e 400 g."); return; }
  if (inputVal("mC").trim() && !(c >= 0 && c <= 900)) { toast("O carboidrato precisa ficar entre 0 e 900 g."); return; }
  if (inputVal("mG").trim() && !(g >= 10 && g <= 300)) { toast("A gordura precisa ficar entre 10 e 300 g."); return; }
  if (inputVal("mAgua").trim() && !(agua >= 500 && agua <= 8000)) { toast("A água precisa ficar entre 500 e 8.000 ml."); return; }
  const manual = {};
  if (kcal > 0) manual.kcal = Math.round(kcal);
  if (p > 0) manual.prot = Math.round(p);
  if (c >= 0 && inputVal("mC").trim()) manual.carb = Math.round(c);
  if (g > 0) manual.gord = Math.round(g);
  salvarPerfil({ manual: Object.keys(manual).length ? manual : null, aguaMeta: agua > 0 ? Math.round(agua) : null });
  done("Metas salvas");
}
function actMetasAuto() { salvarPerfil({ manual: null, aguaMeta: null }); done("Metas de volta ao automático"); }
function onCfg(t) {
  const tipo = t.getAttribute("data-cfg"), id = t.getAttribute("data-id");
  if (tipo === "ref") {
    const atuais = refeicoesAtivas(), lista = [];
    for (const r of REFEICOES) if ((r.id === id && t.checked) || (r.id !== id && atuais.indexOf(r.id) !== -1)) lista.push(r.id);
    if (!lista.length) { t.checked = true; toast("Deixe pelo menos uma refeição ligada."); return; }
    salvarPerfil({ refeicoes: lista });
  } else if (tipo === "missao") {
    const m = Object.assign({}, perfil().missoes || {});
    m[id] = t.checked;
    salvarPerfil({ missoes: m });
  }
  renderHeader();
}
function actCopoTam(b) { salvarPerfil({ copo: Number(b.getAttribute("data-v")) }); renderView(); }
function actHabNovo() { state.sheet = { type: "habito", emoji: "🚶" }; renderSheet(); }
function actHabEmoji(b) {
  state.sheet.emoji = b.getAttribute("data-v");
  for (const x of b.parentNode.children) x.setAttribute("aria-pressed", String(x === b));
}
function submitHabito() {
  const nome = inputVal("hNome").trim();
  if (!nome) { toast("Escreva o hábito."); return; }
  const lista = (perfil().habitos || []).slice();
  if (lista.length >= 8) { toast("Dá para ter até 8 hábitos. Remova um no Perfil."); return; }
  lista.push({ id: "h" + rid().slice(0, 7), nome: nome.slice(0, 40), emoji: state.sheet.emoji || "✅" });
  salvarPerfil({ habitos: lista });
  done("Hábito criado: " + nome);
}
function actHabDel(b) {
  if (!arm(b, "Remover?")) return;
  const id = b.getAttribute("data-id"), lista = [];
  for (const h of perfil().habitos || []) if (h.id !== id) lista.push(h);
  salvarPerfil({ habitos: lista });
  renderView();
}
function actAlimento(b) {
  const r = state.reg.alimento[b.getAttribute("data-id")];
  if (!r || r.apagado) return;
  const a = alimentoDoUsuario(r), p = a.porcoes[0];
  state.sheet = { type: "alimento", id: r.id, novo: { nome: r.nome, marca: r.marca || "", base: "100", uni: p[0] === "g" ? "porcao" : p[0], porcao: p[0] === "g" ? "" : p[1], kcal: r.kcal, p: r.p, c: r.c, g: r.g, f: r.f, na: r.na } };
  renderSheet();
}
function submitEditAli() {
  const s = state.sheet, r = state.reg.alimento[s.id];
  if (!r) { closeSheet(); return; }
  const v = validarAlimento(lerCamposAlimento(), s.novo.base);
  if (v.erro) { toast(v.erro); return; }
  gravar("alimento", Object.assign({}, r, v));
  done("Alimento atualizado");
}
function actAliDel(b) {
  const s = state.sheet, r = s && state.reg.alimento[s.id];
  if (!r || !arm(b, "Toque de novo para apagar")) return;
  gravar("alimento", Object.assign({}, r, { apagado: true }));
  done("Alimento apagado");
}
function actCombo(b) { state.sheet = { type: "combo", id: b.getAttribute("data-id") }; renderSheet(); }
function submitCombo() {
  const s = state.sheet, c = state.reg.combo[s.id], nome = inputVal("cbNome").trim();
  if (!c) { closeSheet(); return; }
  if (!nome) { toast("Dê um nome à refeição."); return; }
  gravar("combo", Object.assign({}, c, { nome: nome.slice(0, 40) }));
  done("Refeição salva");
}
function actComboDel(b) {
  const s = state.sheet, c = s && state.reg.combo[s.id];
  if (!c || !arm(b, "Toque de novo para apagar")) return;
  gravar("combo", Object.assign({}, c, { apagado: true }));
  done("Refeição apagada");
}
function actConq(b) { state.sheet = { type: "conquista", id: b.getAttribute("data-id") }; renderSheet(); }
function aplicarTema() {
  state.tema = lsGet("nm:tema") || "auto";
  const r = document.documentElement;
  if (state.tema === "claro") r.setAttribute("data-theme", "light");
  else if (state.tema === "escuro") r.setAttribute("data-theme", "dark");
  else r.removeAttribute("data-theme");
}
function actTema(b) { lsSet("nm:tema", b.getAttribute("data-v")); aplicarTema(); renderView(); }
function actFaixa(b) { state.faixa = b.getAttribute("data-v"); renderView(); }
function actRecarregar() { state.loadErr = null; renderView(); if (state.uid) carregar(); }

/* ---------- Gráficos: toque mostra o valor ---------- */
function posicionarDica(tip, chart, x, y, w, h) {
  const r = chart.getBoundingClientRect();
  const px = x / w * r.width, py = y / h * r.height;
  tip.hidden = false;
  const tw = tip.offsetWidth;
  tip.style.left = clamp(px - tw / 2, 0, Math.max(0, r.width - tw)) + "px";
  tip.style.top = Math.max(0, py - tip.offsetHeight - 12) + "px";
}
function mostrarPeso(clientX) {
  const pts = state.cache.ptsPeso || [], chart = document.getElementById("chPeso");
  if (!pts.length || !chart) return;
  const svg = chart.querySelector("svg"), r = svg.getBoundingClientRect(), x = (clientX - r.left) / r.width * 340;
  let melhor = pts[0];
  for (const p of pts) if (Math.abs(p.x - x) < Math.abs(melhor.x - x)) melhor = p;
  const sel = document.getElementById("pesoSel");
  sel.setAttribute("visibility", "visible");
  const linha = sel.querySelector("line"), ponto = sel.querySelector("circle");
  linha.setAttribute("x1", melhor.x.toFixed(1)); linha.setAttribute("x2", melhor.x.toFixed(1));
  ponto.setAttribute("cx", melhor.x.toFixed(1)); ponto.setAttribute("cy", melhor.y.toFixed(1));
  const tip = document.getElementById("tipPeso");
  tip.innerHTML = "<b>" + fmt1(melhor.kg) + " kg</b><span>" + esc(rotuloDia(melhor.dia, hojeISO())) + ", tendência " + fmt1(melhor.t) + "</span>";
  posicionarDica(tip, chart, melhor.x, melhor.y, 340, 210);
}
function mostrarBarra(i) {
  const d = state.cache.ptsCal, chart = document.getElementById("chCal");
  if (!d || !d.barras[i] || !chart) return;
  const b = d.barras[i], p = d.pts[i], tip = document.getElementById("tipCal");
  const titulo = b.semana ? "Semana de " + dataCurta(b.dia) : rotuloDia(b.dia, hojeISO());
  tip.innerHTML = "<b>" + (b.kcal ? fmtInt(b.kcal) + " kcal" : "Nada registrado") + "</b><span>" + esc(titulo) + (b.semana && b.dias ? ", média de " + plural(b.dias, "# dia", "# dias") : "") + ", meta " + fmtInt(b.alvo) + "</span>";
  for (const el of chart.querySelectorAll(".g-barra.sel")) el.classList.remove("sel");
  const barras = chart.querySelectorAll(".g-hit");
  if (barras[i]) barras[i].classList.add("sel");
  posicionarDica(tip, chart, p.x, Math.min(p.y, 170), 340, 196);
}
function actPtPeso(b, ev) { mostrarPeso(ev.clientX); }
function actBarCal(b) { mostrarBarra(Number(b.getAttribute("data-i"))); }
function actCalor(b) { state.selCalor = b.getAttribute("data-dia"); renderView(); }
function onPointerMove(ev) {
  if (ev.pointerType !== "mouse" || !ev.target.closest) return;
  const alvo = ev.target.closest('[data-act="ptpeso"], [data-act="barcal"]');
  if (!alvo) return;
  if (alvo.getAttribute("data-act") === "ptpeso") mostrarPeso(ev.clientX); else mostrarBarra(Number(alvo.getAttribute("data-i")));
}

/* ---------- Dados: planilha e apagar ---------- */
function csvCampo(v) { const s = String(v == null ? "" : v); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function csvLinha(cols) { const out = []; for (const c of cols) out.push(csvCampo(c)); return out.join(";"); }
function br(n, casas) { return String(arred(n, casas)).replace(".", ","); }
function baixar(nome, conteudo) {
  const blob = new Blob(["﻿" + conteudo], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(URL.revokeObjectURL.bind(URL, url), 4000);
}
function porDiaEHora(a, b) { return a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : (a.t || 0) - (b.t || 0); }
async function actCsv(b) {
  if (b.getAttribute("data-v") === "pesos") {
    const linhas = [csvLinha(["data", "peso_kg", "cintura_cm"])];
    for (const p of pesos()) linhas.push(csvLinha([p.id, br(p.kg, 1), p.cintura ? br(p.cintura, 1) : ""]));
    baixar("pesagens-nutrition-max.csv", linhas.join("\r\n"));
    return;
  }
  b.disabled = true;
  let itens;
  try { itens = await todosOsItens(); } catch (e) { toast("Não deu para baixar agora: " + errMsg(e)); b.disabled = false; return; }
  itens.sort(porDiaEHora);
  const linhas = [csvLinha(["data", "refeicao", "alimento", "quantidade", "medida", "gramas", "kcal", "proteina_g", "carboidrato_g", "gordura_g", "fibra_g", "sodio_mg"])];
  for (const it of itens) {
    const n = nutrientesDe(it);
    linhas.push(csvLinha([it.dia, refeicaoDe(it.ref).nome, it.a ? it.a.n : "", br(it.qtd, 2), UNIDADES[it.uni] ? UNIDADES[it.uni][0] : it.uni, br(gramasDe(it), 0), br(n.kcal, 0), br(n.p, 1), br(n.c, 1), br(n.g, 1), br(n.f, 1), br(n.na, 0)]));
  }
  baixar("diario-nutrition-max.csv", linhas.join("\r\n"));
  b.disabled = false;
}
async function actApagarTudo(b) {
  if (!arm(b, "Toque de novo: apaga tudo e não tem volta")) return;
  b.disabled = true;
  try { await apagarTudoNoServidor(); } catch (e) { toast("Não deu para apagar agora: " + errMsg(e)); b.disabled = false; return; }
  iniciarWizard(false);
  state.tab = "hoje";
  history.replaceState(null, "", "#hoje");
  renderAll();
  toast("Seus dados foram apagados");
}
function actInstalar() {
  const ev = state.instalar;
  if (!ev) return;
  state.instalar = null;
  ev.prompt();
  renderView();
}
function onInstalavel(ev) { ev.preventDefault(); state.instalar = ev; if (state.tab === "perfil") renderView(); }
function onInstalado() { state.instalar = null; toast("App instalado na tela inicial"); if (state.tab === "perfil") renderView(); }

/* ---------- Eventos ---------- */
const ACTIONS = {
  diaant: actDiaAnt, diaprox: actDiaProx, diahoje: actDiaHoje, verdia: actVerDia, agua: actAgua, copo: actCopo, habito: actHabito,
  add: actAdd, addref: actAddRef, por: actPor, portudo: actPorTudo, porcombo: actPorCombo, repetir: actRepetir, tirar: actTirar, qmais: actQMais, qmenos: actQMenos,
  jogar: actJogar, modo: actModo, fbase: actFBase, camera: actCamera, codpor: actCodPor, codcorrigir: actCodCorrigir,
  item: actItem, itemref: actItemRef, itemsalvar: actItemSalvar, itemdel: actItemDel, peso: actPeso, pesodel: actPesoDel,
  metas: actMetas, metasauto: actMetasAuto, editarplano: actEditarPlano, copotam: actCopoTam, habnovo: actHabNovo, habemoji: actHabEmoji, habdel: actHabDel,
  alimento: actAlimento, alidel: actAliDel, combo: actCombo, combodel: actComboDel, conq: actConq, tema: actTema, faixa: actFaixa, csv: actCsv, apagartudo: actApagarTudo,
  instalar: actInstalar, ptpeso: actPtPeso, barcal: actBarCal, calor: actCalor, recarregar: actRecarregar,
  wset: actWSet, wseguir: actWSeguir, wvoltar: actWVoltar, wcancelar: actWCancelar, authmode: actAuthMode, forgot: actForgot, sair: actSair, close: closeSheet
};
function onClick(ev) {
  if (ev.target.id === "overlay") {
    const s = state.sheet;
    if (s && (FECHA_FORA[s.type] || (s.type === "add" && !s.itens.length))) closeSheet();
    return;
  }
  const b = ev.target.closest ? ev.target.closest("[data-act]") : null;
  if (!b || b.disabled) return;
  const fn = ACTIONS[b.getAttribute("data-act")];
  if (fn) { ev.preventDefault(); fn(b, ev); }
}
function onInput(ev) {
  const t = ev.target;
  if (!t.getAttribute) return;
  if (t.id === "qTexto") {
    const s = sheetAdd();
    if (!s) return;
    s.q = t.value;
    if (s.modo === "codigo") pararCamera();
    if (s.modo) s.modo = null;
    if (state.buscaTimer) clearTimeout(state.buscaTimer);
    state.buscaTimer = setTimeout(atualizarBusca, 90);
    return;
  }
  if (t.getAttribute("data-q")) { if (ev.type === "input") onQtdDigitada(t); return; }
  if (t.getAttribute("data-u")) { if (ev.type === "change") onUnidade(t); return; }
  if (t.getAttribute("data-pi") && ev.type === "change") {
    const s = sheetAdd(), i = Number(t.getAttribute("data-pi"));
    if (s && s.parse && s.parse[i]) { s.parse[i].escolha = Number(t.value); setHtml("pratoBusca", pratoBusca(s)); }
    return;
  }
  if (t.getAttribute("data-cfg") && ev.type === "change") { onCfg(t); return; }
  const bind = t.getAttribute("data-bind");
  if (bind && state.draft) state.draft[bind] = t.value;
}
function onSubmit(ev) {
  ev.preventDefault();
  const form = ev.target, kind = form.getAttribute("data-submit");
  if (kind === "auth") doAuth(form);
  else if (kind === "newpass") doNewPass(form);
  else if (kind === "rapido") submitRapido(form);
  else if (kind === "novoali") submitNovoAli(form);
  else if (kind === "codigo") submitCodigo();
  else if (kind === "salvarcombo") submitSalvarCombo();
  else if (kind === "peso") submitPeso();
  else if (kind === "metas") submitMetas();
  else if (kind === "habito") submitHabito();
  else if (kind === "editali") submitEditAli();
  else if (kind === "combo") submitCombo();
}
function onKey(ev) {
  if (ev.key === "Escape" && state.sheet) { closeSheet(); return; }
  if (ev.key !== "Enter" || !ev.target || ev.target.id !== "qTexto") return;
  ev.preventDefault();
  const s = sheetAdd();
  if (!s) return;
  if (state.buscaTimer) { clearTimeout(state.buscaTimer); atualizarBusca(); }
  if (s.parse) { actPorTudo(); return; }
  const primeiro = document.querySelector("#pratoBusca .res");
  if (primeiro) actPor(primeiro);
}
function onHash() {
  state.tab = tabFromHash();
  if (state.sheet) closeSheet();
  renderHeader();
  renderView();
  window.scrollTo(0, 0);
}
function onAnimEnd(ev) { if (ev.target && ev.target.classList && ev.target.classList.contains("pulo")) ev.target.classList.remove("pulo"); }
function onVisible() {
  if (document.visibilityState !== "visible" || !state.uid) return;
  agendarEnvio(0);
  if (state.seguirHoje && state.dia !== hojeISO()) { state.dia = hojeISO(); state.ver += 1; renderAll(); }
  if (state.loaded && !state.carregando && !state.sheet && state.step === null && pendentes() === 0 && Date.now() - state.lastLoad > 60000) carregar();
}
function onOnline() { agendarEnvio(0); renderSync(); if (state.uid && state.offline && !state.carregando) carregar(); }

async function start() {
  aplicarTema();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(noop);
  ganchos.render = renderAll;
  ganchos.renderSync = renderSync;
  ganchos.depoisDeCarregar = depoisDeCarregar;
  state.tab = tabFromHash();
  if (!configured()) { state.setupErr = true; renderAll(); return; }
  state.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
  state.sb.auth.onAuthStateChange(onAuth);
  let session = null;
  try { const r = await state.sb.auth.getSession(); session = r.data && r.data.session; } catch (e) { noop(); }
  state.authReady = true;
  setSession(session);
  if (!state.uid) renderAll();
}

document.addEventListener("click", onClick);
document.addEventListener("input", onInput);
document.addEventListener("change", onInput);
document.addEventListener("submit", onSubmit);
document.addEventListener("keydown", onKey);
document.addEventListener("pointermove", onPointerMove);
document.addEventListener("animationend", onAnimEnd);
document.addEventListener("visibilitychange", onVisible);
window.addEventListener("hashchange", onHash);
window.addEventListener("online", onOnline);
window.addEventListener("offline", renderSync);
window.addEventListener("beforeinstallprompt", onInstalavel);
window.addEventListener("appinstalled", onInstalado);
start();
