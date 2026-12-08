import { ativos, diaVivo, emojiDe, game, habitos, itensDaRefeicao, itensDoDia, metas, missoesAtivas, perfil, pesoAtual, pesos, refeicoesAtivas, state } from "./estado.js";
import { ATIVIDADES, atividadeDe, avaliarMissoes, avaliarSemana, classeImc, DIETAS, dietaDe, faixaMeta, imc, MISSOES, nivelCalor, OBJETIVOS, PORCAO_FV, previsaoMeta, REFEICOES, refeicaoDe, RITMOS, ritmoSemanal, tendencia, calcularMetas, nutrientesDe } from "./calculos.js";
import { anel, graficoCalorias, graficoPeso, mapaCalor, prato, selo } from "./graficos.js";
import { textoPorcao } from "./texto.js";
import {
  dataCurta, dataLonga, diaDaSemana, diffDias, esc, fmt1, fmtInt, fmtKg, fmtL, fmtSinal, hojeISO, inicioSemana, plural, rotuloDia, somaDias, dataDe
} from "./util.js";

export const ICO = {
  esq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  dir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  menos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  hoje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/></svg>',
  progresso: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M5 15l4-4 3 3 6-7"/></svg>',
  missoes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"/><path d="M6 4h11l-2 4 2 4H6"/></svg>',
  perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cadeado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  barras: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5v14M8 5v14M11 5v14M15 5v14M18 5v14M20 5v14"/></svg>',
  repetir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/></svg>',
  raio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
  lapis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  salvar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h10l3 3v15H5V3z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/></svg>',
  folha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z"/><path d="M5 19l7-7"/></svg>'
};
export const LOGO = '<svg viewBox="0 0 48 48" class="logo" aria-hidden="true"><rect width="48" height="48" rx="13" class="lg-f"/><circle cx="24" cy="24" r="13.5" class="lg-t"/><circle cx="24" cy="24" r="13.5" class="lg-a" stroke-dasharray="58 85" transform="rotate(-90 24 24)"/><path d="M24 17.5c4.2 2.6 5.3 7.9 0 11.8-5.3-3.9-4.2-9.2 0-11.8z" class="lg-l"/></svg>';
const CURTO = { agua: "Água", registro: "Diário", meta: "Calorias", proteina: "Proteína", fv: "Frutas" };
const FAIXAS = [["7", "7 dias"], ["30", "30 dias"], ["90", "90 dias"], ["365", "1 ano"]];

export function estaPronto() { return !!(state.uid && state.loaded && state.step === null && perfil()); }
function pct(v, total) { return total > 0 ? Math.max(0, Math.min(100, v / total * 100)) : 0; }
function trilho(p, classe) { return '<span class="trilho ' + (classe || "") + '"><i style="width:' + p.toFixed(1) + '%"></i></span>'; }
export function textoItem(it) { return it.a && it.a.id === "rapido" ? "só calorias" : textoPorcao(it.qtd, it.uni, it.gpu); }

/* ---------- Topo ---------- */
export function headerHtml() {
  if (!state.uid) return "";
  if (!estaPronto()) return '<div class="marca">' + LOGO + "<span>Nutrition Max</span></div>";
  if (state.tab === "hoje") {
    const hoje = hojeISO(), g = game();
    return '<div class="dianav"><button class="icon-btn" data-act="diaant" aria-label="Dia anterior">' + ICO.esq + "</button>" +
      '<button class="diapill" data-act="diahoje"' + (state.dia === hoje ? ' aria-current="date"' : "") + ">" + esc(rotuloDia(state.dia, hoje)) + "</button>" +
      '<button class="icon-btn" data-act="diaprox" aria-label="Próximo dia"' + (state.dia >= hoje ? " disabled" : "") + ">" + ICO.dir + "</button></div>" +
      '<a class="nivel-chip" href="#missoes" aria-label="Nível ' + g.nivel.nivel + ", " + plural(g.seq.atual, "# dia seguido", "# dias seguidos") + '">' +
      '<span class="nc-n">Nível ' + g.nivel.nivel + '</span><span class="nc-s">🔥 ' + g.seq.atual + "</span></a>";
  }
  const titulos = { progresso: "Progresso", missoes: "Missões", perfil: "Perfil" };
  return '<h1 class="top-titulo">' + titulos[state.tab] + "</h1>" + (state.tab === "progresso" ? '<button class="btn small" data-act="peso">Registrar peso</button>' : "");
}

