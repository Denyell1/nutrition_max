import { ALIMENTOS, CATEGORIAS, FONTES } from "./alimentos.js";
import { criarIndice, lerPorcoes, montarAlimento } from "./texto.js";
import { gamificacao, metasFinais, MISSOES, REFEICOES, resumoDia } from "./calculos.js";
import { hojeISO, noop } from "./util.js";

export const TIPOS = ["config", "item", "dia", "peso", "alimento", "combo"];
export const JANELA_DIAS = 60;
export const TABS = ["hoje", "progresso", "missoes", "perfil"];
export const FONTES_TODAS = Object.assign({ m: "cadastrado por você", o: "Open Food Facts" }, FONTES);
export const ID_AGUA = "x25";

export function regVazio() { return { config: {}, item: {}, dia: {}, peso: {}, alimento: {}, combo: {} }; }

export const state = {
  sb: null, uid: null, email: "", authReady: false, authMode: "entrar", authMsg: "", authEmail: "", recovery: false, setupErr: false,
  reg: regVazio(), loaded: false, loadErr: null, offline: false, carregando: false, lastLoad: 0, janela: null, diasBuscados: {},
  queue: {}, seq: Date.now() * 1000, flushing: false, flushTimer: null, syncErr: null, snapTimer: null,
  ver: 1, verAli: 1, cache: {},
  tab: "hoje", dia: hojeISO(), seguirHoje: true, step: null, draft: null, sheet: null,
  faixa: "30", selPeso: null, selCal: null, selCalor: null,
  toasts: [], toastTimer: null, buscaTimer: null,
  scan: { ativo: false, stream: null, detector: null, ultimo: 0, ocupado: false }
};
export const ganchos = { render: noop, renderSync: noop, depoisDeCarregar: noop };

const BASE = [];
for (const r of ALIMENTOS) BASE.push(montarAlimento(r));

function memo(chave, ver, calc) {
  const c = state.cache[chave];
  if (c && c.ver === ver) return c.val;
  const val = calc();
  state.cache[chave] = { ver: ver, val: val };
  return val;
}
function porId(a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; }
function porHora(a, b) { return (a.t || 0) - (b.t || 0); }

export function ativos(tipo) {
  const out = [], m = state.reg[tipo];
  for (const id of Object.keys(m)) if (!m[id].apagado) out.push(m[id]);
  return out;
}
export function perfil() { const p = state.reg.config.perfil; return p && !p.apagado ? p : null; }

/* ---------- Alimentos ---------- */
export function alimentoDoUsuario(r) {
  return {
    id: r.id, nome: r.nome || "Sem nome", cat: r.cat == null ? 11 : r.cat, kcal: Number(r.kcal) || 0, p: Number(r.p) || 0, c: Number(r.c) || 0,
    g: Number(r.g) || 0, f: Number(r.f) || 0, na: Number(r.na) || 0, porcoes: lerPorcoes(r.porcoes || "porcao:100"), sin: r.marca ? [r.marca] : [],
    prio: 2, emoji: r.emoji || "🍽️", fonte: r.cod ? "o" : "m", fv: 0, cod: r.cod || "", marca: r.marca || ""
  };
}
function calcAlimentos() {
  const lista = BASE.slice();
  for (const r of ativos("alimento")) lista.push(alimentoDoUsuario(r));
  return lista;
}
function calcMapaAlimentos() {
  const m = {};
  for (const a of alimentos()) m[a.id] = a;
  return m;
}
function calcIndice() { return criarIndice(alimentos()); }
export function alimentos() { return memo("alimentos", state.verAli, calcAlimentos); }
export function alimentoPorId(id) { return memo("mapaAli", state.verAli, calcMapaAlimentos)[id] || null; }
export function indice() { return memo("indice", state.verAli, calcIndice); }
export function emojiDe(a) { return (a && (a.emoji || a.e)) || (a && CATEGORIAS[a.cat] ? CATEGORIAS[a.cat][1] : "🍽️"); }
export function snapAlimento(a) { return { id: a.id, n: a.nome, e: emojiDe(a), cat: a.cat, k: a.kcal, p: a.p, c: a.c, g: a.g, f: a.f, na: a.na, fv: a.fv ? 1 : 0 }; }
// Monta o alimento a partir da cópia guardada no item, para editar mesmo que o original tenha mudado.
export function alimentoDoSnap(s) {
  const orig = alimentoPorId(s.id);
  return {
    id: s.id, nome: s.n, cat: s.cat, kcal: s.k, p: s.p, c: s.c, g: s.g, f: s.f, na: s.na, fv: s.fv, emoji: s.e,
    porcoes: orig ? orig.porcoes : [["g", 1]], sin: [], prio: 0, fonte: orig ? orig.fonte : "m"
  };
}

