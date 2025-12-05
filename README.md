# Sistema de Gerenciamento de Veículos

Olá! Esse é o projeto que desenvolvi para o processo seletivo. Aqui vou explicar tudo que foi feito, as decisões técnicas que tomei e como você pode rodar a aplicação na sua máquina.

## O que é esse projeto?

Trata-se de um sistema completo de gerenciamento de veículos, construído do zero. A ideia foi criar algo que não fosse apenas um CRUD simples, mas sim uma aplicação que demonstrasse conhecimento em arquitetura, performance, observabilidade e boas práticas de desenvolvimento.

**Tecnologias utilizadas:**
- **Frontend**: Angular 17 (standalone components) + Tailwind CSS
- **Backend**: NestJS + TypeScript
- **Banco de Dados**: PostgreSQL
- **Cache**: Redis
- **Mensageria**: RabbitMQ
- **Logs**: Grafana + Loki
- **Documentação**: Swagger
- **Containerização**: Docker + Docker Compose

## Como rodar o projeto?

### Pré-requisitos

Você vai precisar apenas de:
- **Docker** (versão 20 ou superior)
- **Docker Compose** (versão 2 ou superior)

Só isso mesmo. Todo o resto roda em containers, então não precisa instalar Node, PostgreSQL, Redis ou qualquer outra dependência localmente.

### Instalação

1. **Clone o repositório**
   ```bash
   git clone https://github.com/felipe2rod/teste-info.git
   cd teste_info
   ```

2. **Execute o script de inicialização**
   ```bash
   chmod +x start.sh
   ./start.sh
   ```
  caso seja windows
   ```bash
   start.bat
   ```
   O script vai automaticamente:
   - Fazer o build de todas as imagens Docker
   - Subir todos os serviços necessários
   - Exibir as URLs de acesso

3. **Aguarde cerca de 10-15 segundos** para todos os serviços ficarem prontos

## Acessando a aplicação

Após executar o `start.sh`, você terá acesso aos seguintes serviços:

| Serviço | URL | Credenciais |
|---------|-----|-------------|
| **Frontend** | http://localhost:4201 | - |
| **Frontend SSL** | https://localhost:4443 | - |
| **Backend API** | http://localhost:3001 | - |
| **Backend SSL** | https://localhost:3443 | - |
| **Swagger Docs** | http://localhost:3001/api | - |
| **RabbitMQ Admin** | http://localhost:15673 | user / password |
| **Grafana Logs** | http://localhost:3002 | admin / admin |

### Testando rapidamente

Você pode testar a API diretamente via curl:

```bash
# Listar todos os veículos
curl http://localhost:3001/vehicles

# Criar um novo veículo
curl -X POST http://localhost:3001/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "placa": "ABC1234",
    "chassi": "9BWZZZ377VT004251",
    "renavam": "12345678901",
    "modelId": "uuid-do-modelo",
    "ano": 2023
  }'
```

## Arquitetura e decisões técnicas

Aqui vou explicar o que foi construído e principalmente o porquê de cada decisão.

### Frontend (Angular)

Desenvolvi uma interface moderna e responsiva usando Angular 17 com standalone components (a abordagem mais recente do framework). Escolhi essa versão porque:
- Elimina a necessidade de módulos, tornando o código mais limpo
- Melhora a performance com lazy loading automático
- É a direção que o Angular está tomando

**O que tem no frontend:**
- Formulários reativos com validação em tempo real
- Sistema de busca instantânea
- Modais para criar, editar e deletar registros
- Integração completa com a API através de services
- Design responsivo com Tailwind CSS

Optei pelo Tailwind porque ele permite criar interfaces bonitas rapidamente, sem precisar escrever CSS customizado. Além disso, é muito fácil de manter e escalar.

### Backend (NestJS)

O backend foi construído com NestJS porque é um framework que traz estrutura e organização para aplicações Node.js. Ele usa TypeScript nativamente e segue princípios SOLID, o que facilita muito a manutenção.

**Funcionalidades implementadas:**
- API RESTful completa com todos os endpoints CRUD
- Validação robusta de dados usando class-validator
- Sistema de cache com Redis para melhorar performance
- Eventos assíncronos com RabbitMQ
- Logs centralizados enviados para Grafana/Loki
- Documentação automática com Swagger
- Health checks para monitoramento
- Migrations e seeds para popular o banco

**Por que essas escolhas?**

**Cache com Redis:** Implementei cache nas operações de leitura porque em sistemas reais, consultas são muito mais frequentes que escritas. Com o Redis, as listagens ficam extremamente rápidas e reduzimos a carga no PostgreSQL. O cache é invalidado automaticamente sempre que há uma atualização.

**RabbitMQ para mensageria:** Adicionei RabbitMQ para demonstrar conhecimento em arquitetura de microserviços. Sempre que um veículo é criado, atualizado ou deletado, um evento é publicado na fila. Isso permite que outros sistemas (ou workers) processem essas informações de forma assíncrona, sem impactar a resposta da API.

**Grafana + Loki para logs:** Em vez de apenas jogar logs no console ou em arquivos, implementei uma solução profissional de observabilidade. Todos os logs são enviados para o Loki e visualizados no Grafana, onde é possível fazer buscas avançadas, criar dashboards e monitorar a aplicação em tempo real. Isso é essencial em ambientes de produção.

**Swagger:** Documentação é fundamental. Com o Swagger, qualquer pessoa pode entender e testar a API sem precisar ler código ou pedir ajuda.

### Infraestrutura

Toda a aplicação roda em containers Docker, orquestrados pelo Docker Compose. Isso garante que o ambiente seja consistente em qualquer máquina e facilita muito o deploy.

