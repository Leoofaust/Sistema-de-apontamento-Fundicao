/* ==========================================================================
   data.js — Dados de exemplo
   Apontamentos e estoque de tarugos gerados em memória, só para demonstração.
   Ficam na memória do navegador: ao recarregar a página, voltam ao início.
   Com o Supabase configurado, estes dados não são usados: tudo vem do banco (db.js).
   ========================================================================== */
// Textos de ocorrência usados nos registros de exemplo.
const OC = [
  'Sem ocorrências.',
  'Troca de panela no forno 2.',
  'Falha no sistema de areia, 20 min parado.',
  'Temperatura de vazamento abaixo do alvo na corrida 6.',
  'Manutenção preventiva na linha de macharia.'
];
// recs = lista de todos os apontamentos; id = contador para o próximo número de registro.
let recs = [],
  id = 1;
// Dados de exemplo: só são gerados no modo demonstração (sem Supabase). Com Supabase, db.js carrega do banco.
if (!SB) {
  // Gera registros dos últimos 5 dias (d = 4 até 0), nos 3 turnos, para cada máquina.
  // Turnos que ainda não terminaram e alguns turnos escolhidos ficam sem registro (aparecem como pendentes).
  for (let d = 4; d >= 0; d--)
    for (let s = 0; s < 3; s++) {
      const ds = iso(day(d)),
        end = endOf(ds, s);
      if (end > new Date() || (d == 1 && s == 1) || (d == 3 && s == 2)) continue;
      MS.forEach((M, mi) => {
        // k = número usado para variar os valores de forma previsível (sem aleatório).
        const k = d * 3 + s + mi * 5;
        if ((k + mi) % 11 == 0) return;
        // pp = produção planejada do turno; q = produção realizada de exemplo (75% a 125% do planejado).
        const pp = [76, 77, 77][s],
          q = Math.round(pp * (0.75 + (k % 6) * 0.1));
        // Um apontamento. As chaves seguem schema.js (cp/pp = planejado, cargas_t = cargas do Tarugo, ligas = lista de ligas, etc.).
        recs.push({
          id: id++,
          date: ds,
          shift: SH[s],
          mach: M.m,
          proc: M.p,
          op: OPS[k % 4],
          cp: 2,
          pp,
          vb: M.p == V ? q : '',
          cargas_t:
            M.p == T
              ? [
                  {corrida: '' + (1250 + k), liga: '6063/02', pecas: 84},
                  ...(k % 3 ? [] : [{corrida: '' + (1300 + k), liga: '6060/95', pecas: 84}])
                ]
              : [],
          ligas: M.p == LI ? [{liga: 'P1020', t: q}] : [],
          ...(M.p == V
            ? {
                cargas_v: [
                  {liga: '1350', resistencia: 'H14', corrida: '' + (2300 + k), rolos: 6},
                  ...(k % 3 ? [] : [{liga: '8176', resistencia: 'H14', corrida: '' + (2400 + k), rolos: 5}])
                ],
                pernas_v: k % 6 ? [] : [{perna: 'Rejeição', t: 0.4}, {perna: 'Troca de bitola', t: 0.7}],
                q_rej: k % 4 ? '' : 0.8,
                q_rol: 0.3,
                q_set: k % 5 ? '' : 1.2,
                rol_emb: 8 + (k % 4),
                mov_lon: k % 3 ? 0 : 4,
                rol_arq: 2 + (k % 5),
                rol_ret: k % 2 ? 1 : 3,
                rol_fec: 0,
                rol_tomb: k % 6 ? 0 : 1,
                rol_res: 2 + (k % 3)
              }
            : {}),
          lc: '',
          ...(M.p == LI
            ? {
                hl: [8, 8, 6][s],
                sc0: k % 4 ? 0 : 1200,
                sc1: 0,
                sc_j: k % 4 ? '' : 'Sucata para acerto de liga',
                pan_rec: 0,
                ...Object.fromEntries(LEQ.map(([c, , t]) => [c, c == 'eq_arqa' ? 'NC' : t == 'ssn' ? (c == 'eq_rev' || c == 'eq_mart' || c == 'eq_rasp' ? 'Sim' : 'NA') : t == 'sonc' && (c == 'eq_acd' || c == 'eq_skim' || c == 'eq_qf') ? 'NA' : 'OK'])),
                cff1_fica: 'NA',
                cff2_fica: 'NA',
                pend_man: k % 5 ? '' : 'Arqueadeira automática não sela a fita'
              }
            : {}),
          f0s: 'Sim',
          f0q: '',
          f0o: '',
          f1s: fornos(M.m).length < 2 ? '' : k % 4 ? 'Sim' : 'Não',
          f1q: '',
          f1o: fornos(M.m).length < 2 || k % 4 ? '' : 'Outra prioridade operacional',
          em: k % 7 ? 'Conforme' : 'Irregular',
          emo: k % 7 ? '' : 'Problema na garra, aguardando manutenção',
          ocpv: OC[k % 5],
          created: end.getTime(),
          hist: []
        });
      });
    }
  // Marca o último registro como "alterado", com um histórico de exemplo (quem mudou, quando e o quê).
  recs[recs.length - 1].hist.push({
    by: 'Marta Souza',
    at: Date.now() - 36e5,
    ch: [['Produção por liga (t)', 'P1020: 76 t', 'P1020: 80 t']]
  });
}
// Estoque de tarugos de exemplo: [identidade, liga, peças vazadas].
const STK = [
  ['6 T7 1256', '6063/02', 84],
  ['6 T7 1254', '6060/95', 42],
  ['6 T7 1255', '6063/14', 84]
];
// Estoque por dia: stock['AAAA-MM-DD'] = lista de 8 boxes (os não usados ficam vazios).
const stock = {};
if (!SB)
  [0, 1].forEach(n => {
    stock[iso(day(n))] = Array.from({length: 8}, (_, i) => {
      const a = STK[i];
      return a ? {id: a[0], liga: a[1], vaz: iso(day(2)), pv: a[2]} : {id: '', liga: '', vaz: '', pv: ''};
    });
  });

// Histórico de revisões do formulário (FGQ-CBA-AL-FUN-0013): {n: número, data, desc, resp}.
// Na demonstração fica em memória; com Supabase vem da tabela revisoes_procedimento (db.js).
let revs = SB
  ? []
  : [
      {n: 1, data: '2025-04-25', desc: 'Publicação inicial', resp: 'Nayara Gabrielli Borges de Alcantara'},
      {
        n: 2,
        data: '2026-07-14',
        desc: 'Formatação da norma padrão CBA; inclusão de validação de dados; inclusão de identificação de cargas PV7.',
        resp: 'Thais Luciane Vieira de Almeida'
      }
    ];
