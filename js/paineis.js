import { alimentoPorId, ativos, emojiDe, FONTES_TODAS, game, metas, perfil, refeicoesAtivas, state, uso } from "./estado.js";
import { nutrientesDe, pisoKcal, refeicaoDe, somarNutrientes } from "./calculos.js";
import { prato } from "./graficos.js";
import { modoTexto, porcaoPara, textoPorcao, UNIDADES } from "./texto.js";
import { ICO } from "./telas.js";
import { dataLonga, esc, fmt1, fmtInt, hojeISO, plural } from "./util.js";

const CURTA = { cafe: "Café", almoco: "Almoço", lanche: "Lanche", jantar: "Jantar", ceia: "Ceia" };
const SUGESTOES = {
  cafe: ["t53", "t261", "t471", "x16", "t488", "t182", "t463", "t225"],
  almoco: ["t3", "t561", "t410", "t326", "t77", "t157", "t91", "x1"],
  lanche: ["t182", "t222", "t448", "t140", "t588", "x5", "t551", "t471"],
  jantar: ["t3", "t561", "t410", "x22", "t77", "t157", "x3", "t88"],
  ceia: ["t448", "x16", "t182", "t477", "t239", "t589", "x29", "t222"]
};
const EMOJIS_HABITO = ["🚶", "🏃", "🏋️", "🧘", "🚴", "😴", "🥗", "🚭", "🥤", "🍬", "📵", "📖"];

function porUsoNaRefeicao(a, b) { return b.r - a.r || b.n - a.n || b.t - a.t; }

/* ---------- Pedaços comuns ---------- */
function chipsRefeicao(atual, acao) {
  let h = "";
  for (const id of refeicoesAtivas()) {
    const r = refeicaoDe(id);
    h += '<button type="button" data-act="' + acao + '" data-v="' + id + '" aria-pressed="' + (atual === id) + '"><span aria-hidden="true">' + r.emoji + "</span> " + CURTA[id] + "</button>";
  }
  return h;
}
function opcoesUnidade(porcoes, uni) {
  let h = "", tem = false;
  for (const p of porcoes) {
    if (p[0] === uni) tem = true;
    h += '<option value="' + p[0] + '"' + (p[0] === uni ? " selected" : "") + ">" + esc(UNIDADES[p[0]][0]) + "</option>";
  }
  if (uni && !tem && UNIDADES[uni]) h += '<option value="' + uni + '" selected>' + esc(UNIDADES[uni][0]) + "</option>";
  if (uni !== "g") h += '<option value="g">g</option>';
  return h;
}
function qtdHtml(k, qtd, uni, porcoes) {
  return '<div class="qtd"><button type="button" class="qbtn" data-act="qmenos" data-k="' + k + '" aria-label="Diminuir">' + ICO.menos + "</button>" +
    '<input class="qin" type="text" inputmode="decimal" data-q="' + k + '" value="' + esc(String(qtd).replace(".", ",")) + '" aria-label="Quantidade">' +
    '<button type="button" class="qbtn" data-act="qmais" data-k="' + k + '" aria-label="Aumentar">' + ICO.mais + "</button>" +
    '<select class="usel" data-u="' + k + '" aria-label="Medida">' + opcoesUnidade(porcoes, uni) + "</select></div>";
}
function segBarra(t) {
  const kp = t.p * 4, kc = t.c * 4, kg = t.g * 9, tot = kp + kc + kg;
  if (tot <= 0) return '<span class="segbar vazia"></span>';
  return '<span class="segbar" role="img" aria-label="Proteína ' + Math.round(kp / tot * 100) + "%, carboidrato " + Math.round(kc / tot * 100) + "%, gordura " + Math.round(kg / tot * 100) + '%">' +
    '<i class="m-prot" style="flex:' + kp.toFixed(1) + '"></i><i class="m-carb" style="flex:' + kc.toFixed(1) + '"></i><i class="m-gord" style="flex:' + kg.toFixed(1) + '"></i></span>';
}
function porcaoSugerida(a) {
  const u = uso()[a.id];
  if (u && u.uni) return { qtd: u.qtd, uni: u.uni, gpu: u.uni === "g" || u.uni === "ml" ? 1 : u.gpu };
  return porcaoPara(a, null, null);
}
export function itemDoPrato(a, porcao, k) {
  return { k: k, a: { id: a.id, n: a.nome, e: emojiDe(a), cat: a.cat, k: a.kcal, p: a.p, c: a.c, g: a.g, f: a.f, na: a.na, fv: a.fv ? 1 : 0 }, porcoes: a.porcoes, qtd: porcao.qtd, uni: porcao.uni, gpu: porcao.gpu };
}
export { porcaoSugerida };

