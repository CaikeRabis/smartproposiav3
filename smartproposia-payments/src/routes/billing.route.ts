/**
 * @file billing.route.ts
 * @description Rota POST /billing — Solicitar nova cobrança PIX para uma proposta.
 *
 * Esta rota simula o momento em que o SmartProposia decide cobrar um cliente
 * por uma proposta comercial aprovada. Retorna o PIX Copia e Cola e a URL
 * do checkout para exibição no app.
 *
 * Exemplo de request body:
 * {
 *   "proposalId": "PROP-001",
 *   "proposalTitle": "Consultoria de Marketing Digital — 3 meses",
 *   "proposalDescription": "Inclui gestão de redes sociais, Google Ads e relatórios mensais.",
 *   "amountInCents": 350000,
 *   "customer": {
 *     "name": "Maria Silva",
 *     "email": "maria@empresa.com.br",
 *     "cellphone": "11987654321",
 *     "taxId": "12345678901"
 *   }
 * }
 */

import { Router, Request, Response } from 'express';
import { createPixBilling, CreatePixBillingParams } from '../services/abacatepay.service';

const router = Router();

// ─────────────────────────────────────────────
// VALIDAÇÃO BÁSICA DO PAYLOAD
// ─────────────────────────────────────────────

function validateBillingPayload(body: Partial<CreatePixBillingParams>): string[] {
  const errors: string[] = [];

  if (!body.proposalId) errors.push('"proposalId" é obrigatório');
  if (!body.proposalTitle) errors.push('"proposalTitle" é obrigatório');
  if (!body.amountInCents || body.amountInCents < 100) {
    errors.push('"amountInCents" deve ser um número >= 100 (mínimo R$ 1,00)');
  }
  if (!body.customer) {
    errors.push('"customer" é obrigatório');
  } else {
    if (!body.customer.name) errors.push('"customer.name" é obrigatório');
    if (!body.customer.email) errors.push('"customer.email" é obrigatório');
    if (!body.customer.cellphone) errors.push('"customer.cellphone" é obrigatório');
    if (!body.customer.taxId) errors.push('"customer.taxId" é obrigatório');
  }

  return errors;
}

// ─────────────────────────────────────────────
// POST /billing
// ─────────────────────────────────────────────

router.post('/', async (req: Request, res: Response) => {
  const separator = '─'.repeat(50);

  console.log(`\n${separator}`);
  console.log(`💰 [Billing] Nova requisição de cobrança recebida`);
  console.log(`   Timestamp: ${new Date().toLocaleString('pt-BR')}`);
  console.log(`   Body: ${JSON.stringify(req.body, null, 2)}`);
  console.log(separator);

  // 1. Validar payload
  const validationErrors = validateBillingPayload(req.body);
  if (validationErrors.length > 0) {
    console.warn(`⚠️  [Billing] Payload inválido:`, validationErrors);
    return res.status(400).json({
      success: false,
      message: 'Payload inválido',
      errors: validationErrors,
    });
  }

  const params: CreatePixBillingParams = req.body;

  try {
    // 2. Criar cobrança no AbacatePay
    console.log(`\n🔄 [Billing] Enviando para AbacatePay...`);
    const billing = await createPixBilling(params);

    console.log(`\n🎉 [Billing] Cobrança criada com sucesso!`);
    console.log(`   ID         : ${billing.id}`);
    console.log(`   Checkout   : ${billing.url}`);
    console.log(`   Status     : ${billing.status}`);
    console.log(`   Dev Mode   : ${billing.devMode ? '✅ SANDBOX' : '🚀 PRODUÇÃO'}`);

    // 3. Retornar dados essenciais para o frontend/app
    return res.status(201).json({
      success: true,
      message: 'Cobrança PIX criada com sucesso',
      data: {
        billingId: billing.id,
        proposalId: params.proposalId,
        status: billing.status,
        isSandbox: billing.devMode,
        checkoutUrl: billing.url,
        // Nota: o código PIX Copia e Cola pode vir em billing.pixQrCode
        // ou ser acessado via URL do checkout, dependendo do plano AbacatePay.
        pixQrCode: billing.pixQrCode,
        amountBrl: `R$ ${(billing.amount / 100).toFixed(2).replace('.', ',')}`,
        expiresAt: billing.createdAt, // AbacatePay define expiração padrão
        _raw: billing, // ← inclui objeto completo para debug no protótipo
      },
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`\n❌ [Billing] Falha ao criar cobrança:`, message);

    return res.status(500).json({
      success: false,
      message: 'Falha ao criar cobrança PIX',
      error: message,
    });
  }
});

export default router;