/* ---------- Hoje ---------- */
function heroHtml(iso, d) {
  const alvo = d.alvo, resta = alvo.kcal - d.kcal;
  const emojis = [];
  for (const it of itensDoDia(iso)) emojis.push(emojiDe(it.a));
  const passou = resta < 0;
  const rotulo = fmtInt(d.kcal) + " de " + fmtInt(alvo.kcal) + " kcal. " + (passou ? "Passou " + fmtInt(-resta) + " kcal." : "Restam " + fmtInt(resta) + " kcal.") + " Toque para jogar comida no prato.";
  const svg = prato({ emojis: emojis, pct: alvo.kcal ? d.kcal / alvo.kcal : 0, centro: fmtInt(Math.abs(resta)), sub: passou ? "kcal acima" : "kcal restantes", rotulo: rotulo, novo: state.pratoNovo });
  const linha = passou
    ? '<p class="hero-linha passou"><span class="tag-aviso">!</span>Passou ' + fmtInt(-resta) + " kcal da meta de " + fmtInt(alvo.kcal) + "</p>"
    : '<p class="hero-linha"><b>' + fmtInt(d.kcal) + "</b> de " + fmtInt(alvo.kcal) + " kcal</p>";
  const m = metas();
  const macros = [["prot", "Proteína", d.p, alvo.p || m.prot], ["carb", "Carboidrato", d.c, m.carb], ["gord", "Gordura", d.g, m.gord]];
  let mh = "";
  for (const x of macros) {
    mh += '<div class="macro m-' + x[0] + '"><span class="mc-n">' + x[1] + '</span><span class="mc-v"><b>' + fmtInt(x[2]) + "</b> / " + fmtInt(x[3]) + " g</span>" + trilho(pct(x[2], x[3])) + "</div>";
  }
  return '<section class="hero"><button class="prato-btn" id="pratoDia" data-act="add" aria-label="' + esc(rotulo) + '">' + svg + "</button>" + linha +
    '<div class="macros">' + mh + "</div></section>";
}
function coposHtml(d) {
  const p = perfil(), copo = Number(p.copo) || 250, alvo = d.alvo.agua;
  let tam = copo, n = Math.ceil(alvo / copo);
  if (n > 12) { n = 12; tam = Math.ceil(alvo / 12 / 50) * 50; }
  const cheios = Math.floor((d.agua || 0) / tam + 1e-9);
  let h = "";
  for (let i = 0; i < n; i += 1) {
    const cheio = i < cheios;
    h += '<button class="copo' + (cheio ? " cheio" : "") + '" data-act="copo" data-i="' + i + '" data-tam="' + tam + '" aria-label="' + (cheio ? "Esvaziar até o copo " : "Encher até o copo ") + (i + 1) + '" aria-pressed="' + cheio + '">' +
      '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3.5 3h17l-2.1 22.6a2 2 0 0 1-2 1.9H7.6a2 2 0 0 1-2-1.9z" class="cp-v"/><path d="M5.1 11.5h13.8l-1.3 13.9a1 1 0 0 1-1 .9H7.4a1 1 0 0 1-1-.9z" class="cp-a"/></svg></button>';
  }
  return { html: h, tam: tam };
}
function aguaHtml(d) {
  const c = coposHtml(d), p = perfil(), copo = Number(p.copo) || 250;
  return '<section class="agua"><div class="sec-top"><h2>Água</h2><p class="agua-v"><b>' + fmtL(d.agua || 0).replace(" L", "") + "</b> de " + fmtL(d.alvo.agua) + "</p></div>" +
    '<div class="copos" role="group" aria-label="Copos de ' + c.tam + ' ml">' + c.html + "</div>" +
    '<div class="agua-acoes"><button class="chip-btn" data-act="agua" data-ml="' + (-copo) + '"' + ((d.agua || 0) <= 0 ? " disabled" : "") + ">Tirar " + copo + " ml</button>" +
    '<button class="chip-btn forte" data-act="agua" data-ml="' + copo + '">+ ' + copo + ' ml</button><button class="chip-btn forte" data-act="agua" data-ml="500">+ 500 ml</button></div></section>';
}
function missoesMiniHtml(d) {
  const av = avaliarMissoes(d);
  if (!av.length) return "";
  let ok = 0, xp = 0, h = "";
  for (const r of av) {
    if (r.ok) { ok += 1; xp += r.xp; }
    h += '<li class="mm' + (r.ok ? " ok" : "") + (r.passou ? " passou" : "") + '"><a href="#missoes">' + anel(r.ok ? 1 : r.pct, r.emoji, r.ok ? "ok" : r.passou ? "passou" : "") +
      "<span>" + CURTO[r.id] + "</span></a></li>";
  }
  return '<section class="missoes-mini"><div class="sec-top"><h2>Missões do dia</h2><a class="link" href="#missoes">' + ok + " de " + av.length + (xp ? ", +" + xp + " XP" : "") + "</a></div>" +
    '<ul class="mm-lista">' + h + "</ul></section>";
}
function refeicoesHtml(iso) {
  if (iso < state.janela && state.diasBuscados[iso] !== true) {
    return '<section class="refeicoes"><p class="vazio">' + (state.offline ? "Sem internet: esse dia não está guardado neste aparelho." : "Buscando o que você comeu nesse dia…") + "</p></section>";
  }
  let h = "";
  for (const id of refeicoesAtivas()) {
    const r = refeicaoDe(id), itens = itensDaRefeicao(iso, id);
    let kcal = 0, lista = "";
    for (const it of itens) {
      const n = nutrientesDe(it);
      kcal += n.kcal;
      lista += '<li><button class="item" data-act="item" data-id="' + esc(it.id) + '"><span class="it-e" aria-hidden="true">' + esc(emojiDe(it.a)) + "</span>" +
        '<span class="it-t"><span class="it-n">' + esc(it.a.n) + '</span><span class="it-p">' + esc(textoItem(it)) + '</span></span><span class="it-k">' + fmtInt(n.kcal) + "</span></button></li>";
    }
    h += '<div class="ref"><div class="ref-top"><span class="ref-e" aria-hidden="true">' + r.emoji + "</span><h3>" + r.nome + "</h3>" +
      '<span class="ref-k">' + (itens.length ? fmtInt(kcal) + " kcal" : "") + "</span>" +
      '<button class="ref-add" data-act="add" data-ref="' + id + '" aria-label="Jogar comida no ' + esc(r.nome.toLowerCase()) + '">' + ICO.mais + "</button></div>" +
      (lista ? '<ul class="itens">' + lista + "</ul>" : "") + "</div>";
  }
  const vazio = !itensDoDia(iso).length;
  return '<section class="refeicoes">' + (vazio ? '<p class="dica">Toque no prato ou no + de uma refeição. Dá para escrever do seu jeito, como “2 ovos e 1 pão francês”.</p>' : "") + h + "</section>";
}
function extrasHtml(d) {
  const m = metas();
  return '<details class="extra"><summary>Fibra, sódio e porções</summary><dl class="extra-g">' +
    "<div><dt>Fibra</dt><dd><b>" + fmtInt(d.f) + "</b> de " + m.fibra + " g</dd></div>" +
    "<div><dt>Sódio</dt><dd><b>" + fmtInt(d.na) + "</b> de 2.000 mg</dd></div>" +
    "<div><dt>Frutas e verduras</dt><dd><b>" + fmt1((d.fv || 0) / PORCAO_FV) + "</b> porções</dd></div>" +
    "<div><dt>Itens no dia</dt><dd><b>" + (d.n || 0) + "</b></dd></div></dl></details>";
}
export function viewHoje() {
  const iso = state.dia, d = diaVivo(iso);
  return '<div class="hoje-grid"><div class="col-a">' + heroHtml(iso, d) + aguaHtml(d) + missoesMiniHtml(d) + '</div><div class="col-b">' + refeicoesHtml(iso) + extrasHtml(d) + "</div></div>";
}

