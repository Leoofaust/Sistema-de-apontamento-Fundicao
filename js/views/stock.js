/* ==========================================================================
   views/stock.js — Estoque de tarugos
   O estoque é do Poço 7 (processo Tarugo). stkHtml() mostra o estoque no Painel do dia,
   vEst() é a tela de edição e saveEst() grava as alterações.
   ========================================================================== */
// O estoque é do Poço 7. Aparece com todos os processos ou com Tarugo, e só se não houver máquina filtrada ou se ela for o Poço 7.
const stkVisivel = () => (!flt.p || flt.p == T) && (!flt.m || flt.m == 'Poço 7');
// Bloco do estoque exibido abaixo do Relatório do dia (somente leitura + botão Atualizar).
function stkHtml() {
  const d = repDay(),
    S = stock[d] || [],
    has = S.some(x => x.id);
  return `<div class="sec-sep"></div><div class="card"><div class="ch">Estoque de tarugos</div>${has ? `<div class="tw"><table ><thead><tr><th>Box</th><th>Identidade</th><th>Liga</th><th>Data vazamento</th><th>Peças vazadas</th></tr></thead><tbody>${S.map((x, i) => (x.id ? `<tr><td>${i + 1}</td><td>${esc(x.id)}</td><td>${esc(x.liga)}</td><td>${x.vaz ? fmt(x.vaz) + '/' + x.vaz.slice(0, 4) : ''}</td><td>${esc(x.pv)}</td></tr>` : '')).join('')}</tbody></table></div>` : '<p class="note">Nenhum estoque lançado para este dia.</p>'}${canNew() ? '<div class="acts"><button class="sec" data-act="est">Atualizar estoque</button></div>' : ''}</div>`;
}
// Tela de edição do estoque: 8 boxes com identidade, liga, data de vazamento e peças vazadas.
function vEst() {
  if (!canNew()) return go('list');
  const d = repDay(),
    S = stock[d] || [];
  $('view').innerHTML =
    `<div class="card"><div class="ch">Estoque de tarugos · ${fmt(d)}</div><div class="tw"><table class="stk"><thead><tr><th>Box</th><th>Identidade</th><th>Liga</th><th>Data vazamento</th><th>Peças vazadas</th></tr></thead><tbody>${[
      0, 1, 2, 3, 4, 5, 6, 7
    ]
      .map(i => {
        const x = S[i] || {};
        return `<tr><td>${i + 1}</td><td><input id="s${i}_id" value="${esc(x.id)}"></td><td><input id="s${i}_liga" value="${esc(x.liga)}"></td><td><input type="date" id="s${i}_vaz" value="${esc(x.vaz)}"></td><td><input type="number" min="0" step="1" id="s${i}_pv" value="${esc(x.pv)}"></td></tr>`;
      })
      .join(
        ''
      )}</tbody></table></div><div class="acts"><button class="sec" data-act="back">Voltar</button><button class="pri" data-act="savest">Salvar estoque</button></div></div>`;
}
// Salva os 8 boxes digitados no dia do relatório e volta ao Painel.
async function saveEst() {
  const d = repDay(),
    g = (i, k) => $('s' + i + '_' + k).value.trim();
  const boxes = Array.from({length: 8}, (_, i) => ({
    id: g(i, 'id'),
    liga: g(i, 'liga'),
    vaz: g(i, 'vaz'),
    pv: g(i, 'pv')
  }));
  // Com Supabase grava no banco antes de atualizar a tela.
  if (SB) {
    try {
      await dbSaveStock(d, boxes);
    } catch (e) {
      return toast(dbErro(e));
    }
  }
  stock[d] = boxes;
  toast('Estoque atualizado.');
  go('list');
}
