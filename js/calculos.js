import { arred, clamp, dataDe, diffDias, inicioSemana, somaDias } from "./util.js";

export const ATIVIDADES = [
  { id: "sed", nome: "Sedentário", desc: "Trabalho sentado e quase nenhum exercício", fator: 1.2 },
  { id: "leve", nome: "Pouco ativo", desc: "Caminhadas ou treino leve de 1 a 3 vezes por semana", fator: 1.375 },
  { id: "mod", nome: "Ativo", desc: "Treino moderado de 3 a 5 vezes por semana", fator: 1.55 },
  { id: "alto", nome: "Muito ativo", desc: "Treino puxado 6 ou 7 vezes por semana", fator: 1.725 },
  { id: "atleta", nome: "Atleta", desc: "Dois treinos por dia ou trabalho braçal pesado", fator: 1.9 }
];
export const OBJETIVOS = [
  { id: "perder", nome: "Perder peso", desc: "Comer um pouco menos do que o corpo gasta" },
  { id: "manter", nome: "Manter o peso", desc: "Comer o que gasta e caprichar na qualidade" },
  { id: "ganhar", nome: "Ganhar massa", desc: "Comer um pouco a mais, com bastante proteína" }
];
export const RITMOS = { perder: [0.25, 0.5, 0.75, 1], ganhar: [0.25, 0.5] };
export const DIETAS = [
  { id: "equilibrada", nome: "Equilibrada", desc: "Proteína na medida e carboidrato à vontade", gkg: 1.6, gord: 0.3 },
  { id: "proteica", nome: "Mais proteína", desc: "Segura a fome e ajuda a preservar músculo", gkg: 2, gord: 0.25 },
  { id: "lowcarb", nome: "Menos carboidrato", desc: "Carboidrato em cerca de um quarto das calorias", gkg: 1.8, carb: 0.25 }
];
export const REFEICOES = [
  { id: "cafe", nome: "Café da manhã", emoji: "☕", de: 4, ate: 10 },
  { id: "almoco", nome: "Almoço", emoji: "🍽️", de: 10, ate: 15 },
  { id: "lanche", nome: "Lanche", emoji: "🍎", de: 15, ate: 18 },
  { id: "jantar", nome: "Jantar", emoji: "🌙", de: 18, ate: 22 },
  { id: "ceia", nome: "Ceia", emoji: "🌜", de: 22, ate: 4 }
];
export const KCAL_POR_KG = 7700;
export const FAIXA_META = { perder: [0.85, 1.05], manter: [0.9, 1.1], ganhar: [0.95, 1.15] };
export const PORCAO_FV = 80;
export const XP_HABITO = 15;
export const MISSOES = [
  { id: "agua", emoji: "💧", nome: "Hidratação", xp: 30 },
  { id: "registro", emoji: "📝", nome: "Diário em dia", xp: 20 },
  { id: "meta", emoji: "🎯", nome: "Na faixa de calorias", xp: 40 },
  { id: "proteina", emoji: "💪", nome: "Proteína batida", xp: 30 },
  { id: "fv", emoji: "🥦", nome: "Frutas e verduras", xp: 20 }
];
export const DESAFIOS = [
  { id: "constancia", emoji: "📅", nome: "Constância", desc: "Registrar comida em 5 dias da semana", alvo: 5, xp: 100 },
  { id: "hidratada", emoji: "🌊", nome: "Semana hidratada", desc: "Bater a meta de água em 5 dias da semana", alvo: 5, xp: 80 },
  { id: "pesagem", emoji: "⚖️", nome: "Pesagem da semana", desc: "Registrar o peso pelo menos uma vez", alvo: 1, xp: 30 }
];
export const TITULOS = [[1, "Começando"], [2, "Aprendiz"], [3, "Focado"], [5, "Determinado"], [7, "Disciplinado"], [10, "Consistente"], [15, "Imparável"], [20, "Mestre do prato"], [30, "Lenda"]];
export const CONQUISTAS = [
  { id: "primeiro", emoji: "🍽️", nome: "Primeiro prato", desc: "Registrar a primeira refeição", alvo: 1 },
  { id: "semana", emoji: "🔥", nome: "Semana de ferro", desc: "Registrar comida 7 dias seguidos", alvo: 7 },
  { id: "mes", emoji: "🏆", nome: "Mês imparável", desc: "Registrar comida 30 dias seguidos", alvo: 30 },
  { id: "cem", emoji: "💯", nome: "Centenário", desc: "Chegar a 100 dias com registro", alvo: 100 },
  { id: "agua", emoji: "💧", nome: "Fonte de vida", desc: "Bater a meta de água em 7 dias", alvo: 7 },
  { id: "proteina", emoji: "💪", nome: "Proteína em dia", desc: "Bater a proteína em 10 dias", alvo: 10 },
  { id: "meta", emoji: "🎯", nome: "Na mosca", desc: "Ficar na faixa de calorias em 10 dias", alvo: 10 },
  { id: "fv", emoji: "🧺", nome: "Feira em casa", desc: "Bater frutas e verduras em 10 dias", alvo: 10 },
  { id: "perfeito", emoji: "✨", nome: "Dia perfeito", desc: "Cumprir todas as missões de um dia", alvo: 1 },
  { id: "balanca", emoji: "⚖️", nome: "Balança amiga", desc: "Se pesar em 4 semanas diferentes", alvo: 4 },
  { id: "kg1", emoji: "🌱", nome: "Primeiro quilo", desc: "Andar 1 kg rumo ao peso meta", alvo: 1, peso: true },
  { id: "kg5", emoji: "🌳", nome: "Cinco quilos", desc: "Andar 5 kg rumo ao peso meta", alvo: 5, peso: true },
  { id: "chegou", emoji: "🥇", nome: "Meta alcançada", desc: "Chegar ao peso meta", alvo: 1, peso: true },
  { id: "nivel5", emoji: "⭐", nome: "Nível 5", desc: "Alcançar o nível 5", alvo: 5 },
  { id: "nivel10", emoji: "🌟", nome: "Nível 10", desc: "Alcançar o nível 10", alvo: 10 },
  { id: "chef", emoji: "🧑‍🍳", nome: "Chef de casa", desc: "Salvar 3 refeições prontas", alvo: 3 },
  { id: "habito", emoji: "🧭", nome: "Hábito de ouro", desc: "Marcar 30 hábitos", alvo: 30 }
];