/* ---------- Dias e itens ---------- */
function calcPorDia() {
  const m = {};
  for (const it of ativos("item")) {
    if (!m[it.dia]) m[it.dia] = [];
    m[it.dia].push(it);
  }
  for (const d of Object.keys(m)) m[d].sort(porHora);
  return m;
}
export function itensDoDia(iso) { return memo("porDia", state.ver, calcPorDia)[iso] || []; }
export function itensDaRefeicao(iso, ref) {
  const out = [];
  for (const it of itensDoDia(iso)) if (it.ref === ref) out.push(it);
  return out;
}
export function refeicoesAtivas() {
  const p = perfil(), ids = p && Array.isArray(p.refeicoes) && p.refeicoes.length ? p.refeicoes : null;
  const out = [];
  for (const r of REFEICOES) if (!ids || ids.indexOf(r.id) !== -1) out.push(r.id);
  return out.length ? out : ["almoco"];
}
export function missoesAtivas() {
  const p = perfil(), cfg = (p && p.missoes) || {};
  const out = [];
  for (const m of MISSOES) if (cfg[m.id] !== false) out.push(m.id);
  return out;
}
export function habitos() { const p = perfil(); return (p && Array.isArray(p.habitos) && p.habitos) || []; }
export function alvoAtual() {
  const m = metas();
  return { kcal: m.kcal, p: m.prot, agua: m.agua, obj: m.objetivo, m: missoesAtivas(), refs: refeicoesAtivas().length };
}
// O dia como ele está agora: soma dos itens + água e hábitos guardados.
export function diaVivo(iso) {
  const salvo = state.reg.dia[iso];
  const d = Object.assign({ id: iso, agua: 0, hab: {} }, salvo || {}, resumoDia(itensDoDia(iso)));
  if (iso >= hojeISO() || !d.alvo) d.alvo = alvoAtual();
  return d;
}

/* ---------- Peso e metas ---------- */
function calcPesos() { return ativos("peso").sort(porId); }
export function pesos() { return memo("pesos", state.ver, calcPesos); }
export function pesoAtual() {
  const ps = pesos();
  if (ps.length) return ps[ps.length - 1].kg;
  const p = perfil();
  return p ? Number(p.pesoInicial) || 70 : 70;
}
function calcMetas() { return metasFinais(perfil(), pesoAtual(), hojeISO()); }
export function metas() { return perfil() ? memo("metas", state.ver, calcMetas) : null; }

/* ---------- Uso: o que a pessoa costuma comer, e em que porção ---------- */
function calcUso() {
  const u = {};
  for (const it of ativos("item")) {
    if (!it.a) continue;
    const id = it.a.id;
    const x = u[id] || (u[id] = { n: 0, t: 0, refs: {}, qtd: 1, uni: "g", gpu: 1 });
    x.n += 1;
    x.refs[it.ref] = (x.refs[it.ref] || 0) + 1;
    if ((it.t || 0) >= x.t) { x.t = it.t || 0; x.qtd = it.qtd; x.uni = it.uni; x.gpu = it.gpu; }
  }
  return u;
}
export function uso() { return memo("uso", state.ver, calcUso); }

/* ---------- Jogo ---------- */
function calcGame() {
  const dias = {};
  for (const iso of Object.keys(state.reg.dia)) if (!state.reg.dia[iso].apagado) dias[iso] = state.reg.dia[iso];
  const hoje = hojeISO();
  dias[hoje] = diaVivo(hoje);
  return gamificacao({ dias: dias, pesos: pesos(), perfil: perfil(), combos: ativos("combo").length, hoje: hoje });
}
export function game() { return memo("game", state.ver, calcGame); }
