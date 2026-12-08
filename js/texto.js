import { arred, fmtInt, fracao, norm } from "./util.js";

// Unidade: [singular, plural, gramas quando o alimento não tem essa medida cadastrada]
export const UNIDADES = {
  g: ["g", "g", 1], ml: ["ml", "ml", 1], un: ["unidade", "unidades", 100], fatia: ["fatia", "fatias", 30],
  cs: ["colher de sopa", "colheres de sopa", 15], cc: ["colher de chá", "colheres de chá", 5],
  concha: ["concha", "conchas", 100], escum: ["escumadeira", "escumadeiras", 90], xic: ["xícara", "xícaras", 160],
  xcafe: ["xícara de café", "xícaras de café", 50], caneca: ["caneca", "canecas", 250], copo: ["copo", "copos", 200],
  garrafa: ["garrafa", "garrafas", 500], lata: ["lata", "latas", 350], ped: ["pedaço", "pedaços", 60],
  file: ["filé", "filés", 100], bife: ["bife", "bifes", 100], porcao: ["porção", "porções", 100], pote: ["pote", "potes", 170],
  taca: ["taça", "taças", 150], dose: ["dose", "doses", 50], bola: ["bola", "bolas", 60], tigela: ["tigela", "tigelas", 300],
  scoop: ["scoop", "scoops", 30], folha: ["folha", "folhas", 10], gota: ["gota", "gotas", 0.05]
};
const SIN_UNIDADE = [
  ["colheres de sopa", "cs"], ["colher de sopa", "cs"], ["colheres de sobremesa", "cs"], ["colher de sobremesa", "cs"],
  ["colheres de cha", "cc"], ["colher de cha", "cc"], ["colherzinhas", "cc"], ["colherzinha", "cc"], ["colheres", "cs"], ["colher", "cs"],
  ["xicaras de cafe", "xcafe"], ["xicara de cafe", "xcafe"], ["xicrinhas", "xcafe"], ["xicrinha", "xcafe"],
  ["xicaras de cha", "xic"], ["xicara de cha", "xic"], ["xicaras", "xic"], ["xicara", "xic"],
  ["canecas", "caneca"], ["caneca", "caneca"], ["copos", "copo"], ["copo", "copo"],
  ["garrafinhas", "garrafa"], ["garrafinha", "garrafa"], ["garrafas", "garrafa"], ["garrafa", "garrafa"],
  ["latinhas", "lata"], ["latinha", "lata"], ["latas", "lata"], ["lata", "lata"], ["long necks", "lata"], ["long neck", "lata"],
  ["conchas", "concha"], ["concha", "concha"], ["escumadeiras", "escum"], ["escumadeira", "escum"],
  ["fatias", "fatia"], ["fatia", "fatia"], ["unidades", "un"], ["unidade", "un"], ["unid", "un"], ["und", "un"], ["un", "un"],
  ["pedacos", "ped"], ["pedaco", "ped"], ["pedacinhos", "ped"], ["pedacinho", "ped"],
  ["files", "file"], ["file", "file"], ["bifes", "bife"], ["bife", "bife"], ["porcoes", "porcao"], ["porcao", "porcao"],
  ["potinhos", "pote"], ["potinho", "pote"], ["potes", "pote"], ["pote", "pote"], ["tacas", "taca"], ["taca", "taca"],
  ["doses", "dose"], ["dose", "dose"], ["bolas", "bola"], ["bola", "bola"], ["tigelas", "tigela"], ["tigela", "tigela"], ["bowl", "tigela"],
  ["scoops", "scoop"], ["scoop", "scoop"], ["dosadores", "scoop"], ["dosador", "scoop"], ["medidas", "scoop"], ["medida", "scoop"],
  ["folhas", "folha"], ["folha", "folha"], ["gotas", "gota"], ["gota", "gota"],
  ["quilos", "kg"], ["quilo", "kg"], ["kg", "kg"], ["gramas", "g"], ["grama", "g"], ["gr", "g"], ["g", "g"],
  ["mililitros", "ml"], ["ml", "ml"], ["litros", "l"], ["litro", "l"], ["l", "l"], ["csp", "cs"], ["cs", "cs"], ["cc", "cc"]
].sort(porTamanhoDesc);
const NUMEROS = { meio: 0.5, meia: 0.5, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20 };
const FRACAO_CHAR = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
const PARADAS = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "as", "os", "em", "no", "na", "nos", "nas", "para", "pra", "com", "um", "uma", "ao"]);

