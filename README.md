<div align="center">

# 🏭 Relatório de turno · Fundição

**Registre cada turno, acompanhe o ritmo da produção e exporte o relatório do dia em PDF.**<br>
Tudo em um só lugar, no computador ou no celular.

[![Abrir o sistema](https://img.shields.io/badge/ABRIR_O_SISTEMA-1d4ed8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://leoofaust.github.io/Sistema-de-apontamento-Fundicao/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white)

<br>

<img src="docs/img/painel.png" alt="Painel do dia" width="880">

</div>

---

## ✨ O que é

O sistema substitui o envio de relatórios de turno em PDF por e-mail. O **operador** registra o apontamento de cada máquina ao fim do turno; a **liderança** acompanha o ritmo, abre o detalhe de cada turno e exporta o relatório do dia pronto para imprimir.

| | |
|---|---|
| 🔧 **Processos e máquinas** | Lingote (Lingoteira 1 e 2) · Tarugo (Poço 5, 6 e 7) · Vergalhão (Properzi 3) |
| 🕐 **Turnos** | 22×06 · 06×14 · 14×22 |
| 📈 **Ritmo** | produção realizada ÷ planejada. 🟢 verde a partir de 100% · 🔴 vermelho abaixo |

## 📑 Sumário

[Primeiros passos](#-primeiros-passos) · [Enviar um relatório](#-enviar-um-relatório) · [Acompanhar](#-acompanhar-a-produção) · [Exportar PDF](#-exportar-pdf) · [No celular](#-no-celular) · [Perfis](#-perfis-e-permissões) · [Dúvidas](#-dúvidas-frequentes) · [Tecnologias](#-tecnologias)

---

## 🚀 Primeiros passos

1. Abra o endereço do sistema: **<https://leoofaust.github.io/Sistema-de-apontamento-Fundicao/>**
2. Entre com o seu e-mail e a sua senha. Se ainda não tem conta, toque em **Criar conta** com o e-mail corporativo e confirme pelo link que chega no e-mail.
3. Esqueceu a senha? Use **Esqueci minha senha**.

<div align="center">
<img src="docs/img/login.png" alt="Tela de login" width="760">
</div>

> 💡 **Quer testar sem medo?** Abrindo o arquivo `index.html` direto no computador, o sistema roda em **modo demonstração**, com dados de exemplo e três contas de teste (senha `demo123`): Operador, Usuário mestre e Gestor, que aparecem como botões embaixo do login.

O sistema pode ser **instalado como aplicativo** (veja [No celular](#-no-celular)).

---

## 📝 Enviar um relatório

Toque em **Apontar relatório** no menu. Escolha **processo**, **máquina**, **data** e **turno**; o formulário mostra os campos de cada processo. À direita, o **resumo** mostra o ritmo previsto e as **pendências** (o que ainda falta). Quando tudo estiver certo, toque em **Apontar relatório**.

- Cada máquina tem **um apontamento por turno e por dia**.
- A **produção/carga planejada é opcional**. Sem ela, o ritmo não é calculado.
- O que for obrigatório é avisado na hora, antes de enviar.

### Tarugo

<img src="docs/img/form-tarugo.png" alt="Formulário do Tarugo" width="860">

- **Cargas do turno:** quantas linhas precisar. Toque em **+ Adicionar outra carga** para abrir outra, e no **×** para remover.
- Cada carga tem **Corrida | Lote**, **Liga**, **Peças vazadas**, **OP**, **Bitola**, **Comprimento** e **Peso bruto**.
- **Liga:** digite e o sistema **sugere** as ligas da máquina, ou toque no **▾** ao lado para **escolher na lista**. Se a liga não existir, o sistema avisa *"Liga nova: será incluída na lista"* e ela **entra na lista ao enviar**, valendo para todos.
- A **carga realizada** é calculada sozinha pelo número de cargas informadas.
- **RM da mesa** (rendimento metálico da mesa): calculado sozinho a partir da **bitola** e das **peças vazadas** de cada carga: bitola 6 → peças ÷ 140; bitolas 7, 8 e 9 → peças ÷ 84; bitola 10 → peças ÷ 54. Aparece no resumo do apontamento, no detalhe do turno (com o acompanhamento diário da máquina) e no Relatório do dia, no mesmo padrão do ritmo: 🟢 100% ou mais · 🔴 abaixo. No turno ou no dia, é a soma das peças dividida pela soma das capacidades das cargas.

### Vergalhão (Properzi 3)

<img src="docs/img/form-vergalhao.png" alt="Formulário do Vergalhão" width="860">

- **Cargas:** liga, resistência, corrida e rolos, em quantas linhas precisar.
- **Pernas do RM:** as 8 pernas (Rejeição, Rolinho, Barra, Bloco, Picotado, Setup, Escória e Retrabalho) numa **linha só**. Precisa de mais? **+ Adicionar linha de pernas** abre outra linha embaixo, e o sistema **soma** cada perna.

### Lingote

- **Produção por liga:** escolha a liga na lista da máquina e informe as toneladas. Dá para incluir uma liga nova, e informar as **concessões**. A produção realizada é a soma.

### Em todos os processos

- **Limpeza dos fornos:** realizada? quantidade e observação (a observação é obrigatória se a limpeza **não** foi realizada).
- **Empilhadeira:** conforme ou irregular (observação obrigatória se irregular).
- **Ocorrências:** descreva o que aconteceu no turno.

> ✏️ **Errou algo?** O operador edita o próprio apontamento por até **24 horas**. Toda alteração fica registrada no histórico (quem, quando e o que mudou).

---

## 📊 Acompanhar a produção

### Painel do dia

Mostra quantos turnos foram **realizados**, **pendentes** e **alterados**, o ritmo médio e a grade dos últimos 3 dias. Use os filtros (data, processo, máquina e turno) para fechar o foco. No celular, os filtros ficam recolhidos para sobrar espaço.

### Relatório do dia

<img src="docs/img/relatorio-dia.png" alt="Relatório do dia" width="860">

Abaixo da grade, o resumo de cada máquina: planejado, real, ritmo por turno, cargas, pernas, fornos, empilhadeira e ocorrências. **Clique em qualquer lugar do cartão** para abrir o apontamento do turno. Onde ainda não existe apontamento, o clique abre o formulário já preenchido com a máquina e o dia (para quem pode enviar).

### Registros e detalhe

<table>
<tr>
<td width="50%"><img src="docs/img/registros.png" alt="Registros"></td>
<td width="50%"><img src="docs/img/detalhe.png" alt="Detalhe do apontamento"></td>
</tr>
<tr>
<td align="center"><b>Registros</b>: lista com ritmo e situação (o operador vê só os dele)</td>
<td align="center"><b>Detalhe</b>: dados, gráficos do turno e histórico de alterações</td>
</tr>
</table>

### Insights

<img src="docs/img/insights.png" alt="Insights" width="860">

Painel de gráficos: **planejado × realizado** por turno, ritmo por máquina, turno e processo, turnos pendentes, limpezas não realizadas e empilhadeiras irregulares. Abra pelo botão **Insights** no Painel do dia.

---

## 🖨️ Exportar PDF

No Painel do dia, toque em **Exportar PDF**. Uma janela deixa você escolher o que vai no relatório e **ver a prévia antes de exportar**:

<img src="docs/img/exportar-pdf.png" alt="Janela Exportar PDF" width="860">

1. **Dia do relatório**: use as setas ‹ › ou a data.
2. **Processo**: Todos, Lingote, Tarugo ou Vergalhão.
3. **Máquinas**: marque as que entram no PDF.
4. Confira a **prévia** (dá para aproximar com o zoom) e toque em **Exportar PDF**. Na tela de impressão, escolha **Salvar como PDF**. O nome do arquivo já vem sugerido, como `Relatorio-Fundicao-Properzi3-2026-12-15`.

**Dois modelos:** um padrão para Lingote e Tarugo (duas máquinas por página, com gráfico, ocorrências, histórico de revisões e campos de assinatura), e o do **Vergalhão / Properzi 3**, que segue o formulário oficial **FGQ-CBA-AL-VER-2289**, com as mesmas cores:

<div align="center">
<img src="docs/img/pdf-vergalhao.png" alt="PDF do Vergalhão" width="520">
</div>

---

## 📱 No celular

O sistema foi feito para funcionar bem no celular: menu na parte de baixo, filtros recolhíveis, formulários em coluna única e janela de PDF com os filtros recolhidos para a prévia ocupar a tela.

<img src="docs/img/celular.png" alt="Sistema no celular" width="900">

### Instalar como aplicativo

| Aparelho | Como instalar |
|---|---|
| **Android (Chrome)** | Toque em **Instalar app** (no topo ou na tela de login) ou em ⋮ › **Instalar app** |
| **iPhone / iPad (Safari)** | **Compartilhar** › **Adicionar à Tela de Início** |
| **Computador (Chrome ou Edge)** | Ícone de instalar na barra de endereço |

Depois de instalado, abre em tela cheia, com ícone próprio.

---

## 👥 Perfis e permissões

| Perfil | O que pode fazer |
|---|---|
| 👷 **Operador** | Enviar apontamentos; editar os **próprios** por até 24 horas; ver os próprios registros |
| 🧑‍💼 **Usuário mestre** | Tudo do operador; editar **qualquer** apontamento; definir o perfil de cada pessoa (menu **Membros**); incluir revisões do formulário |
| 📋 **Analista** | Consultar tudo; incluir revisões do formulário |
| 👀 **Gestor** | Consultar apontamentos, relatórios e indicadores |

Quem só consulta não vê o botão de novo apontamento. Contas novas nascem como **Operador** até o usuário mestre confirmar o perfil.

---

## ❓ Dúvidas frequentes

<details>
<summary><b>Já enviei e preciso corrigir. E agora?</b></summary>

Abra o apontamento (pelo Relatório do dia ou em Registros) e toque em **Editar apontamento**. Você tem 24 horas para editar o que enviou; depois disso, peça ao usuário mestre. Toda alteração fica no histórico.
</details>

<details>
<summary><b>Apareceu "Já existe apontamento desta máquina neste turno".</b></summary>

Cada máquina tem um apontamento por turno e por dia. Abra o que já existe e edite.
</details>

<details>
<summary><b>A liga que preciso não está na lista.</b></summary>

No Tarugo, digite o nome da liga no campo: o sistema avisa que é nova e a inclui na lista ao enviar. No Lingote, use a opção de incluir nova liga. Ela passa a valer para todos os operadores.
</details>

<details>
<summary><b>Por que o ritmo aparece vazio?</b></summary>

O ritmo é a produção realizada dividida pela planejada. Sem planejado informado, o sistema não calcula.
</details>

<details>
<summary><b>O PDF saiu cortado ou com cores apagadas.</b></summary>

Na tela de impressão do navegador, deixe a **escala em 100%** (ou "Padrão"), as **margens em Padrão** e ligue **Gráficos de plano de fundo** (Chrome/Edge). Assim as cores do modelo saem como na prévia.
</details>

<details>
<summary><b>Esqueci a senha.</b></summary>

Na tela de login, toque em **Esqueci minha senha** e siga o link enviado ao seu e-mail.
</details>

---

## 🧰 Tecnologias

O sistema é simples de propósito: abre em qualquer navegador, sem instalar nada e sem etapa de compilação.

| | Tecnologia | Para que serve |
|---|---|---|
| 🌐 | **HTML5, CSS3 e JavaScript** puro | Telas, estilos (tema claro e escuro) e regras, sem frameworks |
| 🗄️ | **Supabase** | Login, e-mails de confirmação e regras de acesso |
| 🐘 | **PostgreSQL** | Banco de dados, com regras e histórico de alterações |
| 🔒 | **Row Level Security** | Cada perfil só enxerga e altera o que pode, garantido pelo próprio banco |
| 📲 | **PWA** (manifest + service worker) | Instalar como aplicativo |
| 🖨️ | **CSS de impressão** (A4) | PDF idêntico ao modelo do formulário |
| 🚀 | **GitHub Pages** | Hospedagem; cada atualização é publicada automaticamente |

---

## 📚 Para saber mais

| Documento | Conteúdo |
|---|---|
| [`docs/desenvolvimento.md`](docs/desenvolvimento.md) | Guia para quem vai mexer no código: estrutura, fluxo e onde alterar cada coisa |
| [`docs/banco-de-dados.md`](docs/banco-de-dados.md) | Tabelas, permissões e segurança do banco |
| [`docs/ficha-do-projeto.md`](docs/ficha-do-projeto.md) | Ficha do projeto, escopo e pendências |
| [`SECURITY.md`](SECURITY.md) | Segurança e como avisar sobre uma falha |

<div align="center">

<sub>Fundição · Relatório de turno</sub>

</div>
