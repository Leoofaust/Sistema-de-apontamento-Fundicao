# Banco de dados (Supabase)

Projeto Supabase: **Sistema de Apontamentos - Fundição** (`sshaouvgedbgiayfkkyi`, Postgres 17).
O front-end (`js/db.js`, `js/auth.js`) fala com ele pela chave **pública** (publishable) de `js/supabase-config.js`.
A proteção dos dados é feita pelo próprio banco (RLS, restrições e gatilhos), não pela chave.

## Tabelas (schema `public`)

| Tabela | Para que serve |
|---|---|
| `maquinas` | As 6 máquinas e o processo de cada uma (Lingote, Tarugo, Vergalhão). |
| `perfis` | Um perfil por conta de login: nome, e-mail e papel (`op`, `mestre`, `gestor`). Criado automaticamente. |
| `apontamentos` | Um apontamento por data + turno + máquina (único). Colunas com os mesmos nomes das chaves do JS (`cp`, `pp`…). Listas em `jsonb` validadas pelo banco: `ligas`, `cargas_v`, `cargas_t` (Tarugo) e `pernas_v` (linhas de pernas do RM; `q_*` guardam a soma). O planejado é opcional. |
| `historico_alteracoes` | Quem alterou, quando e o que mudou (campo, antes, depois). Gravado por gatilho, o app não escreve nela. |
| `estoque_tarugos` | Estoque por dia, 8 boxes (chave `dia + box`). |
| `ligas_maquina` | Ligas incluídas pelos operadores na lista de cada lingoteira, do Properzi 3 e dos poços do Tarugo (valem para todos). Operador e mestre incluem; ninguém edita ou apaga pelo sistema. |
| `revisoes_procedimento` | Histórico de revisões do formulário. Só mestre e analista incluem; ninguém altera ou apaga. Número, responsável e autor vêm do banco. |
| `perfil_inicial` | E-mails que já nascem com um papel (hoje: o usuário mestre). Sem acesso pela API. |
| `dominios_permitidos` | Domínios de e-mail que podem criar conta (hoje: `cba.com.br`). Sem acesso pela API. |

## Segurança

- **RLS ligado em todas as tabelas.** `anon` (sem login) não lê nem grava nada.
- **Criar conta:** só e-mails de `dominios_permitidos` ou de `perfil_inicial`. Toda conta nova é `op`, exceto a de `perfil_inicial`.
- **Operador:** cria apontamentos e edita só os próprios em até 24 h. **Mestre:** edita qualquer um e define o perfil de cada pessoa (aba **Membros**). **Gestor** e **Analista:** só consultam.
- **Membros:** toda conta nova nasce Operador e aparece em "Novos" até o mestre confirmar o perfil (`perfis.revisado`). O mestre só consegue alterar `papel` e `revisado`, e o banco impede ficar sem nenhum usuário mestre.
- **Ninguém apaga apontamentos** (não existe permissão de DELETE).
- Operador, nome, e-mail e horário do apontamento vêm do login (gatilho): o app não consegue falsificar.
- Data, turno, máquina, processo e operador de um apontamento não mudam depois de criados.
- Regras de dados no banco: números não negativos, observação obrigatória (forno "Não", fusão/empilhadeira "Irregular"), limites de tamanho de texto, máquina compatível com o processo.
- Funções internas ficam no schema `private` e não são chamáveis pela API.
- Nenhuma senha é guardada no código ou no banco (o Supabase Auth guarda só o hash).

## Como o usuário mestre é criado

1. Abra o sistema, clique em **Criar conta** e use o e-mail corporativo do responsável (o mesmo cadastrado em `perfil_inicial`) com uma senha nova.
2. Confirme o e-mail pelo link recebido e entre. O banco dá o papel **mestre** porque o e-mail está em `perfil_inicial`.

Para definir o perfil de outras pessoas, use a aba **Membros** do sistema (só aparece para o usuário mestre).
Para liberar outro domínio: `insert into public.dominios_permitidos values ('outro.com.br');`.

## Ajustes no painel do Supabase (não dá para fazer pelo código)

- **Authentication → URL Configuration:** Site URL e Redirect URLs = endereço onde o sistema está publicado
  (ex.: `https://leoofaust.github.io/Sistema-de-apontamento-Fundicao/`). Sem isso os links dos e-mails não voltam para o sistema.
- **Authentication → Providers → Email:** manter "Confirm email" ligado e senha mínima de 8 caracteres.
- **Authentication → Attack Protection:** ligar "Prevent use of leaked passwords" (plano Pro) e CAPTCHA se houver abuso.
- **Backups:** conferir a política do plano em Database → Backups.

## Modo demonstração

Com `SUPABASE_URL` vazio em `js/supabase-config.js`, o sistema roda com dados de exemplo em memória e contas de demonstração.

## Aviso de ocorrência no Teams (DESLIGADO por enquanto)

Para ligar: cadastre os links do Teams no segredo `TEAMS_DESTINOS` e rode no SQL Editor do Supabase:
`alter table public.apontamentos enable trigger apontamento_notificar;` (para desligar de novo, troque `enable` por `disable`).

Quando um apontamento é **criado ou alterado** e tem ocorrência, o banco chama a função `notificar-ocorrencia`
(`supabase/functions/notificar-ocorrencia/index.ts`), que envia ao Teams um resumo analítico (identificação, planejado x realizado,
ritmo, cargas ou ligas, fornos, empilhadeira, ocorrência e, nas alterações, o antes → depois e quem alterou).

- **Conta como ocorrência:** texto no campo de ocorrências (exceto "Sem ocorrências" e equivalentes), forno com limpeza "Não" ou empilhadeira "Irregular".
- **Destinos por processo:** segredo `TEAMS_DESTINOS` (Supabase → Edge Functions → Secrets), em JSON. Cada endereço é um fluxo do Teams
  (Workflows) "Quando uma solicitação web for recebida":
  `{"Lingote": ["https://..."], "Tarugo": ["https://...", "https://..."], "Vergalhão": ["https://..."]}`
  Sem esse segredo (ou sem destino para o processo) nada é enviado e o salvamento funciona normalmente.
- **Segurança:** o gatilho (`private.apontamento_notificar`) usa `pg_net` e um segredo interno do Vault; a função só aceita chamadas com esse segredo.
  O envio é assíncrono e nunca impede o operador de salvar.

- **Ligas do Lingote:** a produção por liga fica em `apontamentos.ligas`, uma lista `[{"liga":"P1010","t":20}]` validada pelo banco (até 30 itens, quantidade ≥ 0). As colunas antigas `l1010`, `l1020` e `l1520` não são mais usadas; os valores já gravados foram copiados para a nova lista. As ligas fixas de cada lingoteira estão em `LIGAS` (`js/config.js`).

- **Vergalhão (Properzi 3):** `cargas_v` (lista `[{"liga","resistencia","corrida","rolos"}]`, até 20 cargas; as ligas 1350 e 8176 estão em `LIGAS`, `js/config.js`), `q_rej`…`q_ret` (pernas do RM, em t) e `rol_emb`, `rol_res` (rolos enviados para embalagem e para resfriamento). Todos opcionais, com quantidades ≥ 0.
