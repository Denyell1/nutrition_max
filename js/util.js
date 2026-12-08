const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const FRACOES = { 25: "¼", 50: "½", 75: "¾" };
const nfInt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

function escChar(c) { return ESC[c]; }
export function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, escChar); }
export function noop() {}
export function pad(n) { return (n < 10 ? "0" : "") + n; }
export function rid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
export function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
export function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
export function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
export function arred(n, casas) { const f = Math.pow(10, casas || 0); return Math.round((Number(n) || 0) * f) / f; }

export function isoDia(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
export function hojeISO() { return isoDia(new Date()); }
export function dataDe(iso) { const p = String(iso || "").split("-"); return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)); }
export function validISO(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) && !isNaN(dataDe(s).getTime()); }
export function somaDias(iso, n) { const d = dataDe(iso); d.setDate(d.getDate() + n); return isoDia(d); }
export function diffDias(a, b) { return Math.round((dataDe(b) - dataDe(a)) / 86400000); }
export function inicioSemana(iso) { const d = dataDe(iso); return somaDias(iso, -((d.getDay() + 6) % 7)); }
export function diaDaSemana(iso) { return SEMANA[dataDe(iso).getDay()]; }
export function dataCurta(iso) { const d = dataDe(iso); return d.getDate() + " " + MESES[d.getMonth()]; }
export function dataLonga(iso) { const d = dataDe(iso); return d.getDate() + " " + MESES[d.getMonth()] + " " + d.getFullYear(); }
export function mesCurto(iso) { return MESES[dataDe(iso).getMonth()]; }
export function rotuloDia(iso, hoje) {
  const df = diffDias(iso, hoje);
  if (df === 0) return "Hoje";
  if (df === 1) return "Ontem";
  if (df === -1) return "Amanhã";
  return diaDaSemana(iso) + ", " + dataCurta(iso);
}
export function horaDe(ms) { const d = new Date(ms); return isNaN(d.getTime()) ? "" : pad(d.getHours()) + ":" + pad(d.getMinutes()); }

export function fmtInt(n) { return nfInt.format(Math.round(Number(n) || 0)); }
export function fmt1(n) { return nf1.format(Number(n) || 0); }
export function fmtKg(n) { return nf1.format(Number(n) || 0) + " kg"; }
export function fmtL(ml) { return nf2.format(Math.round((Number(ml) || 0) / 10) / 100) + " L"; }
export function fmtSinal(n, casas) {
  const v = arred(n, casas);
  if (v === 0) return "0";
  return (v > 0 ? "+" : "−") + (casas ? nf1.format(Math.abs(v)) : nfInt.format(Math.abs(v)));
}
export function fracao(q) {
  const n = Number(q) || 0;
  const inteiro = Math.floor(n + 1e-9);
  const resto = Math.round((n - inteiro) * 100);
  if (resto === 0) return String(inteiro);
  if (FRACOES[resto]) return (inteiro ? String(inteiro) : "") + FRACOES[resto];
  return nf2.format(n);
}
export function parseNum(s) {
  const t = String(s == null ? "" : s).trim().replace(/\s+/g, "").replace(",", ".");
  if (!t || !/^-?\d*\.?\d+$/.test(t)) return NaN;
  return Number(t);
}
export function plural(n, um, varios) { return (Math.abs(n) === 1 ? um : varios).replace("#", fmtInt(n)); }

export function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
export function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { noop(); } }
export function lsJson(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