function achar(lista, id, padrao) {
  for (const x of lista) if (x.id === id) return x;
  return padrao;
}
export function atividadeDe(id) { return achar(ATIVIDADES, id, ATIVIDADES[1]); }
export function dietaDe(id) { return achar(DIETAS, id, DIETAS[0]); }
export function objetivoDe(id) { return achar(OBJETIVOS, id, OBJETIVOS[1]); }
export function refeicaoDe(id) { return achar(REFEICOES, id, REFEICOES[0]); }
export function missaoDe(id) { return achar(MISSOES, id, null); }
export function refeicaoDaHora(h, ativas) {
  for (const r of REFEICOES) {
    if (ativas.indexOf(r.id) === -1) continue;
    if (r.de < r.ate ? h >= r.de && h < r.ate : h >= r.de || h < r.ate) return r.id;
  }
  return ativas[0] || "almoco";
}

/* ---------- Corpo e metas ---------- */
export function idade(nasc, hoje) {
  const n = dataDe(nasc), h = dataDe(hoje);
  let a = h.getFullYear() - n.getFullYear();
  if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) a -= 1;
  return a;
}
export function imc(kg, cm) { const m = (Number(cm) || 0) / 100; return m > 0 ? kg / (m * m) : 0; }
export function pesoPorImc(valor, cm) { const m = cm / 100; return valor * m * m; }
export function classeImc(v) {
  if (v < 18.5) return "Abaixo do peso";
  if (v < 25) return "Peso adequado";
  if (v < 30) return "Sobrepeso";
  if (v < 35) return "Obesidade grau I";
  if (v < 40) return "Obesidade grau II";
  return "Obesidade grau III";
}
// Mifflin-St Jeor: a fórmula de gasto em repouso mais precisa para adultos.
export function tmb(sexo, kg, cm, anos) {
  const base = 10 * kg + 6.25 * cm - 5 * anos;
  return sexo === "m" ? base + 5 : base - 161;
}
// Em quem tem IMC alto, proteína por quilo do peso total exagera: usa o peso de IMC 27 como teto.
export function pesoReferencia(kg, cm) { return Math.min(kg, pesoPorImc(27, cm)); }
export function macrosPara(kcal, ref, dieta) {
  let prot = ref * dieta.gkg;
  if (prot * 4 > kcal * 0.35) prot = kcal * 0.35 / 4;
  let carb, gord;
  if (dieta.carb) {
    carb = kcal * dieta.carb / 4;
    gord = (kcal - prot * 4 - carb * 4) / 9;
  } else {
    gord = kcal * dieta.gord / 9;
    carb = (kcal - prot * 4 - gord * 9) / 4;
  }
  if (carb < 0) { carb = 0; gord = (kcal - prot * 4) / 9; }
  return { prot: Math.round(prot), carb: Math.round(carb), gord: Math.round(Math.max(0, gord)) };
}
export function pisoKcal(sexo) { return sexo === "m" ? 1500 : 1200; }
export function calcularMetas(perfil, kg, hoje) {
  const anos = idade(perfil.nasc, hoje);
  const basal = tmb(perfil.sexo, kg, perfil.altura, anos);
  const gasto = basal * atividadeDe(perfil.atividade).fator;
  const piso = pisoKcal(perfil.sexo);
  const valorImc = imc(kg, perfil.altura);
  const meta = Number(perfil.pesoMeta) || 0;
  const avisos = [];
  let objetivo = perfil.objetivo || "manter";
  if (objetivo === "perder" && valorImc < 18.5) { objetivo = "manter"; avisos.push("imc_baixo"); }
  else if (objetivo === "perder" && meta && kg <= meta) { objetivo = "manter"; avisos.push("chegou"); }
  else if (objetivo === "ganhar" && meta && kg >= meta) { objetivo = "manter"; avisos.push("chegou"); }
  let ritmo = 0, kcal = gasto;
  if (objetivo === "perder") {
    const pedido = Number(perfil.ritmo) || 0.5;
    ritmo = Math.min(pedido, kg * 0.01);
    if (ritmo < pedido - 1e-9) avisos.push("ritmo_limitado");
    kcal = gasto - ritmo * KCAL_POR_KG / 7;
    if (kcal < piso) {
      kcal = Math.min(piso, gasto);
      ritmo = Math.max(0, (gasto - kcal) * 7 / KCAL_POR_KG);
      avisos.push(gasto <= piso ? "gasto_baixo" : "piso");
    }
  } else if (objetivo === "ganhar") {
    ritmo = Number(perfil.ritmo) || 0.25;
    kcal = gasto + ritmo * KCAL_POR_KG / 7;
  }
  kcal = Math.round(kcal / 10) * 10;
  const m = macrosPara(kcal, pesoReferencia(kg, perfil.altura), dietaDe(perfil.dieta));
  return {
    anos: anos, tmb: Math.round(basal), gasto: Math.round(gasto), kcal: kcal, prot: m.prot, carb: m.carb, gord: m.gord,
    fibra: Math.max(25, Math.round(kcal / 1000 * 14)), agua: clamp(Math.round(kg * 35 / 50) * 50, 1500, 4500),
    objetivo: objetivo, ritmo: objetivo === "perder" ? -arred(ritmo, 2) : arred(ritmo, 2), imc: valorImc, piso: piso, avisos: avisos, manual: false
  };
}
export function metasFinais(perfil, kg, hoje) {
  const m = calcularMetas(perfil, kg, hoje);
  const man = perfil.manual || {};
  if (man.kcal) {
    m.kcal = Math.round(man.kcal);
    const mm = macrosPara(m.kcal, pesoReferencia(kg, perfil.altura), dietaDe(perfil.dieta));
    m.prot = mm.prot; m.carb = mm.carb; m.gord = mm.gord; m.manual = true;
  }
  if (man.prot) { m.prot = Math.round(man.prot); m.manual = true; }
  if (man.carb) { m.carb = Math.round(man.carb); m.manual = true; }
  if (man.gord) { m.gord = Math.round(man.gord); m.manual = true; }
  if (!man.kcal && (man.prot || man.carb || man.gord)) m.kcal = Math.round(m.prot * 4 + m.carb * 4 + m.gord * 9);
  if (perfil.aguaMeta) m.agua = Math.round(perfil.aguaMeta);
  m.fibra = Math.max(25, Math.round(m.kcal / 1000 * 14));
  return m;
}

