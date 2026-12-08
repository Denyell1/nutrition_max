import { arred, clamp, dataCurta, diffDias, esc, fmt1, fmtInt, inicioSemana, mesCurto, somaDias } from "./util.js";

const PASSOS = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
const VOLTA_PRATO = 2 * Math.PI * 119;
const VOLTA_ANEL = 2 * Math.PI * 19;

function escala(min, max, n) {
  const span = max - min > 0 ? max - min : 1;
  let passo = PASSOS[PASSOS.length - 1];
  for (const p of PASSOS) if (span / p <= n) { passo = p; break; }
  const lo = Math.floor(min / passo + 1e-9) * passo;
  let hi = Math.ceil(max / passo - 1e-9) * passo;
  if (hi <= lo) hi = lo + passo;
  const ticks = [];
  for (let v = lo; v <= hi + 1e-9; v += passo) ticks.push(arred(v, 2));
  return { min: lo, max: hi, ticks: ticks };
}
function num(v) { return arred(v, 1); }
function topoArredondado(x, y, w, base, r) {
  return "M" + num(x) + " " + num(base) + "V" + num(y + r) + "Q" + num(x) + " " + num(y) + " " + num(x + r) + " " + num(y) +
    "H" + num(x + w - r) + "Q" + num(x + w) + " " + num(y) + " " + num(x + w) + " " + num(y + r) + "V" + num(base) + "Z";
}

/* ---------- O prato: borda = orçamento de calorias, dentro = o que foi comido ---------- */
export function prato(o) {
  const mini = !!o.mini, emojis = o.emojis || [];
  const lim = mini ? 7 : 9;
  const em = emojis.slice(-lim);
  let h = '<svg viewBox="0 0 280 280" class="prato' + (mini ? " mini" : "") + '" role="img" aria-label="' + esc(o.rotulo || "") + '">';
  h += '<circle cx="140" cy="140" r="137" class="pr-borda"/><circle cx="140" cy="140" r="119" class="pr-trilho"/>';
  if (o.pct > 0) {
    h += '<circle cx="140" cy="140" r="119" class="pr-arco' + (o.pct > 1 ? " passou" : "") + '" stroke-dasharray="' +
      (Math.min(1, o.pct) * VOLTA_PRATO).toFixed(1) + " " + VOLTA_PRATO.toFixed(1) + '" transform="rotate(-90 140 140)"/>';
  }
  h += '<circle cx="140" cy="140" r="103" class="pr-fundo"/>';
  const vagas = mini ? 6 : Math.max(8, em.length);
  const raio = mini ? 62 : 86, tam = mini ? 50 : 28;
  for (let i = 0; i < em.length; i += 1) {
    let x = 140, y = 140;
    if (!mini || i < 6) {
      const ang = (-90 + i * 360 / vagas) * Math.PI / 180;
      x = 140 + raio * Math.cos(ang); y = 140 + raio * Math.sin(ang);
    }
    const novo = o.novo && i === em.length - 1;
    h += '<text x="' + num(x) + '" y="' + num(y) + '" class="pe' + (novo ? " novo" : "") + '" font-size="' + tam + '">' + esc(em[i]) + "</text>";
  }
  if (!mini) {
    h += '<text x="140" y="133" class="pr-num">' + esc(o.centro) + '</text><text x="140" y="165" class="pr-sub">' + esc(o.sub) + "</text>";
  }
  return h + "</svg>";
}

export function anel(pct, conteudo, classe) {
  const l = clamp(pct, 0, 1) * VOLTA_ANEL;
  return '<svg viewBox="0 0 48 48" class="anel ' + (classe || "") + '" aria-hidden="true"><circle cx="24" cy="24" r="19" class="an-t"/>' +
    (l > 0.5 ? '<circle cx="24" cy="24" r="19" class="an-a" stroke-dasharray="' + l.toFixed(1) + " " + VOLTA_ANEL.toFixed(1) + '" transform="rotate(-90 24 24)"/>' : "") +
    '<text x="24" y="25" class="an-e">' + esc(conteudo) + "</text></svg>";
}

