// notificar-ocorrencia — envia ao Teams o resumo analítico de um apontamento com ocorrência.
// Chamada pelo banco (gatilho em "apontamentos", via pg_net) quando um apontamento com ocorrência
// é criado ou alterado. Só aceita chamadas com o segredo interno guardado no Vault do banco.
//
// Destinos: segredo TEAMS_DESTINOS (Supabase > Edge Functions > Secrets), JSON por processo:
//   {"Lingote": ["https://...fluxo1"], "Tarugo": ["https://...fluxo2","https://...fluxo3"], "Vergalhão": ["https://..."]}
// Cada endereço é um fluxo do Teams (Workflows) "Quando uma solicitação web for recebida".
import {createClient} from 'jsr:@supabase/supabase-js@2';

const SITE = 'https://leoofaust.github.io/Sistema-de-apontamento-Fundicao/';
const FORNOS: Record<string, string[]> = {
  'Poço 5': ['FB 50.1'],
  'Poço 6': ['FB 70.1'],
  'Poço 7': ['FB 36.1'],
  'Lingoteira 1': ['FB 36.5', 'FB 20.1'],
  'Lingoteira 2': ['FB 50.2', 'FB 50.3'],
  'Properzi 3': ['FB 20.6', 'FB 20.7']
};
const ROTULO: Record<string, string> = {
  cp: 'Carga planejada', pp: 'Produção planejada (t)', vb: 'Produção realizada (t)',
  c1c: 'Carga 1 · corrida', c1l: 'Carga 1 · liga', c1t: 'Carga 1 · tarugos liberados',
  c2c: 'Carga 2 · corrida', c2l: 'Carga 2 · liga', c2t: 'Carga 2 · tarugos liberados',
  c3c: 'Carga 3 · corrida', c3l: 'Carga 3 · liga', c3t: 'Carga 3 · tarugos liberados',
  l1010: 'Liga P1010 (t)', l1020: 'Liga P1020 (t)', l1520: 'Liga P1520 (t)', lc: 'Concessões (t)',
  em: 'Empilhadeira · situação', emo: 'Empilhadeira · observação', ocpv: 'Ocorrências'
};

const n1 = (v: number, d = 1) => v.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
const dh = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short'});
const dia = (d: string) => d.split('-').reverse().join('/');
const v = (x: unknown) => (x === null || x === undefined || x === '' ? '–' : String(x));

