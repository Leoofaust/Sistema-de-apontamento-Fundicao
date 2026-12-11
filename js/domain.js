/* ==========================================================================
   domain.js — Regras de cálculo
   Planejado, realizado (bruta) e ritmo de cada apontamento.
   Todas recebem um registro "r" (um apontamento de um turno/máquina).
   ========================================================================== */

// Tarugo: número de cargas com corrida preenchida (0 a 3).
const cb = r => [1, 2, 3].filter(i => r['c' + i + 'c']).length;

// Lista guardada em um campo do registro (k = 'ligas' ou 'cargas_v') como array. No formulário ela vem como texto JSON.
const listaArr = (r, k) => {
  try {
    const a = typeof r[k] == 'string' ? JSON.parse(r[k] || '[]') : r[k];
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
};
// Ligas do Lingote [{liga, t}] e cargas do Vergalhão [{liga, resistencia, corrida, rolos}].
const lgArr = r => listaArr(r, 'ligas');
const cvArr = r => listaArr(r, 'cargas_v');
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
