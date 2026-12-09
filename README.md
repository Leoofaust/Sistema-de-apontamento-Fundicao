# Relatório de turno · Fundição (Upstream)

Aplicação web para substituir o envio de relatórios de turno em PDF por e-mail. Os operadores registram o apontamento de cada máquina e a liderança consulta, abre o detalhe e acompanha os indicadores.

Processos e máquinas: **Lingote** (Lingoteira 1 e 2), **Tarugo** (Poço 5, 6 e 7) e **Vergalhão** (Properzi 3).
Turnos: 22x06, 06x14 e 14x22. Ritmo = realizado (bruta) ÷ planejado.

## Como abrir

Dê dois cliques em `index.html`. Não precisa instalar nada nem usar servidor. Os dados são de exemplo e ficam na memória da página (ao recarregar, voltam ao padrão).

## Estrutura

```
relatorio-turno-fundicao/
├─ index.html            Estrutura da página e ordem de carregamento
├─ css/
│  ├─ tokens.css         Cores e fontes (tema claro e escuro)
│  ├─ base.css           Reset, controles, menu lateral, cabeçalho
│  ├─ components.css     Cartões, botões, tabelas, chips, campos
│  ├─ views.css          Estilos de cada página
│  ├─ auth.css           Tela de login e área do usuário
│  └─ responsive.css     Telas estreitas
├─ js/
│  ├─ config.js          Turnos, processos e máquinas
│  ├─ utils.js           Datas, formatação, escape de HTML
│  ├─ schema.js          Campos do formulário por processo
│  ├─ domain.js          Cálculo de cargas, produção e ritmo
│  ├─ data.js            Dados de exemplo (trocar pelo Supabase)
│  ├─ state.js           Estado, filtros e permissões
│  ├─ auth.js            Login, cadastro e sessão (contas de demonstração)
│  ├─ ui.js              Aviso, navegação, chip de ritmo, barra de gráfico
│  ├─ router.js          Filtros, desenho da página, troca de visão
│  ├─ views/
│  │  ├─ home.js         Painel do dia
│  │  ├─ records.js      Registros (tabela e busca)
│  │  ├─ detail.js       Detalhe com painel de gráficos
│  │  ├─ form.js         Formulário de envio e edição
│  │  ├─ report.js       Relatório do dia (modelo do PDF)
│  │  └─ stock.js        Estoque de tarugos
│  └─ main.js            Eventos e inicialização
└─ docs/
   ├─ ficha-do-projeto.md
   └─ modelo-relatorio-fundicao.pdf
```

Os scripts são carregados em sequência no `index.html`, sem módulos ES, para funcionar ao abrir o arquivo direto do disco. A ordem importa: configuração, utilitários, regras, dados, estado, interface, visões e, por fim, `main.js`.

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