function porTamanhoDesc(a, b) { return b[0].length - a[0].length; }
function porPontos(x, y) { return y.s - x.s || x.a.nome.length - y.a.nome.length; }

/* ---------- Alimentos ---------- */
export function lerPorcoes(txt) {
  const out = [];
  for (const p of String(txt || "").split(",")) {
    const par = p.split(":");
    const g = Number(par[1]), q = Number(par[2]) || 1;
    if (par[0] && UNIDADES[par[0]] && g > 0) out.push([par[0], g, q]);
  }
  if (!out.length) out.push(["g", 1, 100]);
  return out;
}
export function montarAlimento(r) {
  return { id: r[0], nome: r[1], cat: r[2], kcal: r[3], p: r[4], c: r[5], g: r[6], f: r[7], na: r[8], porcoes: lerPorcoes(r[9]), sin: r[10] ? r[10].split("|") : [], prio: r[11] || 0, emoji: r[12] || "", fonte: r[13] || "t", fv: r[14] || 0 };
}
export function acharPorcao(a, uni) {
  for (const p of a.porcoes) if (p[0] === uni) return p;
  return null;
}
export function nomeUnidade(uni, qtd) {
  const u = UNIDADES[uni];
  if (!u) return uni;
  return qtd > 1 ? u[1] : u[0];
}
export function textoPorcao(qtd, uni, gpu) {
  if (uni === "g" || uni === "ml") return fmtInt(qtd) + " " + uni;
  return fracao(qtd) + " " + nomeUnidade(uni, qtd) + ", " + fmtInt(qtd * gpu) + " g";
}
export function porcaoPara(a, uni, qtd) {
  const q = qtd == null ? null : Number(qtd);
  if (uni === "kg") return { qtd: Math.round((q || 1) * 1000), uni: "g", gpu: 1 };
  if (uni === "l") return { qtd: Math.round((q || 1) * 1000), uni: "ml", gpu: 1 };
  if (uni === "g" || uni === "ml") return { qtd: q || 100, uni: uni, gpu: 1 };
  if (uni && UNIDADES[uni]) {
    const p = acharPorcao(a, uni);
    return { qtd: q || (p && p[2]) || 1, uni: uni, gpu: p ? p[1] : UNIDADES[uni][2] };
  }
  const pad = a.porcoes[0];
  if (pad[0] === "g" || pad[0] === "ml") return { qtd: q || 100, uni: pad[0], gpu: 1 };
  return { qtd: q || pad[2] || 1, uni: pad[0], gpu: pad[1] };
}
// Troca a unidade mantendo mais ou menos a mesma quantidade em gramas.
export function trocarUnidade(a, it, uni) {
  const gramas = (Number(it.qtd) || 0) * (Number(it.gpu) || 0);
  if (uni === "g" || uni === "ml") return { qtd: Math.max(1, Math.round(gramas)), uni: uni, gpu: 1 };
  const p = acharPorcao(a, uni);
  const gpu = p ? p[1] : UNIDADES[uni][2];
  return { qtd: Math.max(0.5, Math.round(gramas / gpu * 2) / 2), uni: uni, gpu: gpu };
}

