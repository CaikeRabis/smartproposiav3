# SmartProposia — Módulo de Pagamentos (Protótipo AbacatePay)

Servidor backend de validação para integração PIX via **AbacatePay Sandbox**.

---

## 📁 Estrutura do Projeto

```
smartproposia-payments/
├── src/
│   ├── config/
│   │   └── env.ts                  # Variáveis de ambiente tipadas + fail-fast
│   ├── services/
│   │   └── abacatepay.service.ts   # Cliente HTTP da API AbacatePay
│   ├── agents/
│   │   └── proposal.agent.ts       # Agente autônomo pós-pagamento (mock)
│   ├── routes/
│   │   ├── billing.route.ts        # POST /billing
│   │   └── webhook.route.ts        # POST /webhook
│   ├── types/
│   │   └── abacatepay.types.ts     # Interfaces TypeScript
│   └── server.ts                   # Entrada principal
├── .env                            # Suas credenciais (NÃO commitar)
├── .env.example                    # Template de variáveis
├── package.json
└── tsconfig.json
```

---

## 🚀 Passo a Passo para Rodar

### 1. Instalar dependências

```bash
cd smartproposia-payments
npm install
```

### 2. Configurar credenciais

Edite o arquivo `.env` com suas credenciais do AbacatePay Sandbox:

```env
PORT=3333
ABACATEPAY_API_KEY=abacate_live_SUA_CHAVE_AQUI
ABACATEPAY_WEBHOOK_TOKEN=meu_token_secreto_123
NGROK_PUBLIC_URL=https://SEU_TUNEL.ngrok-free.app
```

