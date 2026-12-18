/* ==========================================================================
   views/detail.js — Detalhe do apontamento
   Tela aberta ao clicar num registro: à esquerda as informações preenchidas,
   à direita o "Painel do turno" com gráficos simples. charts() monta o painel e
   vDet() monta a tela inteira.
   ========================================================================== */
// Painel de gráficos de um apontamento r (retorna o HTML).
function charts(r) {
  // u = unidade; n = casas decimais; x = ritmo do turno; dr = os 3 turnos do dia nessa máquina;
  // mx = maior valor (escala das barras).
  const u = r.proc == T ? 'cargas' : 't',
    n = r.proc == T ? 0 : 1,
    x = rit(r),
    dr = SH.map(s => recs.find(y => y.date == r.date && y.shift == s && y.mach == r.mach)),
    mx = Math.max(1, ...dr.filter(Boolean).flatMap(y => [plan(y), bruta(y)]));
  // days = ritmo diário da máquina nos últimos 5 dias; avg = média desses dias;
  // diff = diferença (em pontos percentuais) entre o ritmo deste turno e essa média.
  const days = [4, 3, 2, 1, 0].map(k => {
      const ds = iso(day(k)),
        L = recs.filter(y => y.mach == r.mach && y.date == ds),
        p = L.reduce((a, y) => a + plan(y), 0);
      return {ds, v: p ? (L.reduce((a, y) => a + bruta(y), 0) / p) * 100 : null};
    }),
    vs = days.filter(d => d.v != null),
    avg = vs.length ? vs.reduce((a, d) => a + d.v, 0) / vs.length : null;
  const diff = x != null && avg != null ? x - avg : null;
  // c = HTML do painel. Começa com o ritmo do turno em destaque (verde/vermelho) e a comparação com a média.
  let c = `<div class="who"><div class="big ${x == null ? '' : x >= 100 ? 'g' : 'r'}">${x == null ? '–' : n1(x) + '%'}</div><p class="note">Ritmo do turno: ${n1(bruta(r), n)} de ${n1(plan(r), n)} ${u} planejadas${diff == null ? '' : '. ' + (diff >= 0 ? '+' : '') + n1(diff) + ' p.p. em relação à média da máquina nos últimos 5 dias.'}</p></div>`;
  // Barras de planejado e realizado de cada turno do dia (o turno aberto fica destacado).
  c +=
    `<h3>Planejado e realizado no dia (${u})</h3>` +
    dr
      .map(
        (y, i) =>
          `<div class="sh ${SH[i] == r.shift ? 'cur' : ''}"><div class="cap">${SH[i]}</div>${y ? bar('Plan.', plan(y), mx, 'p', n1(plan(y), n)) + bar('Real', bruta(y), mx, 'b', n1(bruta(y), n)) : '<div class="note">Sem apontamento</div>'}</div>`
      )
      .join('');
  // Barras do ritmo diário da máquina (marcador na meta de 100%).
  c +=
    `<h3>Ritmo diário da máquina</h3>` +
    days
      .map(d =>
        d.v == null
          ? bar(fmt(d.ds), 0, 140, 'p', '–')
          : bar(fmt(d.ds), d.v, 140, d.v >= 100 ? 'gd' : 'rd', n1(d.v) + '%', (100 / 140) * 100)
      )
      .join('') +
    `<div class="leg"><span>A linha marca 100%.</span></div>`;
  // Tarugo (mesa) e Vergalhão ((produção bruta − pernas) ÷ produção bruta): RM do turno e diário da máquina (mesmo formato do ritmo).
  if (temRM(r.proc)) {
    const tg = r.proc == T,
      rm = rmDe(r),
      mx = tg ? 140 : 100,
      kc = v => rmCor(r.proc, v),
      dm = [4, 3, 2, 1, 0].map(k => {
        const ds = iso(day(k));
        return {ds, v: rmDeSoma(recs.filter(y => y.mach == r.mach && y.date == ds))};
      });
    c +=
      `<h3>${tg ? 'RM da mesa do turno' : 'RM do turno'}</h3>` +
      (rm == null
        ? `<p class="note">${tg ? 'Sem cálculo: informe a bitola (6 a 10) e as peças vazadas de cada carga.' : 'Sem cálculo: informe a produção real e as pernas do RM.'}</p>`
        : `<div class="who tipw" tabindex="0" data-tip="${esc(rmTipDe([r]))}"><div class="big ${kc(rm)}">${n1(rm, rmDec(r.proc))}%</div><p class="note">${tg ? 'Peças vazadas ÷ capacidade da mesa para a bitola (6 = 140 · 7 a 9 = 84 · 10 = 54 peças).' : '(Produção bruta − rejeição, setup, escória, bloco, rolinho, barra, picotado e retrabalho) ÷ produção bruta.'}</p></div>`) +
      `<h3>${tg ? 'RM da mesa diário da máquina' : 'RM diário da máquina'}</h3>` +
      dm
        .map(d => (d.v == null ? bar(fmt(d.ds), 0, mx, 'p', '–') : bar(fmt(d.ds), d.v, mx, kc(d.v) == 'g' ? 'gd' : kc(d.v) == 'r' ? 'rd' : 'b', n1(d.v, rmDec(r.proc)) + '%', tg ? (100 / 140) * 100 : undefined)))
        .join('') +
      (tg ? `<div class="leg"><span>A linha marca 100%.</span></div>` : '');
  }
  // Lingote: produção de cada liga informada.
  if (r.proc == LI) {
    const L = [...lgArr(r).map(x => [x.liga, +x.t]), ['Concessões', +r.lc]].filter(([, v]) => v > 0);
    c +=
      `<h3>Produção por liga (t)</h3>` +
      (L.length
        ? L.map(([a, v]) => bar(a, v, pb(r), 'b', n1(v))).join('')
        : '<p class="note">Nenhuma liga informada.</p>');
  }
  // Tarugo: peças vazadas em cada carga.
  if (r.proc == T) {
    const L = ctArr(r).filter(x => x.corrida),
      mx = Math.max(...L.map(x => +x.pecas || 0), 1);
    c +=
      `<h3>Peças vazadas por carga</h3>` +
      (L.length
        ? L.map((x, i) => bar('Carga ' + (i + 1), +x.pecas || 0, mx, 'b', String(x.pecas || 0))).join('')
        : '<p class="note">Nenhuma carga informada.</p>');
  }
  return c;
}
// Cartão de detalhe de UM apontamento: informações preenchidas, botão Editar (se permitido) e painel do turno.
// multi = true quando vários apontamentos do turno aparecem empilhados (cada um com o seu título).
function detCard(r, multi) {
  // p = um campo de leitura (rótulo + valor); f = ocupa a linha inteira.
  const p = (l, v, f) =>
    `<div class="pr ${f ? 'full' : ''}"><div class="lb">${l}</div><div class="vl">${esc(v) || '–'}</div></div>`;
  const u = r.proc == T ? 'cargas' : 't',
    n = r.proc == T ? 0 : 1,
    ed = canEdit(r);
  // u/n = unidade e casas decimais; ed = o usuário atual pode editar este registro?
  // L = HTML da coluna esquerda, montado por seções: identificação, produção,
  // fornos, empilhadeira, ocorrências e histórico de alterações.
  let L = `<div class="grid2">${p('Data', fmt(r.date) + '/' + r.date.slice(0, 4))}${p('Turno', r.shift)}${p('Máquina', r.mach)}${p('Processo', r.proc)}${p('Operador', r.op)}${p('Registrado em', new Date(r.created).toLocaleString('pt-BR'))}</div>`;
  L += `<h3>Produção</h3><div class="grid2">${p(r.proc == T ? 'Carga planejada' : 'Produção planejada (t)', n1(plan(r), n))}${p(r.proc == T ? 'Carga real' : 'Produção real (t)', n1(bruta(r), n))}`;
  if (r.proc == T)
    L += ctArr(r).length
      ? ctArr(r).map((x, i) => p('Carga ' + (i + 1), ctTxt(x), 1)).join('')
      : p('Cargas', 'Nenhuma carga informada.', 1);
  if (r.proc == LI)
    L += [...lgArr(r).map(x => [x.liga, x.t]), ['Concessões', r.lc]].map(([a, v]) => p(a + ' (t)', v)).join('');
  L += '</div>';
  // Vergalhão: cargas (liga, resistência, corrida, rolos), pernas do RM e rolos.
  if (r.proc == V) {
    const cg = cvArr(r);
    L += `<h3>Cargas</h3><div class="grid2">${
      cg.length ? cg.map((x, i) => p('Carga ' + (i + 1), cvTxt(x), 1)).join('') : p('Cargas', 'Nenhuma carga informada.', 1)
    }</div>`;
    const pn = PERNAS.filter(([, k]) => +r[k] > 0);
    const pc = Object.fromEntries(pernasPct(r));
    L += `<h3>${PERNAS_EM_PCT ? 'Pernas do RM (% da produção bruta)' : 'Pernas do RM (t e % da produção bruta)'}</h3><div class="grid2">${pn.length ? pn.map(([a, k]) => p(a, PERNAS_EM_PCT ? n1(+r[k], 2) + '%' : n1(+r[k]) + (pc[a] != null ? ` (${n1(pc[a], 2)}%)` : ''))).join('') : p('Pernas do RM', 'Nenhuma informada.', 1)}</div>`;
    L += `<h3>Movimentações e status de rolos</h3><div class="grid2">${ROLOS.map(([a, k]) => p(a, r[k])).join('')}${p('Para resfriamento', r.rol_res)}</div>`;
  }
  if (fornos(r.mach).length)
    L += `<h3>Limpeza dos fornos</h3><div class="grid2">${fornos(r.mach)
      .map((nome, i) =>
        p(
          nome,
          (r['f' + i + 's'] || '') +
            (r['f' + i + 'q'] ? ' (' + r['f' + i + 'q'] + ')' : '') +
            (r['f' + i + 'o'] ? ' · ' + r['f' + i + 'o'] : ''),
          1
        )
      )
      .join('')}</div>`;
  // Lingote: horas, sucata, panelão, equipamentos e CFF (a pendência de manutenção vem depois das ocorrências).
  const liG = r.proc == LI ? liGrupos(r.mach) : [];
  liG.slice(0, -1).forEach(([t, ls]) => (L += `<h3>${t}</h3><div class="grid2">${ls.map(([a, fn]) => p(a, fn(r))).join('')}</div>`));
  // Seções comuns a todos os processos (a empilhadeira do Lingote está na lista de equipamentos).
  if (r.proc != LI) L += `<h3>Empilhadeira</h3><div class="grid2">${p('Empilhadeira', (r.em || '') + (r.emo ? ' · ' + r.emo : ''), 1)}</div>`;
  L += `<h3>Ocorrências</h3>${p('Ocorrências do turno', r.ocpv, 1)}${liG.slice(-1).map(([t, ls]) => `<h3>${t}</h3>${p(ls[0][0], ls[0][1](r), 1)}`).join('')}<h3>Histórico de alterações</h3><ul class="hist">${
    r.hist.length
      ? r.hist
          .slice()
          .reverse()
          .map(
            h =>
              `<li><b>${esc(h.by)}</b> · ${new Date(h.at).toLocaleString('pt-BR')}<br>${h.ch.map(c => `${esc(c[0])}: ${esc(c[1])} → ${esc(c[2])}`).join('<br>')}</li>`
          )
          .join('')
      : '<li>Nenhuma alteração desde o registro.</li>'
  }</ul>`;
  // Botão Editar ou o motivo de não poder editar.
  const edBtn = ed
    ? `<button class="pri" data-act="edit" data-id="${r.id}">Editar apontamento</button>`
    : `<span class="note">${role() == 'op' ? (isMine(r) ? 'O prazo de edição de 24 horas terminou. Peça ao usuário mestre.' : 'Você só edita os seus apontamentos.') : role() == 'mestre' ? '' : 'Seu perfil é somente de consulta.'}</span>`;
  const split = `<div class="split"><div class="card"><div class="ch">Informações preenchidas</div>${L}</div><div class="card"><div class="ch">Painel do turno</div>${charts(r)}</div></div>`;
  // Vários apontamentos empilhados: título da máquina com o botão Editar; um só: Voltar + Editar já vêm do vDet.
  return multi
    ? `<div class="acts mtit"><h2>${esc(r.mach)} <span class="note">· ${r.proc}</span></h2>${edBtn}</div>${split}`
    : `${edBtn}${split}`;
}
// Tela de detalhe. Um apontamento (sel) ou, vindo da grade do Painel, todos os apontamentos
// daquele turno e dia (grp = lista de ids), um cartão abaixo do outro.
function vDet() {
  const rs = (grp && grp.length > 1 ? grp : [sel]).map(i => recs.find(x => x.id == i)).filter(Boolean);
  if (!rs.length) return go('list');
  const multi = rs.length > 1;
  $('view').innerHTML = multi
    ? `<div class="acts" style="justify-content:flex-start;margin:0 0 14px"><button class="sec" data-act="back">Voltar</button><span class="note">${rs.length} máquinas apontadas neste turno</span></div>${rs.map(r => detCard(r, true)).join('')}`
    : (c =>
        `<div class="acts" style="justify-content:flex-start;margin:0 0 14px"><button class="sec" data-act="back">Voltar</button>${c.slice(0, c.indexOf('<div class="split">'))}</div>${c.slice(c.indexOf('<div class="split">'))}`)(
        detCard(rs[0], false)
      );
}