/* ---------- Painel: jogar no prato ---------- */
export function resumoPrato(s) {
  const emojis = [];
  for (const it of s.itens) emojis.push(it.a.e);
  const t = somarNutrientes(s.itens), r = refeicaoDe(s.ref);
  const svg = prato({ mini: true, emojis: emojis, pct: 0, rotulo: s.itens.length ? plural(s.itens.length, "# item no prato", "# itens no prato") : "Prato vazio" });
  return '<div class="mini"><div class="mini-prato" id="miniPrato">' + svg + "</div>" +
    (s.itens.length
      ? '<div class="mini-info"><b>' + fmtInt(t.kcal) + " kcal</b><span>" + plural(s.itens.length, "# item", "# itens") + "</span>" + segBarra(t) +
        '<small><i class="pt m-prot"></i>P ' + fmtInt(t.p) + ' g <i class="pt m-carb"></i>C ' + fmtInt(t.c) + ' g <i class="pt m-gord"></i>G ' + fmtInt(t.g) + " g</small></div>"
      : '<div class="mini-info vazio"><b>Prato vazio</b><span>Toque num alimento ou escreva o que comeu.</span></div>') +
    "</div>" +
    (s.itens.length ? '<div class="prato-acoes"><button class="btn" data-act="jogar">Jogar no ' + esc(r.nome.toLowerCase()) + '</button><button class="link" data-act="modo" data-v="salvar">' + ICO.salvar + "Salvar como refeição</button></div>" : "");
}
export function linhaPrato(it) {
  const n = nutrientesDe(it);
  return it.a.id === "rapido" ? fmtInt(n.kcal) + " kcal" : fmtInt(it.qtd * it.gpu) + " g, " + fmtInt(n.kcal) + " kcal";
}
export function listaPrato(s) {
  let h = "";
  for (const it of s.itens) {
    h += '<li class="np"><span class="np-e" aria-hidden="true">' + esc(it.a.e) + '</span><div class="np-t"><span class="np-n">' + esc(it.a.n) + '</span><span class="np-k" id="npk-' + it.k + '">' + linhaPrato(it) + "</span></div>" +
      qtdHtml(it.k, it.qtd, it.uni, it.porcoes) + '<button class="xbtn" data-act="tirar" data-k="' + it.k + '" aria-label="Tirar ' + esc(it.a.n) + ' do prato">×</button></li>';
  }
  return h ? '<ul class="no-prato">' + h + "</ul>" : "";
}
function sugestoes(s) {
  const u = uso(), lista = [];
  for (const id of Object.keys(u)) {
    const a = alimentoPorId(id);
    if (a) lista.push({ a: a, r: u[id].refs[s.ref] || 0, n: u[id].n, t: u[id].t });
  }
  lista.sort(porUsoNaRefeicao);
  const out = [], vistos = {};
  for (const x of lista) { if (out.length >= 8) break; out.push(x.a); vistos[x.a.id] = 1; }
  for (const id of SUGESTOES[s.ref] || SUGESTOES.almoco) {
    if (out.length >= 8) break;
    const a = alimentoPorId(id);
    if (a && !vistos[id]) { out.push(a); vistos[id] = 1; }
  }
  return out;
}
function sugHtml(a) {
  const p = porcaoSugerida(a);
  return '<button class="sug" data-act="por" data-id="' + esc(a.id) + '"><span class="sug-e" aria-hidden="true">' + esc(emojiDe(a)) + '</span><span class="sug-t"><span class="sug-n">' + esc(a.nome) +
    '</span><span class="sug-p">' + esc(textoPorcao(p.qtd, p.uni, p.gpu)) + "</span></span></button>";
}
function painelInicial(s) {
  let sug = "";
  for (const a of sugestoes(s)) sug += sugHtml(a);
  let combos = "";
  for (const c of ativos("combo")) {
    let kcal = 0;
    for (const it of c.itens || []) kcal += nutrientesDe(it).kcal;
    combos += '<button class="sug combo" data-act="porcombo" data-id="' + esc(c.id) + '"><span class="sug-e" aria-hidden="true">' + esc(c.emoji || "🍱") + '</span><span class="sug-t"><span class="sug-n">' + esc(c.nome) +
      '</span><span class="sug-p">' + plural((c.itens || []).length, "# item", "# itens") + ", " + fmtInt(kcal) + " kcal</span></span></button>";
  }
  const usados = Object.keys(uso()).length;
  return '<div class="bloco"><h3>' + (usados ? "Mais usados no " : "Sugestões para o ") + esc(refeicaoDe(s.ref).nome.toLowerCase()) + '</h3><div class="sugs">' + sug + "</div></div>" +
    (combos ? '<div class="bloco"><h3>Refeições salvas</h3><div class="sugs">' + combos + "</div></div>" : "") +
    '<div class="atalhos"><button class="atalho" data-act="repetir">' + ICO.repetir + "<span>Repetir de ontem</span></button>" +
    '<button class="atalho" data-act="modo" data-v="rapido">' + ICO.raio + "<span>Só calorias</span></button>" +
    '<button class="atalho" data-act="modo" data-v="codigo">' + ICO.barras + "<span>Código de barras</span></button>" +
    '<button class="atalho" data-act="modo" data-v="novo">' + ICO.lapis + "<span>Criar alimento</span></button></div>";
}
function painelResultados(s) {
  let h = "";
  for (const a of s.res || []) {
    const p = porcaoSugerida(a), kcal = a.kcal * p.qtd * p.gpu / 100;
    h += '<li><button class="res" data-act="por" data-id="' + esc(a.id) + '"><span class="res-e" aria-hidden="true">' + esc(emojiDe(a)) + '</span><span class="res-t"><span class="res-n">' + esc(a.nome) +
      '</span><span class="res-p">' + esc(textoPorcao(p.qtd, p.uni, p.gpu)) + ", " + fmtInt(kcal) + ' kcal</span></span><span class="res-mais" aria-hidden="true">' + ICO.mais + "</span></button></li>";
  }
  const q = esc(s.q.trim());
  return (h ? '<ul class="resultados">' + h + "</ul>" : '<p class="vazio">Nada encontrado para “' + q + "”.</p>") +
    '<div class="atalhos dois"><button class="atalho" data-act="modo" data-v="novo">' + ICO.lapis + "<span>Criar “" + q + "”</span></button>" +
    '<button class="atalho" data-act="modo" data-v="rapido">' + ICO.raio + "<span>Só calorias</span></button></div>";
}
function painelTexto(s) {
  let h = "", algum = false;
  for (let i = 0; i < (s.parse || []).length; i += 1) {
    const x = s.parse[i], a = x.opcoes[x.escolha || 0];
    if (!a) {
      h += '<li class="pl falta"><span class="pl-e" aria-hidden="true">❓</span><div class="pl-t"><span class="pl-q">Não achei “' + esc(x.termo) + '”</span></div>' +
        '<button class="link" data-act="modo" data-v="novo" data-nome="' + esc(x.termo) + '">Criar</button></li>';
      continue;
    }
    algum = true;
    const p = porcaoPara(a, x.uni, x.qtd), kcal = a.kcal * p.qtd * p.gpu / 100;
    let ops = "";
    for (let j = 0; j < x.opcoes.length; j += 1) ops += '<option value="' + j + '"' + (j === (x.escolha || 0) ? " selected" : "") + ">" + esc(x.opcoes[j].nome) + "</option>";
    h += '<li class="pl" data-pl="' + i + '"><span class="pl-e" aria-hidden="true">' + esc(emojiDe(a)) + '</span><div class="pl-t"><span class="pl-q">' + esc(textoPorcao(p.qtd, p.uni, p.gpu)) + "</span>" +
      '<select data-pi="' + i + '" aria-label="Alimento para ' + esc(x.texto) + '">' + ops + '</select></div><span class="pl-k">' + fmtInt(kcal) + " kcal</span></li>";
  }
  return '<div class="bloco"><h3>Entendi assim</h3><ul class="parse">' + h + "</ul>" +
    (algum ? '<button class="btn largo" data-act="portudo">Pôr tudo no prato</button>' : "") + '<p class="nota">Separe os itens com vírgula, “e” ou “com”. Quantidades como “2”, “meia”, “150 g” e “3 colheres” funcionam.</p></div>';
}
function campoNum(id, rotulo, valor, sufixo, extra) {
  return '<div class="field"><label for="' + id + '">' + rotulo + '</label><div class="com-sufixo"><input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(valor == null ? "" : valor) + '" ' + (extra || "") + ">" +
    (sufixo ? "<span>" + sufixo + "</span>" : "") + "</div></div>";
}
function formRapido() {
  return '<form class="fields bloco" data-submit="rapido"><h3>Só as calorias</h3><p class="nota">Para quando não dá para saber o que tinha no prato.</p>' +
    '<div class="field"><label for="rNome">Nome (opcional)</label><input id="rNome" type="text" maxlength="60" autocomplete="off" placeholder="Ex.: marmita do trabalho"></div>' +
    '<div class="quatro">' + campoNum("rKcal", "Calorias", "", "kcal", "required") + campoNum("rP", "Proteína", "", "g") + campoNum("rC", "Carbo", "", "g") + campoNum("rG", "Gordura", "", "g") + "</div>" +
    '<div class="acoes2"><button type="button" class="btn ghost" data-act="modo" data-v="">Voltar</button><button class="btn" type="submit">Pôr no prato</button></div></form>';
}
export function camposAlimento(v) {
  const base = v.base || "100";
  return '<div class="field"><label for="fNome">Nome</label><input id="fNome" type="text" maxlength="60" autocomplete="off" required value="' + esc(v.nome || "") + '" placeholder="Ex.: Bolo da vó"></div>' +
    (v.marca ? '<p class="nota">Marca: ' + esc(v.marca) + "</p>" : "") +
    '<div class="field"><span class="flabel">Os valores são de</span><div class="seg dois"><button type="button" data-act="fbase" data-v="100" aria-pressed="' + (base === "100") + '">100 g</button>' +
    '<button type="button" data-act="fbase" data-v="porcao" aria-pressed="' + (base === "porcao") + '">Uma porção</button></div></div>' +
    '<div class="duas">' + campoNum("fPorcao", base === "porcao" ? "Peso da porção" : "Porção padrão", v.porcao || "", "g", 'placeholder="30"') +
    '<div class="field"><label for="fUni">Medida da porção</label><select id="fUni">' + opcoesMedida(v.uni || "porcao") + "</select></div></div>" +
    '<div class="quatro">' + campoNum("fKcal", "Calorias", v.kcal, "kcal", "required") + campoNum("fP", "Proteína", v.p, "g") + campoNum("fC", "Carbo", v.c, "g") + campoNum("fG", "Gordura", v.g, "g") + "</div>" +
    '<div class="duas">' + campoNum("fF", "Fibra", v.f, "g") + campoNum("fNa", "Sódio", v.na, "mg") + "</div>";
}
function opcoesMedida(sel) {
  let h = "";
  for (const k of ["porcao", "un", "fatia", "cs", "pote", "copo", "ped", "scoop", "lata"]) h += '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + esc(UNIDADES[k][0]) + "</option>";
  return h;
}
function formNovo(s) {
  return '<form class="fields bloco" data-submit="novoali"><h3>Criar alimento</h3><p class="nota">Copie os valores da tabela nutricional da embalagem.</p>' + camposAlimento(s.novo || {}) +
    '<div class="acoes2"><button type="button" class="btn ghost" data-act="modo" data-v="">Voltar</button><button class="btn" type="submit">Salvar e pôr no prato</button></div></form>';
}
function painelCodigo(s) {
  const c = s.cod || {};
  const temCamera = "BarcodeDetector" in window && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
  let status = "";
  if (c.estado === "buscando") status = '<p class="rot" role="status">Procurando o código ' + esc(c.num) + "…</p>";
  else if (c.estado === "nao") status = '<p class="aviso">Não achei o código ' + esc(c.num) + ' na base aberta Open Food Facts. Cadastre o alimento com os valores da embalagem.</p><button class="btn ghost largo" data-act="modo" data-v="novo">Criar alimento</button>';
  else if (c.estado === "erro") status = '<p class="aviso">Não deu para consultar agora (' + esc(c.msg || "sem conexão") + "). Confira a internet e tente de novo.</p>";
  else if (c.estado === "camera") status = '<p class="aviso">' + esc(c.msg) + "</p>";
  else if (c.estado === "achou") {
    const a = c.ali;
    status = '<div class="achado"><b>' + esc(a.nome) + "</b>" + (a.marca ? "<span>" + esc(a.marca) + "</span>" : "") +
      '<dl class="extra-g"><div><dt>Calorias</dt><dd>' + fmtInt(a.kcal) + " kcal</dd></div><div><dt>Proteína</dt><dd>" + fmt1(a.p) + " g</dd></div><div><dt>Carbo</dt><dd>" + fmt1(a.c) + " g</dd></div><div><dt>Gordura</dt><dd>" + fmt1(a.g) + " g</dd></div></dl>" +
      '<p class="nota">Valores por 100 g, da base aberta Open Food Facts. Confira com a embalagem.</p>' +
      '<div class="acoes2"><button class="btn ghost" data-act="codcorrigir">Corrigir valores</button><button class="btn" data-act="codpor">Pôr no prato</button></div></div>';
  }
  return '<div class="bloco"><h3>Código de barras</h3>' +
    (temCamera ? (state.scan.ativo ? '<div class="scan"><video id="scanVideo" playsinline muted></video><span class="scan-mira"></span></div><button class="link" data-act="camera" data-v="parar">Desligar câmera</button>'
      : '<button class="btn ghost largo" data-act="camera" data-v="ligar">' + ICO.camera + " Ler com a câmera</button>") : "") +
    '<form class="inline" data-submit="codigo"><div class="field"><label for="cNum">Ou digite os números</label><input id="cNum" type="text" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="7891000100103" value="' + esc(c.num || "") + '"></div><button class="btn" type="submit">Buscar</button></form>' +
    status + '<button type="button" class="btn ghost largo" data-act="modo" data-v="">Voltar</button></div>';
}
function formSalvar(s) {
  return '<form class="fields bloco" data-submit="salvarcombo"><h3>Salvar como refeição</h3><p class="nota">Ela aparece no topo deste painel para repetir com um toque.</p>' +
    '<div class="field"><label for="sNome">Nome</label><input id="sNome" type="text" maxlength="40" autocomplete="off" required placeholder="Ex.: ' + (s.ref === "cafe" ? "Café de sempre" : "Prato do dia a dia") + '"></div>' +
    '<div class="acoes2"><button type="button" class="btn ghost" data-act="modo" data-v="">Voltar</button><button class="btn" type="submit">Salvar</button></div></form>';
}
export function pratoBusca(s) {
  if (s.modo === "rapido") return formRapido(s);
  if (s.modo === "novo") return formNovo(s);
  if (s.modo === "codigo") return painelCodigo(s);
  if (s.modo === "salvar") return formSalvar(s);
  const q = s.q.trim();
  if (!q) return painelInicial(s);
  return modoTexto(q) === "texto" ? painelTexto(s) : painelResultados(s);
}
function sheetAdd() {
  const s = state.sheet;
  return '<div class="sheet sheet-prato" role="dialog" aria-modal="true" aria-labelledby="addTit"><div class="sheet-top"><h2 id="addTit">Jogar no prato</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<div class="chips refs" role="group" aria-label="Refeição">' + chipsRefeicao(s.ref, "addref") + "</div>" +
    '<div id="pratoResumo">' + resumoPrato(s) + '</div><div id="pratoLista">' + listaPrato(s) + "</div>" +
    '<div class="smart"><label class="sr" for="qTexto">O que você comeu</label><input id="qTexto" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Ex.: 2 ovos, 1 pão francês e café com leite" value="' + esc(s.q) + '"></div>' +
    '<div id="pratoBusca">' + pratoBusca(s) + "</div></div>";
}

