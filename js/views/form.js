/* ==========================================================================
   views/form.js — Formulário de apontamento
   vForm() desenha o formulário (novo ou edição), live() atualiza o resumo ao lado
   enquanto o usuário digita e save() valida e grava o apontamento.
   Os campos vêm de schema.js e só aparecem para os processos a que pertencem.
   ========================================================================== */
// Desenha o formulário. Novo apontamento: edit = null. Edição: edit = id do registro.
function vForm() {
  // Quem só consulta (gestor, analista) não abre o formulário.
  if (!canNew()) return go('list');
  // r = registro em edição (ou null); m0/p0 = máquina e processo iniciais (vindos do registro,
  // de um turno pendente clicado, ou do filtro); v = valores iniciais dos campos;
  // dis = na edição, data/turno/processo/máquina ficam bloqueados.
  const r = edit ? recs.find(x => x.id == edit) : null,
    m0 = r ? r.mach : (pre && pre.mach) || flt.m || '',
    p0 = m0 ? MS.find(x => x.m == m0).p : flt.p || '',
    v = r || {
      date: pre ? pre.date : iso(day(0)),
      shift: pre ? pre.shift : '',
      f0s: 'Sim',
      f1s: 'Sim',
      em: 'Conforme'
    },
    dis = r ? 'disabled' : '';
  // nm = nome do operador mostrado; lab = marca o asterisco de obrigatório; em = e-mail do operador.
  // Lista de ligas do Lingote: começa com as ligas do registro (edição) ou com uma linha vazia.
  LST.ligas = r && lgArr(r).length ? lgArr(r).map(x => ({n: x.liga, q: x.t})) : [vazia('ligas')];
  LST.cargas_t = r && ctArr(r).length ? ctArr(r).map(x => ({c: x.corrida || '', l: x.liga || '', q: x.pecas ?? '', op: x.op || '', bt: x.bitola || '', cp: x.comprimento ?? '', pb: x.peso_bruto ?? ''})) : [vazia('cargas_t')];
  // Pernas do RM: uma linha com as 8 pernas; apontamento já salvo traz as linhas dele (ou, se antigo, uma linha com os totais q_*).
  LST.pernas_v = r
    ? pvArr(r).length
      ? pvArr(r).map(x => ({...vazia('pernas_v'), ...x}))
      : [Object.fromEntries(PERNAS.map(([, k]) => [k, r[k] ?? '']))]
    : [vazia('pernas_v')];
  LST.cargas_v = r && cvArr(r).length
    ? cvArr(r).map(x => ({n: x.liga, r: x.resistencia || '', c: x.corrida || '', q: x.rolos ?? ''}))
    : [vazia('cargas_v')];
  const nm = r ? r.op : role() == 'mestre' && !SB ? 'Usuário mestre' : ME,
    lab = l => l.replace(' *', ' <span class="req">*</span>'),
    em = (r && r.email) || (USERS.find(u => u.nome == nm) || SESSION || {}).email || '';
  // Monta os campos de F, agrupados em seções (um cartão para cada título 'h' de schema.js).
  // Cada campo e cada seção tem data-p com os processos em que aparece; live() esconde o que não vale.
  // Tipos: calc = calculado, sel/sel2 = lista (Sim/Não ou Conforme/Irregular),
  // textarea = texto longo, demais = <input>.
  const field = ([k, l, t, p]) =>
    t == 'oculto'
      ? `<input type="hidden" id="f_${k}" value="${esc(v[k])}">`
      : t == 'ligas' || t == 'cargas' || t == 'pernas'
      ? `<div class="fg wide lgw" data-p="${p}"><div class="fl">${l}</div><div id="lw_${k}" class="lw"></div><button type="button" class="sec lgadd" data-act="lgadd" data-k="${k}">${t == 'pernas' ? '+ Adicionar linha de pernas' : t == 'cargas' ? '+ Adicionar outra carga' : '+ Adicionar outra liga'}</button><input type="hidden" id="f_${k}"></div>`
      : `<div class="fg ${t == 'textarea' ? 'wide' : ''}" data-p="${p}"><label class="fl">${/^sc[01]$/.test(k) ? `<span data-lb="${k}">${lab(l)}</span>` : lab(l)}` +
    (t == 'calc'
      ? `<input id="f_${k}" disabled placeholder="Calculado automaticamente">`
      : SEL[t]
        ? `<select id="f_${k}">${SEL[t].map(o => `<option ${o == (v[k] || '') ? 'selected' : ''}>${o}</option>`).join('')}</select>`
        : t == 'textarea'
          ? `<textarea id="f_${k}" rows="4">${esc(v[k])}</textarea>`
          : `<input id="f_${k}" type="${t}" ${t == 'number' ? 'step="any" min="0"' : ''} value="${esc(v[k])}">`) +
    `</label></div>`;
  // Seção "Limpeza dos fornos": uma linha para cada forno (nome do forno na frente e os 3 campos ao lado).
  // g[i] guarda os campos do forno i; live() mostra só os fornos da máquina escolhida.
  const secs = [];
  F.forEach(f => {
    if (f[2] == 'h') secs.push({t: f[1], p: f[3], h: '', g: ['', '', '']});
    else if (/^f[01][sqo]$/.test(f[0])) secs[secs.length - 1].g[+f[0][1]] += field(f);
    else secs[secs.length - 1].h += field(f);
  });
  secs.forEach(x => {
    if (x.t == 'Limpeza dos fornos')
      x.h = x.g
        .map(
          (c, i) =>
            `<div class="frow" data-slot="${i}"><div class="fnm" data-i="${i}">Forno</div><div class="g3">${c}</div></div>`
        )
        .join('');
  });
  const fields = secs
    .map(
      x =>
        `<section class="card fsec" data-p="${x.p}"${x.t == 'Limpeza dos fornos' ? ' data-fo="1"' : ''}><h3 class="stt">${x.t}</h3><div class="${x.t == 'Limpeza dos fornos' ? 'frows' : x.t == 'Pernas do RM' ? 'g4' : 'grid2'}">${x.h}</div></section>`
    )
    .join('');
  // Tela: à esquerda o cartão "Identificação" (operador, e-mail, data, turno, processo, máquina) + campos;
  // à direita o resumo (processo, ritmo previsto, pendências e botões).
  $('view').innerHTML =
    `<div class="split frm"><div class="fcol"><div class="card"><h3 class="stt">Identificação</h3><div class="grid2"><label class="fl">Operador<input value="${esc(nm)}" disabled></label><label class="fl">E-mail<input type="email" value="${esc(em)}" disabled></label><label class="fl">Data <span class="req">*</span><input type="date" id="f_date" value="${v.date}" ${dis}></label><label class="fl">Turno <span class="req">*</span><select id="f_shift" ${dis}>${opt(SH, v.shift, 'Selecione').replace('value=""', 'value="" disabled')}</select></label><label class="fl">Processo <span class="req">*</span><select id="f_proc" ${dis}><option value="" disabled ${p0 ? '' : 'selected'}>Selecione o processo</option>${Object.keys(
      MACH
    )
      .map(x => `<option ${x == p0 ? 'selected' : ''}>${x}</option>`)
      .join(
        ''
      )}</select></label><label class="fl">Máquina <span class="req">*</span><select id="f_mach" ${r || !p0 ? 'disabled' : ''}><option value="" disabled ${m0 ? '' : 'selected'}>Selecione a máquina</option>${(MACH[p0] || []).map(x => `<option ${x == m0 ? 'selected' : ''}>${x}</option>`).join('')}</select></label><p id="hint" class="note wide">Selecione o processo e a máquina para ver os campos do apontamento.</p></div></div>${fields}</div>
 <aside class="card sum"><div class="ch">Resumo do apontamento</div><dl id="sm" data-op="${esc(nm)}"></dl><h3>Ritmo previsto</h3><div id="lv"></div><h3>Pendências</h3><ul class="ck" id="ck"></ul><div class="acts"><button class="sec" data-act="back">Voltar</button><button class="pri pbar${r ? ' edit' : ''}" id="savebtn" data-act="save" style="--p:0%"><span class="pf"></span><span class="pt">${r ? 'Salvar alterações' : 'Apontar relatório'}</span><b class="pp" id="savepct"></b></button></div></aside></div>`;
  live();
}
// ---- Listas do formulário: ligas do Lingote e cargas do Vergalhão ----
// LST[k] = linhas de cada lista: {n: liga, q: toneladas (ligas) ou rolos (cargas), r: resistência, c: corrida, nw: true enquanto digita uma liga nova}.
const LISTAS = LISTAS_K,
  LISTAS_P = {ligas: LI, cargas_v: V, cargas_t: T, pernas_v: V};