export function selo(nivel) {
  let pts = "";
  for (let k = 0; k < 6; k += 1) {
    const a = (30 + 60 * k) * Math.PI / 180;
    pts += (k ? " " : "") + num(48 + 42 * Math.cos(a)) + "," + num(48 + 42 * Math.sin(a));
  }
  return '<svg viewBox="0 0 96 96" class="selo" aria-hidden="true"><polygon points="' + pts + '" class="se-f"/><text x="48" y="51" class="se-n">' + nivel + "</text></svg>";
}

/* ---------- Peso: pesagens, linha de tendência e a meta ---------- */
export function graficoPeso(o) {
  const W = 340, H = 210, L = 40, R = 14, T = 14, B = 26;
  const pts = [];
  for (const p of o.pontos) if (p.dia >= o.de && p.dia <= o.ate) pts.push(p);
  if (!pts.length) return { svg: "", pts: [] };
  let min = Infinity, max = -Infinity;
  for (const p of pts) { min = Math.min(min, p.kg, p.t); max = Math.max(max, p.kg, p.t); }
  const meta = Number(o.meta) || 0;
  const comMeta = meta > 0 && meta >= min - 3 && meta <= max + 3;
  if (comMeta) { min = Math.min(min, meta); max = Math.max(max, meta); }
  const e = escala(min - 0.3, max + 0.3, 4);
  const span = Math.max(1, diffDias(o.de, o.ate));
  const pw = W - L - R, ph = H - T - B;
  let h = '<svg viewBox="0 0 ' + W + " " + H + '" class="graf" role="img" aria-label="' + esc(o.rotulo || "") + '">';
  for (const t of e.ticks) {
    const y = T + (e.max - t) / (e.max - e.min) * ph;
    h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + num(y) + '" y2="' + num(y) + '" class="g-grade"/>';
    h += '<text x="' + (L - 7) + '" y="' + num(y) + '" class="g-tick g-y">' + fmt1(t) + "</text>";
  }
  for (let k = 0; k < 4; k += 1) {
    const iso = somaDias(o.de, Math.round(span * k / 3));
    const x = L + diffDias(o.de, iso) / span * pw;
    h += '<text x="' + num(x) + '" y="' + (H - 6) + '" class="g-tick g-x' + (k === 0 ? " ini" : k === 3 ? " fim" : "") + '">' + dataCurta(iso) + "</text>";
  }
  if (comMeta) {
    const ym = T + (e.max - meta) / (e.max - e.min) * ph;
    h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + num(ym) + '" y2="' + num(ym) + '" class="g-meta"/>';
    h += '<text x="' + (W - R) + '" y="' + num(ym - 6) + '" class="g-tick g-rot-meta">meta ' + fmt1(meta) + "</text>";
  }
  const coords = [];
  let linha = "";
  for (const p of pts) {
    const x = L + diffDias(o.de, p.dia) / span * pw;
    const yt = T + (e.max - p.t) / (e.max - e.min) * ph;
    const yk = T + (e.max - p.kg) / (e.max - e.min) * ph;
    linha += (linha ? "L" : "M") + num(x) + " " + num(yt);
    coords.push({ x: x, y: yk, dia: p.dia, kg: p.kg, t: p.t });
  }
  if (pts.length > 1) h += '<path d="' + linha + '" class="g-linha"/>';
  for (const c of coords) h += '<circle cx="' + num(c.x) + '" cy="' + num(c.y) + '" r="4" class="g-ponto"/>';
  h += '<g class="g-sel" id="pesoSel" visibility="hidden"><line y1="' + T + '" y2="' + (H - B) + '" class="g-cruz"/><circle r="6" class="g-ponto sel"/></g>';
  h += '<rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" class="g-hit" data-act="ptpeso"/>';
  return { svg: h + "</svg>", pts: coords, w: W, comMeta: comMeta };
}