/* ---------- Nutrientes ---------- */
export function gramasDe(it) { return (Number(it.qtd) || 0) * (Number(it.gpu) || 0); }
export function nutrientesDe(it) {
  const g = gramasDe(it), f = g / 100, a = it.a || {};
  return { kcal: (a.k || 0) * f, p: (a.p || 0) * f, c: (a.c || 0) * f, g: (a.g || 0) * f, f: (a.f || 0) * f, na: (a.na || 0) * f, fv: a.fv ? g : 0 };
}
export function somarNutrientes(itens) {
  const t = { kcal: 0, p: 0, c: 0, g: 0, f: 0, na: 0, fv: 0 };
  for (const it of itens) {
    const n = nutrientesDe(it);
    t.kcal += n.kcal; t.p += n.p; t.c += n.c; t.g += n.g; t.f += n.f; t.na += n.na; t.fv += n.fv;
  }
  return t;
}
export function resumoDia(itens) {
  const t = somarNutrientes(itens);
  const refs = {};
  for (const it of itens) refs[it.ref] = 1;
  return {
    kcal: Math.round(t.kcal), p: arred(t.p, 1), c: arred(t.c, 1), g: arred(t.g, 1), f: arred(t.f, 1),
    na: Math.round(t.na), fv: Math.round(t.fv), refs: Object.keys(refs).length, n: itens.length
  };
}

