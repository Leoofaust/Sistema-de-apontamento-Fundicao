/* ==========================================================================
   db.js — Comunicação com o banco de dados (Supabase)
   Converte entre o formato do banco e o formato usado pelas telas, carrega os
   dados e grava apontamentos e estoque. Só é usado quando SB existe (ver supabase-config.js).
   ========================================================================== */
// Campos numéricos do apontamento (o resto é texto).
const DB_NUM = FF.filter(f => f[2] == 'number').map(f => f[0]);
// Rótulo legível de cada campo, usado no histórico de alterações.
const DB_LABEL = Object.fromEntries(
  FF.map(f => [f[0], f[1].replace(' *', '').replace(' (obrigatória se não realizada)', '')])
);
// Quantos dias de apontamentos e estoque são carregados.
const DB_DIAS = 90;
// Momento da última carga (para não recarregar a cada clique).
let dbAt = 0;

// Banco -> tela: linha da tabela apontamentos vira o registro usado pelas telas.
function fromDb(x) {
  const r = {
    id: x.id,
    date: x.data,
    shift: x.turno,
    mach: x.maquina,
    proc: x.processo,
    op: x.operador_nome,
    opId: x.operador_id,
    email: x.operador_email,
    created: Date.parse(x.criado_em),
    hist: []
  };
  FF.forEach(([k]) => (r[k] = x[k] == null ? '' : x[k]));
  return r;
}
// Tela -> banco: só os campos que valem para o processo; vazio vira null e número vira número.
function toDb(val, proc) {
  const o = {};
  FF.filter(f => has(f, proc)).forEach(([k]) => {
    const v = val(k);
    o[k] = k == 'ligas' || k == 'cargas_v' || k == 'cargas_t' ? listaArr({[k]: v}, k) : v === '' ? null : DB_NUM.includes(k) ? Number(v) : v;
  });
  return o;
}
// Busca todas as linhas de uma consulta, de 1000 em 1000 (limite do Supabase por requisição).
async function dbAll(q) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    const {data, error} = await q().range(i, i + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}
// Traduz erros do banco em mensagens claras para o usuário.
function dbErro(e) {
  const m = (e && e.message) || '';
  if (e && e.code == '23505') return 'Já existe apontamento desta máquina neste turno.';
  if (e && (e.code == '42501' || e.code == 'PGRST116' || /row-level security/i.test(m)))
    return 'Sem permissão para esta ação (o operador só edita os próprios apontamentos em até 24h).';
  if (e && e.code == '23514') return 'Algum valor não é aceito: confira os campos obrigatórios e números.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Tente de novo.';
  return 'Não foi possível concluir. Tente novamente.';
}
// Valor de um campo no histórico de alterações, em texto (a lista de ligas vira "P1010: 20 t · ...").
const dbVal = (campo, v) => (v == null ? 'vazio' : campo == 'ligas' || campo == 'cargas_v' || campo == 'cargas_t' ? listaTxt(campo, v) || 'vazio' : String(v));
// Carrega apontamentos, histórico e estoque para a memória (recs e stock).
async function dbLoad() {
  const ini = iso(day(DB_DIAS));
  const [ap, hi, es, rv, lg] = await Promise.all([
    dbAll(() => SB.from('apontamentos').select('*').gte('data', ini).order('id')),
    dbAll(() =>
      SB.from('historico_alteracoes')
        .select('apontamento_id,por_nome,em,mudancas,apontamentos!inner(data)')
        .gte('apontamentos.data', ini)
        .order('em')
    ),
    dbAll(() => SB.from('estoque_tarugos').select('*').gte('dia', ini).order('dia').order('box')),
    dbAll(() => SB.from('revisoes_procedimento').select('*').order('numero')),
    dbAll(() => SB.from('ligas_maquina').select('maquina,nome').order('id'))
  ]);
  ligasExtra = lg.map(x => ({m: x.maquina, n: x.nome}));
  revs = rv.map(x => ({n: x.numero, data: x.data, desc: x.descricao, resp: x.responsavel}));
  recs = ap.map(fromDb);
  const byId = new Map(recs.map(r => [r.id, r]));
  hi.forEach(h => {
    const r = byId.get(h.apontamento_id);
    if (r)
      r.hist.push({
        by: h.por_nome,
        at: Date.parse(h.em),
        ch: h.mudancas.map(c => [
          rotulo(c.campo, DB_LABEL[c.campo] || c.campo, r.mach),
          dbVal(c.campo, c.antes),
          dbVal(c.campo, c.depois)
        ])
      });
  });
  Object.keys(stock).forEach(k => delete stock[k]);
  es.forEach(x => {
    const L = (stock[x.dia] =
      stock[x.dia] || Array.from({length: 8}, () => ({id: '', liga: '', vaz: '', pv: ''})));
    L[x.box - 1] = {
      id: x.identidade,
      liga: x.liga || '',
      vaz: x.data_vazamento || '',
      pv: x.pecas_vazadas == null ? '' : x.pecas_vazadas
    };
  });
  dbAt = Date.now();
}
// Recarrega os dados se a última carga tem mais de 10 segundos (ao abrir as telas de consulta).
// Devolve true se recarregou.
async function dbRefresh(force) {
  if (!SB || !SESSION || (!force && Date.now() - dbAt < 1e4)) return false;
  try {
    await dbLoad();
    return true;
  } catch (e) {
    console.warn(e);
    return false;
  }
}
// Grava um novo apontamento. O banco define operador, e-mail e horário a partir do login.
async function dbInsert(date, shift, mach, proc, val) {
  const {data, error} = await SB.from('apontamentos')
    .insert({data: date, turno: shift, maquina: mach, processo: proc, ...toDb(val, proc)})
    .select()
    .single();
  if (error) throw error;
  const r = fromDb(data);
  recs.push(r);
  return r;
}
// Altera um apontamento (só os campos que mudaram). O histórico é gravado pelo banco.
async function dbUpdate(r, patch) {
  const {data, error} = await SB.from('apontamentos').update(patch).eq('id', r.id).select().single();
  if (error) throw error;
  await dbLoad();
  return data;
}
// Grava o estoque do dia: boxes preenchidos são gravados e os esvaziados são removidos.
async function dbSaveStock(dia, boxes) {
  const full = [],
    empty = [];
  boxes.forEach((b, i) =>
    b.id
      ? full.push({
          dia,
          box: i + 1,
          identidade: b.id,
          liga: b.liga || null,
          data_vazamento: b.vaz || null,
          pecas_vazadas: b.pv === '' ? null : Number(b.pv)
        })
      : empty.push(i + 1)
  );
  if (full.length) {
    const {error} = await SB.from('estoque_tarugos').upsert(full, {onConflict: 'dia,box'});
    if (error) throw error;
  }
  if (empty.length) {
    const {error} = await SB.from('estoque_tarugos').delete().eq('dia', dia).in('box', empty);
    if (error) throw error;
  }
}
// Inclui uma nova revisão do procedimento (só o mestre). O banco define número e responsável.
async function dbAddRev(data, descricao) {
  const {error} = await SB.from('revisoes_procedimento').insert({data, descricao});
  if (error) throw error;
  await dbLoad();
}

// Inclui uma liga nova na lista da máquina (lingoteira ou Properzi 3) (vale para todos os usuários). Se já existe, não faz nada.
async function dbAddLiga(m, n) {
  if (SB) {
    const {error} = await SB.from('ligas_maquina').insert({maquina: m, nome: n});
    if (error && error.code != '23505') throw error;
  }
  if (!ligasExtra.some(x => x.m == m && x.n == n)) ligasExtra.push({m, n});
}
