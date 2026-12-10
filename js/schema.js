/* ==========================================================================
   schema.js — Campos do formulário
   Cada campo é uma lista: [chave, rótulo, tipo, processos em que aparece].
   Tipos: 'text', 'number', 'textarea', 'sel' (Sim/Não), 'sel2' (Conforme/Irregular),
          'h' (título de seção) e 'calc' (campo calculado, somente leitura).
   Processos vazio ('') = aparece para todos. Um asterisco (*) no rótulo = obrigatório.
   ========================================================================== */

// Campos de uma carga i (1 a 3): corrida, liga e tarugos liberados. Só para Tarugo.
const L3 = i =>
  [
    ['c' + i + 'c', 'Carga ' + i + ' · corrida', 'text'],
    ['c' + i + 'l', 'Carga ' + i + ' · liga', 'text'],
    ['c' + i + 't', 'Carga ' + i + ' · tarugos liberados', 'number']
  ].map(a => [...a, T]);
// Limpeza dos dois fornos (20.1 e 36.5): realizada?, quantidade e observação. Lingote e Tarugo.
const FO = [0, 1].flatMap(i => {
  const f = ['20.1', '36.5'][i],
    p = LI + ',' + T;
  return [
    ['f' + i + 's', 'Forno ' + f + ' · limpeza realizada?', 'sel', p],
    ['f' + i + 'q', 'Forno ' + f + ' · quantidade', 'number', p],
    ['f' + i + 'o', 'Forno ' + f + ' · observação (obrigatória se não realizada)', 'text', p]
  ];
});
// Lista completa de campos, na ordem em que aparecem no formulário.
const F = [
  ['', 'Cargas', 'h', T],
  ['cp', 'Carga planejada *', 'number', T],
  ...[1, 2, 3].flatMap(L3),
  ['rlT', 'Carga realizada', 'calc', T],
  ['', 'Produção', 'h', LI + ',' + V],
  ['pp', 'Produção planejada (t) *', 'number', LI + ',' + V],
  ['l1010', 'Liga P1010 (t)', 'number', LI],
  ['l1020', 'Liga P1020 (t)', 'number', LI],
  ['l1520', 'Liga P1520 (t)', 'number', LI],
  ['lc', 'Concessões (t)', 'number', LI],
  ['rlL', 'Produção realizada (t)', 'calc', LI],
  ['vb', 'Produção realizada (t)', 'number', V],
  ['', 'Limpeza dos fornos', 'h', LI + ',' + T],
  ...FO,
  ['', 'Fusão e empilhadeira', 'h', ''],
  ['fu', 'Fusão · situação', 'sel2', ''],
  ['fuo', 'Fusão · observação (obrigatória se irregular)', 'text', ''],
  ['em', 'Empilhadeira · situação', 'sel2', ''],
  ['emo', 'Empilhadeira · observação (obrigatória se irregular)', 'text', ''],
  ['', 'Consumo de sucata', 'h', LI + ',' + T],
  ['sp', 'Sucata planejada (t)', 'number', LI + ',' + T],
  ['sb', 'Sucata bruta (t)', 'number', LI + ',' + T],
  ['', 'Ocorrências', 'h', ''],
  ['ocpv', 'Descreva as ocorrências do turno', 'textarea', '']
];
// FF = só os campos que o usuário preenche (sem títulos e calculados).
// has(campo, processo) diz se o campo vale para o processo escolhido.
const FF = F.filter(f => f[2] != 'h' && f[2] != 'calc'),
  has = (f, p) => !f[3] || f[3].split(',').includes(p);