/* ---------- Missões ---------- */
export function faixaMeta(alvo) {
  const f = FAIXA_META[alvo.obj] || FAIXA_META.manter;
  return [Math.round(alvo.kcal * f[0]), Math.round(alvo.kcal * f[1])];
}
function avaliarMissao(ms, dia, alvo) {
  let valor = 0, meta = 1, ok = false, pct = 0, passou = false;
  if (ms.id === "agua") {
    valor = dia.agua || 0; meta = alvo.agua || 2000; ok = valor >= meta; pct = valor / meta;
  } else if (ms.id === "registro") {
    valor = dia.refs || 0; meta = Math.max(1, Math.min(3, alvo.refs || 3)); ok = valor >= meta; pct = valor / meta;
  } else if (ms.id === "meta") {
    meta = faixaMeta(alvo); valor = dia.kcal || 0;
    ok = valor >= meta[0] && valor <= meta[1]; passou = valor > meta[1];
    pct = passou ? 1 : valor / meta[0];
  } else if (ms.id === "proteina") {
    valor = dia.p || 0; meta = Math.max(1, Math.round((alvo.p || 0) * 0.9)); ok = valor >= meta; pct = valor / meta;
  } else if (ms.id === "fv") {
    valor = (dia.fv || 0) / PORCAO_FV; meta = 3; ok = valor >= meta; pct = valor / meta;
  }
  return { id: ms.id, emoji: ms.emoji, nome: ms.nome, xp: ms.xp, ok: ok, valor: valor, meta: meta, pct: clamp(pct, 0, 1), passou: passou };
}
export function avaliarMissoes(dia) {
  const out = [];
  if (!dia || !dia.alvo) return out;
  const ativas = dia.alvo.m || [];
  for (const ms of MISSOES) if (ativas.indexOf(ms.id) !== -1) out.push(avaliarMissao(ms, dia, dia.alvo));
  return out;
}
export function xpDoDia(dia) {
  let xp = 0;
  for (const r of avaliarMissoes(dia)) if (r.ok) xp += r.xp;
  return xp + Object.keys((dia && dia.hab) || {}).length * XP_HABITO;
}
export function nivelCalor(dia) {
  if (!dia) return 0;
  const av = avaliarMissoes(dia);
  const hab = Object.keys(dia.hab || {}).length;
  if (!dia.n && !dia.agua && !hab) return 0;
  let ok = hab, total = hab;
  for (const r of av) { total += 1; if (r.ok) ok += 1; }
  return total ? 1 + Math.floor(4 * ok / total) : 1;
}
export function avaliarSemana(dias, pesos, seg) {
  const fim = somaDias(seg, 6);
  let registros = 0, agua = 0, pesagens = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = dias[somaDias(seg, i)];
    if (!d) continue;
    if (d.n > 0) registros += 1;
    if (d.alvo && (d.agua || 0) >= d.alvo.agua) agua += 1;
  }
  for (const p of pesos) if (p.id >= seg && p.id <= fim) pesagens += 1;
  const valores = { constancia: registros, hidratada: agua, pesagem: pesagens };
  const out = [];
  for (const d of DESAFIOS) out.push({ id: d.id, emoji: d.emoji, nome: d.nome, desc: d.desc, xp: d.xp, alvo: d.alvo, valor: valores[d.id], ok: valores[d.id] >= d.alvo });
  return out;
}

