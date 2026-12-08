import { alvoAtual, ativos, ganchos, itensDoDia, JANELA_DIAS, perfil, regVazio, state, TIPOS } from "./estado.js";
import { resumoDia } from "./calculos.js";
import { clone, hojeISO, lsJson, lsSet, rid, somaDias } from "./util.js";

export const TABLE = "nutri_registros";
export const CFG = window.NUTRI_CONFIG || {};
const PAGINA = 1000;
const TIPOS_BASE = ["config", "alimento", "combo", "peso", "dia"];
const DIAS_NO_SNAPSHOT = 21;

export function configured() {
  return !!(CFG.supabaseUrl && CFG.supabaseKey && CFG.supabaseUrl.indexOf("COLE_") === -1 && window.supabase && window.supabase.createClient);
}
export function errMsg(e) { return (e && (e.message || e.code)) || "erro desconhecido"; }

/* ---------- Gravação: fila no aparelho, envio quando der ---------- */
function filaKey() { return "nm:fila:" + state.uid; }
function snapKey() { return "nm:snap:" + state.uid; }
export function salvarFila() { lsSet(filaKey(), JSON.stringify(state.queue)); }
export function carregarFila() { state.queue = lsJson(filaKey()) || {}; }
export function pendentes() { return Object.keys(state.queue).length; }
function guardar(reg, row) {
  if (!row || !reg[row.tipo]) return;
  const d = clone(row.data) || {};
  d.id = row.id;
  reg[row.tipo][row.id] = d;
}
function diaDoRegistro(tipo, data) {
  if (tipo === "item") return data.dia || null;
  if (tipo === "dia" || tipo === "peso") return data.id;
  return null;
}
export function gravar(tipo, data) {
  if (!state.uid || !state.reg[tipo]) return;
  if (!data.id) data.id = rid();
  state.reg[tipo][data.id] = data;
  state.ver += 1;
  if (tipo === "alimento") state.verAli += 1;
  state.seq += 1;
  state.queue[tipo + ":" + data.id] = { v: state.seq, row: { user_id: state.uid, tipo: tipo, id: data.id, dia: diaDoRegistro(tipo, data), data: clone(data) } };
  salvarFila();
  agendarSnap();
  agendarEnvio(0);
  ganchos.renderSync();
}
export function agendarEnvio(ms) {
  if (state.flushTimer) clearTimeout(state.flushTimer);
  state.flushTimer = setTimeout(enviar, ms);
}
export async function enviar() {
  state.flushTimer = null;
  if (state.flushing || !state.sb || !state.uid) return;
  const keys = Object.keys(state.queue);
  if (!keys.length) { ganchos.renderSync(); return; }
  if (navigator.onLine === false) { ganchos.renderSync(); agendarEnvio(15000); return; }
  state.flushing = true;
  const sent = {}, rows = [], uid = state.uid;
  for (const k of keys.slice(0, 300)) { sent[k] = state.queue[k].v; rows.push(state.queue[k].row); }
  let ok = false;
  try {
    const r = await state.sb.from(TABLE).upsert(rows, { onConflict: "user_id,tipo,id" });
    if (r.error) throw r.error;
    ok = true;
  } catch (e) { state.syncErr = errMsg(e); }
  state.flushing = false;
  if (uid !== state.uid) return;
  if (ok) {
    for (const k of Object.keys(sent)) if (state.queue[k] && state.queue[k].v === sent[k]) delete state.queue[k];
    state.syncErr = null;
    salvarFila();
  }
  ganchos.renderSync();
  if (pendentes()) agendarEnvio(ok ? 0 : 8000);
}
function aplicarFila() { for (const k of Object.keys(state.queue)) guardar(state.reg, state.queue[k].row); }
export function agendarSnap() { if (state.snapTimer) clearTimeout(state.snapTimer); state.snapTimer = setTimeout(salvarSnap, 1200); }
function salvarSnap() {
  state.snapTimer = null;
  if (!state.uid || !state.loaded) return;
  const desde = somaDias(hojeISO(), -DIAS_NO_SNAPSHOT);
  const reg = {};
  for (const t of TIPOS) if (t !== "item") reg[t] = state.reg[t];
  reg.item = {};
  for (const id of Object.keys(state.reg.item)) if (state.reg.item[id].dia >= desde) reg.item[id] = state.reg.item[id];
  lsSet(snapKey(), JSON.stringify({ t: Date.now(), janela: desde, reg: reg }));
}

