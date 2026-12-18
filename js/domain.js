/* ==========================================================================
   domain.js — Regras de cálculo
   Planejado, realizado (bruta) e ritmo de cada apontamento.
   Todas recebem um registro "r" (um apontamento de um turno/máquina).
   ========================================================================== */

// Lista guardada em um campo do registro (k = 'ligas', 'cargas_v' ou 'cargas_t') como array. No formulário ela vem como texto JSON.
const listaArr = (r, k) => {
  try {
    const a = typeof r[k] == 'string' ? JSON.parse(r[k] || '[]') : r[k];
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
};
// Campos que são listas (guardados como array; no formulário viram texto JSON).
const LISTAS_K = ['ligas', 'cargas_v', 'cargas_t', 'pernas_v'];
// Ligas do Lingote [{liga, t}] e cargas do Vergalhão [{liga, resistencia, corrida, rolos}].
const lgArr = r => listaArr(r, 'ligas');
const cvArr = r => listaArr(r, 'cargas_v');
// Pernas do RM do Vergalhão em linhas [{q_rej, q_rol, ...}]: cada linha tem as 8 pernas (PERNAS).
// Os campos q_* do registro guardam a SOMA de todas as linhas; pernas_v guarda as linhas para editar.
const pvArr = r => listaArr(r, 'pernas_v');
const pvTxt = x => PERNAS.filter(([, k]) => x[k] != null && x[k] !== '').map(([n, k]) => n + ' ' + x[k]).join(', ');
// Cargas do Tarugo [{corrida, liga, pecas, op, bitola, comprimento, peso_bruto}]: corrida ("Corrida | Lote"), liga, peças vazadas, OP, bitola, comprimento e peso bruto.
const ctArr = r => listaArr(r, 'cargas_t');
// RM da mesa (rendimento metálico da mesa) do Tarugo: peças vazadas ÷ capacidade da mesa para a bitola.
// Capacidade (peças): bitola 6 = 140; 7, 8 e 9 = 84; 10 = 54. Outra bitola ou sem peças: sem cálculo (como na planilha).
const MESA_CAP = {6: 140, 7: 84, 8: 84, 9: 84, 10: 54};
const bitolaNum = v => {
  const m = String(v ?? '').replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? +m[0] : null;
};
// Peso bruto da carga (kg) = fator da bitola × comprimento (mm) × peças vazadas. Bitolas 6 a 10; sem os 3 dados, fica em branco.
const PESO_FATOR = {6: 0.049252, 7: 0.067037, 8: 0.087559, 9: 0.110817, 10: 0.136811};
const pesoBruto = (bitola, comp, pecas) => {
  const f = PESO_FATOR[bitolaNum(bitola)],
    v = f * +comp * +pecas;
  return f && comp !== '' && pecas !== '' && comp != null && pecas != null && v > 0 ? Math.round(v * 1000) / 1000 : null;
};
const br = (v, d = 3) => (+v).toLocaleString('pt-BR', {maximumFractionDigits: d});
// Texto do cálculo (aparece ao passar o mouse ou tocar).
const pesoTip = (bitola, comp, pecas) => {
  const f = PESO_FATOR[bitolaNum(bitola)];
  const v = pesoBruto(bitola, comp, pecas);
  return v == null ? 'Peso bruto = fator da bitola × comprimento × peças vazadas. Preencha bitola (6 a 10), comprimento e peças.' : `${br(f, 6)} (bitola ${bitolaNum(bitola)}) × ${br(comp)} (comprimento) × ${br(pecas)} (peças) = ${br(v)} kg`;
};
const rmTip = list => {
  const c = list.filter(x => mesaCarga(x) != null);
  if (!c.length) return '';
  const p = c.reduce((a, x) => a + +x.pecas, 0),
    k = c.reduce((a, x) => a + mesaCap(x), 0);
  return c.length == 1 ? `${br(p)} peças ÷ ${br(k)} (capacidade da bitola ${bitolaNum(c[0].bitola)}) = ${br((p / k) * 100, 1)}%` : `(${c.map(x => br(x.pecas)).join(' + ')}) ÷ (${c.map(mesaCap).join(' + ')}) = ${br((p / k) * 100, 1)}%`;
};
// RM do Vergalhão, igual ao formulário FGQ-CBA-AL-VER-2289 ("RM estimada"): (produção bruta − soma das 8 pernas) ÷ produção bruta,
// nunca abaixo de 0. Sem produção bruta não há cálculo. As pernas são perdas, em toneladas, tiradas da produção bruta.
const pernasSoma = r => {
  const s = PERNAS.reduce((a, [, k]) => a + (+r[k] || 0), 0);
  // Modo de teste (PERNAS_EM_PCT): as pernas vêm em % da produção bruta e são convertidas para toneladas.
  return PERNAS_EM_PCT ? (s > 0 && s <= 100 ? (bruta(r) * s) / 100 : 0) : s;
};
const rmVerSoma = list => {
  const f = list.filter(r => r && r.proc == V),
    b = f.reduce((a, r) => a + bruta(r), 0),
    p = f.reduce((a, r) => a + pernasSoma(r), 0);
  return b > 0 ? Math.max(0, ((b - p) / b) * 100) : null;
};
const rmVer = r => (r && r.proc == V ? rmVerSoma([r]) : null);
const rmVerTip = list => {
  const f = list.filter(r => r && r.proc == V),
    b = f.reduce((a, r) => a + bruta(r), 0),
    p = f.reduce((a, r) => a + pernasSoma(r), 0);
  return b > 0 ? `(${br(b, 2)} t − ${br(p, 2)} t de pernas) ÷ ${br(b, 2)} t = ${br(Math.max(0, ((b - p) / b) * 100), 1)}%` : '';
};
// Casas decimais do RM: 1, como no formulário (ex.: 98,1%).
const rmDec = () => 1;
// Peso de cada perna na produção bruta (perna ÷ produção bruta). O RM do Vergalhão é 100% menos a soma delas.
const pernasPct = r => {
  if (PERNAS_EM_PCT) return PERNAS.map(([n, k]) => [n, +r[k] || 0]).filter(([, v]) => v > 0);
  const b = bruta(r);
  return b > 0 ? PERNAS.map(([n, k]) => [n, ((+r[k] || 0) / b) * 100]).filter(([, v]) => v > 0) : [];
};
// RM do processo (Tarugo = mesa, Vergalhão = pernas): de um registro, de vários (turno/dia) e o texto do cálculo.
const temRM = proc => proc == T || proc == V;
const rmDe = r => (r ? (r.proc == T ? rmMesa(r) : r.proc == V ? rmVer(r) : null) : null);
const rmDeSoma = list => {
  const f = list.filter(Boolean);
  return !f.length ? null : f[0].proc == T ? mesaSoma(f) : f[0].proc == V ? rmVerSoma(f) : null;
};
const rmTipDe = list => {
  const f = list.filter(Boolean);
  return !f.length ? '' : f[0].proc == T ? rmTip(f.flatMap(ctArr)) : rmVerTip(f);
};
// Verde/vermelho (100%) só no Tarugo; no Vergalhão o RM nunca passa de 100%, então a cor fica neutra.
const rmCor = (proc, v) => (proc == V ? '' : v >= 100 ? 'g' : 'r');
const mesaCap = x => MESA_CAP[bitolaNum(x.bitola)] || null;
const mesaCarga = x => (mesaCap(x) && x.pecas != null && x.pecas !== '' ? (+x.pecas / mesaCap(x)) * 100 : null);
// RM da mesa de vários apontamentos (turno, dia): soma das peças ÷ soma das capacidades das cargas com bitola e peças.
const mesaSoma = list => {
  let p = 0,
    c = 0;
  list.forEach(r => ctArr(r).forEach(x => mesaCap(x) && x.pecas != null && x.pecas !== '' && ((p += +x.pecas), (c += mesaCap(x)))));
  return c ? (p / c) * 100 : null;
};
const rmMesa = r => (r && r.proc == T ? mesaSoma([r]) : null);
// Uma carga do Tarugo em texto: "1250 · 6063/02 · 84 peças".
const ctTxt = x =>
  [
    x.corrida,
    x.liga,
    x.pecas != null && x.pecas !== '' && x.pecas + ' peças',
    x.op && 'OP ' + x.op,
    x.bitola && 'bitola ' + x.bitola,
    x.comprimento != null && x.comprimento !== '' && 'comp. ' + x.comprimento,
    x.peso_bruto != null && x.peso_bruto !== '' && 'peso bruto ' + x.peso_bruto,
    mesaCarga(x) != null && 'RM mesa ' + n1(mesaCarga(x)) + '%'
  ]
    .filter(Boolean)
    .join(' · ');
// Tarugo: número de cargas realizadas (com corrida preenchida).
const cb = r => ctArr(r).filter(x => x.corrida).length;
// Texto de uma lista para o histórico de alterações, conforme o campo.
const listaTxt = (k, a) => (k == 'ligas' ? lgTxt(a) : k == 'cargas_t' ? (a || []).map(ctTxt).join(' | ') : k == 'pernas_v' ? (a || []).map(pvTxt).join(' | ') : (a || []).map(cvTxt).join(' | '));
// Uma carga do Vergalhão em texto: "1350 · H14 · 2501 · 6 rolos".
const cvTxt = x => [x.liga, x.resistencia, x.corrida, x.rolos != null && x.rolos !== '' && x.rolos + ' rolos'].filter(Boolean).join(' · ');
// Ligas em texto: "P1010: 20 t · P1020: 5 t" (histórico de alterações).
const lgTxt = a => (a || []).map(x => `${x.liga}: ${x.t} t`).join(' · ');
// Lingote: soma das ligas e das concessões, em toneladas.
const pb = r => lgArr(r).reduce((a, x) => a + (+x.t || 0), +r.lc || 0);

// Planejado: Tarugo usa "carga planejada" (cp); os demais usam "produção planejada" (pp).
const plan = r => +(r.proc == T ? r.cp : r.pp) || 0;

// Realizado (bruta): Tarugo = nº de cargas; Vergalhão = produção informada; Lingote = soma das ligas e concessões.
const bruta = r => (r.proc == T ? cb(r) : r.proc == V ? +r.vb || 0 : pb(r));

// Ritmo em %: realizado ÷ planejado × 100. Sem planejado, devolve null (não dá para calcular).
const rit = r => (plan(r) > 0 ? (bruta(r) / plan(r)) * 100 : null);

// Lingote: toneladas por hora (produção realizada ÷ horas trabalhadas) e sucata total do turno.
const tphDe = r => (+r.hl > 0 ? pb(r) / +r.hl : null);
const sucTot = r => (r.sc0 === '' && r.sc1 === '' ? null : (+r.sc0 || 0) + (+r.sc1 || 0));
// Lingote: linhas de leitura do controle do turno, em grupos [título, [[rótulo, valor(r)]]], para o detalhe, o relatório e o PDF.
const liGrupos = m => [
  ['Horas e produtividade', [['Horas trabalhadas (h)', r => r.hl], ['Toneladas por hora (t/h)', r => n1(tphDe(r), 1)]]],
  [
    'Consumo de sucata (kg)',
    [
      ...fornos(m).map((f, i) => ['Sucata ' + f, r => r['sc' + i]]),
      ['Sucata total (kg)', r => n1(sucTot(r), 0)],
      ['Justificativa', r => r.sc_j]
    ]
  ],
  ['Inspeção de panelão', [['Recusados', r => r.pan_rec], ['Motivo', r => r.pan_mot], ['Observações', r => r.pan_obs]]],
  ['Equipamentos', LEQ.map(([k, n]) => [n, r => r[k]])],
  ['Troca da caixa CFF', [1, 2].flatMap(i => [['CFF ' + i + ' · de corrida', r => r['cff' + i + '_de']], ['CFF ' + i + ' · para corrida', r => r['cff' + i + '_para']], ['CFF ' + i + ' · CFF fica?', r => r['cff' + i + '_fica']]])],
  ['Pendências de manutenção', [['Descrição da ocorrência', r => r.pend_man]]]
];