/* ---------- Níveis, sequência e conquistas ---------- */
export function xpParaNivel(n) { return 50 * n * (n - 1); }
export function nivelDe(xp) {
  let n = 1;
  while (xpParaNivel(n + 1) <= xp) n += 1;
  const base = xpParaNivel(n), prox = xpParaNivel(n + 1);
  let titulo = TITULOS[0][1];
  for (const t of TITULOS) if (n >= t[0]) titulo = t[1];
  return { nivel: n, xp: xp, base: base, prox: prox, titulo: titulo, pct: (xp - base) / (prox - base) };
}
export function sequencias(dias, hoje) {
  const datas = [];
  for (const iso of Object.keys(dias)) if (dias[iso] && dias[iso].n > 0 && iso <= hoje) datas.push(iso);
  datas.sort();
  let melhor = 0, run = 0, prev = null;
  for (const iso of datas) {
    run = prev && diffDias(prev, iso) === 1 ? run + 1 : 1;
    if (run > melhor) melhor = run;
    prev = iso;
  }
  let atual = 0;
  let cursor = dias[hoje] && dias[hoje].n > 0 ? hoje : somaDias(hoje, -1);
  while (dias[cursor] && dias[cursor].n > 0) { atual += 1; cursor = somaDias(cursor, -1); }
  return { atual: atual, melhor: Math.max(melhor, atual), total: datas.length };
}
function progressoConquista(c, s) {
  const v = {
    primeiro: s.seq.total, semana: s.seq.melhor, mes: s.seq.melhor, cem: s.seq.total, agua: s.cont.agua,
    proteina: s.cont.proteina, meta: s.cont.meta, fv: s.cont.fv, perfeito: s.cont.perfeito, balanca: s.semanasPesagem,
    kg1: s.andou, kg5: s.andou, chegou: s.chegou ? 1 : 0, nivel5: s.nivel.nivel, nivel10: s.nivel.nivel, chef: s.combos, habito: s.cont.habitos
  }[c.id] || 0;
  const indisponivel = !!c.peso && !s.temMetaPeso;
  return { valor: Math.max(0, v), ok: !indisponivel && v >= c.alvo, indisponivel: indisponivel };
}
export function gamificacao(dados) {
  const dias = dados.dias, pesos = dados.pesos, perfil = dados.perfil || {}, hoje = dados.hoje;
  const cont = { agua: 0, proteina: 0, meta: 0, fv: 0, registro: 0, perfeito: 0, habitos: 0 };
  let xp = 0;
  const isoDias = Object.keys(dias).sort();
  for (const iso of isoDias) {
    const d = dias[iso];
    if (!d || iso > hoje) continue;
    const av = avaliarMissoes(d);
    let todas = av.length >= 4;
    for (const r of av) {
      if (r.ok) { xp += r.xp; cont[r.id] += 1; } else todas = false;
    }
    const nh = Object.keys(d.hab || {}).length;
    xp += nh * XP_HABITO; cont.habitos += nh;
    if (todas) cont.perfeito += 1;
  }
  let semanasPesagem = 0;
  let primeiro = isoDias.length ? isoDias[0] : null;
  if (pesos.length && (!primeiro || pesos[0].id < primeiro)) primeiro = pesos[0].id;
  if (primeiro && primeiro <= hoje) {
    const fim = inicioSemana(hoje);
    for (let seg = inicioSemana(primeiro); seg <= fim; seg = somaDias(seg, 7)) {
      const av = avaliarSemana(dias, pesos, seg);
      for (const r of av) if (r.ok) xp += r.xp;
      if (av[2].ok) semanasPesagem += 1;
    }
  }
  const seq = sequencias(dias, hoje);
  const nivel = nivelDe(xp);
  const atual = pesos.length ? pesos[pesos.length - 1].kg : Number(perfil.pesoInicial) || 0;
  const inicio = Number(perfil.pesoInicial) || (pesos.length ? pesos[0].kg : atual);
  const meta = Number(perfil.pesoMeta) || 0;
  let andou = 0, chegou = false;
  if (perfil.objetivo === "perder") { andou = arred(inicio - atual, 1); chegou = meta > 0 && atual <= meta; }
  else if (perfil.objetivo === "ganhar") { andou = arred(atual - inicio, 1); chegou = meta > 0 && atual >= meta; }
  const s = { seq: seq, cont: cont, semanasPesagem: semanasPesagem, andou: andou, chegou: chegou, nivel: nivel, combos: dados.combos || 0, temMetaPeso: (perfil.objetivo === "perder" || perfil.objetivo === "ganhar") && meta > 0 };
  const conquistas = [];
  for (const c of CONQUISTAS) conquistas.push(Object.assign({}, c, progressoConquista(c, s)));
  return { xp: xp, nivel: nivel, seq: seq, cont: cont, semanasPesagem: semanasPesagem, andou: andou, conquistas: conquistas };
}

