/**
 * @file server.ts
 * @description Entrada principal do servidor SmartProposia Payments.
 *
 * Registra middlewares, rotas e inicializa o servidor Express.
 * Inclui rota de debug para simular um pagamento sem precisar do AbacatePay.
 */

import express, { Request, Response } from 'express';
import { env } from './config/env';
import billingRouter from './routes/billing.route';
import webhookRouter from './routes/webhook.route';
import { getAllProposalStates, getProposalState, onPaymentConfirmed } from './agents/proposal.agent';
import type { PaymentConfirmedEvent } from './types/abacatepay.types';

// ─────────────────────────────────────────────
// INICIALIZAÇÃO DO APP EXPRESS
// ─────────────────────────────────────────────

const app = express();

// Middlewares
// Configura express.json para interceptar o body bruto (raw body) em req.rawBody
app.use(
  express.json({
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// Log de todas as requisições recebidas
app.use((req, _res, next) => {
  if (req.path !== '/health') {
    console.log(`\n→ ${req.method} ${req.path} [${new Date().toLocaleTimeString('pt-BR')}]`);
  }
  next();
});

// ─────────────────────────────────────────────
// ROTAS PRINCIPAIS
// ─────────────────────────────────────────────

/** Criar cobrança PIX para uma proposta */
app.use('/billing', billingRouter);

/** Receber eventos do AbacatePay */
app.use('/webhook', webhookRouter);

// ─────────────────────────────────────────────
// ROTAS AUXILIARES
// ─────────────────────────────────────────────

/** Health check geral do servidor */
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    service: 'SmartProposia Payments API',
    version: '1.0.0',
    environment: 'sandbox',
    timestamp: new Date().toISOString(),
    webhookEndpoint: `${env.NGROK_PUBLIC_URL}/webhook`,
  });
});

/**
 * GET /proposals — Visualizar estado atual das propostas (debug)
 * Útil para verificar se o agente atualizou o status após pagamento.
 */
app.get('/proposals', (_req: Request, res: Response) => {
  const states = getAllProposalStates();
  res.json({
    success: true,
    data: states,
    count: Object.keys(states).length,
  });
});

/**
 * GET /proposals/:id — Consultar uma proposta específica
 */
app.get('/proposals/:id', (req: Request, res: Response) => {
  const proposalId = String(req.params.id ?? '');
  const state = getProposalState(proposalId);
  res.json({ success: true, data: state });
});

/**
 * POST /simulate-payment — Simula um pagamento confirmado SEM precisar do AbacatePay.
 *
 * Use este endpoint para testar o agente autônomo diretamente, sem ter
 * que criar uma cobrança real no Sandbox e efetuar o pagamento.
 *
 * Exemplo:
 * POST /simulate-payment
 * { "proposalId": "PROP-001", "amountInCents": 150000 }
 */
app.post('/simulate-payment', async (req: Request, res: Response) => {
  const { proposalId = 'PROP-001', amountInCents = 150000 } = req.body;

  console.log(`\n🧪 [Simulação] Disparando pagamento simulado para proposta: ${proposalId}`);

  const mockEvent: PaymentConfirmedEvent = {
    proposalId,
    billingId: `bill_simulado_${Date.now()}`,
    paidAt: new Date().toISOString(),
    amountPaid: amountInCents,
    customer: {
      name: 'João da Silva (TESTE)',
      email: 'joao.teste@smartproposia.com.br',
      cellphone: '11999887766',
      taxId: '00000000000',
    },
  };

  // Responde imediatamente
  res.status(200).json({
    success: true,
    message: 'Pagamento simulado! Verifique o console para acompanhar o agente.',
    event: mockEvent,
  });

  // Dispara o agente de forma assíncrona
  setImmediate(() => {
    onPaymentConfirmed(mockEvent).catch(console.error);
  });
});

// ─────────────────────────────────────────────
// INICIAR SERVIDOR
// ─────────────────────────────────────────────

app.listen(env.PORT, () => {
  const line = '═'.repeat(60);

  console.log(`\n${line}`);
  console.log(`🚀  SmartProposia Payments Server — INICIADO`);
  console.log(`${line}`);
  console.log(`   Ambiente   : SANDBOX (AbacatePay)`);
  console.log(`   Local      : http://localhost:${env.PORT}`);
  console.log(`   Ngrok URL  : ${env.NGROK_PUBLIC_URL}`);
  console.log(`${line}`);
  console.log(`\n📍 Endpoints disponíveis:`);
  console.log(`   POST  /billing           → Criar cobrança PIX`);
  console.log(`   POST  /webhook           → Receber eventos AbacatePay`);
  console.log(`   GET   /webhook/health    → Status do webhook handler`);
  console.log(`   GET   /proposals         → Listar estado das propostas`);
  console.log(`   GET   /proposals/:id     → Consultar proposta específica`);
  console.log(`   POST  /simulate-payment  → Simular pagamento (sem AbacatePay)`);
  console.log(`   GET   /health            → Health check geral`);
  console.log(`\n⏳ Aguardando requisições...\n`);
});

export default app;
