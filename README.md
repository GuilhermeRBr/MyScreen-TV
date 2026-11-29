<div align="center">

<h1 align="center">MyScreen TV — Catálogo de Séries e Filmes</h1>

<p align="center">
  <strong>MyScreen TV é uma plataforma open-source para catalogação e acompanhamento de séries e filmes, desenvolvida para quem quer organizar o que assiste com Next.js, NestJS, TypeScript e PostgreSQL.</strong>
</p>

<p align="center">
  <a href="#"><img alt="License" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <a href="#"><img alt="GitHub repo size" src="https://img.shields.io/github/repo-size/GuilhermeRBr/myscreen-tv?color=green"></a>
  <a href="#"><img alt="Last Commit" src="https://img.shields.io/github/last-commit/GuilhermeRBr/myscreen-tv?color=purple"></a>
</p>

<br />

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,ts,nestjs,prisma,postgres,docker" alt="Tech Stack Icons" />
</p>

</div>

---

## Sobre o projeto

O **MyScreen TV** é uma aplicação web para **acompanhamento de séries e filmes**, com foco em progresso por temporada, estatísticas de perfil e calendário de lançamentos.

> Este projeto foi **inspirado no [TV Time](https://www.tvtime.com)**, aplicativo pioneiro no acompanhamento de séries e filmes que ajudou a definir a categoria. O MyScreen TV é uma recriação open-source com stack moderna, desenvolvida para fins de aprendizado e portfólio.

> Desenvolvido para quem quer ter controle total sobre o que assiste, com uma experiência visual moderna e dados em tempo real via TMDB.

Funcionalidades:

- Seguir séries e filmes e marcar episódios como assistidos
- Progresso por temporada com barra visual (X/Y episódios)
- "Continuar assistindo" — próximo episódio não assistido
- "Em breve" — calendário de lançamentos das séries que você acompanha
- Listas customizadas (Revendo, Assistir a seguir, etc.)
- Perfil com estatísticas: tempo assistido, episódios, filmes
- Explorar: feed de tendências e descobrir conteúdo novo
- Autenticação segura com JWT em cookies HttpOnly
- Dados de séries e filmes via TMDB API

---

## Tecnologias utilizadas

| Tecnologia | Descrição |
|------------|-----------|
| ![Next.js](https://img.shields.io/badge/-Next.js-000?style=flat&logo=next.js&logoColor=white) | Frontend com App Router |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white) | Tipagem estática em todo o projeto |
| ![NestJS](https://img.shields.io/badge/-NestJS-E0234E?style=flat&logo=nestjs&logoColor=white) | Backend modular e escalável |
| ![Prisma](https://img.shields.io/badge/-Prisma-2D3748?style=flat&logo=prisma&logoColor=white) | ORM type-safe para PostgreSQL |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white) | Banco de dados relacional |
| ![Redis](https://img.shields.io/badge/-Redis-DC382D?style=flat&logo=redis&logoColor=white) | Armazenamento de filas (BullMQ) |
| ![Docker](https://img.shields.io/badge/-Docker-2496ED?style=flat&logo=docker&logoColor=white) | Ambiente de desenvolvimento local |

---

## Como rodar o projeto

### Pré-requisitos

- [Node.js 20+](https://nodejs.org)
- [Yarn](https://yarnpkg.com)
- [Docker](https://www.docker.com)
- Chave da [TMDB API](https://www.themoviedb.org/settings/api) (gratuita)

### 1. Banco de dados e Redis

```bash
# Na raiz do projeto
cp docker-compose.override.yml.example docker-compose.override.yml

# Edite docker-compose.override.yml com suas senhas locais e suba os serviços
docker compose up -d
```

O Docker Compose sobe:

- **PostgreSQL 16** na porta `5432`
- **Redis 7** na porta `6379` com persistência AOF e política `noeviction`

### 2. Backend

```bash
cd backend

# Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, TMDB_API_KEY e REDIS_PASSWORD

# Instale as dependências
yarn install

# Crie as tabelas no banco
yarn prisma migrate dev --name init

# Inicie o servidor (backend + workers de fila integrados)
yarn start:dev
```

> Backend disponível em `http://localhost:3001`

### 3. Frontend

```bash
cd frontend

# Configure as variáveis de ambiente
cp .env.example .env.local

# Instale as dependências
yarn install

# Inicie o servidor
yarn dev
```

> Frontend disponível em `http://localhost:3000`

> **Atenção:** A `TMDB_API_KEY` no `backend/.env` é obrigatória para busca de séries e filmes.

---

## Configuração de e-mail (Gmail SMTP)

O envio de e-mails utiliza o Gmail SMTP via Nodemailer. As credenciais são lidas exclusivamente
pelas variáveis de ambiente — nenhuma senha é armazenada no código.

### Variáveis necessárias

```bash
# backend/.env
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=seu-email@gmail.com
MAIL_PASSWORD=sua-senha-de-aplicativo
MAIL_FROM="MyScreen TV <seu-email@gmail.com>"
```

### Como gerar uma senha de aplicativo no Google

A senha de aplicativo é necessária porque o Google bloqueia acesso SMTP com a senha comum
da conta quando a verificação em duas etapas está ativa.

1. Acesse [myaccount.google.com](https://myaccount.google.com).
2. Vá em **Segurança** > **Verificação em duas etapas** e certifique-se de que está ativada.
3. Na mesma página de Segurança, procure por **Senhas de app**.
4. Selecione **Outro (nome personalizado)**, digite `MyScreen TV` e clique em **Gerar**.
5. Copie a senha de 16 caracteres gerada e use como valor de `MAIL_PASSWORD`.

> A senha de aplicativo é exibida apenas uma vez. Guarde-a em local seguro.

### Comportamento em desenvolvimento

Quando `NODE_ENV=development`, o `EmailService` **não realiza o envio** e apenas imprime o link
de recuperação no console do backend. Isso dispensa configurar credenciais de e-mail durante o desenvolvimento local.

### Como testar o envio de e-mails

Para testar com envio real em ambiente local:

1. Configure as variáveis `MAIL_*` no `backend/.env` com suas credenciais do Gmail.
2. Defina `NODE_ENV=production` ou `staging` no `.env`.
3. Certifique-se de que `ENABLE_WORKERS=true` para o worker de fila processar os jobs.
4. Chame o endpoint `POST /auth/forgot-password` com um e-mail cadastrado.
5. O e-mail de recuperação será enviado em background pelo worker.

---

## Filas assíncronas (BullMQ + Redis)

O backend usa BullMQ para processar tarefas demoradas sem bloquear a API.

### Caso de uso atual: envio de e-mails

O endpoint `POST /auth/forgot-password` responde imediatamente após enfileirar o job. O worker consome o job em background e envia o e-mail via Gmail SMTP.

Fluxo:

1. Endpoint recebe a solicitação e valida o DTO
2. `AuthService` gera o token, persiste o hash no banco e chama `EmailQueueService.enqueuePasswordReset`
3. A API retorna `200 OK` sem aguardar o envio
4. `EmailProcessor` consome o job, monta o link e chama `EmailService.sendPasswordResetEmail`
5. Em caso de falha recuperável, o BullMQ reprocessa com backoff exponencial (3 tentativas: 5 s, 10 s, 20 s)
6. Falhas definitivas ficam retidas no Redis por 7 dias para diagnóstico

### Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `REDIS_HOST` | Sim | Endereço do Redis |
| `REDIS_PORT` | Sim | Porta (padrão `6379`) |
| `REDIS_PASSWORD` | Não | Senha do Redis (obrigatória em produção) |
| `REDIS_USERNAME` | Não | Usuário ACL do Redis |
| `REDIS_DB` | Não | Número do banco (padrão `0`) |
| `REDIS_TLS` | Não | `true` para habilitar TLS (obrigatório em produção) |
| `EMAIL_QUEUE_CONCURRENCY` | Não | Jobs em paralelo por instância (padrão `5`) |
| `ENABLE_BULL_BOARD` | Não | `true` para habilitar o painel de filas |
| `BULL_BOARD_USER` | Condicional | Usuário do painel (obrigatório quando `ENABLE_BULL_BOARD=true`) |
| `BULL_BOARD_PASSWORD` | Condicional | Senha do painel (obrigatório quando `ENABLE_BULL_BOARD=true`) |

### Bull Board (painel de inspeção)

O painel é desabilitado por padrão. Para habilitar em desenvolvimento:

```bash
# backend/.env
ENABLE_BULL_BOARD=true
BULL_BOARD_USER=admin
BULL_BOARD_PASSWORD=senha_segura
```

> Painel disponível em `http://localhost:3001/queues` após reiniciar o servidor.
> **Nunca habilite sem credenciais configuradas.** O backend rejeita a configuração incompleta.

### Escalabilidade horizontal

Os workers rodam no mesmo processo NestJS. Para escalar:

1. Aumente `EMAIL_QUEUE_CONCURRENCY` para processar mais jobs por instância.
2. Suba múltiplas instâncias do backend apontando para o mesmo Redis — o BullMQ distribui os jobs automaticamente entre os workers.
3. Respeite os limites de envio da sua conta Gmail ao configurar a concorrência (recomendado: `EMAIL_QUEUE_CONCURRENCY=2` ou `3` para evitar bloqueios do Google).

### Comportamento durante indisponibilidade do Redis

- Se o Redis ficar indisponível, a API continua operando, mas o enfileiramento falha.
- O `AuthService` propaga o erro para o controller, que retorna `500` ao cliente.
- Quando o Redis voltar, o worker retoma o processamento dos jobs já enfileirados.
- Jobs pendentes sobrevivem a reinicializações do Redis graças à persistência AOF.

---

## Estrutura de pastas

```
myscreen-tv/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── auth/
│       ├── users/
│       ├── shows/
│       ├── movies/
│       ├── watch/
│       ├── lists/
│       ├── feed/
│       ├── tmdb/
│       ├── prisma/
│       └── common/
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── (tabs)/
│       │   │   ├── series/
│       │   │   ├── filmes/
│       │   │   ├── explorar/
│       │   │   └── perfil/
│       │   └── show/[id]/
│       │       ├── sobre/
│       │       └── episodios/
│       ├── components/
│       │   ├── BottomNav/
│       │   ├── PosterCard/
│       │   └── icons/
│       ├── lib/
│       └── styles/
├── docker-compose.yml
└── README.md
```

---

## Colaboradores

<table align="center">
  <tr>
    <td align="center">
      <img src="https://github.com/GuilhermeRBr.png" width="100px;" alt="Guilherme Rebouças"/><br />
      <sub><b>Guilherme Rebouças</b></sub><br />
      <a href="https://github.com/GuilhermeRBr" target="_blank">@GuilhermeRBr</a>
    </td>
  </tr>
</table>

---

## Atribuição de dados

Este produto usa a API do TMDB, mas não é endossado ou certificado pelo TMDB.

---

## Licença

Este projeto está licenciado sob a [MIT License](LICENSE).