/* ---------- Progresso ---------- */
function filtroHtml() {
  let h = "";
  for (const f of FAIXAS) h += '<button data-act="faixa" data-v="' + f[0] + '" aria-pressed="' + (state.faixa === f[0]) + '">' + f[1] + "</button>";
  return '<div class="seg" role="group" aria-label="Período">' + h + "</div>";
}
export function dadosPeso() {
  const hoje = hojeISO(), dias = Number(state.faixa) || 30, de = somaDias(hoje, -(dias - 1));
  const tend = tendencia(pesos());
  return { de: de, ate: hoje, pontos: tend };
}
function pesoHtml() {
  const p = perfil(), ps = pesos(), hoje = hojeISO();
  if (!ps.length) return '<section class="peso card"><h2>Peso</h2><p class="vazio">Nenhuma pesagem ainda. Registre o peso uma vez por semana, de manhã e em jejum, para ver a tendência.</p><button class="btn" data-act="peso">Registrar peso</button></section>';
  const dp = dadosPeso(), atual = ps[ps.length - 1];
  const inicio = Number(p.pesoInicial) || ps[0].kg;
  const g = graficoPeso({ pontos: dp.pontos, meta: p.objetivo === "manter" ? 0 : p.pesoMeta, de: dp.de, ate: dp.ate, rotulo: "Peso nos últimos " + state.faixa + " dias" });
  state.cache.ptsPeso = g.pts;
  const delta = atual.kg - inicio;
  let grafico = g.svg
    ? '<div class="chart" id="chPeso">' + g.svg + '<div class="tip" id="tipPeso" hidden></div></div>' +
      '<div class="legenda"><span><i class="lg-ponto"></i>Pesagem</span><span><i class="lg-linha"></i>Tendência</span>' + (g.comMeta ? '<span><i class="lg-meta"></i>Meta</span>' : "") + "</div>"
    : '<p class="vazio">Sem pesagens nesse período. A última foi em ' + dataLonga(atual.id) + ".</p>";
  return '<section class="peso card"><div class="peso-top"><div><span class="rot">Peso atual</span><b class="grande">' + fmt1(atual.kg) + '<small> kg</small></b></div>' +
    '<p class="peso-delta">' + (Math.abs(delta) < 0.05 ? "Igual ao início" : fmtSinal(delta, 1) + " kg desde o início") + "<br><span>" + (diffDias(atual.id, hoje) === 0 ? "pesado hoje" : "pesado " + rotuloDia(atual.id, hoje).toLowerCase()) + "</span></p></div>" + grafico + "</section>";
}
function statsPesoHtml() {
  const p = perfil(), m = metas(), kg = pesoAtual(), hoje = hojeISO();
  const v = imc(kg, p.altura), rs = ritmoSemanal(pesos(), hoje);
  const meta = Number(p.pesoMeta) || 0;
  let prev = "Sem meta de peso";
  if (p.objetivo !== "manter" && meta) {
    const data = previsaoMeta(kg, meta, rs || m.ritmo, hoje);
    prev = Math.abs(kg - meta) < 0.05 || (p.objetivo === "perder" ? kg <= meta : kg >= meta) ? "Meta alcançada" : data ? dataLonga(data) : "Ainda sem previsão";
  }
  return '<div class="tiles">' +
    '<div class="tile"><span class="rot">IMC</span><b>' + fmt1(v) + "</b><small>" + classeImc(v) + "</small></div>" +
    '<div class="tile"><span class="rot">Ritmo real</span><b>' + (rs === null ? "—" : fmtSinal(rs, 1)) + "</b><small>" + (rs === null ? "precisa de 2 pesagens em 1 semana" : "kg por semana") + "</small></div>" +
    '<div class="tile"><span class="rot">Previsão da meta</span><b class="menor">' + esc(prev) + "</b><small>" + (meta && p.objetivo !== "manter" ? "meta de " + fmtKg(meta) : "defina no perfil") + "</small></div></div>";
}
export function dadosCalorias() {
  const hoje = hojeISO(), dias = Number(state.faixa) || 30, m = metas();
  const barras = [];
  if (dias <= 30) {
    for (let i = dias - 1; i >= 0; i -= 1) {
      const iso = somaDias(hoje, -i), d = i === 0 ? diaVivo(iso) : state.reg.dia[iso];
      barras.push({ dia: iso, kcal: d && d.n ? d.kcal : 0, alvo: d && d.alvo ? d.alvo.kcal : m.kcal, rot: dias <= 7 ? diaDaSemana(iso) : String(dataDe(iso).getDate()), destaque: iso === hoje, dias: 1 });
    }
  } else {
    const ini = inicioSemana(somaDias(hoje, -(dias - 1)));
    for (let seg = ini; seg <= hoje; seg = somaDias(seg, 7)) {
      let soma = 0, n = 0, alvo = 0, na = 0;
      for (let k = 0; k < 7; k += 1) {
        const iso = somaDias(seg, k);
        if (iso > hoje) break;
        const d = iso === hoje ? diaVivo(iso) : state.reg.dia[iso];
        if (d && d.n) { soma += d.kcal; n += 1; }
        if (d && d.alvo) { alvo += d.alvo.kcal; na += 1; }
      }
      barras.push({ dia: seg, kcal: n ? soma / n : 0, alvo: na ? alvo / na : m.kcal, rot: dataCurta(seg), destaque: false, dias: n, semana: true });
    }
  }
  return barras;
}
function caloriasHtml() {
  const barras = dadosCalorias(), semanal = barras.length && barras[0].semana;
  const g = graficoCalorias({ barras: barras, rotulo: "Calorias por " + (semanal ? "semana" : "dia") });
  state.cache.ptsCal = { pts: g.pts, barras: barras };
  let linhas = "";
  for (let i = barras.length - 1; i >= 0; i -= 1) {
    const b = barras[i];
    if (!b.kcal) continue;
    linhas += "<tr><td>" + (semanal ? "Semana de " + dataCurta(b.dia) : esc(rotuloDia(b.dia, hojeISO()))) + "</td><td>" + fmtInt(b.kcal) + "</td><td>" + fmtInt(b.alvo) + "</td></tr>";
  }
  return '<section class="card"><div class="sec-top"><h2>Calorias</h2><span class="rot">' + (semanal ? "média por semana" : "por dia") + "</span></div>" +
    '<div class="chart" id="chCal">' + g.svg + '<div class="tip" id="tipCal" hidden></div></div>' +
    '<div class="legenda"><span><i class="lg-barra"></i>Consumido</span><span><i class="lg-alvo"></i>Meta</span></div>' +
    (linhas ? '<details class="tabela"><summary>Ver em lista</summary><table><thead><tr><th>' + (semanal ? "Semana" : "Dia") + "</th><th>kcal</th><th>Meta</th></tr></thead><tbody>" + linhas + "</tbody></table></details>" : '<p class="vazio">Nada registrado nesse período.</p>') + "</section>";
}
function mediasHtml() {
  const hoje = hojeISO(), dias = Number(state.faixa) || 30;
  let n = 0, kcal = 0, p = 0, agua = 0, naFaixa = 0, comAgua = 0;
  for (let i = 0; i < dias; i += 1) {
    const iso = somaDias(hoje, -i), d = i === 0 ? diaVivo(iso) : state.reg.dia[iso];
    if (!d) continue;
    if (d.agua) { agua += d.agua; comAgua += 1; }
    if (!d.n) continue;
    n += 1; kcal += d.kcal; p += d.p;
    if (d.alvo) { const fx = faixaMeta(d.alvo); if (d.kcal >= fx[0] && d.kcal <= fx[1]) naFaixa += 1; }
  }
  return '<div class="tiles quatro">' +
    '<div class="tile"><span class="rot">Dias registrados</span><b>' + n + "</b><small>de " + dias + "</small></div>" +
    '<div class="tile"><span class="rot">Na faixa de calorias</span><b>' + naFaixa + "</b><small>" + plural(naFaixa, "dia", "dias") + "</small></div>" +
    '<div class="tile"><span class="rot">Média de calorias</span><b>' + (n ? fmtInt(kcal / n) : "—") + "</b><small>kcal por dia registrado</small></div>" +
    '<div class="tile"><span class="rot">Média de proteína</span><b>' + (n ? fmtInt(p / n) : "—") + "</b><small>g por dia registrado</small></div>" +
    '<div class="tile"><span class="rot">Média de água</span><b>' + (comAgua ? fmtL(agua / comAgua).replace(" L", "") : "—") + "</b><small>litros por dia</small></div></div>";
}
function pesagensHtml() {
  const ps = pesos();
  if (!ps.length) return "";
  let h = "";
  for (let i = ps.length - 1; i >= Math.max(0, ps.length - 12); i -= 1) {
    const p = ps[i], ant = ps[i - 1];
    h += '<li><button class="linha" data-act="peso" data-id="' + p.id + '"><span>' + esc(dataLonga(p.id)) + "</span><b>" + fmtKg(p.kg) + "</b><small>" + (ant ? fmtSinal(p.kg - ant.kg, 1) + " kg" : "início") + "</small></button></li>";
  }
  return '<section class="card"><h2>Pesagens</h2><ul class="linhas">' + h + "</ul></section>";
}
export function viewProgresso() {
  return '<div class="filtros">' + filtroHtml() + "</div>" + pesoHtml() + statsPesoHtml() + caloriasHtml() + mediasHtml() + pesagensHtml();
}

