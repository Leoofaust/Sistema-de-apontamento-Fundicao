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
  LG = r && lgArr(r).length ? lgArr(r).map(x => ({n: x.liga, q: x.t})) : [{n: '', q: ''}];
  lgM = '';
  const nm = r ? r.op : role() == 'mestre' && !SB ? 'Usuário mestre' : ME,
    lab = l => l.replace(' *', ' <span class="req">*</span>'),
    em = (r && r.email) || (USERS.find(u => u.nome == nm) || SESSION || {}).email || '';
  // Monta os campos de F, agrupados em seções (um cartão para cada título 'h' de schema.js).
  // Cada campo e cada seção tem data-p com os processos em que aparece; live() esconde o que não vale.
  // Tipos: calc = calculado, sel/sel2 = lista (Sim/Não ou Conforme/Irregular),
  // textarea = texto longo, demais = <input>.
  const field = ([k, l, t, p]) =>
    t == 'ligas'
      ? `<div class="fg wide lgw" data-p="${p}"><div class="fl">${l}</div><div id="lg_rows"></div><button type="button" class="sec lgadd" data-act="lgadd">+ Adicionar outra liga</button><input type="hidden" id="f_${k}"></div>`
      : `<div class="fg ${t == 'textarea' ? 'wide' : ''}" data-p="${p}"><label class="fl">${lab(/^v[123]/.test(k) ? l.replace(/^Carga \d · (.)/, (_, c) => c.toUpperCase()) : l)}` +
    (t == 'calc'
      ? `<input id="f_${k}" disabled placeholder="Calculado automaticamente">`
      : t == 'sel' || t == 'sel2'
        ? `<select id="f_${k}">${(t == 'sel' ? ['Sim', 'Não'] : ['Conforme', 'Irregular']).map(o => `<option ${o == (v[k] || '') ? 'selected' : ''}>${o}</option>`).join('')}</select>`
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
    else if (/^v[123][lrcn]$/.test(f[0])) secs[secs.length - 1].g[+f[0][1] - 1] += field(f);
    else secs[secs.length - 1].h += field(f);
  });
  // Vergalhão, seção "Cargas": uma linha para cada carga (título "Carga 1" e 4 campos ao lado).
  const vCar = x => x.t == 'Cargas' && x.p == V;
  secs.forEach(x => {
    if (vCar(x))
      x.h = x.g
        .map((c, i) => `<div class="frow"><div class="fnm">Carga ${i + 1}</div><div class="g4">${c}</div></div>`)
        .join('');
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
        `<section class="card fsec" data-p="${x.p}"${x.t == 'Limpeza dos fornos' ? ' data-fo="1"' : ''}><h3 class="stt">${x.t}</h3><div class="${vCar(x) || x.t == 'Limpeza dos fornos' ? 'frows' : x.t == 'Cargas' ? 'g3 cg' : x.t == 'Pernas do RM' ? 'g4' : 'grid2'}">${x.h}</div></section>`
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
 <aside class="card sum"><div class="ch">Resumo do apontamento</div><dl id="sm" data-op="${esc(nm)}"></dl><h3>Ritmo previsto</h3><div id="lv"></div><h3>Pendências</h3><ul class="ck" id="ck"></ul><div class="acts"><button class="sec" data-act="back">Voltar</button><button class="pri" data-act="save">${r ? 'Salvar alterações' : 'Enviar relatório'}</button></div></aside></div>`;
  live();
}
// ---- Lista de ligas (Lingote) ----
// LG = linhas da lista [{n: liga, q: quantidade, nw: true enquanto digita uma liga nova}]; lgM = máquina da lista desenhada.
let LG = [],
  lgM = '';
// Lê as linhas da tela para LG e guarda o resultado em texto no campo escondido f_ligas.
function lgRead() {
  document.querySelectorAll('#lg_rows .lgrow').forEach((e, i) => {
    const s = e.querySelector('.lgs'),
      q = e.querySelector('.lgq');
    if (s && LG[i]) LG[i].n = s.value;
    if (q && LG[i]) LG[i].q = q.value;
  });
  if ($('f_ligas'))
    $('f_ligas').value = JSON.stringify(
      LG.filter(x => x.n && x.n != '__new' && !x.nw && x.q !== '').map(x => ({liga: x.n, t: +x.q}))
    );
}
// Desenha as linhas: cada uma com a lista de ligas da máquina, a quantidade e o botão de remover.
function lgDraw() {
  const m = $('f_mach') ? $('f_mach').value : '',
    box = $('lg_rows');
  if (!box) return;
  lgM = m;
  if (!m) {
    box.innerHTML = '<p class="note">Selecione a máquina para escolher as ligas.</p>';
    return $('f_ligas') && lgRead();
  }
  const base = ligasDe(m),
    used = LG.map(x => x.n);
  box.innerHTML = LG.map((x, i) => {
    if (x.nw)
      return `<div class="lgrow lgnew"><input class="lgn" maxlength="30" placeholder="Nome da nova liga" value="${esc(x.n == '__new' ? '' : x.n)}"><button type="button" class="pri" data-act="lgok" data-i="${i}">Incluir liga</button><button type="button" class="lgx" data-act="lgdel" data-i="${i}" aria-label="Cancelar">×</button></div>`;
    const list = x.n && !base.includes(x.n) ? [...base, x.n] : base;
    return `<div class="lgrow"><select class="lgs" aria-label="Liga"><option value="" disabled ${x.n ? '' : 'selected'}>Selecione a liga</option>${list.map(o => `<option ${o == x.n ? 'selected' : ''} ${used.includes(o) && o != x.n ? 'disabled' : ''}>${esc(o)}</option>`).join('')}<option value="__new">+ Incluir outra liga…</option></select><input class="lgq" type="number" step="any" min="0" placeholder="Quantidade (t)" aria-label="Quantidade em toneladas" value="${esc(x.q)}"><button type="button" class="lgx" data-act="lgdel" data-i="${i}" aria-label="Remover liga">×</button></div>`;
  }).join('');
  lgRead();
}
// Valida a lista antes de salvar. Devolve a mensagem de erro ou '' se está tudo certo.
function lgCheck() {
  lgRead();
  for (const x of LG) {
    if (x.nw) return 'Conclua ou cancele a inclusão da nova liga.';
    if (x.n && !(+x.q > 0)) return `Informe a quantidade da liga ${x.n}.`;
    if (!x.n && +x.q > 0) return 'Selecione a liga da quantidade informada.';
  }
  return '';
}
// Cliques da lista: adicionar linha, remover linha, confirmar liga nova.
async function lgAct(t) {
  lgRead();
  const i = +t.i;
  if (t.act == 'lgadd') LG.push({n: '', q: ''});
  else if (t.act == 'lgdel') {
    LG.splice(i, 1);
    if (!LG.length) LG.push({n: '', q: ''});
  } else if (t.act == 'lgok') {
    const inp = document.querySelectorAll('#lg_rows .lgrow')[i].querySelector('.lgn'),
      nome = inp.value.trim().replace(/\s+/g, ' ').toUpperCase(),
      m = $('f_mach').value;
    if (nome.length < 2) return toast('Digite o nome da liga (mínimo 2 caracteres).');
    if (LG.some((x, j) => j != i && x.n == nome)) return toast('Esta liga já está na lista.');
    try {
      if (!ligasDe(m).includes(nome)) await dbAddLiga(m, nome);
    } catch (e) {
      return toast(dbErro(e));
    }
    LG[i].n = nome;
    LG[i].nw = false;
    toast(`Liga ${nome} incluída na lista da ${m}.`);
  }
  lgDraw();
  live();
}
function live() {
  const pr = $('f_proc');
  if (!pr) return;
  // Lista de ligas: redesenha ao trocar a máquina; senão só lê o que foi digitado.
  if ($('lg_rows') && $('lg_rows').dataset.m !== ($('f_mach').value || '-')) {
    $('lg_rows').dataset.m = $('f_mach').value || '-';
    lgDraw();
  } else if ($('lg_rows')) lgRead();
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
  // obsOk = observações obrigatórias preenchidas (forno não limpo ou equipamento irregular exigem observação).
  const obsOk =
    !Array.from({length: nf}, (_, i) => i).some(i => val('f' + i + 's') == 'Não' && !val('f' + i + 'o')) &&
    !(val('em') == 'Irregular' && !val('emo'));
  // Lista de pendências (✓ = ok, ○ = falta).
  $('ck').innerHTML = [
    ['Processo e máquina', !!(p && m)],
    ['Data e turno', !!(dt && sh)],
    [p == T ? 'Carga planejada' : 'Produção planejada', plan(t) > 0],
    ['Observações obrigatórias', obsOk]
  ]
    .map(([a, ok]) => `<li class="${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${a}</li>`)
    .join('');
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
  if (!(+val(proc == T ? 'cp' : 'pp') > 0))
    return toast(proc == T ? 'Informe a carga planejada.' : 'Informe a produção planejada.');
  if (Array.from({length: nf}, (_, i) => i).some(i => val('f' + i + 's') == 'Não' && !val('f' + i + 'o')))
    return toast('Informe a observação da limpeza não realizada.');
  if (val('em') == 'Irregular' && !val('emo')) return toast('Informe a observação do equipamento irregular.');
  if (proc == LI && lgCheck()) return toast(lgCheck());
  // Com Supabase: grava no banco (o banco confere permissões e registra o histórico).
  if (SB) return saveDb(r, date, shift, mach, proc, val);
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
    FF.forEach(([k]) => (n[k] = k == 'ligas' ? (proc == LI ? lgArr({ligas: val(k)}) : []) : val(k)));
    recs.push(n);
    toast('Apontamento enviado.');
    return go('det', {sel: n.id});
  }
  // Edição: compara campo a campo com o valor antigo; cada diferença vira [rótulo, antes, depois].
  const ch = [];
  FF.filter(f => has(f, proc)).forEach(([k, l]) => {
    if (k == 'ligas') {
      const novo = lgArr({ligas: val(k)});
      if (JSON.stringify(lgArr(r)) !== JSON.stringify(novo)) {
        ch.push(['Produção por liga (t)', lgTxt(lgArr(r)) || 'vazio', lgTxt(novo) || 'vazio']);
        r.ligas = novo;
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
  r.hist.push({by, at: Date.now(), ch});
  toast('Alterações salvas.');
  go('det', {sel: r.id});
}
// Grava no Supabase. Novo: insere. Edição: envia só os campos alterados (o banco gera o histórico).
async function saveDb(r, date, shift, mach, proc, val) {
  const btn = document.querySelector('[data-act="save"]');
  if (btn) btn.disabled = true;
  try {
    if (!r) {
      if (recs.some(x => x.date == date && x.shift == shift && x.mach == mach))
        return toast('Já existe apontamento desta máquina neste turno.');
      const n = await dbInsert(date, shift, mach, proc, val);
      toast('Apontamento enviado.');
      return go('det', {sel: n.id});
    }
    // Campos que mudaram (números são comparados como números: 80 e 80,0 são iguais).
    const novo = toDb(val, proc),
      patch = {};
    Object.keys(novo).forEach(k => {
      const a = r[k] === '' ? null : DB_NUM.includes(k) ? Number(r[k]) : r[k];
      if (k == 'ligas' ? JSON.stringify(lgArr(r)) !== JSON.stringify(novo[k]) : a !== novo[k]) patch[k] = novo[k];
    });
    if (!Object.keys(patch).length) return toast('Nenhuma alteração para salvar.');
    await dbUpdate(r, patch);
    toast('Alterações salvas.');
    go('det', {sel: r.id});
  } catch (e) {
    toast(dbErro(e));
  } finally {
    if (btn) btn.disabled = false;
  }
}