> 💡 **Onde obter a API Key Sandbox:**
> 1. Acesse [app.abacatepay.com](https://app.abacatepay.com)
> 2. Vá em **Configurações → Desenvolvedor**
> 3. Copie a chave de API (modo sandbox/teste)

### 3. Iniciar o servidor local

```bash
npm run dev
```

O servidor inicia em `http://localhost:3333` com hot-reload.

---

## 🌐 Configurando o Ngrok

O Ngrok cria um túnel HTTPS público para o seu servidor local, permitindo que o AbacatePay envie Webhooks para a sua máquina.

### Instalação do Ngrok

Opção 1 — npm (recomendado):
```bash
npm install -g ngrok
```

Opção 2 — Download direto: [ngrok.com/download](https://ngrok.com/download)

### Criar conta gratuita

1. Acesse [dashboard.ngrok.com](https://dashboard.ngrok.com) e crie uma conta
2. Copie seu **authtoken** em: Ngrok Dashboard → **Your Authtoken**
3. Configure o authtoken:
```bash
ngrok config add-authtoken SEU_TOKEN_AQUI
```

### Iniciar o túnel

```bash
ngrok http 3333
```

Você verá algo como:
```
Forwarding  https://abc123.ngrok-free.app → http://localhost:3333
```

### Atualizar o .env com a URL do Ngrok

Copie a URL `https://` e cole no `.env`:
```env
NGROK_PUBLIC_URL=https://abc123.ngrok-free.app
```

> ⚠️ **Importante:** No plano gratuito do Ngrok, a URL muda a cada sessão. Atualize no `.env` e no painel do AbacatePay toda vez que reiniciar o Ngrok.

---

## ⚙️ Configurando o Webhook no Painel do AbacatePay

1. Acesse [app.abacatepay.com](https://app.abacatepay.com)
2. Vá em **Configurações → Webhooks**
3. Clique em **Adicionar Webhook**
4. Preencha:
   - **URL:** `https://abc123.ngrok-free.app/webhook`
   - **Token/Secret:** O mesmo valor de `ABACATEPAY_WEBHOOK_TOKEN` no seu `.env`
   - **Eventos:** Marque `billing.paid`, `billing.expired`, `billing.cancelled`
5. Salve e use o botão de **Testar Webhook** para verificar a conexão

---

## 🧪 Testando o Fluxo Completo

### Teste 1 — Simular pagamento (sem AbacatePay)

O jeito mais rápido de ver o agente em ação, sem criar cobrança real:

```bash
curl -X POST http://localhost:3333/simulate-payment \
  -H "Content-Type: application/json" \
  -d '{
    "proposalId": "PROP-001",
    "amountInCents": 150000
  }'
```

### Teste 2 — Criar cobrança PIX real (Sandbox)

```bash
curl -X POST http://localhost:3333/billing \
  -H "Content-Type: application/json" \
  -d '{
    "proposalId": "PROP-002",
    "proposalTitle": "Consultoria de Marketing Digital",
    "proposalDescription": "Pacote 3 meses — Gestão de redes sociais e Google Ads",
    "amountInCents": 350000,
    "customer": {
      "name": "Maria Silva",
      "email": "maria@empresa.com.br",
      "cellphone": "11987654321",
      "taxId": "12345678901"
    }
  }'
```

### Teste 3 — Simular Webhook Criptográfico (Recomendado)

O webhook do AbacatePay utiliza assinaturas digitais baseadas em HMAC-SHA256 para evitar fraudes. Para testar essa validação criptográfica ponta a ponta sem complicação:

```bash
npx ts-node src/scripts/simulate-webhook.ts
```

Esse script irá:
1. Simular uma requisição maliciosa (assinatura incorreta) e garantir que o servidor bloqueia com status `401`.
2. Simular o evento de pagamento legítimo (`billing.paid`) assinado criptograficamente com o seu token secreto do `.env`.
3. Validar se o Agente Autônomo executou todos os passos de pós-pagamento no console do servidor.

### Teste 4 — Verificar status das propostas

Para confirmar que a proposta foi atualizada após o pagamento bem-sucedido:

```bash
curl http://localhost:3333/proposals
```

---

## 💼 Transição para Credenciais do Cliente (Produção)

Quando você estiver pronto para entregar o projeto ou migrar para o ambiente de produção real do seu cliente, siga estes passos:

### 1. Criar Conta do Cliente no AbacatePay
O cliente deve se cadastrar na plataforma oficial do [AbacatePay](https://app.abacatepay.com/).

### 2. Obter a Chave de API de Produção (Live Key)
1. No painel do AbacatePay do cliente, certifique-se de que a conta está configurada no modo de Produção (Live).
2. Vá em **Configurações → Desenvolvedor**.
3. Crie e copie a chave de API de Produção (ela iniciará com o prefixo **`abc_live_`**).
   * *Atenção: Nunca misture chaves de Sandbox (`abc_dev_`) com Produção (`abc_live_`).*

### 3. Configurar o Webhook de Produção
1. Vá em **Configurações → Webhooks**.
2. Clique em **Criar Webhook** e insira a URL pública definitiva onde o seu backend está hospedado (ex: `https://api.seudominio.com/webhook`).
3. Selecione os eventos que deseja escutar (obrigatoriamente marque `billing.paid` para acionar o agente).
4. Salve e copie o **Segredo do Webhook (Secret)** gerado pelo painel para este webhook específico.

### 4. Configurar Variáveis de Ambiente no Servidor de Hospedagem
No servidor de produção do cliente (como VPS, AWS, Heroku, Render, etc.), defina as variáveis de ambiente equivalentes:

```env
PORT=3333 # Ou a porta padrão de rede configurada
ABACATEPAY_API_KEY=abc_live_CHAVE_DE_PRODUCAO_DO_CLIENTE_AQUI
ABACATEPAY_WEBHOOK_TOKEN=SEGREDO_DO_WEBHOOK_DE_PRODUCAO_DO_CLIENTE_AQUI
NGROK_PUBLIC_URL=https://api.seudominio.com # URL pública oficial
```

### 5. Validar a Conexão
Após fazer o deploy da aplicação com as novas variáveis, você pode enviar uma cobrança real de pequeno valor (como R$ 1,00) via frontend/mobile para validar se o PIX é gerado e se o fluxo do webhook é recebido corretamente pelo servidor.

---

## 📊 Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/billing` | Criar cobrança PIX para proposta |
| `POST` | `/webhook` | Receber eventos do AbacatePay |
| `GET` | `/webhook/health` | Status do webhook handler |
| `POST` | `/simulate-payment` | Simular pagamento (sem AbacatePay) |
| `GET` | `/proposals` | Listar estado de todas as propostas |
| `GET` | `/proposals/:id` | Consultar proposta específica |
| `GET` | `/health` | Health check geral |

---

## 🤖 O Agente Autônomo

Após confirmar um pagamento, o agente executa automaticamente:

```
1. Atualizar status da proposta → APROVADA_E_PAGA
2. Enviar e-mail de confirmação ao cliente
3. Gerar e enviar contrato digital para assinatura
4. Notificar o time de vendas
```

Para integrar um agente real, edite `src/agents/proposal.agent.ts` e substitua as funções mock pelas chamadas reais (LangChain, Google ADK, etc.).

---

## 📝 Scripts

```bash
npm run dev    # Servidor com hot-reload (desenvolvimento)
npm run build  # Compilar TypeScript para JavaScript
npm start      # Iniciar versão compilada (produção)
```