/* ---------- Missões ---------- */
function textoMissao(r) {
  if (r.id === "agua") return fmtL(r.valor) + " de " + fmtL(r.meta);
  if (r.id === "registro") return r.ok ? plural(r.valor, "# refeição registrada", "# refeições registradas") : r.valor + " de " + r.meta + " refeições registradas";
  if (r.id === "meta") {
    if (r.passou) return "Passou " + fmtInt(r.valor - r.meta[1]) + " kcal do limite de " + fmtInt(r.meta[1]);
    if (r.ok) return "Dentro da faixa de " + fmtInt(r.meta[0]) + " a " + fmtInt(r.meta[1]) + " kcal";
    return "Faltam " + fmtInt(r.meta[0] - r.valor) + " kcal para entrar na faixa de " + fmtInt(r.meta[0]) + " a " + fmtInt(r.meta[1]);
  }
  if (r.id === "proteina") return fmtInt(r.valor) + " de " + fmtInt(r.meta) + " g";
  return fmt1(r.valor) + " de 3 porções de 80 g";
}
function nivelHtml(g) {
  const n = g.nivel;
  return '<section class="nivel">' + selo(n.nivel) + '<div class="nv-t"><h2>Nível ' + n.nivel + "</h2><p>" + esc(n.titulo) + "</p>" +
    trilho(n.pct * 100, "xp") + '<p class="nv-xp"><b>' + fmtInt(n.xp - n.base) + "</b> de " + fmtInt(n.prox - n.base) + " XP para o nível " + (n.nivel + 1) + "</p></div>" +
    '<div class="nv-seq"><b>🔥 ' + g.seq.atual + "</b><span>" + plural(g.seq.atual, "dia seguido", "dias seguidos") + "</span><small>recorde " + g.seq.melhor + "</small></div></section>";
}
function missoesHtml(d) {
  const av = avaliarMissoes(d);
  let h = "";
  for (const r of av) {
    h += '<li class="ms' + (r.ok ? " ok" : "") + (r.passou ? " passou" : "") + '"><span class="ms-e" aria-hidden="true">' + r.emoji + '</span><div class="ms-t"><b>' + r.nome + "</b><span>" + esc(textoMissao(r)) + "</span>" +
      trilho((r.ok ? 1 : r.pct) * 100) + '</div><span class="xp-chip">' + (r.ok ? ICO.check : "+") + r.xp + " XP</span></li>";
  }
  let hb = "";
  for (const x of habitos()) {
    const on = !!(d.hab && d.hab[x.id]);
    hb += '<li><button class="hab' + (on ? " ok" : "") + '" data-act="habito" data-id="' + esc(x.id) + '" aria-pressed="' + on + '"><span class="hab-e" aria-hidden="true">' + esc(x.emoji || "✅") + '</span><span class="hab-n">' + esc(x.nome) +
      '</span><span class="hab-c">' + (on ? ICO.check : "") + "</span></button></li>";
  }
  return '<section class="card"><div class="sec-top"><h2>Missões de hoje</h2><span class="rot">valem XP até a meia-noite</span></div>' +
    (h ? '<ul class="ms-lista">' + h + "</ul>" : '<p class="vazio">Todas as missões estão desligadas. Ligue no Perfil.</p>') +
    '<div class="sec-top habs-top"><h3>Hábitos</h3><span class="rot">+15 XP cada</span></div>' +
    (hb ? '<ul class="habs">' + hb + "</ul>" : "") + '<button class="tracejado" data-act="habnovo">Criar hábito</button></section>';
}
function semanaHtml() {
  const hoje = hojeISO(), seg = inicioSemana(hoje);
  const dias = {};
  for (const iso of Object.keys(state.reg.dia)) dias[iso] = state.reg.dia[iso];
  dias[hoje] = diaVivo(hoje);
  let h = "";
  for (const r of avaliarSemana(dias, pesos(), seg)) {
    h += '<li class="ms' + (r.ok ? " ok" : "") + '"><span class="ms-e" aria-hidden="true">' + r.emoji + '</span><div class="ms-t"><b>' + r.nome + "</b><span>" + esc(r.desc) + ": " + Math.min(r.valor, r.alvo) + " de " + r.alvo + "</span>" +
      trilho(pct(r.valor, r.alvo)) + '</div><span class="xp-chip">' + (r.ok ? ICO.check : "+") + r.xp + " XP</span></li>";
  }
  return '<section class="card"><div class="sec-top"><h2>Desafios da semana</h2><span class="rot">até domingo, ' + dataCurta(somaDias(seg, 6)) + '</span></div><ul class="ms-lista">' + h + "</ul></section>";
}
function calendarioHtml() {
  const hoje = hojeISO(), niveis = {};
  for (const iso of Object.keys(state.reg.dia)) niveis[iso] = nivelCalor(state.reg.dia[iso]);
  niveis[hoje] = nivelCalor(diaVivo(hoje));
  let info = "Toque num dia para ver o resumo.";
  if (state.selCalor) {
    const d = state.selCalor === hoje ? diaVivo(hoje) : state.reg.dia[state.selCalor];
    if (!d) info = rotuloDia(state.selCalor, hoje) + ": nada registrado.";
    else {
      let ok = 0, tot = 0;
      for (const r of avaliarMissoes(d)) { tot += 1; if (r.ok) ok += 1; }
      info = rotuloDia(state.selCalor, hoje) + ": " + ok + " de " + tot + " missões, " + fmtInt(d.kcal || 0) + " kcal, " + fmtL(d.agua || 0) + " de água.";
    }
  }
  let leg = "";
  for (let i = 0; i <= 5; i += 1) leg += '<i class="mc h' + i + '"></i>';
  return '<section class="card"><div class="sec-top"><h2>Últimas 12 semanas</h2></div><div class="mapa-box">' + mapaCalor({ hoje: hoje, niveis: niveis, semanas: 12, sel: state.selCalor }) + "</div>" +
    '<div class="mapa-rodape"><p class="rot" id="calorInfo">' + esc(info) + '</p><span class="mapa-leg">menos ' + leg + " mais</span></div></section>";
}
function conquistasHtml(g) {
  let h = "", feitas = 0;
  for (const c of g.conquistas) {
    if (c.ok) feitas += 1;
    const prog = c.ok ? "conquistada" : c.indisponivel ? "precisa de meta de peso" : fmt1(Math.min(c.valor, c.alvo)) + " de " + c.alvo;
    h += '<button class="conq' + (c.ok ? " ok" : " off") + '" data-act="conq" data-id="' + c.id + '"><span class="cq-e" aria-hidden="true">' + c.emoji + "</span>" +
      '<span class="cq-n">' + esc(c.nome) + '</span><span class="cq-p">' + esc(prog) + "</span></button>";
  }
  return '<section class="card"><div class="sec-top"><h2>Conquistas</h2><span class="rot">' + feitas + " de " + g.conquistas.length + '</span></div><div class="conqs">' + h + "</div></section>";
}
export function viewMissoes() {
  const g = game(), d = diaVivo(hojeISO());
  return nivelHtml(g) + missoesHtml(d) + semanaHtml() + calendarioHtml() + conquistasHtml(g);
}

