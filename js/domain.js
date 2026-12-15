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
// Pernas do RM adicionais do Vergalhão [{perna, t}]: linhas extras além dos 8 campos fixos (PERNAS).
// O nome que coincide com uma perna fixa (ex.: "Rejeição") soma nela; os demais viram "Outras".
const pvArr = r => listaArr(r, 'pernas_v');
const pvTxt = x => x.perna + ' ' + x.t + ' t';
const pernaChave = n => String(n || '').trim().toLowerCase();
const pernaFixa = x => PERNAS.some(([n]) => pernaChave(n) == pernaChave(x.perna));
const pernaOutras = r => pvArr(r).filter(x => !pernaFixa(x));
const pernaSoma = a => a.reduce((s, x) => s + (+x.t || 0), 0);
// Valor de uma perna fixa [nome, chave] no registro: campo fixo + linhas adicionais de mesmo nome ('' se nada foi informado).
const pernaT = (r, [nome, k]) => {
  const ext = pernaSoma(pvArr(r).filter(x => pernaChave(x.perna) == pernaChave(nome))),
    fx = r[k] === '' || r[k] == null ? null : +r[k];
  return fx == null && !ext ? '' : (fx || 0) + ext;
};
// Soma de todas as pernas do registro (fixas e adicionais), em toneladas.
const pernaTotal = r => PERNAS.reduce((s, [, k]) => s + (+r[k] || 0), 0) + pernaSoma(pvArr(r));
// Cargas do Tarugo [{corrida, liga, pecas, op, bitola, comprimento, peso_bruto}]: corrida ("Corrida | Lote"), liga, peças vazadas, OP, bitola, comprimento e peso bruto.
const ctArr = r => listaArr(r, 'cargas_t');
// Uma carga do Tarugo em texto: "1250 · 6063/02 · 84 peças".
const ctTxt = x =>
  [
    x.corrida,
    x.liga,
    x.pecas != null && x.pecas !== '' && x.pecas + ' peças',
    x.op && 'OP ' + x.op,
    x.bitola && 'bitola ' + x.bitola,
    x.comprimento != null && x.comprimento !== '' && 'comp. ' + x.comprimento,
    x.peso_bruto != null && x.peso_bruto !== '' && 'peso bruto ' + x.peso_bruto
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
