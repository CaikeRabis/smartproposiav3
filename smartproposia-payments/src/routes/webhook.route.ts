import { Router, Request, Response } from 'express';
import crypto from 'crypto'; // Módulo nativo do Node.js para segurança
import { onPaymentConfirmed } from '../agents/proposal.agent';
import { env } from '../config/env';
import type {
  AbacatePayWebhookPayload,
  PaymentConfirmedEvent,
} from '../types/abacatepay.types';

const router = Router();

// ─────────────────────────────────────────────
// VALIDAÇÃO CRIPTOGRÁFICA DO WEBHOOK (ANTI-FRAUDE)
// ─────────────────────────────────────────────

/**
 * Valida a assinatura criptográfica HMAC-SHA256 enviada pelo AbacatePay.
 * Garante que o payload veio do gateway e não foi alterado no caminho.
 */
function verifyWebhookSignature(req: Request): boolean {
  // 1. Captura a assinatura enviada pelo gateway no header correto ('x-webhook-signature')
  const signature = req.headers['x-webhook-signature'] as string;
  const secret = env.ABACATEPAY_WEBHOOK_TOKEN;

  if (!signature || !secret) {
    return false;
  }

  try {
    // 2. Obtém o corpo bruto da requisição se disponível para validação precisa
    const rawBody = (req as any).rawBody
      ? (req as any).rawBody.toString('utf8')
      : JSON.stringify(req.body);

    // Recalcula o hash SHA256 baseado no corpo bruto da requisição usando o segredo
    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    // 3. Converte para buffers de formato hexadecimal
    const signatureBuffer = Buffer.from(signature, 'hex');
    const computedBuffer = Buffer.from(computedSignature, 'hex');

    if (signatureBuffer.length !== computedBuffer.length) {
      return false;
    }

    // Comparação em tempo constante (Impede hackers de adivinharem o hash por tempo de resposta)
    return crypto.timingSafeEqual(signatureBuffer, computedBuffer);
  } catch (error) {
    console.error('🚨 [Segurança] Erro ao computar assinatura do webhook:', error);
    return false;
  }
}

// ─────────────────────────────────────────────
// POST /webhook
// ─────────────────────────────────────────────

router.post('/', async (req: Request, res: Response) => {
  const separator = '═'.repeat(55);

  console.log(`\n${separator}`);
  console.log(`📨 WEBHOOK RECEBIDO — AbacatePay`);
  console.log(`   Timestamp : ${new Date().toLocaleString('pt-BR')}`);
  console.log(`   IP Origem : ${req.ip}`);
  console.log(`   Headers   : ${JSON.stringify({
    'x-webhook-signature': req.headers['x-webhook-signature'] ? '***' : 'ausente',
    'content-type': req.headers['content-type'],
    'user-agent': req.headers['user-agent'],
  }, null, 2)}`);
  console.log(separator);

  // PASSO 1: Validação Criptográfica Avançada
  if (!verifyWebhookSignature(req)) {
    console.warn(`\n🚨 [SEGURANÇA] Assinatura do webhook inválida ou ausente. Requisição REJEITADA.`);
    return res.status(401).json({
      success: false,
      message: 'Assinatura inválida. Acesso não autorizado.',
    });
  }

  console.log(`\n✅ [Webhook] Assinatura criptográfica validada com sucesso!`);

  const payload = req.body as AbacatePayWebhookPayload;

  // PASSO 2: Log do evento recebido
  console.log(`\n📋 [Webhook] Evento: "${payload.event}"`);
  console.log(`   Cobrança ID : ${payload.data?.billing?.id ?? 'N/A'}`);
  console.log(`   Status      : ${payload.data?.billing?.status ?? 'N/A'}`);

  // PASSO 3: Verificar se é um evento de pagamento confirmado
  // O AbacatePay dispara múltiplos eventos (ex: billing.created, billing.paid)
  if (payload.event !== 'billing.paid') {
    console.log(`\nℹ️  [Webhook] Evento "${payload.event}" recebido mas não requer ação.`);
    return res.status(200).json({
      success: true,
      message: `Evento "${payload.event}" recebido e ignorado.`,
    });
  }

  // PASSO 4: Extrair e validar dados da proposta
  const billing = payload.data?.billing;

  if (!billing) {
    console.error(`\n❌ [Webhook] Payload malformado: dados de cobrança ausentes`);
    return res.status(400).json({
      success: false,
      message: 'Payload de webhook malformado',
    });
  }

  const product = billing.products?.[0];
  const proposalId = product?.externalId;

  if (!proposalId) {
    console.error(`\n❌ [Webhook] proposalId não encontrado nos produtos da cobrança`);
    return res.status(422).json({
      success: false,
      message: 'Não foi possível identificar a proposta associada a esta cobrança',
    });
  }

  console.log(`\n🎯 [Webhook] PAGAMENTO CONFIRMADO LEGÍTIMO!`);
  console.log(`   Proposta    : #${proposalId}`);
  console.log(`   Valor pago  : R$ ${(billing.amount / 100).toFixed(2).replace('.', ',')}`);
  console.log(`   Cliente     : ${billing.customer?.name ?? 'N/A'}`);

  // PASSO 5: Construir evento para o agente
  const paymentEvent: PaymentConfirmedEvent = {
    proposalId,
    billingId: billing.id,
    paidAt: billing.updatedAt,
    amountPaid: billing.amount,
    customer: billing.customer,
  };

  // PASSO 6: Responder 200 imediatamente (CRÍTICO para evitar timeouts no Gateway)
  res.status(200).json({
    success: true,
    message: 'Webhook recebido com autenticidade comprovada. Processando...',
    proposalId,
  });

  // PASSO 7: Disparar agente de forma assíncrona
  console.log(`\n🚀 [Webhook] Passando controle para o Agente Autônomo da proposta #${proposalId}...`);

  setImmediate(() => {
    onPaymentConfirmed(paymentEvent).catch((error) => {
      console.error(`❌ [Webhook] Erro crítico em segundo plano no agente autônomo:`, error);
    });
  });
});

// ─────────────────────────────────────────────
// GET /webhook/health
// ─────────────────────────────────────────────
router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'online',
    service: 'SmartProposia Webhook Handler (Secure Mode)',
    timestamp: new Date().toISOString(),
  });
});

export default router;