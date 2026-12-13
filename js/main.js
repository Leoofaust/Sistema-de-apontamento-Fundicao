/* ==========================================================================
   main.js — Eventos globais e inicialização
   Um único "ouvinte" de clique trata todos os botões com data-act="...".
   O arquivo termina abrindo a tela de login.
   ========================================================================== */
// Cliques: procura o botão com data-act mais próximo e executa a ação correspondente.
//   nav = trocar de tela | open = abrir detalhe | new = novo apontamento (de um turno pendente)
//   back = voltar | edit = editar | save = salvar | ins = abrir Insights
//   rd = escolher o dia do relatório | est/savest = estoque | clear = remover filtros
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const t = a.dataset;
  if (t.act == 'eye') {
    // Mostra ou esconde a senha do campo ao lado do botão.
    const i = e.target.closest('.inp').querySelector('input');
    i.type = i.type == 'password' ? 'text' : 'password';
  } else if (t.act == 'nav') {
    if (t.p == 'form' && !canNew()) return toast('Seu perfil é somente de consulta.');
    go(t.p);
  } else if (t.act == 'open') go('det', {sel: +t.id, grp: t.ids ? t.ids.split(',').map(Number) : null});
  else if (t.act == 'new') {
    if (!canNew()) return toast('Seu perfil é somente de consulta.');
    const k = t.k.split('|');
    go('form', {pre: {date: k[0], shift: k[1], mach: k[2]}});
  } else if (t.act == 'back') edit ? go('det', {sel: edit}) : go('list');
  else if (t.act == 'edit') go('form', {edit: +t.id});
  else if (t.act == 'save') save();
  else if (t.act.startsWith('lg')) lsAct(t);
  else if (t.act == 'ins') go('ins');
  else if (t.act == 'pdf') exportarPdf();
  else if (t.act == 'fset') {
    // Botão de filtro (processo, turno, hoje/ontem): clicar de novo no que já está ativo não remove.
    flt[t.k] = t.v;
    if (t.k == 'd') flt.r = '';
    if (t.k == 'p') flt.m = '';
    draw();
  } else if (t.act == 'fclr') {
    flt[t.k] = '';
    if (t.k == 'd') flt.r = '';
    if (t.k == 'p') flt.m = '';
    draw();
  } else if (t.act == 'dstep') {
    // Setas ‹ › da data: vai para o dia anterior ou seguinte (parte de hoje se não houver data).
    const d = flt.d ? new Date(flt.d + 'T12:00:00') : new Date();
    d.setDate(d.getDate() + +t.n);
    flt.d = iso(d);
    flt.r = '';
    draw();
  } else if (t.act == 'ftoggle') {
    fbOpen = !fbOpen;
    a.closest('.fbar').classList.toggle('open', fbOpen);
    a.setAttribute('aria-expanded', fbOpen);
  }
  else if (t.act == 'rd') {
    flt.r = t.d;
    view();
  } else if (t.act == 'est') {
    if (!canNew()) return toast('Seu perfil é somente de consulta.');
    go('est');
  } else if (t.act == 'savest') saveEst();
  else if (t.act == 'addrev') addRev();
  else if (t.act == 'mtab') {
    memTab = t.t;
    memDraw();
  } else if (t.act == 'msave') {
    const papel = document.querySelector(`select[data-mid="${CSS.escape(t.id)}"]`).value;
    memSalvar(t.id, papel)
      .then(() => {
        toast('Perfil salvo: ' + ROLE_NOME[papel] + '.');
        return memLoad();
      })
      .then(() => pg == 'mem' && memDraw())
      .catch(e =>
        toast(
          /último|mestre/i.test((e && e.message) || '')
            ? 'Precisa existir pelo menos um usuário mestre.'
            : 'Não foi possível salvar o perfil.'
        )
      );
  } else if (t.act == 'clear') {
    Object.assign(flt, {d: '', r: '', p: '', m: '', s: '', q: ''});
    draw();
  }
});
// Inclui uma revisão no histórico do procedimento (usuário mestre ou analista).
async function addRev() {
  const data = $('rv_data').value,
    desc = $('rv_desc').value.trim();
  if (!data) return toast('Informe a data da revisão.');
  if (desc.length < 3) return toast('Descreva o que mudou nesta revisão.');
  try {
    if (SB) await dbAddRev(data, desc);
    else revs.push({n: revs.length + 1, data, desc, resp: ME});
    toast('Revisão incluída.');
    view();
    document.querySelector('details').open = true;
  } catch (e) {
    toast(dbErro(e));
  }
}
// Mudança em qualquer filtro (ids f_d, f_p, f_m, f_s, f_q): guarda o valor em flt e redesenha.
// Ao trocar o processo, a máquina é limpa (draw refaz a lista de máquinas do processo).
$('bar').addEventListener('input', e => {
  if (!e.target.id.startsWith('f_')) return;
  const k = e.target.id.slice(2);
  flt[k] = e.target.value;
  if (k == 'd') flt.r = '';
  if (k == 'p') flt.m = '';
  // Processo, máquina e data redesenham a barra (para atualizar o resumo); a busca só a tela, para não perder o foco.
  if (k == 'p' || k == 'm' || k == 'd') draw();
  else view();
});
// No formulário: ao escolher o processo, carrega as máquinas dele; live() atualiza o resumo ao lado.
$('view').addEventListener('input', e => {
  if (e.target.id == 'f_mq') {
    memQ = e.target.value;
    const p = e.target.selectionStart;
    memDraw();
    const i = $('f_mq');
    i.focus();
    i.setSelectionRange(p, p);
    return;
  }
  if (pg != 'form') return;
  // Listas: ao escolher "+ Incluir outra liga…" a linha vira um campo de texto.
  if (e.target.classList.contains('lgs') && e.target.value == '__new') {
    lsRead();
    const k = e.target.closest('.lw').id.slice(3),
      i = [...e.target.closest('.lw').children].indexOf(e.target.closest('.lgrow'));
    LST[k][i].nw = true;
    LST[k][i].n = '';
    lsDraw(k);
    return live();
  }
  if (e.target.id == 'f_proc') {
    const m = $('f_mach');
    m.innerHTML =
      '<option value="" disabled selected>Selecione a máquina</option>' +
      MACH[e.target.value].map(x => `<option>${x}</option>`).join('');
    m.disabled = false;
  }
  live();
});
// Teclado: Enter abre a linha selecionada; Esc volta do detalhe para o painel.
document.addEventListener('keydown', e => {
  if (e.key == 'Enter' && e.target.matches('tr[data-act]')) e.target.click();
  if (e.key == 'Escape' && pg == 'det') go('list');
});
// Início: mostra a tela de login.
authView('login');
