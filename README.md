# 🚗 Sistema de Gestão de Veículos

Sistema completo de CRUD de veículos desenvolvido como projeto de processo seletivo, utilizando as melhores práticas do mercado.

## 🎯 Tecnologias Utilizadas

### Backend
- **NestJS** - Framework Node.js progressivo
- **TypeORM** - ORM para TypeScript e JavaScript
- **PostgreSQL** - Banco de dados relacional
- **Redis** - Sistema de cache em memória
- **RabbitMQ** - Message broker para microserviços
- **Jest** - Framework de testes unitários

### Frontend
- **Angular 17** - Framework web moderno
- **Tailwind CSS** - Framework CSS utilitário
- **RxJS** - Programação reativa

### DevOps
- **Docker** - Containerização
- **Docker Compose** - Orquestração de containers

## 📋 Funcionalidades

✅ CRUD completo de veículos (Create, Read, Update, Delete)  
✅ Validação de dados (placa, chassi, renavam)  
✅ Cache com Redis para otimização de performance  
✅ Microserviços com RabbitMQ para processamento assíncrono  
✅ Testes unitários com Jest  
✅ Interface moderna e responsiva com Tailwind CSS  
✅ Dockerização completa da aplicação  
✅ API RESTful seguindo boas práticas  

## 🚀 Como Executar

### Pré-requisitos
- Docker
- Docker Compose

### Executando a Aplicação

1. Clone o repositório:
```bash
git clone <seu-repositorio>
cd teste_info
```

2. Inicie todos os serviços com Docker Compose:
```bash
docker-compose up --build
```

3. Acesse as aplicações:
- **Frontend**: http://localhost:4201
- **Backend API**: http://localhost:3001
- **RabbitMQ Management**: http://localhost:15673 (user/password)

### Portas Customizadas

Para evitar conflitos com serviços locais, as seguintes portas foram configuradas:

| Serviço | Porta Externa | Porta Interna |
|---------|---------------|---------------|
| PostgreSQL | 5433 | 5432 |
| Redis | 6380 | 6379 |
| RabbitMQ | 5673 | 5672 |
| RabbitMQ Management | 15673 | 15672 |
| Backend | 3001 | 3000 |
| Frontend | 4201 | 80 |

## 🧪 Executando Testes

### Testes Unitários do Backend

```bash
cd backend
npm install
npm test
```

Para ver a cobertura de testes:
```bash
npm run test:cov
```

## 📁 Estrutura do Projeto

```
teste_info/
├── backend/                    # Aplicação NestJS
│   ├── src/
│   │   ├── config/            # Configurações (DB, Redis)
│   │   ├── vehicles/          # Módulo de veículos
│   │   │   ├── dto/          # Data Transfer Objects
│   │   │   ├── entities/     # Entidades TypeORM
│   │   │   ├── vehicles.controller.ts
│   │   │   ├── vehicles.service.ts
│   │   │   └── vehicles.service.spec.ts
│   │   ├── notifications/     # Microserviço worker
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/                   # Aplicação Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/       # Interfaces TypeScript
│   │   │   ├── services/     # Serviços HTTP
│   │   │   ├── app.component.ts
│   │   │   └── app.component.html
│   │   └── styles.css        # Estilos Tailwind
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
└── docker-compose.yml          # Orquestração de containers
```

## 🔧 Arquitetura

### Backend (NestJS)

#### Entidade Vehicle
```typescript
{
  id: UUID,
  placa: string (7 caracteres),
  chassi: string (17 caracteres),
  renavam: string (11 dígitos),
  modelo: string,
  marca: string,
  ano: number
}
```

#### Endpoints REST

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | /vehicles | Lista todos os veículos |
| GET | /vehicles/:id | Busca veículo por ID |
| POST | /vehicles | Cria novo veículo |
| PATCH | /vehicles/:id | Atualiza veículo |
| DELETE | /vehicles/:id | Remove veículo |

#### Sistema de Cache

- Cache automático com Redis
- TTL de 5 minutos
- Invalidação automática em operações de escrita

#### Microserviços

Workers RabbitMQ processam eventos:
- `vehicle.created` - Veículo criado
- `vehicle.updated` - Veículo atualizado
- `vehicle.deleted` - Veículo deletado

### Frontend (Angular)

#### Características UI/UX

- ✨ Design moderno com gradientes e glassmorphism
- 🎨 Paleta de cores vibrante (roxo/rosa)
- 📱 Totalmente responsivo
- ⚡ Animações suaves e micro-interações
- 🌙 Tema escuro premium
- 🎯 Feedback visual em todas as ações

## 🎨 Design System

### Cores Principais
- **Primary**: Purple (roxo) - `from-purple-600 to-pink-600`
- **Background**: Gradient dark - `from-slate-900 via-purple-900`
- **Cards**: Glassmorphism - `bg-white/5 backdrop-blur-lg`

### Componentes
- Cards com efeito hover e elevação
- Modal responsivo para criar/editar
- Botões com gradientes e transições
- Estados de loading e empty state

## 🔒 Validações

### Backend (class-validator)
- Placa: formato brasileiro (ABC1234 ou ABC1D23)
- Chassi: 17 caracteres alfanuméricos
- Renavam: 11 dígitos numéricos
- Ano: entre 1900 e ano atual + 1
- Unicidade: placa, chassi e renavam únicos

### Frontend
- Validação de formulários
- Feedback de erros em tempo real
- Confirmação para exclusão

## 🏗️ Boas Práticas Implementadas

### Backend
- ✅ Arquitetura modular
- ✅ Dependency Injection
- ✅ DTOs para validação
- ✅ Repository Pattern
- ✅ Error handling centralizado
- ✅ Testes unitários com mocks
- ✅ Configuração por variáveis de ambiente
- ✅ Multi-stage Docker build

### Frontend
- ✅ Standalone components
- ✅ Reactive programming (RxJS)
- ✅ Type safety (TypeScript)
- ✅ Separation of concerns
- ✅ Responsive design
- ✅ Utility-first CSS (Tailwind)

## 📊 Diferenciais Implementados

🎁 **Todos os requisitos obrigatórios**  
🎁 **Todos os requisitos opcionais**  
🎁 **Todos os requisitos desejáveis**  
🎁 **Todos os bônus**  
🎁 **Extras implementados:**
- Sistema de cache com Redis
- Workers RabbitMQ para processamento assíncrono
- UI/UX premium com Tailwind CSS
- Validações robustas
- Dockerização completa
- Portas customizadas

## 🐛 Troubleshooting

### Erro de conexão com o banco
Aguarde alguns segundos após `docker-compose up` para que o PostgreSQL inicialize completamente.

### Frontend não carrega dados
Verifique se o backend está rodando em http://localhost:3001

### Porta já em uso
As portas foram configuradas para evitar conflitos (5433, 6380, 5673, 15673, 3001, 4201). Se ainda houver conflito, altere no `docker-compose.yml`.

## 📝 Licença

Este projeto foi desenvolvido para fins de avaliação técnica.

## 👨‍💻 Autor

Desenvolvido com ❤️ e ☕ para o processo seletivo.
