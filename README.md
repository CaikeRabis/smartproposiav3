# SmartProposia

O SmartProposia é uma solução completa para gerenciamento e cobrança de propostas comerciais. O projeto é composto por dois módulos principais:
1. **Aplicativo Mobile (Frontend)** construído com React Native e Expo.
2. **Servidor de Pagamentos (Backend)** construído com Node.js e Express, que se integra ao gateway AbacatePay para gerar e monitorar transações via PIX, acionando agentes autônomos após o pagamento.

---

## 📂 Arquitetura do Projeto

O workspace é dividido em dois repositórios locais:

* **`smartproposia-app/`**: O aplicativo mobile desenvolvido com **Expo (SDK 54)**. Contém a interface do usuário, as telas de Propostas, Dicas, Perfil e a tela de Checkout integrada diretamente ao backend para geração de links PIX.
* **`smartproposia-payments/`**: O backend em **Node.js + TypeScript**. Gerencia a segurança (validação de assinaturas criptográficas de webhooks), a integração de cobranças (`/billing`) e a execução do Agente Pós-Pagamento.

---

## 🚀 Como Executar o Projeto Localmente

Como a aplicação é dividida em duas partes, você precisará rodar ambas simultaneamente em terminais separados.

### Passo 1: Iniciar o Backend de Pagamentos

1. Abra o terminal na pasta do backend:
   ```bash
   cd smartproposia-payments
   ```
2. Certifique-se de que o arquivo `.env` está configurado corretamente com as suas chaves Sandbox (testes) do AbacatePay:
   ```env
   PORT=3333
   ABACATEPAY_API_KEY=abc_dev_SUACHAVEAQUI
   ABACATEPAY_WEBHOOK_TOKEN=SEU_TOKEN_SECRETO_DO_WEBHOOK
   ```
3. Instale as dependências (se for a primeira vez) e inicie o servidor:
   ```bash
   npm install
   npm run dev
   ```
O servidor estará escutando na porta **3333**.

### Passo 2: Iniciar o App Mobile (Expo)

O aplicativo precisa se comunicar com o backend local. Para evitar problemas com telas de interceptação do Ngrok durante a fase de desenvolvimento, o aplicativo foi configurado para bater diretamente no seu **IP da rede Wi-Fi local**.

1. Descubra o IP local da sua máquina (no Windows, abra o cmd e digite `ipconfig`).
2. Abra o arquivo `smartproposia-app/src/screens/CheckoutScreen.tsx` e certifique-se de que a constante `API_BASE_URL` aponta para o seu IP e a porta 3333. Exemplo:
   ```typescript
   const API_BASE_URL = 'http://192.168.1.11:3333';
   ```
3. Abra um segundo terminal na pasta do app:
   ```bash
   cd smartproposia-app
   ```
4. Instale as dependências e inicie o Metro Bundler limpando o cache:
   ```bash
   npm install --legacy-peer-deps
   npx expo start -c
   ```
5. Escaneie o QR Code que aparecerá no terminal utilizando o aplicativo **Expo Go** (Android) ou a câmera padrão (iOS).

*⚠️ **Atenção**: Certifique-se de que o seu celular e o seu computador estão conectados na mesma rede Wi-Fi para que a conexão local funcione!*

---

## 💳 Transição para Produção (Credenciais do Cliente)

Quando for o momento de entregar o sistema ao seu cliente, você deverá alterar o ambiente de Sandbox para **Live (Produção)**. Siga o roteiro abaixo para não deixar pontas soltas:

### 1. Conta Oficial no AbacatePay
O seu cliente precisa criar uma conta própria no [Painel do AbacatePay](https://app.abacatepay.com) utilizando o CNPJ e a conta bancária da própria empresa para recebimento real dos valores.

### 2. Gerar Chave de Produção
1. Com a conta do cliente ativa e verificada, acesse as **Configurações → Desenvolvedor**.
2. Certifique-se de que a chave (toggle) Sandbox está desligada.
3. Crie uma nova chave de API. Ela terá o prefixo de produção: **`abc_live_`**.

### 3. Configurar Webhooks Reais
1. Suba o seu backend (`smartproposia-payments`) em um servidor real na nuvem (AWS, Heroku, Render, Vercel, etc.) com um domínio próprio e seguro (HTTPS).
2. No painel do AbacatePay do cliente, vá em **Webhooks** e crie um apontando para o seu servidor. Exemplo: `https://api.empresa.com.br/webhook`.
3. Selecione os eventos essenciais: `billing.paid`, `billing.expired` e `billing.cancelled`.
4. Salve o **Secret Token** criptográfico gerado pelo AbacatePay.

### 4. Atualizar as Variáveis de Ambiente no Servidor
No servidor em nuvem onde o backend estiver rodando, altere as variáveis de ambiente:
```env
ABACATEPAY_API_KEY=abc_live_CHAVE_DE_PRODUCAO_DO_CLIENTE_AQUI
ABACATEPAY_WEBHOOK_TOKEN=SEGREDO_CRIPTOGRAFICO_GERADO_NA_ETAPA_3
```

### 5. Atualizar o App Mobile para Produção
1. Abra `smartproposia-app/src/screens/CheckoutScreen.tsx`.
2. Troque a variável `API_BASE_URL` que continha o IP local (ex: `http://192.168.1.11:3333`) pela URL pública e oficial do seu backend na nuvem (ex: `https://api.empresa.com.br`).
3. Gere o build final (APK / AAB / IPA) utilizando o EAS Build do Expo.

> **Dica de Ouro:** Antes de liberar para os clientes finais da empresa, emita uma cobrança real com valor de teste (ex: R$ 1,00), pague via PIX e verifique os logs do servidor para checar se o agente de pós-venda está processando o webhook corretamente.

---

## 🤖 Agentes e Automação

Uma vez que o pagamento é validado via webhook com segurança criptográfica, a camada de agentes (`src/agents/proposal.agent.ts`) é acionada instantaneamente. Em um ambiente real, ela poderá:
- Integrar com ERPs e ferramentas CRM para mudar o status do lead.
- Acionar IA para redigir o contrato e enviar ao e-mail do pagador de forma autônoma.
- Avisar o time de suporte no Slack/WhatsApp sobre o sucesso do onboarding do novo cliente.