/* ---------- Painel: item já registrado ---------- */
function nutriGrid(it) {
  const n = nutrientesDe(it);
  return '<div class="nutri"><div class="nutri-k"><b>' + fmtInt(n.kcal) + "</b><span>kcal em " + fmtInt(it.qtd * it.gpu) + " g</span></div>" +
    '<dl class="nutri-g"><div class="m-prot"><dt>Proteína</dt><dd>' + fmt1(n.p) + ' g</dd></div><div class="m-carb"><dt>Carboidrato</dt><dd>' + fmt1(n.c) + ' g</dd></div><div class="m-gord"><dt>Gordura</dt><dd>' + fmt1(n.g) +
    " g</dd></div><div><dt>Fibra</dt><dd>" + fmt1(n.f) + " g</dd></div><div><dt>Sódio</dt><dd>" + fmtInt(n.na) + " mg</dd></div></dl></div>";
}
export function sheetItemCorpo(s) { return nutriGrid(s.it); }
function sheetItem() {
  const s = state.sheet, it = s.it, a = s.a;
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="itTit"><div class="sheet-top"><h2 id="itTit"><span aria-hidden="true">' + esc(it.a.e) + "</span> " + esc(it.a.n) + '</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<p class="rot">' + esc(FONTES_TODAS[a.fonte] ? "Fonte: " + FONTES_TODAS[a.fonte] : "") + "</p>" + qtdHtml("item", it.qtd, it.uni, a.porcoes) +
    '<div id="itCorpo">' + nutriGrid(it) + "</div>" +
    '<div class="field"><span class="flabel">Refeição</span><div class="chips refs">' + chipsRefeicao(it.ref, "itemref") + "</div></div>" +
    '<div class="sheet-acoes"><button class="btn danger" data-act="itemdel">Apagar</button><button class="btn" data-act="itemsalvar">Salvar</button></div></div>';
}