/* ---------- Calorias por dia (ou média por semana) contra a meta ---------- */
export function graficoCalorias(o) {
  const W = 340, H = 196, L = 42, R = 8, T = 12, B = 24;
  const n = o.barras.length;
  if (!n) return { svg: "", pts: [] };
  let max = 0;
  for (const b of o.barras) max = Math.max(max, b.kcal || 0, b.alvo || 0);
  const e = escala(0, max * 1.05, 5);
  const pw = W - L - R, ph = H - T - B, base = T + ph;
  const slot = pw / n, bw = Math.min(24, Math.max(3, slot * 0.62));
  let h = '<svg viewBox="0 0 ' + W + " " + H + '" class="graf" role="img" aria-label="' + esc(o.rotulo || "") + '">';
  for (const t of e.ticks) {
    const y = T + (e.max - t) / e.max * ph;
    h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + num(y) + '" y2="' + num(y) + '" class="' + (t === 0 ? "g-base" : "g-grade") + '"/>';
    h += '<text x="' + (L - 7) + '" y="' + num(y) + '" class="g-tick g-y">' + fmtInt(t) + "</text>";
  }
  const pular = Math.ceil(n / 7);
  const coords = [];
  let alvo = "";
  for (let i = 0; i < n; i += 1) {
    const b = o.barras[i];
    const cx = L + slot * (i + 0.5);
    const hb = (b.kcal || 0) / e.max * ph;
    if (hb > 0.5) h += '<path d="' + topoArredondado(cx - bw / 2, base - hb, bw, base, Math.min(4, bw / 2, hb)) + '" class="g-barra' + (b.destaque ? " hj" : "") + '"/>';
    if (b.alvo) {
      const ya = T + (e.max - b.alvo) / e.max * ph;
      alvo += "M" + num(L + slot * i) + " " + num(ya) + "H" + num(L + slot * (i + 1));
    }
    if (i % pular === 0 || i === n - 1) h += '<text x="' + num(cx) + '" y="' + (H - 6) + '" class="g-tick g-x">' + esc(b.rot) + "</text>";
    coords.push({ x: cx, y: base - hb });
  }
  if (alvo) h += '<path d="' + alvo + '" class="g-alvo"/>';
  for (let i = 0; i < n; i += 1) h += '<rect x="' + num(L + slot * i) + '" y="' + T + '" width="' + num(slot) + '" height="' + ph + '" class="g-hit" data-act="barcal" data-i="' + i + '"/>';
  return { svg: h + "</svg>", pts: coords, w: W };
}

/* ---------- Calendário das últimas semanas ---------- */
export function mapaCalor(o) {
  const S = o.semanas || 12, cel = 17, gap = 4, L = 30, T = 18;
  const fim = inicioSemana(o.hoje), ini = somaDias(fim, -(S - 1) * 7);
  const W = L + S * (cel + gap), H = T + 7 * (cel + gap);
  let h = '<svg viewBox="0 0 ' + W + " " + H + '" class="mapa" role="img" aria-label="Missões cumpridas nas últimas ' + S + ' semanas">';
  const dias = ["seg", "", "qua", "", "sex", "", ""];
  for (let r = 0; r < 7; r += 1) if (dias[r]) h += '<text x="0" y="' + (T + r * (cel + gap) + cel / 2) + '" class="g-tick m-dia">' + dias[r] + "</text>";
  let mesAnt = "";
  for (let c = 0; c < S; c += 1) {
    const seg = somaDias(ini, c * 7), mes = mesCurto(somaDias(seg, 6));
    if (mes !== mesAnt && c < S - 1) h += '<text x="' + (L + c * (cel + gap)) + '" y="10" class="g-tick m-mes">' + mes + "</text>";
    mesAnt = mes;
    for (let r = 0; r < 7; r += 1) {
      const iso = somaDias(seg, r);
      if (iso > o.hoje) continue;
      const nv = o.niveis[iso] || 0;
      h += '<rect x="' + (L + c * (cel + gap)) + '" y="' + (T + r * (cel + gap)) + '" width="' + cel + '" height="' + cel + '" rx="4" class="mc h' + nv +
        (iso === o.hoje ? " hj" : "") + (iso === o.sel ? " sel" : "") + '" data-act="calor" data-dia="' + iso + '"/>';
    }
  }
  return h + "</svg>";
}
