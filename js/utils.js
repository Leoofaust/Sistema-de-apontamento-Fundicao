/* ==========================================================================
   utils.js — Funções utilitárias
   DOM, proteção de HTML, datas e formatação de números.
   ========================================================================== */

// Atalho para document.getElementById.
const $ = i => document.getElementById(i);

// Protege texto digitado pelo usuário antes de colocá-lo em HTML (evita injeção de código).
const esc = s =>
  String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

// Data de "n dias atrás" à meia-noite (day(0) = hoje, day(1) = ontem).
const day = n => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
};

// Converte um Date para o texto "AAAA-MM-DD" (formato usado nos filtros e registros).
const iso = d =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');

// "2026-12-09" -> "09/12" (dia/mês, para exibir na tela).
const fmt = s => s.split('-').reverse().slice(0, 2).join('/');

// Número no padrão brasileiro com n casas decimais (ex.: 81,9). Vazio vira "–".
const n1 = (v, n = 1) =>
  v == null || isNaN(v)
    ? '–'
    : v.toLocaleString('pt-BR', {minimumFractionDigits: n, maximumFractionDigits: n});

// Soma (ou subtrai) n dias a uma data "AAAA-MM-DD" e devolve "AAAA-MM-DD".
const addDays = (ds, n) => {
  const d = new Date(ds + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return iso(d);
};

// Momento em que o turno s (0, 1 ou 2) do dia ds termina. Cada turno dura 8 horas.
// Serve para saber se o turno já acabou (pendente) ou ainda não aconteceu (futuro).
const endOf = (ds, s) => new Date(new Date(ds + 'T00:00:00').getTime() + (START[s] + 8) * 36e5);
// Momento em que o apontamento do turno é liberado para o operador: 30 minutos antes de o turno terminar (ex.: 14x22 libera às 21:30).
const LIBERA_MIN = 30;
const libOf = (ds, s) => new Date(endOf(ds, s).getTime() - LIBERA_MIN * 6e4);