/* ---------- Perfil ---------- */
function instalado() { return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true; }
function ehIphone() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
function instalarHtml() {
  if (instalado()) return "";
  if (state.instalar) return '<section class="card"><h2>Instalar o app</h2><p class="nota">Coloque o Nutrition Max na tela inicial e abra como um aplicativo, até sem internet.</p><button class="btn largo" data-act="instalar">Instalar</button></section>';
  if (ehIphone()) return '<section class="card"><h2>Instalar no iPhone</h2><p class="nota">No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p></section>';
  return "";
}
function linhaToggle(nome, desc, attrs, on) {
  return '<label class="toggle"><span><b>' + nome + "</b>" + (desc ? "<small>" + desc + "</small>" : "") + '</span><input type="checkbox" ' + attrs + (on ? " checked" : "") + "></label>";
}
function avisosHtml(m) {
  const textos = {
    imc_baixo: "Seu IMC está abaixo de 18,5. O plano ficou em manutenção: perder peso agora só com acompanhamento profissional.",
    chegou: "Você chegou ao peso meta. O plano passou para manutenção. Defina uma nova meta se quiser continuar.",
    ritmo_limitado: "O ritmo foi limitado a 1% do seu peso por semana, o máximo que costuma ser seguro sem acompanhamento.",
    piso: "A meta ficou no mínimo de " + fmtInt(m.piso) + " kcal por dia. Abaixo disso, só com acompanhamento profissional.",
    gasto_baixo: "Seu gasto estimado já é baixo, então o plano segue o que você gasta. Mexer mais o corpo abre espaço para perder peso."
  };
  let h = "";
  for (const a of m.avisos) if (textos[a]) h += '<p class="aviso">' + textos[a] + "</p>";
  return h;
}
function planoHtml() {
  const p = perfil(), m = metas(), kg = pesoAtual();
  const ritmo = m.objetivo === "manter" ? "Manter o peso" : (m.ritmo < 0 ? "Perder " : "Ganhar ") + fmt1(Math.abs(m.ritmo)) + " kg por semana";
  return '<section class="card plano"><div class="sec-top"><h2>Seu plano</h2>' + (m.manual ? '<span class="tag">ajustado à mão</span>' : "") + "</div>" +
    '<div class="plano-kcal"><b>' + fmtInt(m.kcal) + '</b><span>kcal por dia</span></div>' +
    '<div class="plano-macros"><span class="m-prot"><i></i>Proteína <b>' + m.prot + ' g</b></span><span class="m-carb"><i></i>Carboidrato <b>' + m.carb + ' g</b></span><span class="m-gord"><i></i>Gordura <b>' + m.gord + " g</b></span></div>" +
    '<dl class="plano-g"><div><dt>Objetivo</dt><dd>' + esc(ritmo) + "</dd></div><div><dt>Água</dt><dd>" + fmtL(m.agua) + "</dd></div>" +
    "<div><dt>Gasto em repouso</dt><dd>" + fmtInt(m.tmb) + " kcal</dd></div><div><dt>Gasto total estimado</dt><dd>" + fmtInt(m.gasto) + " kcal</dd></div>" +
    "<div><dt>Atividade</dt><dd>" + esc(atividadeDe(p.atividade).nome) + "</dd></div><div><dt>Estilo</dt><dd>" + esc(dietaDe(p.dieta).nome) + "</dd></div></dl>" +
    avisosHtml(m) +
    '<div class="acoes2"><button class="btn ghost" data-act="metas">Ajustar à mão</button><button class="btn" data-act="editarplano">Refazer o plano</button></div>' +
    '<p class="nota">Calorias pela fórmula de Mifflin-St Jeor, com ' + fmtKg(kg) + " e " + p.altura + " cm. É uma estimativa: acompanhe o peso por algumas semanas e ajuste.</p></section>";
}
export function viewPerfil() {
  const p = perfil(), kg = pesoAtual(), m = metas();
  const v = imc(kg, p.altura);
  let refs = "";
  for (const r of REFEICOES) refs += linhaToggle(r.emoji + " " + r.nome, "", 'data-cfg="ref" data-id="' + r.id + '"', refeicoesAtivas().indexOf(r.id) !== -1);
  let ms = "";
  const ativas = missoesAtivas();
  for (const x of MISSOES) ms += linhaToggle(x.emoji + " " + x.nome, "+" + x.xp + " XP", 'data-cfg="missao" data-id="' + x.id + '"', ativas.indexOf(x.id) !== -1);
  let hb = "";
  for (const x of habitos()) hb += '<li class="linha-acao"><span>' + esc((x.emoji || "✅") + " " + x.nome) + '</span><button class="link perigo" data-act="habdel" data-id="' + esc(x.id) + '">Remover</button></li>';
  let copos = "";
  for (const c of [150, 200, 250, 300, 350, 500]) copos += '<button data-act="copotam" data-v="' + c + '" aria-pressed="' + ((Number(p.copo) || 250) === c) + '">' + c + " ml</button>";
  let meus = "";
  for (const a of ativos("alimento")) meus += '<li><button class="linha" data-act="alimento" data-id="' + esc(a.id) + '"><span>' + esc((a.emoji || "🍽️") + " " + a.nome) + "</span><small>" + fmtInt(a.kcal) + " kcal/100 g</small></button></li>";
  let combos = "";
  for (const c of ativos("combo")) combos += '<li><button class="linha" data-act="combo" data-id="' + esc(c.id) + '"><span>' + esc((c.emoji || "🍱") + " " + c.nome) + "</span><small>" + plural((c.itens || []).length, "# item", "# itens") + "</small></button></li>";
  const tema = state.tema || "auto";
  let temas = "";
  for (const t of [["auto", "Automático"], ["claro", "Claro"], ["escuro", "Escuro"]]) temas += '<button data-act="tema" data-v="' + t[0] + '" aria-pressed="' + (tema === t[0]) + '">' + t[1] + "</button>";
  return '<section class="eu"><span class="eu-av" aria-hidden="true">' + esc((p.nome || state.email || "?").trim().charAt(0).toUpperCase()) + '</span><div><h2>' + esc(p.nome || "Você") + "</h2><p>" +
    m.anos + " anos, " + p.altura + " cm, " + fmtKg(kg) + ", IMC " + fmt1(v) + "</p></div></section>" +
    planoHtml() +
    '<section class="card"><h2>Refeições do dia</h2><div class="toggles">' + refs + "</div></section>" +
    '<section class="card"><h2>Missões</h2><div class="toggles">' + ms + "</div>" +
    '<h3 class="sub">Hábitos</h3>' + (hb ? '<ul class="linhas">' + hb + "</ul>" : '<p class="vazio">Crie hábitos como caminhar, dormir cedo ou ficar sem refrigerante.</p>') +
    '<button class="tracejado" data-act="habnovo">Criar hábito</button></section>' +
    '<section class="card"><h2>Água</h2><p class="rot">Tamanho do seu copo</p><div class="seg seis">' + copos + "</div>" +
    '<button class="link" data-act="metas">Mudar a meta de água (' + fmtL(m.agua) + ")</button></section>" +
    '<section class="card"><h2>Meus alimentos</h2>' + (meus ? '<ul class="linhas">' + meus + "</ul>" : '<p class="vazio">Alimentos que você cadastrar ou ler pelo código de barras aparecem aqui.</p>') + "</section>" +
    '<section class="card"><h2>Refeições salvas</h2>' + (combos ? '<ul class="linhas">' + combos + "</ul>" : '<p class="vazio">Monte um prato e toque em “Salvar como refeição” para repetir com um toque.</p>') + "</section>" +
    instalarHtml() +
    '<section class="card"><h2>Aparência</h2><div class="seg tres">' + temas + "</div></section>" +
    '<section class="card"><h2>Seus dados</h2><p class="nota">Planilhas em CSV, que abrem no Excel e no Google Planilhas.</p><div class="acoes2"><button class="btn ghost" data-act="csv" data-v="itens">Baixar diário</button><button class="btn ghost" data-act="csv" data-v="pesos">Baixar pesagens</button></div>' +
    '<button class="link perigo" data-act="apagartudo">Apagar todos os meus dados</button></section>' +
    '<section class="card"><h2>Conta</h2><p class="rot">' + esc(state.email) + '</p><button class="btn ghost" data-act="sair">Sair da conta</button></section>' +
    '<p class="rodape">Valores nutricionais da Tabela Brasileira de Composição de Alimentos (TACO, NEPA/UNICAMP) e, quando ela não tem o alimento, de outras fontes indicadas em cada um. Os números são estimativas e não substituem um nutricionista.</p>';
}