let LST = {ligas: [], cargas_v: [], cargas_t: [], pernas_v: []};
// Nome de liga como o banco exige: sem espaços sobrando e em maiúsculas.
const normLiga = v => String(v || '').trim().replace(/\s+/g, ' ').toUpperCase();
const vazia = k => (k == 'ligas' ? {n: '', q: ''} : k == 'pernas_v' ? Object.fromEntries(PERNAS.map(([, c]) => [c, ''])) : k == 'cargas_t' ? {c: '', l: '', q: '', op: '', bt: '', cp: '', pb: ''} : {n: '', r: '', c: '', q: ''});
// Lê as linhas da tela para LST e guarda o resultado em texto no campo escondido f_<lista>.
function lsRead() {
  LISTAS.forEach(k => {
    const box = $('lw_' + k);
    if (!box) return;
    box.querySelectorAll('.lgrow').forEach((e, i) => {
      const x = LST[k][i],
        g = s => e.querySelector(s);
      if (!x) return;
      if (g('.lgs')) x.n = g('.lgs').value;
      if (g('.lgq')) x.q = g('.lgq').value;
      if (g('.lgr')) x.r = g('.lgr').value;
      if (g('.lgc')) x.c = g('.lgc').value;
      if (g('.lgl')) x.l = g('.lgl').value;
      e.querySelectorAll('.lgpv').forEach(i => (x[i.dataset.k] = i.value));
      if (g('.lgo')) x.op = g('.lgo').value;
      if (g('.lgbt')) x.bt = g('.lgbt').value;
      if (g('.lgcp')) x.cp = g('.lgcp').value;
      if (g('.lgpb')) {
        // Peso bruto automático: fator da bitola × comprimento × peças vazadas
        const pb = pesoBruto(x.bt, x.cp, x.q);
        g('.lgpb').value = x.pb = pb == null ? '' : String(pb);
        const lb = g('.lgpb').closest('label');
        if (lb) lb.dataset.tip = pesoTip(x.bt, x.cp, x.q);
      }
    });
    const ok = LST[k].filter(x => x.n && x.n != '__new' && !x.nw);
    if (k == 'pernas_v')
      // q_* = soma das linhas ('' se nenhuma linha informou aquela perna)
      PERNAS.forEach(([, c]) => {
        const v = LST[k].map(x => x[c]).filter(y => y !== '' && y != null);
        if ($('f_' + c)) $('f_' + c).value = v.length ? String(Math.round(v.reduce((a, y) => a + +y, 0) * 1e6) / 1e6) : '';
      });
    $('f_' + k).value = JSON.stringify(
      k == 'pernas_v'
        ? LST[k].map(x => Object.fromEntries(PERNAS.filter(([, c]) => x[c] !== '' && x[c] != null).map(([, c]) => [c, +x[c]]))).filter(x => Object.keys(x).length)
        : k == 'cargas_t'
        ? LST[k].filter(x => x.c.trim()).map(x => ({corrida: x.c.trim(), liga: normLiga(x.l), pecas: x.q === '' ? null : +x.q, op: x.op.trim(), bitola: x.bt.trim(), comprimento: x.cp === '' ? null : +x.cp, peso_bruto: x.pb === '' ? null : +x.pb}))
        : k == 'ligas'
        ? ok.filter(x => x.q !== '').map(x => ({liga: x.n, t: +x.q}))
        : ok.map(x => ({liga: x.n, resistencia: x.r.trim(), corrida: x.c.trim(), rolos: x.q === '' ? null : +x.q}))
    );
  });
}
// Aviso embaixo do campo Liga do Tarugo: liga fora da lista da máquina será incluída ao salvar.
function lgHint(row) {
  const i = row.querySelector('.lgl'),
    h = row.querySelector('.lgh'),
    m = $('f_mach') ? $('f_mach').value : '';
  if (!i || !h) return;
  const v = normLiga(i.value),
    novo = m && v.length >= 2 && !ligasDe(m).includes(v);
  h.hidden = !novo;
  h.textContent = novo ? `Liga nova: será incluída na lista do ${m} ao salvar.` : '';
}
// Escolha na lista ao lado do campo Liga (Tarugo) e aviso enquanto digita.
document.addEventListener('change', e => {
  const t = e.target;
  if (!t.classList || !t.classList.contains('lgp')) return;
  const row = t.closest('.lgrow');
  if (t.value) row.querySelector('.lgl').value = t.value;
  t.value = '';
  lgHint(row);
  lsRead();
  live();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('lgl')) lgHint(t.closest('.lgrow'));
});
// Desenha as linhas da lista k: liga (lista da máquina), os outros campos e o botão de remover.
function lsDraw(k) {
  const m = $('f_mach') ? $('f_mach').value : '',
    box = $('lw_' + k);
  if (!box) return;
  if (k == 'pernas_v') {
    // Vergalhão: cada linha tem as 8 pernas lado a lado (uma linha no computador); "+ Adicionar linha de pernas" abre outra embaixo.
    // O valor de cada perna no apontamento é a soma das linhas.
    box.innerHTML = LST[k]
      .map(
        (x, i) =>
          `<div class="lgrow lgper">${LST[k].length > 1 ? `<div class="lgth"><span>Linha ${i + 1}</span><button type="button" class="lgx" data-act="lgdel" data-k="${k}" data-i="${i}" aria-label="Remover linha ${i + 1}">×</button></div>` : ''}` +
          PERNAS.map(([n, c]) => `<label>${n}<input class="lgpv" data-k="${c}" type="number" step="any" min="0" aria-label="${n} (t)" value="${esc(x[c])}"></label>`).join('') +
          `</div>`
      )
      .join('');
    return lsRead();
  }
  if (k == 'cargas_t') {
    // Tarugo: cada carga é um bloco com um cabeçalho pequeno (Carga N) e três campos com rótulo.
    // A liga aceita texto livre (com sugestão das ligas da máquina) ou escolha na lista ao lado; liga nova é incluída ao salvar.
    const base = ligasDe(m);
    box.innerHTML =
      `<datalist id="dl_bitola">${[6, 7, 8, 9, 10].map(b => `<option value="${b}">`).join('')}</datalist>` +
      `<datalist id="dl_ligas_t">${base.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` +
      LST[k]
      .map(
        (x, i) =>
          `<div class="lgrow lgtar"><div class="lgth"><span>Carga ${i + 1}</span><button type="button" class="lgx" data-act="lgdel" data-k="${k}" data-i="${i}" aria-label="Remover carga ${i + 1}">×</button></div>` +
          `<label>Corrida | Lote<input class="lgc" maxlength="40" aria-label="Corrida | Lote" value="${esc(x.c)}"></label>` +
          `<label>Liga<div class="lgcb"><input class="lgl" maxlength="30" list="dl_ligas_t" autocomplete="off" placeholder="Digite ou escolha" aria-label="Liga" value="${esc(x.l)}">` +
          `<select class="lgp" aria-label="Escolher liga da lista" ${base.length ? '' : 'disabled'}><option value="">▾</option>${base.map(o => `<option>${esc(o)}</option>`).join('')}</select></div><span class="lgh" hidden></span></label>` +
          `<label>Peças vazadas<input class="lgq" type="number" step="1" min="0" placeholder="Peças" aria-label="Peças vazadas" value="${esc(x.q)}"></label>`+
          `<label>OP<input class="lgo" maxlength="30" placeholder="OP" aria-label="OP" value="${esc(x.op)}"></label>` +
          `<label>Bitola<input class="lgbt" maxlength="20" list="dl_bitola" autocomplete="off" placeholder="Bitola" aria-label="Bitola" value="${esc(x.bt)}"></label>` +
          `<label>Comprimento<input class="lgcp" type="number" step="any" min="0" placeholder="Comprimento" aria-label="Comprimento" value="${esc(x.cp)}"></label>` +
          `<label class="tipw" data-tip="${esc(pesoTip(x.bt, x.cp, x.q))}">Peso bruto (kg)<input class="lgpb" type="text" readonly tabindex="-1" placeholder="Automático" title="Calculado: fator da bitola × comprimento × peças vazadas" aria-label="Peso bruto, calculado automaticamente" value="${esc(x.pb)}"></label></div>`
      )
        .join('');
    box.querySelectorAll('.lgrow').forEach(lgHint);
    return lsRead();
  }
  if (!m) {
    box.innerHTML = '<p class="note">Selecione a máquina para escolher as ligas.</p>';
    return lsRead();
  }
  const base = ligasDe(m),
    used = LST[k].map(x => x.n);
  box.innerHTML = LST[k]
    .map((x, i) => {
      if (x.nw)
        return `<div class="lgrow lgnew"><input class="lgn" maxlength="30" placeholder="Nome da nova liga" value="${esc(x.n == '__new' ? '' : x.n)}"><button type="button" class="pri" data-act="lgok" data-k="${k}" data-i="${i}">Incluir liga</button><button type="button" class="lgx" data-act="lgdel" data-k="${k}" data-i="${i}" aria-label="Cancelar">×</button></div>`;
      const list = x.n && !base.includes(x.n) ? [...base, x.n] : base,
        sel = `<select class="lgs" aria-label="Liga"><option value="" disabled ${x.n ? '' : 'selected'}>Selecione a liga</option>${list.map(o => `<option ${o == x.n ? 'selected' : ''} ${k == 'ligas' && used.includes(o) && o != x.n ? 'disabled' : ''}>${esc(o)}</option>`).join('')}<option value="__new">+ Incluir outra liga…</option></select>`,
        rem = `<button type="button" class="lgx" data-act="lgdel" data-k="${k}" data-i="${i}" aria-label="Remover">×</button>`;
      return k == 'ligas'
        ? `<div class="lgrow">${sel}<input class="lgq" type="number" step="any" min="0" placeholder="Quantidade (t)" aria-label="Quantidade em toneladas" value="${esc(x.q)}">${rem}</div>`
        : `<div class="lgrow lgcar"><span class="lgn1">Carga ${i + 1}</span>${sel}<input class="lgr" maxlength="40" placeholder="Resistência" aria-label="Resistência" value="${esc(x.r)}"><input class="lgc" maxlength="40" placeholder="Corrida" aria-label="Corrida" value="${esc(x.c)}"><input class="lgq" type="number" step="1" min="0" placeholder="Rolos" aria-label="Rolos" value="${esc(x.q)}">${rem}</div>`;
    })
    .join('');
  lsRead();
}
// Valida a lista k antes de salvar. Devolve a mensagem de erro ou '' se está tudo certo.
function lsCheck(k) {
  lsRead();
  for (const [i, x] of LST[k].entries()) {
    if (k == 'cargas_t') {
      if (!x.c.trim() && (x.l.trim() || x.q !== '')) return `Informe a corrida | lote da carga ${i + 1}.`;
      if (x.c.trim() && x.l.trim() && normLiga(x.l).length < 2) return `Liga da carga ${i + 1}: mínimo de 2 caracteres.`;
      continue;
    }
    if (x.nw) return 'Conclua ou cancele a inclusão da nova liga.';
    if (k == 'ligas') {
      if (x.n && !(+x.q > 0)) return `Informe a quantidade da liga ${x.n}.`;
      if (!x.n && +x.q > 0) return 'Selecione a liga da quantidade informada.';
    } else if (!x.n && (x.r || x.c || x.q !== '')) return `Selecione a liga da carga ${i + 1}.`;
  }
  return '';
}
// Cliques das listas: adicionar linha, remover linha, confirmar liga nova.
async function lsAct(t) {
  lsRead();
  const k = t.k,
    i = +t.i;
  if (t.act == 'lgadd') LST[k].push(vazia(k));
  else if (t.act == 'lgdel') {
    LST[k].splice(i, 1);
    if (!LST[k].length) LST[k].push(vazia(k));
  } else if (t.act == 'lgok') {
    const inp = document.querySelectorAll('#lw_' + k + ' .lgrow')[i].querySelector('.lgn'),
      nome = inp.value.trim().replace(/\s+/g, ' ').toUpperCase(),
      m = $('f_mach').value;
    if (nome.length < 2) return toast('Digite o nome da liga (mínimo 2 caracteres).');
    if (k == 'ligas' && LST[k].some((x, j) => j != i && x.n == nome)) return toast('Esta liga já está na lista.');
    try {
      if (!ligasDe(m).includes(nome)) await dbAddLiga(m, nome);
    } catch (e) {
      return toast(dbErro(e));
    }
    LST[k][i].n = nome;
    LST[k][i].nw = false;
    toast(`Liga ${nome} incluída na lista da ${m}.`);
  }
  LISTAS.forEach(lsDraw);
  live();
}
function live() {
  const pr = $('f_proc');
  if (!pr) return;
  // Listas (ligas e cargas): redesenha ao trocar a máquina; senão só lê o que foi digitado.
  const mk = $('f_mach').value || '-';
  if ($('lw_ligas') && $('lw_ligas').dataset.m !== mk) {
    $('lw_ligas').dataset.m = mk;
    LISTAS.forEach(lsDraw);
  } else if ($('lw_ligas')) lsRead();
  // p = processo; m = máquina; sh = turno; dt = data; val(k) = valor digitado do campo k.
  const p = pr.value,
    m = $('f_mach').value,
    sh = $('f_shift').value,
    dt = $('f_date').value,
    val = k => $('f_' + k).value.trim();
  // Mostra só as seções e campos do processo escolhido.
  document.querySelectorAll('#view .fg, #view .fsec').forEach(e => {
    const a = e.dataset.p;
    e.hidden = !p || !(!a || a.split(',').includes(p));
  });
  // Fornos da máquina escolhida: mostra só os que ela tem e coloca o nome (FB ...) no rótulo.
  const nf = fornos(m).length;
  document.querySelectorAll('#view [data-slot]').forEach(e => (e.hidden = +e.dataset.slot >= nf));
  document.querySelectorAll('#view .fsec[data-fo]').forEach(e => (e.hidden = e.hidden || !nf));
  document.querySelectorAll('#view .fnm[data-i]').forEach(e => (e.textContent = fornos(m)[+e.dataset.i] || 'Forno'));
  $('hint').hidden = !!p;
  // t = registro "de teste" com o que foi digitado, usado para calcular realizado e ritmo.
  const t = {proc: p};
  FF.forEach(([k]) => (t[k] = $('f_' + k).value));
  // Campos calculados: Realizado (Tarugo = nº de cargas; Lingote = soma das ligas).
  if ($('f_rlT')) $('f_rlT').value = String(cb(t));
  if ($('f_rlL')) $('f_rlL').value = n1(pb(t), 1);
  if ($('f_tph')) $('f_tph').value = tphDe(t) == null ? '' : n1(tphDe(t), 1);
  // Consumo de sucata: um campo para cada forno da máquina, com o nome do forno (FB ...) no rótulo.
  document.querySelectorAll('#view [data-lb]').forEach(e => {
    const i = +e.dataset.lb[2],
      g = e.closest('.fg');
    e.textContent = rotulo(e.dataset.lb, '', m);
    if (i >= nf) g.hidden = true;
  });
  const x = p ? rit(t) : null,
    n = p == T ? 0 : 1,
    u = p == T ? 'cargas' : 't';
  // Resumo: processo, máquina, turno, data e operador.
  $('sm').innerHTML = [
    ['Processo', p],
    ['Máquina', m],
    ['Turno', sh],
    ['Data', dt ? fmt(dt) + '/' + dt.slice(0, 4) : ''],
    ['Operador', $('sm').dataset.op]
  ]
    .map(([a, b]) => `<dt>${a}</dt><dd>${esc(b) || '–'}</dd>`)
    .join('');
  // Ritmo previsto: percentual grande, barra e explicação.
  $('lv').innerHTML =
    x == null
      ? '<p class="note">Informe o planejado e o realizado para calcular o ritmo.</p>'
      : `<div class="big ${x >= 100 ? 'g' : 'r'}">${n1(x)}%</div>` +
        bar('Ritmo', x, 140, x >= 100 ? 'gd' : 'rd', '', (100 / 140) * 100) +
        `<p class="note">${n1(bruta(t), n)} de ${n1(plan(t), n)} ${u}. ${x >= 100 ? 'Igual ou acima de 100%: executou mais que o planejado.' : 'Abaixo de 100%: executou abaixo do planejado.'}</p>`;
  // Tarugo e Vergalhão: RM previsto (percentual, barra e explicação). Tarugo = mesa; Vergalhão = (produção bruta − pernas) ÷ produção bruta.
  if (temRM(p)) {
    const rm = rmDe(t),
      cs = ctArr(t).filter(c => mesaCarga(c) != null),
      cl = rmCor(p, rm),
      tit = p == T ? 'RM da mesa' : 'RM do Vergalhão',
      vazio = p == T ? 'Informe a bitola (6 a 10) e as peças vazadas para calcular o RM da mesa.' : (PERNAS_EM_PCT ? 'Informe a produção real (t) e as pernas do RM em % do total (como no dashboard) para calcular o RM.' : 'Informe a produção real e as pernas do RM, em toneladas (t, não em %), para calcular o RM.'),
      nota = p == T ? `${cs.reduce((a, c) => a + +c.pecas, 0)} peças vazadas de ${cs.reduce((a, c) => a + mesaCap(c), 0)} possíveis na mesa (${cs.length} ${cs.length == 1 ? 'carga' : 'cargas'}). ${rm >= 100 ? 'Igual ou acima de 100%.' : 'Abaixo de 100%.'}` : `Produção real ${n1(bruta(t), 2)} t e ${n1(pernasSoma(t), 2)} t nas pernas do RM (rejeição, setup, escória, bloco, rolinho, barra, picotado e retrabalho).`;
    $('lv').innerHTML +=
      `<h4 class="rmh">${ico("percent", 16)}${tit}</h4>` +
      (rm == null
        ? `<p class="note">${vazio}</p>`
        : `<div class="tipw" tabindex="0" data-tip="${esc(rmTipDe([t]))}"><div class="big ${cl}">${n1(rm, rmDec(p))}%</div>` +
          bar('RM', rm, p == T ? 140 : 100, cl == 'g' ? 'gd' : cl == 'r' ? 'rd' : 'b', '', p == T ? (100 / 140) * 100 : undefined) + '</div>' +
          `<p class="note">${nota}</p>` +
          (p == V && !PERNAS_EM_PCT && pernasPct(t).length ? `<p class="note">Peso de cada perna na produção bruta: ${pernasPct(t).map(([a, v]) => `${a} ${n1(v, 2)}%`).join(' · ')}.</p>` : ''));
  }
  // obsOk = observações obrigatórias preenchidas (forno não limpo ou equipamento irregular exigem observação).
  const obsOk =
    !Array.from({length: nf}, (_, i) => i).some(i => val('f' + i + 's') == 'Não' && !val('f' + i + 'o')) &&
    !(val('em') == 'Irregular' && !val('emo'));
  // Lista de pendências (✓ = ok, ○ = falta).
  $('ck').innerHTML = [
    ['Processo e máquina', !!(p && m)],
    ['Data e turno', !!(dt && sh)],
    ['Observações obrigatórias', obsOk]
  ]
    .map(([a, ok]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${a}</li>`)
    .join('');
}
// Botão de envio vira barra de progresso: avança sozinho até ~92% enquanto grava e completa em 100% quando dá certo.
const esperar = ms => new Promise(r => setTimeout(r, ms));
let envT = 0, envP = 0;
function envSet(p) {
  const b = $('savebtn');
  if (!b) return;
  envP = p;
  b.style.setProperty('--p', p + '%');
  $('savepct').textContent = Math.round(p) + '%';
}
function envIniciar() {
  const b = $('savebtn');
  if (!b) return;
  clearInterval(envT);
  b.classList.add('sending');
  b.disabled = true;
  b.querySelector('.pt').dataset.t = b.querySelector('.pt').textContent;
  b.querySelector('.pt').textContent = 'Enviando…';
  envSet(6);
  envT = setInterval(() => envSet(envP + (92 - envP) * 0.1), 120);
}
async function envConcluir() {
  const b = $('savebtn');
  if (!b) return;
  clearInterval(envT);
  envSet(100);
  b.classList.add('done');
  b.querySelector('.pt').textContent = 'Enviado ✓';
  await esperar(550);
}
function envParar() {
  clearInterval(envT);
  const b = $('savebtn');
  if (!b) return;
  const t = b.querySelector('.pt');
  if (t.dataset.t) t.textContent = t.dataset.t;
  b.classList.remove('sending', 'done');
  b.disabled = false;
  envSet(0);
  $('savepct').textContent = '';
}
// Valida e grava. Novo: cria o registro. Edição: guarda só o que mudou no histórico de alterações.
async function save() {
  const val0 = k => $('f_' + k).value.trim(),
    by = role() == 'mestre' && !SB ? 'Usuário mestre' : ME,
    r = edit ? recs.find(x => x.id == edit) : null,
    mach = r ? r.mach : val0('mach'),
    proc = (MS.find(x => x.m == mach) || {}).p,
    date = r ? r.date : val0('date'),
    shift = r ? r.shift : val0('shift');
  // Forno que a máquina não tem: o campo é ignorado (vai vazio).
  const nf = fornos(mach).length,
    val = k => (/^f[01][sqo]$/.test(k) && +k[1] >= nf ? '' : val0(k));
  // Validações (cada uma mostra um aviso e interrompe).
  if (!proc) return toast('Selecione o processo e a máquina.');
  if (!date) return toast('Informe a data do turno.');
  if (!shift) return toast('Selecione o turno.');
  if (Array.from({length: nf}, (_, i) => i).some(i => val('f' + i + 's') == 'Não' && !val('f' + i + 'o')))
    return toast('Informe a observação da limpeza não realizada.');
  if (val('em') == 'Irregular' && !val('emo')) return toast('Informe a observação do equipamento irregular.');
  const lk = proc == LI ? 'ligas' : proc == V ? 'cargas_v' : proc == T ? 'cargas_t' : '';
  if (lk && lsCheck(lk)) return toast(lsCheck(lk));
  // Tarugo: ligas digitadas que não estão na lista da máquina entram na lista (vale para todos) antes de gravar.
  const novas =
    lk == 'cargas_t'
      ? [...new Set(JSON.parse(val('cargas_t') || '[]').map(x => x.liga).filter(l => l.length >= 2 && !ligasDe(mach).includes(l)))]
      : [];
  // Com Supabase: grava no banco (o banco confere permissões e registra o histórico).
  if (SB) return Promise.all(novas.map(n => dbAddLiga(mach, n))).then(() => saveDb(r, date, shift, mach, proc, val)).catch(e => toast(dbErro(e)));
  novas.forEach(n => dbAddLiga(mach, n));
  // Novo apontamento: não pode repetir máquina/turno/dia; cria o registro com os campos digitados.
  if (!r) {
    if (recs.some(x => x.date == date && x.shift == shift && x.mach == mach))
      return toast('Já existe apontamento desta máquina neste turno.');
    const n = {
      id: id++,
      date,
      shift,
      mach,
      proc,
      op: by == 'Usuário mestre' ? by : ME,
      email: SESSION ? SESSION.email : '',
      created: Date.now(),
      hist: []
    };
    FF.forEach(([k]) => (n[k] = LISTAS.includes(k) ? (has([k, '', '', LISTAS_P[k]], proc) ? listaArr({[k]: val(k)}, k) : []) : val(k)));
    envIniciar();
    await esperar(700);
    recs.push(n);
    await envConcluir();
    go('det', {sel: n.id});
    return sucesso(n);
  }
  // Edição: compara campo a campo com o valor antigo; cada diferença vira [rótulo, antes, depois].
  const ch = [];
  FF.filter(f => has(f, proc)).forEach(([k, l]) => {
    if (LISTAS.includes(k)) {
      const novo = listaArr({[k]: val(k)}, k),
        txt = a => listaTxt(k, a);
      if (JSON.stringify(listaArr(r, k)) !== JSON.stringify(novo)) {
        ch.push([rotulo(k, l, mach), txt(listaArr(r, k)) || 'vazio', txt(novo) || 'vazio']);
        r[k] = novo;
      }
    } else if (String(r[k] ?? '') !== val(k)) {
      ch.push([
        rotulo(k, l, mach).replace(' *', '').replace(' (obrigatória se não realizada)', ''),
        r[k] || 'vazio',
        val(k) || 'vazio'
      ]);
      r[k] = val(k);
    }
  });
  if (!ch.length) return toast('Nenhuma alteração para salvar.');
  envIniciar();
  await esperar(700);
  r.hist.push({by, at: Date.now(), ch});
  await envConcluir();
  go('det', {sel: r.id});
  return sucesso(r, ch.length);
}
// Grava no Supabase. Novo: insere. Edição: envia só os campos alterados (o banco gera o histórico).
async function saveDb(r, date, shift, mach, proc, val) {
  envIniciar();
  try {
    if (!r) {
      if (recs.some(x => x.date == date && x.shift == shift && x.mach == mach))
        return toast('Já existe apontamento desta máquina neste turno.');
      const n = await dbInsert(date, shift, mach, proc, val);
      await envConcluir();
      go('det', {sel: n.id});
      return sucesso(n);
    }
    // Campos que mudaram (números são comparados como números: 80 e 80,0 são iguais).
    const novo = toDb(val, proc),
      patch = {};
    Object.keys(novo).forEach(k => {
      const a = r[k] === '' ? null : DB_NUM.includes(k) ? Number(r[k]) : r[k];
      if (LISTAS.includes(k) ? JSON.stringify(listaArr(r, k)) !== JSON.stringify(novo[k]) : a !== novo[k]) patch[k] = novo[k];
    });
    if (!Object.keys(patch).length) return toast('Nenhuma alteração para salvar.');
    await dbUpdate(r, patch);
    await envConcluir();
    go('det', {sel: r.id});
    return sucesso(r, Object.keys(patch).length);
  } catch (e) {
    toast(dbErro(e));
  } finally {
    envParar();
  }
}
