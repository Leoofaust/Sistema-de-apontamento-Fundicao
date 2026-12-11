/* ==========================================================================
   state.js — Estado da aplicação
   Guarda quem está logado, qual tela está aberta e os filtros ativos.
   ========================================================================== */

// Usuário logado ({email, nome, role}) ou null se ninguém entrou. Definido em auth.js.
let SESSION = null;

// Perfil atual: 'op' (operador), 'mestre' (usuário mestre), 'gestor' ou 'analista' (os dois só consultam).
const role = () => (SESSION ? SESSION.role : 'op');

// Quem pode editar um apontamento: o mestre sempre; o operador só os próprios, em até 24h.
const canEdit = r => role() == 'mestre' || (role() == 'op' && isMine(r) && Date.now() - r.created < WIN);

// O apontamento é do usuário logado? Com Supabase compara o id da conta; na demonstração, o nome.
const isMine = r => (r.opId && SESSION && SESSION.id ? r.opId == SESSION.id : r.op == ME);

// Quem pode criar apontamento: operador e mestre (gestor e analista só consultam).
const canNew = () => role() == 'op' || role() == 'mestre';

// Tela atual: 'list' (Painel do dia), 'rep' (Registros), 'ins' (Insights),
// 'det' (detalhe), 'form' (formulário), 'est' (estoque de tarugos) ou 'mem' (membros, só mestre).
let pg = 'list';
let grp = null; // ids dos apontamentos de um turno aberto pela grade do Painel (vários cartões de detalhe)
let sel = null; // id do apontamento aberto na tela de detalhe
let edit = null; // id do apontamento em edição (null = novo apontamento)
let pre = null; // dados pré-preenchidos ao abrir o formulário (data, turno, máquina)

// Filtros da barra superior:
//   d = data, p = processo, m = máquina, s = turno, q = texto de busca,
//   r = dia do relatório escolhido ao clicar numa data da grade (não muda a janela de 3 dias).
const flt = {d: '', r: '', p: '', m: '', s: '', q: ''};

// Dia mostrado no "Relatório do dia": o clicado na grade, senão o filtro de data, senão hoje.
const repDay = () => flt.r || flt.d || iso(day(0));

// Máquinas que passam pelos filtros de processo e máquina (base de todas as telas).
const scope = () => MS.filter(x => (!flt.p || x.p == flt.p) && (!flt.m || x.m == flt.m));