/* ---------- Entrar ---------- */
export function viewAuth() {
  if (state.recovery) {
    return '<section class="entrada"><div class="ent-marca">' + LOGO + "<h1>Criar nova senha</h1></div><p class=\"lead\">Digite a senha nova da sua conta.</p>" +
      '<form class="fields" data-submit="newpass"><div class="field"><label for="aPass">Nova senha</label><input id="aPass" type="password" autocomplete="new-password" minlength="6" required></div>' +
      (state.authMsg ? '<p class="hint" role="alert">' + esc(state.authMsg) + "</p>" : "") + '<button class="btn" type="submit">Salvar senha</button></form></section>';
  }
  const criar = state.authMode === "criar";
  return '<section class="entrada"><div class="ent-marca">' + LOGO + "<h1>Nutrition Max</h1></div>" +
    '<p class="lead">Jogue no prato o que você comeu, acompanhe calorias, proteína e água, e suba de nível cumprindo missões.</p>' +
    '<div class="seg" role="group" aria-label="Entrar ou criar conta"><button data-act="authmode" data-v="entrar" aria-pressed="' + !criar + '">Já tenho conta</button><button data-act="authmode" data-v="criar" aria-pressed="' + criar + '">Criar conta</button></div>' +
    '<form class="fields" data-submit="auth"><div class="field"><label for="aEmail">E-mail</label><input id="aEmail" type="email" autocomplete="email" required value="' + esc(state.authEmail || "") + '"></div>' +
    '<div class="field"><label for="aPass">Senha</label><input id="aPass" type="password" autocomplete="' + (criar ? "new-password" : "current-password") + '" minlength="6" required></div>' +
    (state.authMsg ? '<p class="hint" role="alert">' + esc(state.authMsg) + "</p>" : "") +
    '<button class="btn" type="submit">' + (criar ? "Criar conta" : "Entrar") + "</button>" +
    (criar ? "" : '<button class="link" type="button" data-act="forgot">Esqueci a senha</button>') + "</form></section>";
}

