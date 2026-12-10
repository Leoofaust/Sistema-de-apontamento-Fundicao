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

// Lista "achatada" de máquinas: [{p: 'Lingote', m: 'Lingoteira 1'}, ...].
// É a base para filtros e para montar o relatório do dia.
const MS = Object.entries(MACH).flatMap(([p, l]) => l.map(m => ({p, m})));
