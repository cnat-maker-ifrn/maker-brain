# Ciclo de vida dos requisitos

![alt text](image.png)

### Requisitos Funcionais

| Requisito | Descrição | Estado atual |
|:---:|---|---|
| **RF01** | O sistema deve permitir o agendamento de visitas ao laboratório. | Em piloto |
| **RF02** | O sistema deve permitir a consulta dos agendamentos de visitas. | Em piloto |
| **RF03** | O sistema deve permitir o gerenciamento dos agendamentos de visitas. | Em piloto |
| **RF04** | O sistema deve permitir o registro de solicitações de serviços. | Em piloto |
| **RF05** | O sistema deve permitir a consulta das solicitações de serviços. | Em piloto |
| **RF06** | O sistema deve permitir o gerenciamento das solicitações de serviços. | Em piloto |
| **RF07** | O sistema deve permitir a geração de relatórios com métricas do laboratório. | Em piloto |
| **RF08** | O sistema deve permitir o cadastro de solicitantes e bolsistas. | Em piloto |
| **RF09** | O sistema deve permitir o gerenciamento do cadastro de bolsistas. | Em piloto |
| **RF10** | O sistema deve possuir funcionalidade de login. | Em piloto |

### Requisitos de Qualidade (Não Funcionais)

| Requisito | Descrição | Estado atual |
|:---:|---|---|
| **RQ01** | **Eficiência de Desempenho (Comportamento temporal):** as requisições HTTP da API REST devem responder em até 1,5 segundo (≤ 1500 ms). | Em piloto |
| **RQ02** | **Eficiência de Desempenho (Capacidade):** o sistema deve suportar, no mínimo, 50 usuários simultâneos, sem degradação de desempenho ou taxa de erros HTTP 5xx igual ou superior a 1%. | Em piloto |
| **RQ03** | **Usabilidade (Facilidade de Aprendizado):** um novo solicitante deve conseguir realizar um agendamento ou uma solicitação de forma autônoma em menos de 3 minutos. | Em piloto |
| **RQ04** | **Segurança (Controle de Acesso):** o sistema deve implementar controle de acesso baseado em papéis (RBAC), protegendo 100% dos endpoints administrativos e retornando HTTP 403 para acessos não autorizados. | Em piloto |

### Restrições

| Requisito | Descrição | Estado atual |
|:---:|---|---|
| **R01** | **Tecnologia do Backend:** Python 3.14 ou superior, Django 6.0 ou superior e Django REST Framework (DRF). | Em piloto |
| **R02** | **Tecnologia do Frontend:** aplicação de página única (SPA) utilizando React 19 ou superior, Vite, React Router e Tailwind CSS 4 ou superior. | Em piloto |
| **R03** | **SGBD:** PostgreSQL 18 ou superior (utilizando `psycopg2-binary`) nos ambientes de produção e homologação. SQLite deve ser restrito ao ambiente local. | Em piloto |
| **R04** | **Formato de Troca de Dados:** comunicação HTTP REST utilizando JSON, exceto nas rotas de anexos do Maker, que devem utilizar `multipart/form-data`. | Em piloto |