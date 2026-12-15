/* ==========================================================================
   config.js — Constantes do domínio
   Aqui ficam os valores fixos do sistema: turnos, processos e máquinas.
   Para cadastrar uma nova máquina, basta incluí-la em MACH (mais abaixo).
   ========================================================================== */

// Nome do usuário logado. É trocado em auth.js (função enter) quando alguém entra.
let ME = 'Carlos Mendes';

// Operadores usados nos dados de exemplo (data.js).
const OPS = ['Carlos Mendes', 'Ana Ribeiro', 'João Pereira', 'Marta Souza'];

// Janela de edição do operador: 24 horas em milissegundos (24 * 60 * 60 * 1000).
const WIN = 864e5;

// Turnos do dia. O texto é usado nos filtros, na tabela e nos registros.
const SH = ['22x06', '06x14', '14x22'];

// Hora de início de cada turno, em horas a partir da meia-noite do dia do relatório.
// O turno 22x06 começa às 22h do dia anterior, por isso -2 (22h = 0h - 2h).
const START = [-2, 6, 14];

// Nomes dos três processos, para evitar repetir texto pelo código.
const T = 'Tarugo';
const LI = 'Lingote';
const V = 'Vergalhão';

// Máquinas de cada processo (Upstream).
const MACH = {
  Lingote: ['Lingoteira 1', 'Lingoteira 2'],
  Tarugo: ['Poço 5', 'Poço 6', 'Poço 7'],
  Vergalhão: ['Properzi 3']
};

// Fornos de cada máquina (a limpeza é registrada por forno). Máximo de 2 por máquina.
const FORNOS = {
  'Poço 5': ['FB 50.1'],
  'Poço 6': ['FB 70.1'],
  'Poço 7': ['FB 36.1'],
  'Lingoteira 1': ['FB 36.5', 'FB 20.1'],
  'Lingoteira 2': ['FB 50.2', 'FB 50.3'],
  'Properzi 3': ['FB 20.6', 'FB 20.7']
};
// Fornos da máquina informada (lista vazia se ela não tem forno cadastrado).
const fornos = m => FORNOS[m] || [];

// Ligas de cada máquina: lingoteiras (produção por liga), Properzi 3 e poços do Tarugo (liga de cada carga).
const LIGAS = {
  'Properzi 3': ['1350', '8176'],
  'Poço 5': [
    '6063 02', '1070 01', '3103 03', '1197 03', '6060 02', '3102 03', '3333 02', '6060 05',
    '6063 04', '6005A 02', '6063 05', '6063 63', '6460B 02', '6463 02', '6101 03', '6061 09',
    '1050 02', '6082 02', '6351 02', '6005A 08', '1050 01', '6060 11', '1050 06', '6063 27',
    '6063 03', '6082 04', '6351 06', '6351 05', '6005A 09', '6463 03', '6082 03', '6063 28',
    '6101 05', '3102 04', '3102 05', '6101 04', '6061 02', '6063 12', '6063 14', '6060 14',
    '6063 06', '6060 06', '3103 04', '6101 06', '6463 04', '6005A 10', '6082 07', '6060 15',
    '6063 15', '6082 06', '6060 16', '6005A 15', '6082 15', '6061 15', '6060 95', '6063 13'
  ],
  'Poço 6': [
    '6060 05', '6063 05', '6351 05', '6005A 08', '6060 02', '6063 27', '6060 11', '6063 63',
    '6005A 02', '6063 04', '6063 02', '6061 09', '6460B 02', '6063 03', '6351 06', '6082 04',
    '6101 03', '6351 02', '6463 02', '6082 03', '6351 07', '6463 03', '6082 02', '6061 02',
    '6005A 09', '6082 05', '6101 05', '6005 03', '6101 04', '1050 01', '6063 28', '6063 12',
    '6063 14', '6060 14', '6063 06', '6060 06', '6005A 10', '6082 07', '6101 06', '6082 06',
    '6060 15', '6063 15', '6463 04', '6005A 15', '6060 95', '6005A 03', '6060 16', '1050 06',
    '6060 17'
  ],
  'Poço 7': [
    '6060 02', '6063 02', '6460B 02', '6463 02', '6101 03', '6005A 02', '6060 05', '6063 04',
    '6060 11', '6063 28', '6063 27', '6351 02', '6061 09', '6063 12', '6063 05', '6082 03',
    '6082 04', '6063 14', '6060 14', '6063 63', '6101 06', '6351 05', '6005A 08', '6082 07',
    '6005A 10', '6005A 09', '1197 03', '6063 15', '3103 04', '6060 15', '6060 16', '6060 95',
    '6463 04', '6060 06', '6063 06', '6063 13'
  ],
  'Lingoteira 1': ['P1010', 'P1010 D', 'P1020', 'P1020 SOW', 'P1010 SOW', 'P1520', 'P5020'],
  'Lingoteira 2': [
    ...['P1010', 'P1010 D', 'P1020', 'P1020 SOW', 'P1010 SOW', 'P1520', 'P5020'],
    ...Array.from({length: 11}, (_, i) => 'A356 ' + String(i + 2).padStart(2, '0')),
    'A413 03',
    'ALSICUMG 02',
    'AC4CH 02'
  ]
};
// Ligas incluídas pelos operadores: [{m: máquina, n: nome}]. Vêm do banco (dbLoad) e valem para todos.
let ligasExtra = [];
// Todas as ligas da máquina: as fixas (LIGAS) e depois as incluídas pelos operadores.
const ligasDe = m => [...(LIGAS[m] || []), ...ligasExtra.filter(x => x.m == m && !(LIGAS[m] || []).includes(x.n)).map(x => x.n)];

// Lista "achatada" de máquinas: [{p: 'Lingote', m: 'Lingoteira 1'}, ...].
// É a base para filtros e para montar o relatório do dia.
const MS = Object.entries(MACH).flatMap(([p, l]) => l.map(m => ({p, m})));