/* ---------- Montar o plano ---------- */
export const PASSOS = ["voce", "rotina", "objetivo", "plano"];
function opcoesHtml(lista, campo, atual) {
  let h = "";
  for (const o of lista) h += '<button type="button" class="opcao" data-act="wset" data-k="' + campo + '" data-v="' + o.id + '" aria-pressed="' + (atual === o.id) + '"><b>' + esc(o.nome) + "</b><small>" + esc(o.desc) + "</small></button>";
  return '<div class="opcoes">' + h + "</div>";
}
function campo(id, rotulo, valor, attrs, sufixo) {
  return '<div class="field"><label for="' + id + '">' + rotulo + '</label><div class="com-sufixo"><input id="' + id + '" ' + attrs + ' value="' + esc(valor == null ? "" : valor) + '">' +
    (sufixo ? "<span>" + sufixo + "</span>" : "") + "</div></div>";
}
function passoVoce(d) {
  return "<h1>Vamos montar seu plano</h1><p class=\"lead\">Com esses dados o app calcula quanto seu corpo gasta e quanto comer por dia.</p>" +
    '<div class="fields">' + campo("wNome", "Como quer ser chamado", d.nome, 'type="text" maxlength="40" autocomplete="given-name" data-bind="nome"', "") +
    '<div class="field"><span class="flabel">Sexo biológico (muda a fórmula)</span><div class="seg dois"><button type="button" data-act="wset" data-k="sexo" data-v="f" aria-pressed="' + (d.sexo === "f") + '">Feminino</button>' +
    '<button type="button" data-act="wset" data-k="sexo" data-v="m" aria-pressed="' + (d.sexo === "m") + '">Masculino</button></div></div>' +
    campo("wNasc", "Data de nascimento", d.nasc, 'type="date" data-bind="nasc" max="' + somaDias(hojeISO(), -365 * 18) + '"', "") +
    '<div class="duas">' + campo("wAltura", "Altura", d.altura, 'type="text" inputmode="numeric" maxlength="3" data-bind="altura" placeholder="170"', "cm") +
    campo("wPeso", "Peso atual", d.peso, 'type="text" inputmode="decimal" maxlength="5" data-bind="peso" placeholder="72,5"', "kg") + "</div></div>";
}
function passoRotina(d) {
  return "<h1>Como é sua rotina?</h1><p class=\"lead\">Conte o movimento do dia a dia e os treinos. Na dúvida, escolha o mais baixo.</p>" + opcoesHtml(ATIVIDADES, "atividade", d.atividade);
}
function passoObjetivo(d) {
  let h = "<h1>Qual é o objetivo?</h1>" + opcoesHtml(OBJETIVOS, "objetivo", d.objetivo);
  if (d.objetivo !== "manter") {
    let rs = "";
    for (const r of RITMOS[d.objetivo]) rs += '<button type="button" data-act="wset" data-k="ritmo" data-v="' + r + '" aria-pressed="' + (Number(d.ritmo) === r) + '">' + fmt1(r) + " kg</button>";
    h += '<div class="field"><span class="flabel">Ritmo por semana</span><div class="seg' + (RITMOS[d.objetivo].length === 2 ? " dois" : "") + '">' + rs + "</div></div>" +
      campo("wMeta", "Peso meta (opcional)", d.pesoMeta, 'type="text" inputmode="decimal" maxlength="5" data-bind="pesoMeta" placeholder="' + (d.objetivo === "perder" ? "65" : "80") + '"', "kg");
  }
  h += '<div class="field"><span class="flabel">Estilo de alimentação</span>' + opcoesHtml(DIETAS, "dieta", d.dieta) + "</div>";
  return h;
}
function passoPlano(d, m) {
  const ritmo = m.objetivo === "manter" ? "manter o peso" : (m.ritmo < 0 ? "perder " : "ganhar ") + fmt1(Math.abs(m.ritmo)) + " kg por semana";
  const meta = Number(String(d.pesoMeta).replace(",", ".")) || 0, kg = Number(String(d.peso).replace(",", ".")) || 0;
  const data = d.objetivo !== "manter" && meta ? previsaoMeta(kg, meta, m.ritmo, hojeISO()) : null;
  return "<h1>Seu plano está pronto</h1><p class=\"lead\">Para " + esc(ritmo) + (data ? ", chegando a " + fmtKg(meta) + " por volta de " + dataLonga(data) : "") + ".</p>" +
    '<div class="plano-kcal grande-centro"><b>' + fmtInt(m.kcal) + '</b><span>kcal por dia</span></div>' +
    '<div class="plano-macros"><span class="m-prot"><i></i>Proteína <b>' + m.prot + ' g</b></span><span class="m-carb"><i></i>Carboidrato <b>' + m.carb + ' g</b></span><span class="m-gord"><i></i>Gordura <b>' + m.gord + " g</b></span></div>" +
    '<dl class="plano-g"><div><dt>Água</dt><dd>' + fmtL(m.agua) + "</dd></div><div><dt>Gasto em repouso</dt><dd>" + fmtInt(m.tmb) + " kcal</dd></div><div><dt>Gasto total</dt><dd>" + fmtInt(m.gasto) + " kcal</dd></div><div><dt>IMC</dt><dd>" + fmt1(m.imc) + "</dd></div></dl>" +
    avisosHtml(m) + '<p class="nota">Dá para ajustar tudo depois no Perfil.</p>';
}
export function perfilDoDraft(d) {
  return {
    nome: String(d.nome || "").trim(), sexo: d.sexo, nasc: d.nasc, altura: Number(d.altura), atividade: d.atividade, objetivo: d.objetivo,
    ritmo: Number(d.ritmo) || 0.5, pesoMeta: Number(String(d.pesoMeta || "").replace(",", ".")) || 0, dieta: d.dieta
  };
}
export function viewSetup() {
  const d = state.draft, passo = PASSOS[state.step];
  let corpo;
  if (passo === "voce") corpo = passoVoce(d);
  else if (passo === "rotina") corpo = passoRotina(d);
  else if (passo === "objetivo") corpo = passoObjetivo(d);
  else corpo = passoPlano(d, calcularMetas(perfilDoDraft(d), Number(String(d.peso).replace(",", ".")), hojeISO()));
  let dots = "";
  for (let i = 0; i < PASSOS.length; i += 1) dots += "<i" + (i <= state.step ? ' class="on"' : "") + "></i>";
  const ultimo = state.step === PASSOS.length - 1;
  return '<section class="wiz"><div class="dots" aria-label="Passo ' + (state.step + 1) + " de " + PASSOS.length + '">' + dots + "</div>" + corpo +
    (state.wizMsg ? '<p class="hint" role="alert">' + esc(state.wizMsg) + "</p>" : "") +
    '<div class="wiz-acoes">' + (state.step > 0 ? '<button class="btn ghost" data-act="wvoltar">Voltar</button>' : state.editando ? '<button class="btn ghost" data-act="wcancelar">Cancelar</button>' : "") +
    '<button class="btn" data-act="wseguir">' + (ultimo ? (state.editando ? "Salvar plano" : "Começar") : "Continuar") + "</button></div></section>";
}

export function skeleton() {
  return '<div class="carregando" aria-label="Carregando"><div class="sk sk-prato"></div><div class="sk" style="height:18px;width:50%;margin:18px auto 0"></div><div class="sk" style="height:120px;margin-top:22px"></div></div>';
}
