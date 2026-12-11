# Segurança

## O que é público no repositório (de propósito)
- `js/supabase-config.js` tem a **chave publicável** (`sb_publishable_…`) e a URL do projeto. Elas aparecem no navegador de qualquer forma. Quem protege os dados é o banco (RLS) e o login.
- As contas de demonstração (`*@demo.com`, senha `demo123`) só existem no modo demonstração, em memória. Não existem no banco.

## O que nunca deve entrar no repositório
- Chave `service_role` / `secret`, senhas, tokens, endereços de webhook do Teams (`TEAMS_DESTINOS`). Segredos ficam em **Supabase → Edge Functions → Secrets**.
- Se algo assim for enviado por engano: troque o segredo no Supabase **primeiro**, depois remova do código. Apagar o commit não basta.

## Camadas de proteção
- **Banco:** RLS ligado em todas as tabelas; visitante sem login não lê nem grava nada; operador só edita o próprio apontamento em até 24 h; papéis conferidos no banco (`private.papel_atual()`).
- **Cadastro:** só e-mails de domínios autorizados (`dominios_permitidos`), com confirmação por e-mail.
- **Navegador:** política de segurança de conteúdo (CSP) no `index.html`; textos digitados passam por `esc()` antes de entrar na tela.
- **Aplicativo (PWA):** o service worker só guarda arquivos do próprio site, nunca respostas do banco.

## Conferir de tempos em tempos
- Supabase → Advisors → Security (sem alertas críticos).
- Supabase → Authentication → Users (só pessoas esperadas) e papéis em `perfis`.
- GitHub → Settings → Collaborators (só quem precisa) e Security (alertas de segredo).

## Como avisar sobre uma falha
Não abra uma issue pública. Use **Security → Report a vulnerability** neste repositório ou avise diretamente o responsável pelo sistema.