/* ---------- Peso ---------- */
// Média móvel exponencial no estilo Hacker's Diet, ajustada para pesagens com dias de intervalo.
export function tendencia(pesos) {
  const out = [];
  let t = null, prev = null;
  for (const p of pesos) {
    if (t === null) t = p.kg;
    else t += (1 - Math.pow(0.9, Math.max(1, diffDias(prev, p.id)))) * (p.kg - t);
    out.push({ dia: p.id, kg: p.kg, t: arred(t, 2) });
    prev = p.id;
  }
  return out;
}
export function ritmoSemanal(pesos, hoje) {
  const de = somaDias(hoje, -28);
  const pts = [];
  for (const p of pesos) if (p.id >= de && p.id <= hoje) pts.push([diffDias(de, p.id), p.kg]);
  if (pts.length < 2 || pts[pts.length - 1][0] - pts[0][0] < 6) return null;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const pt of pts) { sx += pt[0]; sy += pt[1]; sxx += pt[0] * pt[0]; sxy += pt[0] * pt[1]; }
  const n = pts.length, den = n * sxx - sx * sx;
  if (!den) return null;
  return arred((n * sxy - sx * sy) / den * 7, 2);
}
export function previsaoMeta(atual, meta, ritmo, hoje) {
  if (!meta || !ritmo || !atual) return null;
  const falta = meta - atual;
  if (Math.abs(falta) < 0.05 || Math.sign(falta) !== Math.sign(ritmo)) return null;
  const semanas = falta / ritmo;
  if (semanas > 260) return null;
  return somaDias(hoje, Math.round(semanas * 7));
}
