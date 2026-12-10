/* ==========================================================================
   domain.js — Regras de cálculo
   Planejado, realizado (bruta) e ritmo de cada apontamento.
   Todas recebem um registro "r" (um apontamento de um turno/máquina).
   ========================================================================== */

// Tarugo: número de cargas com corrida preenchida (0 a 3).
const cb = r => [1, 2, 3].filter(i => r['c' + i + 'c']).length;

// Lingote: soma das ligas (P1010 + P1020 + P1520 + Concessões), em toneladas.
const pb = r => ['l1010', 'l1020', 'l1520', 'lc'].reduce((a, k) => a + (+r[k] || 0), 0);

// Planejado: Tarugo usa "carga planejada" (cp); os demais usam "produção planejada" (pp).
const plan = r => +(r.proc == T ? r.cp : r.pp) || 0;

// Realizado (bruta): Tarugo = nº de cargas; Vergalhão = produção informada; Lingote = soma das ligas.
const bruta = r => (r.proc == T ? cb(r) : r.proc == V ? +r.vb || 0 : pb(r));

// Ritmo em %: realizado ÷ planejado × 100. Sem planejado, devolve null (não dá para calcular).
const rit = r => (plan(r) > 0 ? (bruta(r) / plan(r)) * 100 : null);
