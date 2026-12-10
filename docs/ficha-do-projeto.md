# Ficha de Projeto — Relatório de Turno Fundição

**Área:** Fundição / PCP  
**Categoria:** Digitalização de Processos e Automação  
**Status:** Proposta inicial  
**Responsável:** Leonardo Faustino

---
## 1. Objetivo do Projeto

Desenvolver uma aplicação web para substituir o modelo atual de apontamentos de turno realizados via e-mail, centralizando as informações em uma única plataforma.

A solução permitirá que os operadores registrem as informações de seus respectivos turnos, possibilitando a consulta, edição controlada e acompanhamento dos apontamentos por meio de dashboards.

O objetivo é melhorar a organização, a rastreabilidade e a disponibilidade das informações operacionais da Fundição.

## 2. Análise de Requisitos

### 2.1. Funcionalidades principais

- **Registro de apontamentos:** permitir que os operadores realizem os apontamentos de turno diretamente pela aplicação.
    
- **Edição controlada:** permitir que o operador edite seus próprios apontamentos dentro de um período previamente definido.
    
- **Usuário mestre:** disponibilizar um perfil administrativo com permissão para editar qualquer apontamento, independentemente de quem o realizou ou quando foi registrado.
    
- **Visualização em dashboard:** disponibilizar indicadores e informações consolidadas dos apontamentos realizados.
    
- **Consulta de registros:** permitir a visualização de todos os apontamentos registrados na plataforma.
    
- **Visualização detalhada:** ao selecionar um apontamento no dashboard, exibir seu formulário completo em um painel lateral, permitindo consultar todas as informações registradas.
    
- **Histórico de alterações:** registrar quem realizou cada alteração, quando ocorreu e quais informações foram modificadas.
    

### 2.2. Perfis de acesso

|Perfil|Permissões|
|---|---|
|Operador|Criar e editar seus próprios apontamentos dentro do prazo permitido.|
|Usuário mestre|Consultar e editar qualquer apontamento.|
|Gestor / Consulta|Visualizar apontamentos e indicadores.|

## 3. Estrutura Visual e Experiência do Usuário

A aplicação deverá possuir uma interface intuitiva, com foco na facilidade de utilização pelos operadores e na agilidade de consulta pela liderança.

**Layout proposto:**

- Dashboard principal com indicadores e filtros.
    
- Listagem de todos os apontamentos realizados.
    
- Painel lateral expansível para visualização do formulário completo.
    
- Identificação do responsável, data, turno e horário do registro.
    
- Indicadores de apontamentos pendentes, realizados e alterados.
    

## 4. Tecnologias Previstas

|Tecnologia|Aplicação|
|---|---|
|React / TypeScript|Desenvolvimento da interface web.|
|Supabase|Backend, autenticação e banco de dados PostgreSQL.|
|SQL|Estruturação e gerenciamento dos dados.|
|Power BI|Desenvolvimento de dashboards gerenciais e analíticos.|
|Microsoft Fabric / Databricks|Possível integração com o ambiente corporativo de dados.|

_As tecnologias estão sujeitas à validação da infraestrutura e das políticas de TI da empresa._

## 5. Custos do Projeto

O principal custo inicialmente identificado está relacionado à hospedagem e à infraestrutura necessária para manter a aplicação disponível.

|Item|Custo previsto|
|---|---|
|Desenvolvimento|Interno / A definir|
|Banco de dados|Possível custo de hospedagem do Supabase|
|Hospedagem da aplicação|A definir|
|Domínio|A verificar disponibilidade de domínio corporativo|
|Integração com Power BI|A avaliar conforme licenciamento e infraestrutura existente|
|Manutenção|Interna / A definir|

**Observação:** priorizar a utilização de recursos e infraestrutura corporativa já disponíveis, evitando custos adicionais desnecessários.

## 6. Benefícios Esperados

- Substituição dos apontamentos realizados via e-mail.
    
- Centralização das informações operacionais.
    
- Redução de atividades manuais e retrabalho.
    
- Maior rastreabilidade dos registros.
    
- Padronização dos apontamentos de turno.
    
- Facilidade de consulta e recuperação de informações históricas.
    
- Maior agilidade na identificação de ocorrências operacionais.
    
- Disponibilização de informações para análises e indicadores gerenciais.
    

## 7. Etapas de Desenvolvimento

1. Levantamento e validação dos requisitos com os usuários.
    
2. Definição da estrutura do banco de dados.
    
3. Desenvolvimento da interface e dos formulários de apontamento.
    
4. Implementação dos perfis de acesso e regras de edição.
    
5. Desenvolvimento do dashboard e da consulta detalhada.
    
6. Integração com Power BI.
    
7. Testes e validação com usuários da Fundição.
    
8. Implantação e disponibilização em produção.
    

## 8. Critérios de Sucesso

- Substituição efetiva do modelo de apontamentos via e-mail.
    
- Centralização dos registros em uma única plataforma.
    
- Garantia de integridade e rastreabilidade das informações.
    
- Facilidade de utilização pelos operadores.
    
- Disponibilidade dos dados para acompanhamento gerencial.
    
- Redução do tempo necessário para consultar e consolidar os apontamentos.
    

## 9. Pontos Pendentes de Definição

- Prazo permitido para edição dos apontamentos pelos operadores.
    
- Campos obrigatórios do formulário de turno.
    
- Necessidade de aprovação dos registros pela liderança.
    
- Definição dos indicadores que estarão disponíveis no dashboard.
    
- Quantidade estimada de usuários simultâneos.
    
- Validação da hospedagem e infraestrutura junto à TI.
    
- Definição da periodicidade de atualização dos dados no Power BI.
    

---

**Resultado esperado:** disponibilizar uma plataforma centralizada para gestão dos relatórios de turno da Fundição, substituindo o processo atual via e-mail por um fluxo digital, rastreável e integrado à estrutura de Business Intelligence da empresa.