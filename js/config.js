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

// Ligas de cada máquina: lingoteiras (produção por liga) e Properzi 3 (liga de cada carga).
const LIGAS = {
  'Properzi 3': ['1350', '8176'],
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