// deno-lint-ignore no-explicit-any
function resumo(r: any, hist: any | null) {
  const T = r.processo === 'Tarugo', V = r.processo === 'Vergalhão';
  const cargas = [1, 2, 3].filter(i => r['c' + i + 'c']).length;
  const ligas = ['l1010', 'l1020', 'l1520', 'lc'].reduce((a, k) => a + (Number(r[k]) || 0), 0);
  const planejado = Number(T ? r.cp : r.pp) || 0;
  const realizado = T ? cargas : V ? Number(r.vb) || 0 : ligas;
  const un = T ? 'cargas' : 't';
  const ritmo = planejado > 0 ? (realizado / planejado) * 100 : null;
  const d = T ? 0 : 1;

  const fatos = (l: [string, string][]) => ({type: 'FactSet', facts: l.map(([title, value]) => ({title, value}))});
  const titulo = (t: string) => ({type: 'TextBlock', text: t, weight: 'Bolder', size: 'Medium', spacing: 'Medium', separator: true});

  const body: unknown[] = [
    {type: 'TextBlock', size: 'Large', weight: 'Bolder', wrap: true,
      text: (hist ? 'Apontamento alterado com ocorrência' : 'Ocorrência registrada') + ' · ' + r.maquina},
    {type: 'TextBlock', isSubtle: true, wrap: true,
      text: `${r.processo} · turno ${r.turno} · ${dia(r.data)}`},
    titulo('Identificação'),
    fatos([
      ['Processo', r.processo], ['Máquina', r.maquina], ['Turno', r.turno], ['Data', dia(r.data)],
      ['Operador', `${r.operador_nome} (${r.operador_email})`], ['Registrado em', dh(r.criado_em)]
    ]),
    titulo('Desempenho do turno'),
    fatos([
      ['Planejado', `${n1(planejado, d)} ${un}`], ['Realizado', `${n1(realizado, d)} ${un}`],
      ['Ritmo', ritmo === null ? '–' : `${n1(ritmo)}% (${ritmo >= 100 ? 'igual ou acima do planejado' : 'abaixo do planejado'})`]
    ])
  ];

  // Detalhes de produção por processo.
  if (T) {
    body.push(titulo('Cargas'), fatos([1, 2, 3].map(i =>
      [`Carga ${i}`, r['c' + i + 'c'] ? `corrida ${r['c' + i + 'c']} · liga ${v(r['c' + i + 'l'])} · ${v(r['c' + i + 't'])} tarugos` : 'não realizada'] as [string, string])));
  } else if (!V) {
    body.push(titulo('Produção por liga (t)'), fatos([
      ['P1010', v(r.l1010)], ['P1020', v(r.l1020)], ['P1520', v(r.l1520)], ['Concessões', v(r.lc)], ['Total', n1(ligas)]
    ]));
  }

  // Limpeza dos fornos da máquina.
  const fornos = FORNOS[r.maquina] ?? [];
  if (fornos.length) {
    body.push(titulo('Limpeza dos fornos'), fatos(fornos.map((nome, i) => {
      const s = r['f' + i + 's'], q = r['f' + i + 'q'], o = r['f' + i + 'o'];
      return [nome, `${v(s)}${q != null ? ` (quantidade ${q})` : ''}${o ? ' · ' + o : ''}`] as [string, string];
    })));
  }
  body.push(titulo('Empilhadeira'), fatos([['Situação', v(r.em) + (r.emo ? ' · ' + r.emo : '')]]));
  body.push(titulo('Ocorrência'), {type: 'TextBlock', wrap: true, text: v(r.ocpv)});

  // Em alterações: o que mudou (antes → depois) e quem alterou.
  if (hist) {
    // deno-lint-ignore no-explicit-any
    const linhas = (hist.mudancas as any[]).map(c => {
      let rot = ROTULO[c.campo] ?? c.campo;
      const m = /^f([01])([sqo])$/.exec(c.campo);
      if (m) rot = `${fornos[+m[1]] ?? 'Forno'} · ${{s: 'limpeza realizada?', q: 'quantidade', o: 'observação'}[m[2] as 's' | 'q' | 'o']}`;
      return [rot, `${v(c.antes)} → ${v(c.depois)}`] as [string, string];
    });
    body.push(titulo(`Alterações (por ${hist.por_nome} em ${dh(hist.em)})`), fatos(linhas));
  }

  return {
    type: 'message',
    attachments: [{
      contentType: 'application/vnd.microsoft.card.adaptive',
      contentUrl: null,
      content: {
        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
        type: 'AdaptiveCard', version: '1.4', body,
        actions: [{type: 'Action.OpenUrl', title: 'Abrir no sistema', url: SITE}]
      }
    }]
  };
}

Deno.serve(async req => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  // 1) Só o banco pode chamar: confere o segredo interno.
  const {data: ok} = await sb.rpc('notificar_validar', {p: req.headers.get('x-notify-secret') ?? ''});
  if (ok !== true) return new Response('não autorizado', {status: 401});

  const {id, tipo} = await req.json().catch(() => ({}));
  if (!id) return new Response('id ausente', {status: 400});
  const {data: r} = await sb.from('apontamentos').select('*').eq('id', id).single();
  if (!r) return new Response('apontamento não encontrado', {status: 404});

  // 2) Destinos do processo.
  let destinos: Record<string, string[]> = {};
  try { destinos = JSON.parse(Deno.env.get('TEAMS_DESTINOS') ?? '{}'); } catch { /* segredo inválido */ }
  const urls = destinos[r.processo] ?? [];
  if (!urls.length) return new Response('sem destinos para ' + r.processo, {status: 200});

  // 3) Em alterações, pega o último registro do histórico.
  let hist = null;
  if (tipo === 'alterado') {
    const {data} = await sb.from('historico_alteracoes').select('*').eq('apontamento_id', id)
      .order('em', {ascending: false}).limit(1).maybeSingle();
    hist = data;
  }
  const msg = JSON.stringify(resumo(r, hist));
  const res = await Promise.allSettled(urls.map(async u => {
    const x = await fetch(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: msg});
    return {status: x.status, corpo: (await x.text()).slice(0, 300)};
  }));
  const detalhes = res.map(x => (x.status === 'fulfilled' ? x.value : {erro: String(x.reason).slice(0, 200)}));
  const enviados = detalhes.filter(d => 'status' in d && d.status >= 200 && d.status < 300).length;
  console.log(JSON.stringify(detalhes));
  return new Response(JSON.stringify({enviados, total: urls.length, detalhes}), {status: 200});
});
