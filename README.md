# Relatório de turno · Fundição (Upstream)

Aplicação web para substituir o envio de relatórios de turno em PDF por e-mail. Os operadores registram o apontamento de cada máquina e a liderança consulta, abre o detalhe e acompanha os indicadores.

- **Processos e máquinas:** Lingote (Lingoteira 1 e 2), Tarugo (Poço 5, 6 e 7) e Vergalhão (Properzi 3).
- **Turnos:** 22x06, 06x14 e 14x22.
- **Ritmo:** realizado (bruta) ÷ planejado, em %. Verde a partir de 100%, vermelho abaixo.

## Como abrir

Dê dois cliques em `index.html`. Não precisa instalar nada nem usar servidor. Os dados são de exemplo e ficam na memória da página: ao recarregar, voltam ao padrão.

## Telas do sistema

| Tela | O que mostra | Arquivo |
|---|---|---|
| Login | Entrar, criar conta e recuperar senha, com a cena animada | `index.html`, `js/auth.js`, `css/auth.css` |
| Painel do dia | Indicadores, grade dos últimos 3 dias, Relatório do dia e estoque de tarugos | `js/views/home.js`, `report.js`, `stock.js` |
| Insights | Dashboard só de visualização: Planejado vs Realizado por turno, ritmo por máquina, turno e processo | `js/views/insights.js` |
| Membros (só mestre) | Novos usuários para confirmar o perfil e lista de todos | `js/views/members.js` |
| Registros | Tabela de apontamentos e pendências (o operador vê só os dele) | `js/views/records.js` |
| Detalhe | Informações do apontamento, gráficos do turno e histórico de alterações | `js/views/detail.js` |
| Enviar relatório | Formulário de novo apontamento ou edição | `js/views/form.js` |
| Estoque de tarugos | Edição do estoque (só aparece para Tarugo) | `js/views/stock.js` |

## Estrutura de pastas

```
index.html            Estrutura da página e ordem de carregamento
css/
├─ tokens.css         Cores e fonte (tema claro e escuro)
├─ base.css           Reset, campos, menu lateral, cabeçalho
├─ components.css     Cartões, botões, tabelas, chips, indicadores
├─ views.css          Estilos de cada tela
├─ auth.css           Login, cena animada e área do usuário
└─ responsive.css     Tablet e celular
js/
├─ config.js          Turnos, processos e máquinas
├─ utils.js           Datas, números e proteção de HTML
├─ schema.js          Campos do formulário por processo
├─ domain.js          Cálculo de planejado, realizado e ritmo
├─ data.js            Dados de exemplo (trocar pelo Supabase)
├─ state.js           Estado, filtros e permissões
├─ ui.js              Aviso, navegação, chip de ritmo, barra de gráfico
├─ router.js          Barra de filtros e troca de telas
├─ views/             Uma função por tela (veja a tabela acima)
├─ auth.js            Login, cadastro e sessão
└─ main.js            Eventos (cliques, filtros, teclado) e início
docs/
├─ ficha-do-projeto.md
└─ modelo-relatorio-fundicao.pdf
```

Os scripts são carregados em sequência no `index.html`, sem módulos ES, para funcionar ao abrir o arquivo direto do disco. **A ordem importa**: o que vem depois usa o que vem antes (configuração, utilitários, campos, cálculos, dados, estado, interface, roteador, telas, login e `main.js`).

## Como o código funciona (visão geral)

1. `main.js` termina abrindo o login (`authView('login')`).
2. Ao entrar (`enter()` em `auth.js`), a sessão é guardada em `SESSION` e o Painel do dia abre com `go('list')`.
3. `go(tela)` (em `ui.js`) muda a variável `pg` (tela atual, em `state.js`) e chama `draw()` (em `router.js`).
4. `draw()` atualiza títulos e a barra de filtros e chama `view()`, que executa a função da tela atual (`vHome`, `vReg`, `vIns`, `vDet`, `vForm` ou `vEst`).
5. Cada função de tela monta um texto HTML e o coloca em `<div id="view">`.
6. Os botões usam `data-act="..."`. Um único ouvinte de clique em `main.js` lê o `data-act` e executa a ação (abrir detalhe, salvar, voltar, escolher o dia do relatório etc.).
7. Os filtros da barra superior ficam em `flt` (`state.js`). Mudou um filtro, a tela é redesenhada.

### Palavras que aparecem muito no código

| Nome | Significado |
|---|---|
| `recs` | Lista de todos os apontamentos (em `data.js`) |
| `r` | Um apontamento (registro) |
| `flt` | Filtros ativos: `d` data, `p` processo, `m` máquina, `s` turno, `q` busca, `r` dia do relatório |
| `scope()` | Máquinas que passam pelos filtros de processo e máquina |
| `SH` | Os três turnos |
| `T`, `LI`, `V` | Tarugo, Lingote e Vergalhão |
| `plan(r)` / `bruta(r)` / `rit(r)` | Planejado, realizado e ritmo (%) de um apontamento |
| `repDay()` | Dia mostrado no Relatório do dia |
| `esc(texto)` | Protege texto digitado antes de colocá-lo em HTML |

