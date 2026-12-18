/* ==========================================================================
   schema.js — Campos do formulário
   Cada campo é uma lista: [chave, rótulo, tipo, processos em que aparece].
   Tipos: 'text', 'number', 'textarea', 'sel' (Sim/Não), 'sel2' (Conforme/Irregular),
          'h' (título de seção), 'calc' (campo calculado, somente leitura) 'ligas' (lista de ligas do Lingote, guardada
          como [{liga, t}]) 'pernas' (linhas de pernas do RM, [{q_rej, q_rol, ...}]), 'oculto' (campo guardado sem aparecer, calculado por outro) e 'cargas' (lista de cargas: Vergalhão [{liga, resistencia, corrida, rolos}] ou Tarugo [{corrida, liga, pecas}]).
   Processos vazio ('') = aparece para todos. Um asterisco (*) no rótulo = obrigatório.
   ========================================================================== */

// MODO DE TESTE (desligado): true = as pernas do Vergalhão são digitadas em % da produção bruta e o app converte para toneladas.
// O normal é false: as pernas são digitadas em toneladas, como no formulário FGQ-CBA-AL-VER-2289.
const PERNAS_EM_PCT = false;
// Vergalhão, "Movimentações e status de rolos" (formulário FGQ-CBA-AL-VER-2289): atividade e coluna do banco. Quantidades de rolos por turno.
const ROLOS = [
  ['Movim. properzi→embalagem', 'rol_emb'],
  ['Movim. embalagem→lonado', 'mov_lon'],
  ['Rolos arqueados', 'rol_arq'],
  ['Rolos retrabalhados', 'rol_ret'],
  ['Rolos fechados na lateral', 'rol_fec'],
  ['Rolos tombados', 'rol_tomb']
];
// Vergalhão, "Pernas do RM": perdas e desvios do turno, em toneladas (ou em %, no modo de teste acima).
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
// Listas de escolha dos campos 'sel...': Sim/Não, Conforme/Irregular, OK/NC/NA, Sim/Não/NA e NA/Sim/Não (o primeiro é o valor inicial).
const SEL = {sel: ['Sim', 'Não'], sel2: ['Conforme', 'Irregular'], sonc: ['OK', 'NC', 'NA'], ssn: ['Sim', 'Não', 'NA'], sna: ['NA', 'Sim', 'Não']};
// Lingote (formulário FGQ-CBA-AL-FUN-0013), "Equipamentos": chave no banco, nome e lista de escolha, a cada turno.
const LEQ = [
  ['eq_s1022', 'Empilhadeira S1022', 'sonc'],
  ['eq_s1306', 'Empilhadeira S1306', 'sonc'],
  ['eq_rev', 'Feito revisão robô', 'ssn'],
  ['eq_acd', 'ACD', 'sonc'],
  ['eq_skim', 'Robô skimming', 'sonc'],
  ['eq_r1', 'Robô 1', 'sonc'],
  ['eq_r2', 'Robô 2', 'sonc'],
  ['eq_arqm', 'Arqueadeira manual', 'sonc'],
  ['eq_arqa', 'Arqueadeira automática', 'sonc'],
  ['eq_qf', 'Quarta fita', 'sonc'],
  ['eq_carro', 'Carro transportador', 'sonc'],
  ['eq_b1', 'Balança 1 · área robô', 'sonc'],
  ['eq_b2', 'Balança 2 · área embalagem', 'sonc'],
  ['eq_b3', 'Balança 3 · fornos', 'sonc'],
  ['eq_mart', 'Martelo funcionando', 'ssn'],
  ['eq_rasp', 'Raspagem de forno', 'ssn']
];
// Lista completa de campos, na ordem em que aparecem no formulário.
const F = [
  ['', 'Cargas', 'h', T],
  ['cp', 'Carga planejada', 'number', T],
  ['cargas_t', 'Cargas do turno', 'cargas', T],
  ['rlT', 'Carga realizada', 'calc', T],
  ['', 'Produção', 'h', LI + ',' + V],
  ['pp', 'Produção planejada (t)', 'number', LI + ',' + V],
  ['ligas', 'Produção por liga (t)', 'ligas', LI],
  ['lc', 'Concessões (t)', 'number', LI],
  ['rlL', 'Produção realizada (t)', 'calc', LI],
  ['hl', 'Horas trabalhadas no turno (h)', 'number', LI],
  ['tph', 'Toneladas por hora (t/h)', 'calc', LI],
  ['vb', 'Produção realizada (t)', 'number', V],
  ['', 'Cargas', 'h', V],
  ['cargas_v', 'Cargas do turno', 'cargas', V],
  ['', 'Pernas do RM', 'h', V],
  ...PERNAS.map(([n, k]) => [k, n + ' (t)', 'oculto', V]), // soma das linhas (calculada em form.js)
  ['pernas_v', PERNAS_EM_PCT ? 'Percentual por perna (% da produção bruta) · modo de teste' : 'Toneladas por perna (t)', 'pernas', V],
  ['', 'Rolos · movimentações e status', 'h', V],
  ...ROLOS.map(([n, k]) => [k, n.startsWith('Rolos') ? n : n + ' (rolos)', 'number', V]),
  ['rol_res', 'Rolos para resfriamento', 'number', V],
  ['', 'Consumo de sucata (kg)', 'h', LI],
  ['sc0', 'Forno 1 · consumo de sucata (kg)', 'number', LI],
  ['sc1', 'Forno 2 · consumo de sucata (kg)', 'number', LI],
  ['sc_j', 'Justificativa do consumo de sucata', 'text', LI],
  ['', 'Inspeção de panelão', 'h', LI],
  ['pan_rec', 'Recusados', 'number', LI],
  ['pan_mot', 'Motivo', 'text', LI],
  ['pan_obs', 'Observações', 'text', LI],
  ['', 'Limpeza dos fornos', 'h', ''],
  ...FO,
  ['', 'Equipamentos', 'h', LI],
  ...LEQ.map(([k, n, t]) => [k, n, t, LI]),
  ['', 'Troca da caixa CFF', 'h', LI],
  ...[1, 2].flatMap(i => [
    ['cff' + i + '_de', 'CFF ' + i + ' · de corrida', 'text', LI],
    ['cff' + i + '_para', 'CFF ' + i + ' · para corrida', 'text', LI],
    ['cff' + i + '_fica', 'CFF ' + i + ' · CFF fica?', 'sna', LI]
  ]),
  ['', 'Empilhadeira', 'h', T + ',' + V],
  ['em', 'Empilhadeira · situação', 'sel2', T + ',' + V],
  ['emo', 'Empilhadeira · observação (obrigatória se irregular)', 'text', T + ',' + V],
  ['', 'Ocorrências', 'h', ''],
  ['ocpv', 'Descreva as ocorrências do turno', 'textarea', ''],
  ['', 'Pendências de manutenção', 'h', LI],
  ['pend_man', 'Descrição da ocorrência (pendências de manutenção)', 'textarea', LI]
];
// FF = só os campos que o usuário preenche (sem títulos e calculados).
// has(campo, processo) diz se o campo vale para o processo escolhido.
const FF = F.filter(f => f[2] != 'h' && f[2] != 'calc'),
  has = (f, p) => !f[3] || f[3].split(',').includes(p);
// Rótulo de um campo para uma máquina: nos campos de forno põe o nome real na frente (ex.: "FB 36.5 · Quantidade").
const rotulo = (k, l, m) =>
  /^f[01][sqo]$/.test(k)
    ? (fornos(m)[+k[1]] || 'Forno') + ' · ' + l
    : /^sc[01]$/.test(k)
      ? (fornos(m)[+k[2]] || 'Forno ' + (+k[2] + 1)) + ' · consumo de sucata (kg)'
      : l;