/* ---------- Painel: peso ---------- */
function sheetPeso() {
  const s = state.sheet;
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="pTit"><div class="sheet-top"><h2 id="pTit">' + (s.existe ? "Pesagem de " + esc(dataLonga(s.dia)) : "Registrar peso") + '</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<form class="fields" data-submit="peso"><div class="duas"><div class="field"><label for="pDia">Dia</label><input id="pDia" type="date" max="' + hojeISO() + '" value="' + esc(s.dia) + '"' + (s.existe ? " readonly" : "") + "></div>" +
    campoNum("pKg", "Peso", s.kg, "kg", 'required placeholder="72,5"') + "</div>" + campoNum("pCint", "Cintura (opcional)", s.cintura, "cm", 'placeholder="80"') +
    '<p class="nota">Pese-se de manhã, em jejum e depois do banheiro. O peso oscila de um dia para o outro: a linha de tendência mostra o que importa.</p>' +
    '<div class="sheet-acoes">' + (s.existe ? '<button type="button" class="btn danger" data-act="pesodel">Apagar</button>' : '<button type="button" class="btn ghost" data-act="close">Cancelar</button>') +
    '<button class="btn" type="submit">Salvar</button></div></form></div>';
}

/* ---------- Painel: metas à mão ---------- */
function sheetMetas() {
  const p = perfil(), m = metas(), man = p.manual || {};
  const piso = pisoKcal(p.sexo);
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mTit"><div class="sheet-top"><h2 id="mTit">Ajustar metas à mão</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<p class="nota">Deixe em branco o que deve seguir o cálculo automático. Use se um nutricionista passou outros números.</p>' +
    '<form class="fields" data-submit="metas"><div class="duas">' + campoNum("mKcal", "Calorias", man.kcal || "", "kcal", 'placeholder="' + m.kcal + '"') + campoNum("mAgua", "Água", p.aguaMeta || "", "ml", 'placeholder="' + m.agua + '"') + "</div>" +
    '<div class="tres">' + campoNum("mP", "Proteína", man.prot || "", "g", 'placeholder="' + m.prot + '"') + campoNum("mC", "Carbo", man.carb || "", "g", 'placeholder="' + m.carb + '"') + campoNum("mG", "Gordura", man.gord || "", "g", 'placeholder="' + m.gord + '"') + "</div>" +
    '<p class="nota">Abaixo de ' + fmtInt(piso) + " kcal por dia, só com acompanhamento profissional.</p>" +
    '<div class="sheet-acoes"><button type="button" class="btn ghost" data-act="metasauto">Voltar ao automático</button><button class="btn" type="submit">Salvar</button></div></form></div>';
}