/* ---------- Normalização e busca ---------- */
export function singular(t) {
  if (t.length <= 3) return t;
  if (t.endsWith("oes") || t.endsWith("aes")) return t.slice(0, -3) + "ao";
  if (t.endsWith("eis")) return t.slice(0, -3) + "el";
  if (t.endsWith("ns")) return t.slice(0, -2) + "m";
  if (t.endsWith("res") || t.endsWith("zes")) return t.slice(0, -2);
  if (t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}
export function tokens(txt) {
  const out = [];
  for (const w of norm(txt).replace(/[^a-z0-9\s]/g, " ").split(/\s+/)) {
    if (!w || PARADAS.has(w)) continue;
    out.push(singular(w));
  }
  return out;
}
function entradaIndice(a) {
  const nomeT = tokens(a.nome);
  const todos = new Set(nomeT);
  const frases = [nomeT.join(" ")];
  for (const s of a.sin) {
    const st = tokens(s);
    for (const t of st) todos.add(t);
    frases.push(st.join(" "));
  }
  return { a: a, nomeT: nomeT, toks: Array.from(todos), frases: frases, cru: /\b(cru|crua)\b/.test(norm(a.nome)) };
}
export function criarIndice(alimentos) {
  const idx = [];
  for (const a of alimentos) idx.push(entradaIndice(a));
  return idx;
}
// Verdadeiro quando as palavras diferem por uma letra (trocada, faltando ou sobrando).
function quaseIgual(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, dif = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i += 1; j += 1; continue; }
    dif += 1;
    if (dif > 1) return false;
    if (a.length > b.length) i += 1;
    else if (b.length > a.length) j += 1;
    else { i += 1; j += 1; }
  }
  return dif + (a.length - i) + (b.length - j) <= 1;
}
function melhorToken(q, toks) {
  let best = 0;
  for (const t of toks) {
    let s = 0;
    if (t === q) s = 3;
    else if (q.length >= 2 && t.startsWith(q)) s = q.length >= 3 ? 2 : 1;
    else if (t.length >= 4 && q.startsWith(t)) s = 1.5;
    else if (q.length >= 5 && t.length >= 5 && quaseIgual(q, t)) s = 1.5;
    else if (q.length >= 4 && t.indexOf(q) > 0) s = 0.8;
    if (s > best) best = s;
    if (best === 3) break;
  }
  return best;
}
function pontuar(e, qt, qfrase, temCru) {
  let bonus = 0;
  if (e.frases[0] === qfrase) bonus = 8;
  else if (e.frases.indexOf(qfrase) > 0) bonus = 7;
  else if (e.frases[0].startsWith(qfrase + " ")) bonus = 2;
  else if (qt.length === 1 && qfrase.length >= 5) {
    for (const f of e.frases) if (f.indexOf(" ") === -1 && quaseIgual(qfrase, f)) { bonus = 5; break; }
  }
  let soma = 0, faltou = 0;
  for (const t of qt) {
    const s = melhorToken(t, e.toks);
    if (s === 0) faltou += 1;
    else soma += s;
  }
  if (faltou && !bonus) {
    if (qt.length < 3 || faltou > 1) return 0;
    soma -= 2;
  }
  if (soma <= 0 && !bonus) return 0;
  let total = soma + bonus + e.a.prio * 0.8;
  if (e.cru && !temCru) total -= 1.5;
  total -= Math.max(0, e.nomeT.length - qt.length) * 0.05;
  return total;
}
export function buscar(indice, consulta, uso, limite) {
  const qt = tokens(consulta);
  if (!qt.length) return [];
  const qfrase = qt.join(" ");
  const temCru = qt.indexOf("cru") !== -1 || qt.indexOf("crua") !== -1;
  const res = [];
  for (const e of indice) {
    let s = pontuar(e, qt, qfrase, temCru);
    if (s <= 0) continue;
    const u = uso && uso[e.a.id];
    if (u) s += Math.min(3, Math.log2(1 + u.n)) * 1.2;
    res.push({ a: e.a, s: s });
  }
  res.sort(porPontos);
  const out = [];
  for (const r of res.slice(0, limite || 12)) out.push(r.a);
  return out;
}

