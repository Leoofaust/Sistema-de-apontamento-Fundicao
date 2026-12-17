# Guia de desenvolvimento · Relatório de turno (Fundição)

> Documento para quem vai mexer no código. Para saber **usar** o sistema, veja o [README](../README.md).

Central de apontamentos de produção da Fundição. Substitui o envio de relatórios de turno em PDF por e-mail: o operador registra o turno de cada máquina e a liderança consulta, acompanha os indicadores e exporta o relatório do dia em PDF.

**Acesso:** <https://leoofaust.github.io/Sistema-de-apontamento-Fundicao/> (instalável como aplicativo no celular e no computador).

| | |
|---|---|
| **Processos e máquinas** | Lingote (Lingoteira 1 e 2) · Tarugo (Poço 5, 6 e 7) · Vergalhão (Properzi 3) |
| **Turnos** | 22x06 · 06x14 · 14x22 |
| **Ritmo** | realizado (bruta) ÷ planejado, em %. Verde a partir de 100%, vermelho abaixo. Sem planejado, o ritmo não é calculado. |
| **Tecnologia** | HTML, CSS e JavaScript puro (sem build, sem frameworks) · Supabase (login, PostgreSQL e regras de acesso) · GitHub Pages |

## Sumário

1. [O que o sistema faz](#o-que-o-sistema-faz)
2. [Como abrir e testar](#como-abrir-e-testar)
3. [Perfis e permissões](#perfis-e-permissões)
4. [O que é registrado em cada processo](#o-que-é-registrado-em-cada-processo)
5. [Exportar PDF](#exportar-pdf)
6. [Instalar como aplicativo](#instalar-como-aplicativo-pwa)
7. [Para quem vai mexer no código](#para-quem-vai-mexer-no-código)
8. [Banco de dados e segurança](#banco-de-dados-e-segurança)
9. [Publicar uma alteração](#publicar-uma-alteração)
10. [Próximos passos](#próximos-passos)
11. [Documentação relacionada](#documentação-relacionada)

---

## O que o sistema faz

| Tela | O que mostra | Arquivos |
|---|---|---|
| **Login** | Entrar, criar conta (só e-mails de domínios autorizados) e recuperar senha | `js/auth.js`, `css/auth.css` |
| **Painel do dia** | Indicadores, grade dos últimos 3 dias, **Relatório do dia** (resumo por máquina e turno, clicável), estoque de tarugos e histórico de revisões do formulário | `js/views/home.js`, `report.js`, `stock.js` |
| **Insights** | Visualização: planejado vs realizado por turno, ritmo por máquina, turno e processo | `js/views/insights.js` |
| **Registros** | Tabela de apontamentos e pendências (o operador vê só os dele) | `js/views/records.js` |
| **Detalhe** | Dados do apontamento, gráficos do turno e histórico de alterações (quem, quando, o que mudou) | `js/views/detail.js` |
| **Apontar relatório** | Formulário de novo apontamento ou edição, com resumo e pendências ao lado | `js/views/form.js` |
| **Membros** (só mestre) | Confirma o perfil das contas novas e lista todos os usuários | `js/views/members.js` |
| **Exportar PDF** | Janela com dia, processo e máquinas, prévia e exportação | `js/pdf.js`, `js/pdf-ver.js`, `css/print.css` |

No **Relatório do dia**, o cartão inteiro de cada máquina é clicável: abre o apontamento do turno e, onde ainda não há apontamento, abre o formulário já preenchido com máquina, dia e turno (para quem pode criar).

## Como abrir e testar

**Modo demonstração** (sem internet nem servidor): dê dois cliques em `index.html`. Com `SUPABASE_URL` vazio em `js/supabase-config.js`, o sistema usa dados de exemplo em memória; ao recarregar, voltam ao padrão. Os botões abaixo do login preenchem as contas de teste (senha `demo123`):

| Conta de demonstração | Perfil |
|---|---|
| `carlos.mendes@demo.com` | Operador |
| `marta.souza@demo.com` | Usuário mestre |
| `rafael.lima@demo.com` | Gestor (só consulta) |

**Modo produção:** com a URL e a chave **publicável** do Supabase em `js/supabase-config.js`, o login e os dados passam a vir do banco. As contas `*@demo.com` não existem lá.

## Perfis e permissões

| Perfil | Pode |
|---|---|
| **Operador** | Criar apontamentos; editar os próprios por até 24 horas |
| **Usuário mestre** | Tudo do operador; editar qualquer apontamento a qualquer momento; definir o perfil de cada pessoa (aba Membros); incluir revisões do formulário |
| **Analista** | Consultar; incluir revisões do formulário |
| **Gestor** | Consultar apontamentos e indicadores |

Quem consulta não vê o botão de novo apontamento. As regras valem também no banco (não dependem do navegador). Ninguém apaga apontamentos.

## O que é registrado em cada processo

Cada apontamento é único por **data + turno + máquina**. Campos comuns: limpeza dos fornos (realizada?, quantidade e observação por forno), empilhadeira (conforme ou irregular) e ocorrências do turno. Observação é obrigatória quando a limpeza de um forno é "Não" ou a empilhadeira está "Irregular".

| Processo | Campos principais |
|---|---|
| **Lingote** | Produção planejada (t); **produção por liga** (lista de ligas da máquina, com opção de incluir nova); concessões (t). A produção realizada é a soma das ligas e concessões. |
| **Tarugo** | Carga planejada; **cargas do turno** em lista (quantas linhas precisar): *Corrida \| Lote*, **Liga** (digitar com sugestão ou escolher na lista; liga nova entra na lista ao salvar), *Peças vazadas*, OP, Bitola, Comprimento e Peso bruto. A carga realizada é o número de cargas informadas. Também há o estoque de tarugos por dia (8 boxes). |
| **Vergalhão** | Produção planejada e realizada (t); **cargas** em lista (liga, resistência, corrida, rolos); **pernas do RM** em linhas (Rejeição, Rolinho, Barra, Bloco, Picotado, Setup, Escória e Retrabalho; cada nova linha soma nas pernas); rolos enviados para embalagem e para resfriamento. |

O planejado **não é obrigatório**. As listas de ligas de cada máquina ficam em `js/config.js` (`LIGAS`) e as ligas novas digitadas pelos operadores ficam no banco (tabela `ligas_maquina`), valendo para todos.

## Exportar PDF

O botão **Exportar PDF**, ao lado de Insights no Painel, abre uma janela para escolher:

- **Dia** (setas de dia anterior e próximo, ou data), **processo** e **máquinas**;
- a **prévia** das folhas A4, com zoom, antes de exportar. O resumo mostra qual modelo será usado.

Depois, **Exportar PDF** abre a impressão do navegador (escolha "Salvar como PDF"; o nome sugerido já vem no formato `Relatorio-Fundicao-<máquina>-<data>`).

- **Modelo padrão** (Lingote, Tarugo ou mistura): cabeçalho FGQ-CBA-AL-FUN-0013, duas máquinas por página, gráfico, detalhamento, ocorrências, histórico de revisões e campos de assinatura.
- **Modelo do Vergalhão** (só Properzi 3): segue o formulário FGQ-CBA-AL-VER-2289: indicadores, cargas, pernas do RM, fornos, empilhadeira, ocorrências, acumulado do mês, revisões e assinaturas. O RM usa a mesma fórmula do Power BI, `bruta ÷ (bruta + soma das pernas)` (`rmVerSoma` em `js/domain.js`; `rmEst` em `js/pdf-ver.js` no PDF). Os indicadores de embalagem do modelo original ainda não são registrados no sistema.

## Instalar como aplicativo (PWA)

`manifest.webmanifest` (nome, cores, ícones), `sw.js` (service worker, rede primeiro com cópia reserva; nunca guarda respostas do banco) e `js/pwa.js` (botão **Instalar app**).

- **Android / Chrome:** botão "Instalar app" ou menu ⋮ › Instalar app.
- **iPhone / iPad (Safari):** Compartilhar › Adicionar à Tela de Início (o botão mostra o passo a passo).
- Só funciona em `https` (o GitHub Pages serve). Abrindo o arquivo direto do computador, o botão não aparece.

---

## Para quem vai mexer no código

### Estrutura de pastas

```
index.html              Estrutura da página e ordem de carregamento dos scripts
manifest.webmanifest    PWA: nome, cores e ícones
sw.js                   PWA: service worker
css/
├─ tokens.css           Cores e fonte (tema claro e escuro)
├─ base.css             Reset, campos, menu lateral, cabeçalho
├─ components.css       Cartões, botões, tabelas, chips, filtros
├─ views.css            Estilos de cada tela
├─ auth.css             Login e cena animada
├─ print.css            PDF (folhas A4) e janela Exportar PDF
└─ responsive.css       Tablet e celular
js/
├─ supabase-config.js   URL e chave publicável do Supabase (vazio = modo demonstração)
├─ config.js            Turnos, processos, máquinas, fornos e listas de ligas
├─ utils.js             Datas, números e proteção de HTML
├─ schema.js            Campos do formulário por processo
├─ domain.js            Planejado, realizado, ritmo e listas (ligas, cargas, pernas)
├─ data.js              Dados de exemplo (modo demonstração) e carga inicial
├─ db.js                Leitura e gravação no Supabase (converte banco ↔ telas)
├─ state.js             Estado, filtros e permissões
├─ ui.js                Avisos, navegação, chip de ritmo, barra de gráfico
├─ router.js            Barra de filtros e troca de telas
├─ views/               Uma função por tela (tabela acima)
├─ pdf.js               Janela Exportar PDF e modelo padrão do PDF
├─ pdf-ver.js           Modelo do PDF do Vergalhão
├─ auth.js              Login, cadastro e sessão
├─ pwa.js               Botão Instalar app
└─ main.js              Eventos (cliques, filtros, teclado) e início
img/                    Logo, favicon e ícones do app
vendor/supabase.js      Biblioteca do Supabase (cópia local)
supabase/functions/     Função de aviso de ocorrência no Teams (desligada)
docs/                   Ficha do projeto, banco de dados e modelo do relatório
```

Os scripts são carregados em sequência, **sem módulos ES**, para funcionar também abrindo o arquivo direto do disco. **A ordem importa**: o que vem depois usa o que vem antes. Todos os links de `css` e `js` no `index.html` têm `?v=AAAAMMDDx` (veja [Publicar uma alteração](#publicar-uma-alteração)).

### Como o código funciona

1. `main.js` abre o login. Ao entrar (`enter()` em `auth.js`), a sessão vai para `SESSION` e o Painel abre com `go('list')`.
2. `go(tela)` (em `ui.js`) muda `pg` e chama `draw()` (em `router.js`), que atualiza títulos e filtros e executa a função da tela (`vHome`, `vReg`, `vIns`, `vDet`, `vForm`…).
3. Cada tela monta um texto HTML e o coloca em `<div id="view">`.
4. Os botões usam `data-act="..."`. Um único ouvinte de clique em `main.js` lê o `data-act` e executa a ação (abrir detalhe, salvar, exportar PDF etc.).
5. Os filtros ficam em `flt`; mudou um filtro, a tela é redesenhada.

| Nome | Significado |
|---|---|
| `recs` | Lista de todos os apontamentos |
| `r` | Um apontamento (registro) |
| `flt` | Filtros: `d` data, `p` processo, `m` máquina, `s` turno, `q` busca, `r` dia do relatório |
| `scope()` | Máquinas que passam pelos filtros de processo e máquina |
| `SH`, `T`, `LI`, `V` | Turnos; Tarugo, Lingote e Vergalhão |
| `plan(r)`, `bruta(r)`, `rit(r)` | Planejado, realizado e ritmo (%) de um apontamento |
| `repDay()` | Dia mostrado no Relatório do dia |
| `esc(texto)` | Protege texto digitado antes de entrar em HTML |

### Como é um apontamento

| Chave | Conteúdo |
|---|---|
| `id`, `date`, `shift`, `mach`, `proc` | Número, data (AAAA-MM-DD), turno, máquina e processo |
| `op`, `email`, `created` | Operador, e-mail e momento do envio (vêm do login) |
| `cp`, `pp` | Carga planejada (Tarugo) e produção planejada (Lingote e Vergalhão) |
| `cargas_t` | Tarugo: `[{corrida, liga, pecas, op, bitola, comprimento, peso_bruto}]` |
| `ligas`, `lc` | Lingote: `[{liga, t}]` e concessões (t) |
| `vb`, `cargas_v` | Vergalhão: produção realizada (t) e `[{liga, resistencia, corrida, rolos}]` |
| `pernas_v`, `q_*` | Vergalhão: linhas de pernas do RM; os campos `q_rej`, `q_rol`… guardam a **soma** das linhas |
| `rol_emb`, `rol_res` | Vergalhão: rolos enviados para embalagem e para resfriamento |
| `f0s`, `f0q`, `f0o`, `f1s`… | Limpeza dos fornos: situação, quantidade e observação (forno 0 e 1 da máquina) |
| `em`, `emo` | Empilhadeira: situação e observação |
| `ocpv` | Ocorrências do turno |
| `hist` | Histórico de alterações (gravado pelo banco) |

### Como fazer mudanças comuns

| Quero… | Onde mexer |
|---|---|
| Incluir uma máquina | `MACH` e `FORNOS` em `js/config.js`; no banco, tabela `maquinas` (e a restrição de `ligas_maquina`, se tiver lista de ligas) |
| Incluir ou alterar ligas de uma máquina | `LIGAS` em `js/config.js` (as digitadas pelos operadores já vão para o banco) |
| Incluir um campo no formulário | Lista `F` em `js/schema.js`; no banco, uma coluna com o mesmo nome; se aparecer no detalhe, relatório ou PDF: `detail.js`, `report.js`, `pdf.js` |
| Mudar a regra de ritmo ou de realizado | `js/domain.js` |
| Mudar a fórmula do RM do Vergalhão | `rmVerSoma` em `js/domain.js` e `rmEst` em `js/pdf-ver.js` |
| Mudar o cabeçalho, código ou revisões do PDF do Vergalhão | `FORM_VER` em `js/pdf-ver.js` |
| Mudar cores | `css/tokens.css` |
| Mudar quem pode editar ou criar | `canEdit` e `canNew` em `js/state.js` (e as políticas do banco) |
| Mudar a janela de 24 horas de edição | `WIN` em `js/config.js` (e a regra no banco) |
| Ajustar o celular | `css/responsive.css` |

---

## Banco de dados e segurança

O Supabase guarda login, apontamentos, histórico, estoque, ligas e revisões. Detalhes das tabelas, permissões e ajustes do painel em [`banco-de-dados.md`](banco-de-dados.md); política de segurança em [`SECURITY.md`](../SECURITY.md).

- `js/supabase-config.js` tem só a **chave publicável**, que é pública por natureza: a proteção está no banco (RLS, restrições e gatilhos).
- **Nunca** coloque senhas, chave `service_role` ou segredos (como os links do Teams) no código.
- Operador, nome, e-mail e horário do apontamento vêm do login pelo banco, o app não consegue falsificar.
- O sistema carrega os últimos 90 dias (`DB_DIAS` em `js/db.js`).
- O plano gratuito do Supabase **não faz backup automático**; um backup periódico está planejado (veja Próximos passos).

## Publicar uma alteração

1. Edite os arquivos e teste abrindo o `index.html` (modo demonstração).
2. **Aumente o `?v=`** de todos os links de `css` e `js` no `index.html` (também no manifest e no `pwa.js`). Sem isso, o navegador pode continuar com os arquivos antigos.
3. `git add`, `git commit` e `git push` para a branch `main`: o GitHub Pages publica sozinho em poucos minutos.
4. Mudanças no banco (colunas, regras) são feitas no Supabase por migração antes de publicar o código que depende delas.

## Próximos passos

- Backup do banco a cada 15 dias (GitHub Actions + `pg_dump` em repositório privado).
- Indicadores de embalagem do Vergalhão (hoje fora do sistema, presentes no modelo do PDF).
- Religar o aviso de ocorrência no Teams (a função em `supabase/functions/notificar-ocorrencia` precisa ser atualizada para as listas de ligas e cargas atuais).
- Filtro de turno na exportação do PDF.
- Lembrete de turnos pendentes e exportação para Excel.
- Integração com Power BI.

## Documentação relacionada

| Arquivo | Conteúdo |
|---|---|
| [`docs/ficha-do-projeto.md`](ficha-do-projeto.md) | Ficha do projeto: objetivo, escopo e pendências com a liderança |
| [`banco-de-dados.md`](banco-de-dados.md) | Tabelas, permissões, segurança e ajustes no Supabase |
| [`docs/modelo-relatorio-fundicao.pdf`](modelo-relatorio-fundicao.pdf) | Modelo do relatório em PDF que originou o sistema |
| [`SECURITY.md`](../SECURITY.md) | O que é público, o que nunca entra no repositório e como avisar sobre falhas |
| [`LEIA-ME.txt`](../LEIA-ME.txt) | Resumo rápido de como abrir |