/* ---------- Painel: hábito ---------- */
function sheetHabito() {
  const s = state.sheet;
  let em = "";
  for (const e of EMOJIS_HABITO) em += '<button type="button" data-act="habemoji" data-v="' + e + '" aria-pressed="' + (s.emoji === e) + '">' + e + "</button>";
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="hTit"><div class="sheet-top"><h2 id="hTit">Criar hábito</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<form class="fields" data-submit="habito"><div class="field"><label for="hNome">Hábito</label><input id="hNome" type="text" maxlength="40" autocomplete="off" required placeholder="Ex.: Caminhar 30 minutos"></div>' +
    '<div class="field"><span class="flabel">Ícone</span><div class="emojis">' + em + "</div></div>" +
    '<p class="nota">Cada dia que você marcar vale 15 XP.</p><div class="sheet-acoes"><button type="button" class="btn ghost" data-act="close">Cancelar</button><button class="btn" type="submit">Criar</button></div></form></div>';
}

/* ---------- Painel: alimento cadastrado ---------- */
function sheetAlimento() {
  const s = state.sheet;
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="aTit"><div class="sheet-top"><h2 id="aTit">Editar alimento</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<form class="fields" data-submit="editali">' + camposAlimento(s.novo) +
    '<p class="nota">O que já foi registrado continua com os valores antigos.</p><div class="sheet-acoes"><button type="button" class="btn danger" data-act="alidel">Apagar</button><button class="btn" type="submit">Salvar</button></div></form></div>';
}

