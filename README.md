# HospitalFlow

Sistema web full stack de gerenciamento de operações hospitalares, desenvolvido como projeto de portfólio para aplicar conceitos de engenharia de software, arquitetura de sistemas e desenvolvimento web.

## Demonstração

**Acesse:** https://hospitalflow-app.vercel.app

Clique em **Entrar como visitante** para navegar em modo somente leitura, sem cadastro. O primeiro acesso pode levar cerca de 1 minuto, porque o backend gratuito hiberna quando fica sem uso.

[![Demonstração do HospitalFlow](docs/hospitalflow-demo.gif)](docs/hospitalflow-demo.mp4)

Clique na imagem para abrir o vídeo completo (1 min 23 s). Todos os dados exibidos são fictícios.

## Funcionalidades

- Dashboard com indicadores operacionais.
- Cadastro e gerenciamento de pacientes.
- Gerenciamento de setores e leitos.
- Controle de atendimentos, internações, transferências e altas.
- Histórico de movimentações.
- Gerenciamento de ocorrências.
- Relatórios gerenciais.
- Autenticação JWT e controle de acesso por função (RBAC).

## Tecnologias utilizadas

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic
- Pytest

**Frontend**
- Angular
- TypeScript
- PrimeNG
- Tailwind CSS
- Chart.js

**Banco de dados**
- PostgreSQL

**Infraestrutura**
- Docker
- Docker Compose
- Nginx
- Git e GitHub

## Arquitetura

O HospitalFlow utiliza uma arquitetura em camadas, com separação entre rotas, serviços, schemas e models no backend.

O frontend comunica-se com a API REST por meio do Nginx, enquanto o PostgreSQL utiliza um volume persistente para armazenamento dos dados.

## Execução local com Docker

1. Clone o repositório.
2. Configure os arquivos de ambiente utilizando os modelos disponíveis.
3. Crie o volume hospitalflow_pg18_data.
4. Inicie os serviços com docker compose up -d --build.
5. Execute as migrações do Alembic.
6. Configure o primeiro usuário administrador.

**Frontend:** http://localhost:8080

**Documentação da API:** http://localhost:8001/docs

## Testes automatizados

**Backend** (precisa de Python 3.14 e de um PostgreSQL instalado na máquina)

1. Entre na pasta `backend`, crie o ambiente virtual com `python -m venv venv` e ative com `venv\Scripts\activate` (no Linux ou macOS, `source venv/bin/activate`).
2. Instale as dependências com `pip install -r requirements-dev.txt`.
3. Copie o `.env.example` para `.env` e preencha com o usuário e a senha do seu PostgreSQL.
4. Crie um banco vazio chamado `hospitalflow_test`. As tabelas são criadas sozinhas e cada teste desfaz o que gravou.
5. Rode `python -m pytest`.

**Frontend** (precisa do Node.js)

1. Entre na pasta `frontend` e instale as dependências com `npm install`.
2. Rode `npm test -- --watch=false`.

## Status do projeto

MVP em evolução contínua, com foco em boas práticas de desenvolvimento, segurança, testes automatizados e infraestrutura.

Projeto educacional e de portfólio, destinado exclusivamente à utilização de dados fictícios.