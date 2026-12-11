/* ==========================================================================
   schema.js — Campos do formulário
   Cada campo é uma lista: [chave, rótulo, tipo, processos em que aparece].
   Tipos: 'text', 'number', 'textarea', 'sel' (Sim/Não), 'sel2' (Conforme/Irregular),
          'h' (título de seção), 'calc' (campo calculado, somente leitura) e 'ligas' (lista de ligas com
          quantidade, guardada como [{liga, t}]).
   Processos vazio ('') = aparece para todos. Um asterisco (*) no rótulo = obrigatório.
   ========================================================================== */

// Campos de uma carga i (1 a 3): corrida, liga e tarugos liberados. Só para Tarugo.
const L3 = i =>
  [
    ['c' + i + 'c', 'Carga ' + i + ' · corrida', 'text'],
    ['c' + i + 'l', 'Carga ' + i + ' · liga', 'text'],
    ['c' + i + 't', 'Carga ' + i + ' · tarugos liberados', 'number']
  ].map(a => [...a, T]);
// Vergalhão: dados de uma carga i (1 a 3): liga, resistência, corrida e rolos.
const LV = i =>
  [
    ['v' + i + 'l', 'Carga ' + i + ' · liga', 'text'],
    ['v' + i + 'r', 'Carga ' + i + ' · resistência', 'text'],
    ['v' + i + 'c', 'Carga ' + i + ' · corrida', 'text'],
    ['v' + i + 'n', 'Carga ' + i + ' · rolos', 'number']
  ].map(a => [...a, V]);
// Vergalhão, "Pernas do RM": perdas e desvios do turno, em toneladas.
const PERNAS = [
  ['Rejeição', 'q_rej'],
  ['Rolinho', 'q_rol'],
  ['Barra', 'q_bar'],
  ['Bloco', 'q_blo'],
  ['Picotado', 'q_pic'],
  ['Setup', 'q_set'],
  ['Escória', 'q_esc'],
  ['Retrabalho', 'q_ret']
];
// Limpeza dos fornos: realizada?, quantidade e observação para até 2 fornos (posições 0 e 1).
// O nome real do forno (FB 36.5, FB 50.1...) depende da máquina e aparece como título da linha no formulário (FORNOS em config.js).
const FO = [0, 1].flatMap(i => [
  ['f' + i + 's', 'Limpeza realizada?', 'sel', ''],
  ['f' + i + 'q', 'Quantidade', 'number', ''],
  ['f' + i + 'o', 'Observação (obrigatória se não realizada)', 'text', '']
]);
// Lista completa de campos, na ordem em que aparecem no formulário.
const F = [
  ['', 'Cargas', 'h', T],
  ['cp', 'Carga planejada *', 'number', T],
  ...[1, 2, 3].flatMap(L3),
  ['rlT', 'Carga realizada', 'calc', T],
  ['', 'Produção', 'h', LI + ',' + V],
  ['pp', 'Produção planejada (t) *', 'number', LI + ',' + V],
  ['ligas', 'Produção por liga (t)', 'ligas', LI],
  ['lc', 'Concessões (t)', 'number', LI],
  ['rlL', 'Produção realizada (t)', 'calc', LI],
  ['vb', 'Produção realizada (t)', 'number', V],
  ['', 'Cargas', 'h', V],
  ...[1, 2, 3].flatMap(LV),
  ['', 'Pernas do RM', 'h', V],
  ...PERNAS.map(([n, k]) => [k, n + ' (t)', 'number', V]),
  ['', 'Rolos', 'h', V],
  ['rol_emb', 'Rolos enviados para embalagem', 'number', V],
  ['rol_res', 'Rolos para resfriamento', 'number', V],
  ['', 'Limpeza dos fornos', 'h', ''],
  ...FO,
  ['', 'Empilhadeira', 'h', ''],
  ['em', 'Empilhadeira · situação', 'sel2', ''],
  ['emo', 'Empilhadeira · observação (obrigatória se irregular)', 'text', ''],
  ['', 'Ocorrências', 'h', ''],
  ['ocpv', 'Descreva as ocorrências do turno', 'textarea', '']
];
// FF = só os campos que o usuário preenche (sem títulos e calculados).
// has(campo, processo) diz se o campo vale para o processo escolhido.
const FF = F.filter(f => f[2] != 'h' && f[2] != 'calc'),
  has = (f, p) => !f[3] || f[3].split(',').includes(p);
// Rótulo de um campo para uma máquina: nos campos de forno põe o nome real na frente (ex.: "FB 36.5 · Quantidade").
const rotulo = (k, l, m) => (/^f[01][sqo]$/.test(k) ? (fornos(m)[+k[1]] || 'Forno') + ' · ' + l : l);