/* ---------- Carregar ---------- */
function queryBase(uid, de) { return state.sb.from(TABLE).select("tipo,id,data").eq("user_id", uid).in("tipo", TIPOS_BASE).order("tipo").order("id").range(de, de + PAGINA - 1); }
function queryItens(uid, desde, de) { return state.sb.from(TABLE).select("tipo,id,data").eq("user_id", uid).eq("tipo", "item").gte("dia", desde).order("id").range(de, de + PAGINA - 1); }
function queryDia(uid, iso, de) { return state.sb.from(TABLE).select("tipo,id,data").eq("user_id", uid).eq("tipo", "item").eq("dia", iso).order("id").range(de, de + PAGINA - 1); }
function queryTodosItens(uid, de) { return state.sb.from(TABLE).select("tipo,id,data").eq("user_id", uid).eq("tipo", "item").order("dia").order("id").range(de, de + PAGINA - 1); }
async function buscarTudo(fn) {
  const out = [];
  let de = 0;
  while (true) {
    const r = await fn(de);
    if (r.error) throw r.error;
    for (const x of r.data || []) out.push(x);
    if (!r.data || r.data.length < PAGINA) break;
    de += PAGINA;
  }
  return out;
}
export async function carregar() {
  const uid = state.uid;
  if (!uid || !state.sb) return;
  state.carregando = true;
  const janela = somaDias(hojeISO(), -JANELA_DIAS);
  const reg = regVazio();
  try {
    for (const row of await buscarTudo(queryBase.bind(null, uid))) guardar(reg, row);
    if (uid !== state.uid) return;
    for (const row of await buscarTudo(queryItens.bind(null, uid, janela))) guardar(reg, row);
  } catch (e) {
    if (uid === state.uid) { state.carregando = false; usarSnapshot(e); }
    return;
  }
  if (uid !== state.uid) return;
  for (const id of Object.keys(state.reg.item)) {
    const it = state.reg.item[id];
    if (it.dia < janela && state.diasBuscados[it.dia] === true && !reg.item[id]) reg.item[id] = it;
  }
  state.reg = reg; state.janela = janela;
  state.carregando = false; state.offline = false; state.loadErr = null;
  aplicarFila();
  state.loaded = true; state.lastLoad = Date.now();
  state.ver += 1; state.verAli += 1;
  agendarSnap();
  reconciliar();
  ganchos.depoisDeCarregar();
}
function usarSnapshot(e) {
  const snap = lsJson(snapKey());
  if (!snap || !snap.reg) { state.loadErr = errMsg(e); ganchos.render(); return; }
  const reg = regVazio();
  for (const t of TIPOS) if (snap.reg[t]) reg[t] = snap.reg[t];
  state.reg = reg;
  state.janela = snap.janela || hojeISO();
  state.offline = true; state.loaded = true; state.loadErr = null;
  aplicarFila();
  state.ver += 1; state.verAli += 1;
  ganchos.depoisDeCarregar("offline");
}
export async function buscarDia(iso) {
  const uid = state.uid;
  if (!uid || !state.sb || state.offline) return false;
  try {
    const rows = await buscarTudo(queryDia.bind(null, uid, iso));
    if (uid !== state.uid) return false;
    for (const row of rows) if (!state.queue["item:" + row.id]) guardar(state.reg, row);
    state.diasBuscados[iso] = true;
    state.ver += 1;
    return true;
  } catch (e) { return false; }
}
export async function todosOsItens() {
  const rows = await buscarTudo(queryTodosItens.bind(null, state.uid));
  const out = {};
  for (const row of rows) out[row.id] = Object.assign({}, row.data, { id: row.id });
  for (const k of Object.keys(state.queue)) {
    const row = state.queue[k].row;
    if (row.tipo === "item") out[row.id] = Object.assign({}, row.data, { id: row.id });
  }
  const lista = [];
  for (const id of Object.keys(out)) if (!out[id].apagado) lista.push(out[id]);
  return lista;
}
export async function apagarTudoNoServidor() {
  const r = await state.sb.from(TABLE).delete().eq("user_id", state.uid);
  if (r.error) throw r.error;
  state.queue = {};
  salvarFila();
  lsSet(snapKey(), null);
  state.reg = regVazio();
  state.ver += 1; state.verAli += 1;
}

/* ---------- O resumo de cada dia, guardado para histórico, missões e XP ---------- */
function mesmoDia(a, b) {
  if (!a) return false;
  const campos = ["kcal", "p", "c", "g", "f", "na", "fv", "refs", "n", "agua"];
  for (const c of campos) if ((a[c] || 0) !== (b[c] || 0)) return false;
  return JSON.stringify(a.hab || {}) === JSON.stringify(b.hab || {}) && JSON.stringify(a.alvo || null) === JSON.stringify(b.alvo || null);
}
export function atualizarDia(iso, mudanca) {
  if (!perfil() || !iso) return;
  const atual = state.reg.dia[iso];
  const novo = Object.assign({ id: iso, agua: 0, hab: {} }, atual ? clone(atual) : {}, resumoDia(itensDoDia(iso)), mudanca || {});
  delete novo.apagado;
  if (iso >= hojeISO() || !novo.alvo) novo.alvo = alvoAtual();
  if (!atual && !novo.n && !novo.agua && !Object.keys(novo.hab).length) return;
  if (mesmoDia(atual, novo)) return;
  gravar("dia", novo);
}
export function reconciliar() {
  if (!perfil()) return;
  const dias = {};
  for (const it of ativos("item")) if (it.dia >= state.janela) dias[it.dia] = 1;
  for (const iso of Object.keys(state.reg.dia)) if (iso >= state.janela) dias[iso] = 1;
  for (const iso of Object.keys(dias)) atualizarDia(iso);
}