/* ---------- Texto livre: "2 ovos, 1 pão francês e café com leite" ---------- */
function valorNumero(w) { return NUMEROS[w] !== undefined ? NUMEROS[w] : Number(w); }
function juntarMeio(tudo, antes, n) { return antes + String(valorNumero(n) + 0.5); }
export function separar(texto) {
  let t = norm(texto).replace(/(\d),(\d)/g, "$1.$2");
  t = t.replace(/(^|[\s,;])(\d+|um|uma|dois|duas|tres)\s+e\s+(meio|meia)\b/g, juntarMeio);
  t = " " + t.replace(/[;\n+]/g, ",") + " ";
  t = t.replace(/\scom\s(?=(gordura|pele|casca|osso|sal|ovos?|semente)\b)/g, " c0m ");
  t = t.replace(/\s(e|com|mais)\s/g, ",").replace(/\s(e|com|mais)\s/g, ",").replace(/c0m/g, "com");
  const out = [];
  for (const p of t.split(",")) {
    const x = p.trim();
    if (x) out.push(x);
  }
  return out;
}
export function lerUnidade(s) {
  for (const par of SIN_UNIDADE) {
    if (s === par[0] || s.startsWith(par[0] + " ")) return { uni: par[1], sin: par[0], resto: s.slice(par[0].length).trim() };
  }
  return null;
}
function termoDaUnidade(u) {
  if (u.sin.endsWith(" de cafe")) return { termo: "cafe", uni: "xcafe" };
  if (u.sin.endsWith(" de cha")) return { termo: "cha", uni: u.uni };
  return { termo: singular(u.sin), uni: u.uni };
}
function lerQuantidade(s) {
  let m = s.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/);
  if (m && Number(m[3])) return { qtd: Number(m[1]) + Number(m[2]) / Number(m[3]), resto: m[4] };
  m = s.match(/^(\d+)\/(\d+)\s*(.*)$/);
  if (m && Number(m[2])) return { qtd: Number(m[1]) / Number(m[2]), resto: m[3] };
  m = s.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (m) return { qtd: Number(m[1]), resto: m[2] };
  m = s.match(/^([½¼¾⅓⅔])\s*(.*)$/);
  if (m) return { qtd: FRACAO_CHAR[m[1]], resto: m[2] };
  m = s.match(/^meia duzia\s+(?:de\s+)?(.*)$/);
  if (m) return { qtd: 6, resto: m[1] };
  m = s.match(/^([a-z]+)\s+(.*)$/);
  if (m && NUMEROS[m[1]] !== undefined) return { qtd: NUMEROS[m[1]], resto: m[2] };
  return null;
}
export function lerSegmento(seg) {
  let s = seg.trim().replace(/\s+/g, " ");
  let qtd = null, uni = null;
  let m = s.match(/^(\d+(?:\.\d+)?)\s?(kg|g|gr|ml|l)(?:\s+(.*))?$/);
  if (m) {
    qtd = Number(m[1]); uni = m[2] === "gr" ? "g" : m[2]; s = m[3] || "";
  } else {
    const q = lerQuantidade(s);
    if (q) {
      qtd = q.qtd; s = q.resto;
      const u = lerUnidade(s);
      if (u) {
        uni = u.uni; s = u.resto;
        if (!s) { const t = termoDaUnidade(u); s = t.termo; uni = t.uni; }
      }
    }
  }
  s = s.replace(/^(de|da|do|das|dos)\s+/, "");
  if (qtd === null) {
    m = s.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s?(kg|g|gr|gramas|ml|l|litros?)$/);
    if (m) {
      s = m[1]; qtd = Number(m[2]); uni = m[3] === "kg" ? "kg" : m[3].charAt(0) === "g" ? "g" : m[3] === "ml" ? "ml" : "l";
    } else {
      m = s.match(/^(.+?)\s+(\d+(?:\.\d+)?|[½¼¾])\s+(.+)$/);
      const u = m ? lerUnidade(m[3]) : null;
      if (u && !u.resto) { s = m[1]; qtd = FRACAO_CHAR[m[2]] || Number(m[2]); uni = u.uni; }
    }
  }
  return { qtd: qtd, uni: uni, termo: s.replace(/^(de|da|do|das|dos)\s+/, "").trim() };
}
export function modoTexto(texto) {
  const segs = separar(texto);
  if (!segs.length) return "vazio";
  if (segs.length > 1) return "texto";
  const l = lerSegmento(segs[0]);
  return l.qtd !== null || l.uni ? "texto" : "busca";
}
export function interpretar(texto, indice, uso) {
  const out = [];
  for (const seg of separar(texto)) {
    const l = lerSegmento(seg);
    if (!l.termo) continue;
    out.push({ texto: seg, termo: l.termo, qtd: l.qtd, uni: l.uni, opcoes: buscar(indice, l.termo, uso, 6) });
  }
  return out;
}
export function arredQtd(q, uni) { return uni === "g" || uni === "ml" ? Math.max(1, Math.round(q)) : Math.max(0.25, arred(q, 2)); }