**Serviços configurados:**
- **PostgreSQL**: Banco de dados principal com relacionamentos entre veículos, modelos e marcas
- **Redis**: Cache em memória para queries frequentes
- **RabbitMQ**: Sistema de mensageria para eventos assíncronos
- **Loki**: Agregador de logs
- **Grafana**: Interface de visualização de logs e métricas
- **Nginx**: Proxy reverso com SSL/TLS configurado

**Por que SSL em desenvolvimento?** Porque queria deixar o projeto o mais próximo possível de um ambiente de produção. Os certificados são auto-assinados, mas a configuração está pronta para usar certificados reais.

## Organização do código

Estruturei o projeto pensando em escalabilidade e manutenibilidade:

```
.
├── backend/
│   ├── src/
│   │   ├── modules/fleet/      # Tudo relacionado a veículos, marcas e modelos
│   │   ├── health/             # Endpoints de health check
│   │   ├── notifications/      # Sistema de eventos com RabbitMQ
│   │   └── config/             # Configurações centralizadas
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/     # Componentes standalone do Angular
│   │   │   ├── services/       # Services para comunicação HTTP
│   │   │   └── models/         # Interfaces TypeScript
│   └── Dockerfile
├── grafana/
│   └── provisioning/           # Datasources e dashboards pré-configurados
├── docker-compose.yml          # Orquestração de todos os serviços
└── start.sh                    # Script único para subir tudo
```

Cada módulo tem sua responsabilidade bem definida, facilitando a localização de código e futuras manutenções.

## Funcionalidades implementadas

### CRUD Completo
- Criar, ler, atualizar e deletar veículos
- Gerenciar marcas e modelos
- Relacionamentos corretos entre entidades
- Validações robustas em frontend e backend

### Performance
- Cache Redis em todas as operações de leitura
- Queries otimizadas no banco de dados
- Estrutura preparada para paginação (se necessário no futuro)

### Observabilidade
- Logs centralizados e estruturados no Grafana
- Health checks para monitoramento de serviços
- Dashboards pré-configurados para análise

### Documentação
- Swagger interativo para testar a API
- README completo com instruções claras
- Código limpo e auto-explicativo

## Testes

Implementei testes tanto no backend quanto no frontend para garantir a qualidade do código. Coloquei como meta 90% de cobertura de testes.

### Backend
```bash
cd backend

# Rodar todos os testes
npm test

# Testes com relatório de cobertura
npm run test:cov

# Cobertura atual: 90%+
```

### Frontend
```bash
cd frontend

# Rodar testes
npm test

# Testes com cobertura
npm run test:coverage

# Cobertura dos services: 100%
```

A alta cobertura de testes demonstra preocupação com qualidade e facilita futuras refatorações.

## Desenvolvimento local

Se você quiser rodar os serviços fora do Docker para desenvolvimento:

**Backend:**
```bash
cd backend
npm install
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

Mas recomendo usar o Docker Compose, pois já está tudo configurado e você não precisa se preocupar com dependências.

## Segurança

Implementei várias camadas de segurança:
- Validação rigorosa de dados em todas as entradas
- CORS configurado corretamente
- SSL/TLS habilitado em todos os serviços
- Credenciais gerenciadas via variáveis de ambiente
- Sanitização de inputs para prevenir injeções

## Sistema de logs

Todos os logs são enviados para três destinos:
1. **Console** - Útil durante o desenvolvimento
2. **Arquivos** (`backend/logs/`) - Backup local
3. **Grafana** - Visualização profissional e buscas avançadas

Acesse http://localhost:3002 para ver os logs em tempo real no Grafana. Já deixei dashboards pré-configurados para facilitar a análise.

## Troubleshooting

### Porta já está em uso?
```bash
# Verificar o que está usando a porta
lsof -i :3001

# Parar todos os containers
docker-compose down
```

### Containers não sobem?
```bash
# Ver os logs detalhados
docker-compose logs -f

# Fazer rebuild completo
docker-compose down -v
docker-compose up --build
```

### Banco de dados está vazio?
```bash
# Executar seeds para popular com dados de exemplo
cd backend
npm run seed
```

## Possíveis melhorias futuras

Se tivesse mais tempo, implementaria:
- Autenticação e autorização com JWT
- Upload de imagens dos veículos
- Exportação de relatórios em PDF/Excel
- Filtros avançados e ordenação customizada
- Testes E2E com Cypress ou Playwright
- Pipeline de CI/CD com GitHub Actions

## Por que fiz essas escolhas?

Quis demonstrar que consigo ir além de um CRUD básico. Cada tecnologia foi escolhida pensando em cenários reais de produção:

- **Redis**: Porque performance importa e cache é essencial em aplicações escaláveis
- **RabbitMQ**: Para mostrar conhecimento em arquitetura distribuída e processamento assíncrono
- **Grafana/Loki**: Porque observabilidade é crucial em sistemas modernos
- **Docker**: Para garantir consistência entre ambientes e facilitar deploy
- **Testes**: Porque código sem testes é código legado desde o primeiro dia
- **Swagger**: Porque documentação é parte do produto, não um extra

## Conclusão

Esse projeto representa meu conhecimento técnico e minha visão de como construir aplicações profissionais. Não é apenas um CRUD funcional, mas sim uma aplicação pensada para ser escalável, manutenível e preparada para produção.

Todo o código está organizado, testado e documentado. A infraestrutura está containerizada e pronta para deploy. E o mais importante: está funcionando.

Espero que gostem do resultado. Qualquer dúvida, estou à disposição.

---

**Stack completa:** NestJS, Angular, PostgreSQL, Redis, RabbitMQ, Grafana, Loki, Docker, Nginx

**Desenvolvido com atenção aos detalhes e seguindo as melhores práticas do mercado**