/* ---------- Painel: refeição salva ---------- */
function sheetCombo() {
  const s = state.sheet, c = state.reg.combo[s.id];
  if (!c) return "";
  let lista = "", kcal = 0;
  for (const it of c.itens || []) {
    const n = nutrientesDe(it);
    kcal += n.kcal;
    lista += '<li class="linha-acao"><span>' + esc(it.a.e + " " + it.a.n) + "</span><small>" + esc(textoPorcao(it.qtd, it.uni, it.gpu)) + "</small></li>";
  }
  return '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="cTit"><div class="sheet-top"><h2 id="cTit">Refeição salva</h2><button class="xbtn" data-act="close" aria-label="Fechar">×</button></div>' +
    '<form class="fields" data-submit="combo"><div class="field"><label for="cbNome">Nome</label><input id="cbNome" type="text" maxlength="40" required value="' + esc(c.nome) + '"></div>' +
    '<ul class="linhas">' + lista + '</ul><p class="rot">Total: ' + fmtInt(kcal) + " kcal</p>" +
    '<div class="sheet-acoes"><button type="button" class="btn danger" data-act="combodel">Apagar</button><button class="btn" type="submit">Salvar</button></div></form></div>';
}

/* ---------- Painel: conquista e nível ---------- */
function sheetConquista() {
  const s = state.sheet;
  let c = null;
  for (const x of game().conquistas) if (x.id === s.id) c = x;
  if (!c) return "";
  const prog = c.ok ? "Conquistada" : c.indisponivel ? "Defina um peso meta no Perfil para liberar." : "Progresso: " + fmt1(Math.min(c.valor, c.alvo)) + " de " + c.alvo;
  return '<div class="sheet centro" role="dialog" aria-modal="true" aria-labelledby="qTit"><span class="cq-grande' + (c.ok ? "" : " off") + '" aria-hidden="true">' + c.emoji + "</span>" +
    '<h2 id="qTit">' + esc(c.nome) + "</h2><p>" + esc(c.desc) + '</p><p class="rot">' + esc(prog) + '</p><button class="btn largo" data-act="close">Fechar</button></div>';
}
function sheetNivel() {
  const s = state.sheet;
  return '<div class="sheet centro festa" role="dialog" aria-modal="true" aria-labelledby="nTit"><span class="nv-grande" aria-hidden="true">' + s.nivel + "</span>" +
    '<h2 id="nTit">Você chegou ao nível ' + s.nivel + "</h2><p>Novo título: <b>" + esc(s.titulo) + '</b>. Continue cumprindo as missões para subir mais.</p><button class="btn largo" data-act="close">Bora</button></div>';
}

export const SHEETS = { add: sheetAdd, item: sheetItem, peso: sheetPeso, metas: sheetMetas, habito: sheetHabito, alimento: sheetAlimento, combo: sheetCombo, conquista: sheetConquista, nivel: sheetNivel };
export const FECHA_FORA = { conquista: true, nivel: true, metas: true, habito: true, combo: true };
