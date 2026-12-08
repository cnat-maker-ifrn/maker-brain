# Atributos

### Atributos Definidos para os Requisitos — CNAT Maker

1. **Identificação (ID):** identificador único e imutável de cada requisito (`RF01`–`RF10`, `RQ01`–`RQ04`, `R01`–`R04`).
2. **Tipo:** classificação do requisito entre **Funcional**, **Qualidade** ou **Restrição**.
3. **Estado:** estágio atual no diagrama de ciclo de vida do projeto (**Em piloto**).
4. **Versão:** versão vigente do Documento de Visão herdada pelos requisitos (**1.1**).
5. **Fonte:** origem do requisito, indicando os stakeholders ou referências técnicas associadas.
6. **Componente / Categoria:** agrupamento funcional do sistema, característica da norma **ISO/IEC 25010** ou categoria de restrição técnica definida no Documento de Visão.

### Tabela de Atributos dos Requisitos — CNAT Maker

| Requisito (ID e Resumo) | Identificação | Tipo | Estado | Versão | Fonte | Componente / Categoria |
|:---|:---:|:---:|:---:|:---:|:---|:---|
| Agendamento de visitas ao laboratório | RF01 | Funcional | Em piloto | 1.1 | Solicitantes | Visitas |
| Consulta dos agendamentos de visitas | RF02 | Funcional | Em piloto | 1.1 | Solicitantes, Bolsistas e Coordenadora | Visitas |
| Gerenciamento dos agendamentos de visitas | RF03 | Funcional | Em piloto | 1.1 | Coordenadora e Bolsistas | Visitas |
| Registro de solicitações de serviços | RF04 | Funcional | Em piloto | 1.1 | Solicitantes | Serviços |
| Consulta das solicitações de serviços | RF05 | Funcional | Em piloto | 1.1 | Solicitantes, Bolsistas e Coordenadora | Serviços |
| Gerenciamento das solicitações de serviços | RF06 | Funcional | Em piloto | 1.1 | Coordenadora e Bolsistas | Serviços |
| Geração de relatórios com métricas | RF07 | Funcional | Em piloto | 1.1 | Coordenadora | Relatórios |
| Cadastro de Solicitantes e Bolsistas | RF08 | Funcional | Em piloto | 1.1 | Coordenadora, Bolsistas e Solicitantes | Gerenciamento dos usuários |
| Gerenciamento do cadastro de bolsistas | RF09 | Funcional | Em piloto | 1.1 | Coordenadora | Gerenciamento dos usuários |
| Login no sistema | RF10 | Funcional | Em piloto | 1.1 | Todos os usuários | Gerenciamento dos usuários |
| Resposta da API REST em até 1,5s | RQ01 | Qualidade | Em piloto | 1.1 | ISO/IEC 25010 | Eficiência de Desempenho (Comportamento temporal) |
| Suporte a no mínimo 50 usuários simultâneos | RQ02 | Qualidade | Em piloto | 1.1 | ISO/IEC 25010 | Eficiência de Desempenho (Capacidade) |
| Agendamento ou solicitação autônoma em < 3 min | RQ03 | Qualidade | Em piloto | 1.1 | Solicitantes / ISO/IEC 25010 | Usabilidade (Facilidade de Aprendizado) |
| Controle de acesso baseado em papéis (RBAC) | RQ04 | Qualidade | Em piloto | 1.1 | ISO/IEC 25010 | Segurança (Controle de acesso) |
| Backend em Python 3.14+, Django 6.0+ e DRF | R01 | Restrição | Em piloto | 1.1 | Documento de Visão | Tecnologia do Backend |
| Frontend SPA em React 19+, Vite, Router e Tailwind 4+ | R02 | Restrição | Em piloto | 1.1 | Documento de Visão | Tecnologia do Frontend |
| PostgreSQL 18+ em produção/homologação | R03 | Restrição | Em piloto | 1.1 | Documento de Visão | SGBD |
| Comunicação HTTP REST em JSON (`multipart` p/ anexos) | R04 | Restrição | Em piloto | 1.1 | Documento de Visão | Formato de Troca de Dados |