### Como é um apontamento

Cada registro em `recs` é um objeto com estas chaves principais:

| Chave | Conteúdo |
|---|---|
| `id`, `date`, `shift`, `mach`, `proc` | Número, data (AAAA-MM-DD), turno, máquina e processo |
| `op`, `email`, `created` | Operador, e-mail e momento do envio |
| `cp`, `pp` | Carga planejada (Tarugo) e produção planejada (Lingote e Vergalhão) |
| `pernas_v` | Vergalhão: linhas adicionais das pernas do RM `[{perna, t}]` (mesmo nome de uma perna fixa soma nela; outros nomes viram "Outras") |
| `cargas_t` | Tarugo: lista de cargas do turno `[{corrida, liga, pecas, op, bitola, comprimento, peso_bruto}]` |
| `ligas`, `lc` | Lingote: lista de ligas `[{liga, t}]` e concessões (t) |
| `vb` | Produção realizada do Vergalhão (t) |
| `f0s`, `f0q`, `f0o`, `f1s`… | Limpeza dos fornos 20.1 e 36.5: situação, quantidade e observação |
| `em`, `emo` | Empilhadeira: situação e observação |
| `ocpv` | Ocorrências do turno |
| `hist` | Histórico de alterações: quem, quando e o que mudou |

## Como fazer mudanças comuns

| Quero… | Onde mexer |
|---|---|
| Incluir uma máquina | `MACH` (e os fornos dela em `FORNOS`) em `js/config.js`; no banco, tabela `maquinas` |
| Incluir um campo no formulário | Lista `F` em `js/schema.js` (e, se aparecer no detalhe ou no relatório, `detail.js` e `report.js`) |
| Mudar a regra de ritmo ou de realizado | `js/domain.js` |
| Mudar cores | `css/tokens.css` |
| Mudar quem pode editar | `canEdit` e `canNew` em `js/state.js` |
| Mudar a janela de 24 horas de edição | `WIN` em `js/config.js` |
| Mudar o texto de um aviso | Procure o texto no arquivo da tela correspondente |
| Ajustar o celular | `css/responsive.css` |

## Acesso (protótipo)

A tela de login usa contas de demonstração (senha `demo123`). Os botões abaixo do formulário preenchem os dados.

| Conta | Perfil |
|---|---|
| carlos.mendes@demo.com | Operador |
| marta.souza@demo.com | Usuário mestre |
| rafael.lima@demo.com | Gestor / Consulta |

"Criar conta" cadastra um operador novo, só até recarregar a página. "Esqueci minha senha" apenas mostra a mensagem. Em produção, `js/auth.js` passa a usar o Supabase Auth.

## Perfis

| Perfil | Permissões |
|---|---|
| Operador | Cria apontamentos e edita os próprios em até 24 horas |
| Usuário mestre | Edita qualquer apontamento a qualquer momento |
| Gestor / Consulta | Visualiza apontamentos e indicadores |

## Próximos passos

1. Trocar `js/data.js` por chamadas ao Supabase (login, banco PostgreSQL e regras de acesso por perfil).
2. Definir com a liderança os pontos pendentes da ficha (prazo de edição, campos obrigatórios, aprovação, indicadores).
3. Levantar os formulários de Vergalhão, Poço 5, Poço 6 e Lingoteira 2.
4. Integrar com Power BI e migrar a interface para React e TypeScript.


## Banco de dados (Supabase)

O sistema usa o Supabase para login e dados (veja `docs/banco-de-dados.md`).

- `js/supabase-config.js`: endereço do projeto e chave pública. Deixe `SUPABASE_URL` vazio para o modo demonstração.
- `js/db.js`: leitura e gravação (converte entre banco e telas, carrega 90 dias, grava apontamentos e estoque).
- `js/auth.js`: login, criar conta, recuperar senha e nova senha pelo Supabase Auth.
- `vendor/supabase.js`: biblioteca oficial do Supabase (cópia local, o sistema funciona abrindo o `index.html`).
- Nunca coloque senhas nem a chave `service_role` no código.


## Instalar como aplicativo (PWA)

O site pode ser instalado no celular e no computador: `manifest.webmanifest` (nome, cores e ícones), `sw.js` (service worker, rede primeiro com cópia reserva) e `js/pwa.js` (botão **Instalar app**).
- **Android/Chrome:** aparece o botão "Instalar app" (topo) e "Instalar como aplicativo" (login). Também vale o menu ⋮ › Instalar app.
- **iPhone/iPad (Safari):** o botão mostra o passo a passo: Compartilhar › Adicionar à Tela de Início.
- Só funciona em `https` (o GitHub Pages serve). Abrindo o arquivo direto no computador, o botão não aparece.
- Ícones em `img/icon-192.png`, `icon-512.png` e `icon-maskable-512.png`. Ao trocar arquivos, aumente o `?v=` do `index.html`.
