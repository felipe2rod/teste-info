# Grafana Logging - Guia de Uso

## Visão Geral

O sistema agora possui logging centralizado usando Grafana + Loki. Todos os logs do backend são enviados automaticamente para o Loki e podem ser visualizados no Grafana.

## Arquitetura

```
Backend (NestJS + Winston) → Loki (Agregação) → Grafana (Visualização)
                          ↗
Promtail (Coleta de arquivos)
```

## Serviços Adicionados

### Loki
- **Porta**: 3100
- **Função**: Agregação e armazenamento de logs
- **URL**: http://localhost:3100

### Grafana
- **Porta**: 3002
- **Função**: Visualização de logs e dashboards
- **URL**: http://localhost:3002
- **Credenciais**: 
  - Usuário: `admin`
  - Senha: `admin`

### Promtail
- **Porta**: 9080
- **Função**: Coleta logs de arquivos (`backend/logs/*.log`)

## Como Usar

### 1. Iniciar os Serviços

```bash
docker-compose up -d
```

Isso iniciará todos os serviços incluindo Loki, Grafana e Promtail.

### 2. Acessar o Grafana

1. Abra o navegador em: http://localhost:3002
2. Faça login com:
   - Usuário: `admin`
   - Senha: `admin`
3. (Opcional) Altere a senha no primeiro acesso

### 3. Visualizar Logs

#### Dashboard Pré-configurado

1. No menu lateral, clique em **Dashboards**
2. Selecione **Vehicle Backend Logs**
3. Você verá:
   - **All Backend Logs**: Todos os logs em tempo real
   - **Log Volume**: Gráfico de volume de logs por minuto
   - **Error Logs**: Apenas logs de erro

#### Explore (Queries Customizadas)

1. No menu lateral, clique em **Explore**
2. Selecione **Loki** como datasource
3. Use queries LogQL:

**Exemplos de Queries:**

```logql
# Todos os logs
{app="vehicle-backend"}

# Apenas erros
{app="vehicle-backend"} |= "error"

# Logs de um serviço específico
{app="vehicle-backend"} |= "VehiclesService"

# Logs contendo "created"
{app="vehicle-backend"} |= "created"

# Logs das últimas 5 minutos
{app="vehicle-backend"} [5m]

# Contagem de logs por minuto
sum(count_over_time({app="vehicle-backend"} [1m]))
```

## Fontes de Logs

O backend envia logs para 3 destinos:

1. **Console** (colorizado) - Para desenvolvimento
2. **Arquivos** (`logs/combined.log`, `logs/error.log`) - Para backup
3. **Loki** (via winston-loki) - Para visualização no Grafana

## Configuração

### Variáveis de Ambiente

No `docker-compose.yml`, o backend tem:

```yaml
LOKI_HOST: http://loki:3100
```

### Winston Transport

Em `app.module.ts`, o Winston está configurado com:

```typescript
new LokiTransport({
  host: process.env.LOKI_HOST || 'http://localhost:3100',
  labels: {
    app: 'vehicle-backend',
    environment: process.env.NODE_ENV || 'development',
  },
  json: true,
  format: winston.format.json(),
})
```

## Troubleshooting

### Logs não aparecem no Grafana

1. Verifique se o Loki está rodando:
   ```bash
   curl http://localhost:3100/ready
   ```
   Deve retornar: `ready`

2. Verifique se o backend está enviando logs:
   ```bash
   docker logs vehicle_backend
   ```

3. Verifique conexão do Grafana com Loki:
   - Vá em **Configuration → Data Sources**
   - Clique em **Loki**
   - Clique em **Test** (deve mostrar "Data source is working")

### Container Loki não inicia

```bash
# Ver logs do Loki
docker logs vehicle_loki

# Reiniciar o Loki
docker-compose restart loki
```

### Dashboard não carrega

1. Verifique se os arquivos de provisioning existem:
   ```bash
   ls -la grafana/provisioning/datasources/
   ls -la grafana/provisioning/dashboards/
   ```

2. Reinicie o Grafana:
   ```bash
   docker-compose restart grafana
   ```

## Queries Úteis

### Monitoramento

```logql
# Taxa de erros por minuto
sum(rate({app="vehicle-backend"} |= "error" [1m]))

# Logs por nível
sum by (level) (count_over_time({app="vehicle-backend"} [5m]))

# Logs de criação de veículos
{app="vehicle-backend"} |= "Vehicle created"

# Logs de RabbitMQ
{app="vehicle-backend"} |= "vehicle.created"
```

### Debugging

```logql
# Stack traces
{app="vehicle-backend"} |= "stack"

# Logs de um ID específico
{app="vehicle-backend"} |= "123e4567"

# Logs com contexto específico
{app="vehicle-backend"} | json | context="VehiclesService"
```

## Retenção de Logs

Por padrão, o Loki mantém logs por **30 dias**. Para alterar:

1. Crie um arquivo `loki-config.yaml`
2. Configure `retention_period`
3. Monte o volume no docker-compose

## Performance

- Loki é otimizado para logs e tem baixo impacto
- Logs são indexados por labels (app, environment)
- Queries são rápidas mesmo com milhões de logs

## Próximos Passos

1. **Alertas**: Configure alertas para erros críticos
2. **Métricas**: Adicione Prometheus para métricas
3. **Dashboards**: Crie dashboards customizados
4. **Retenção**: Ajuste período de retenção conforme necessidade
