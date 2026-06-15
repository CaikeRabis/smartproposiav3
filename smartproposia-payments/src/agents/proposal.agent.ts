/**
 * @file proposal.agent.ts
 * @description Agente Autônomo de Propostas — SmartProposia
 *
 * Este módulo simula o comportamento de um agente autônomo que é
 * ativado imediatamente após a confirmação de pagamento via Webhook.
 *
 * Em produção, este agente pode ser substituído por:
 *  - Um agente LangChain.js com ferramentas reais
 *  - Um agente Google ADK (Agent Development Kit)
 *  - Uma fila de mensagens (BullMQ, RabbitMQ, Kafka)
 *  - Uma função serverless (Cloud Functions, AWS Lambda)
 *
 * A interface `PaymentConfirmedEvent` é o "contrato" entre o Webhook e o agente.
 */

import type { PaymentConfirmedEvent, ProposalStatus } from '../types/abacatepay.types';

// ─────────────────────────────────────────────
// ESTADO EM MEMÓRIA (mock de banco de dados)
// ─────────────────────────────────────────────

/**
 * Em produção este seria o banco de dados real (PostgreSQL, Firestore, etc.)
 * Aqui usamos um Map simples para simular o estado das propostas.
 */
const proposalDatabase = new Map<string, {
  status: ProposalStatus;
  billingId?: string;
  paidAt?: string;
  lastAction?: string;
}>();

// Pré-popula algumas propostas de teste
proposalDatabase.set('PROP-001', { status: 'AGUARDANDO_PAGAMENTO' });
proposalDatabase.set('PROP-002', { status: 'AGUARDANDO_PAGAMENTO' });
proposalDatabase.set('PROP-003', { status: 'RASCUNHO' });

// ─────────────────────────────────────────────
// AÇÕES SIMULADAS DO AGENTE
// ─────────────────────────────────────────────

/**
 * Simula o envio de e-mail de confirmação ao cliente.
 * Em produção: integrar Resend, SendGrid, ou Nodemailer.
 */
async function sendConfirmationEmail(event: PaymentConfirmedEvent): Promise<void> {
  // Simula latência de rede (200ms)
  await new Promise((resolve) => setTimeout(resolve, 200));

  console.log(`   📧 [Agente] E-mail de confirmação enviado para: ${event.customer.email}`);
  console.log(`      Assunto: "Pagamento da proposta #${event.proposalId} confirmado! ✅"`);
}

/**
 * Simula a geração automática do contrato digital.
 * Em produção: gerar PDF, criar link de assinatura (DocuSign, ClickSign, etc.)
 */
async function generateAndSendContract(event: PaymentConfirmedEvent): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  console.log(`   📄 [Agente] Contrato gerado para proposta #${event.proposalId}`);
  console.log(`      Link de assinatura enviado para: ${event.customer.email}`);
}

/**
 * Simula a notificação ao time de vendas/operações.
 * Em produção: Slack Webhook, WhatsApp API, notificação push, etc.
 */
async function notifySalesTeam(event: PaymentConfirmedEvent): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  const valorFormatado = `R$ ${(event.amountPaid / 100).toFixed(2).replace('.', ',')}`;
  console.log(`   🔔 [Agente] Time de vendas notificado:`);
  console.log(`      Nova proposta paga! ID: ${event.proposalId} | Valor: ${valorFormatado}`);
  console.log(`      Cliente: ${event.customer.name} (${event.customer.cellphone})`);
}

/**
 * Atualiza o status da proposta no "banco de dados".
 * Em produção: UPDATE na tabela de propostas com transação garantida.
 */
async function updateProposalStatus(
  proposalId: string,
  event: PaymentConfirmedEvent
): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50));

  proposalDatabase.set(proposalId, {
    status: 'APROVADA_E_PAGA',
    billingId: event.billingId,
    paidAt: event.paidAt,
    lastAction: `Pagamento confirmado em ${new Date(event.paidAt).toLocaleString('pt-BR')}`,
  });

  console.log(`   💾 [Agente] Status atualizado: APROVADA_E_PAGA`);
}

// ─────────────────────────────────────────────
// HANDLER PRINCIPAL DO AGENTE
// ─────────────────────────────────────────────

/**
 * Ponto de entrada do Agente Autônomo.
 *
 * Chamado pelo Webhook handler assim que um pagamento é confirmado.
 * Executa as ações pós-pagamento em sequência lógica.
 *
 * @param event - Evento estruturado com todos os dados do pagamento confirmado
 */
export async function onPaymentConfirmed(event: PaymentConfirmedEvent): Promise<void> {
  const separator = '═'.repeat(55);

  console.log(`\n${separator}`);
  console.log(`🤖 AGENTE AUTÔNOMO ATIVADO — SmartProposia`);
  console.log(`${separator}`);
  console.log(`   Proposta  : #${event.proposalId}`);
  console.log(`   Cobrança  : ${event.billingId}`);
  console.log(`   Valor     : R$ ${(event.amountPaid / 100).toFixed(2).replace('.', ',')}`);
  console.log(`   Cliente   : ${event.customer.name}`);
  console.log(`   Pago em   : ${new Date(event.paidAt).toLocaleString('pt-BR')}`);
  console.log(`${separator}`);
  console.log(`\n🔄 [Agente] Executando fluxo pós-pagamento...\n`);

  try {
    // PASSO 1: Atualizar status no banco
    console.log(`⟶  Passo 1/4: Atualizando status da proposta...`);
    await updateProposalStatus(event.proposalId, event);

    // PASSO 2: Enviar e-mail de confirmação ao cliente
    console.log(`⟶  Passo 2/4: Enviando e-mail de confirmação...`);
    await sendConfirmationEmail(event);

    // PASSO 3: Gerar e enviar contrato
    console.log(`⟶  Passo 3/4: Gerando contrato digital...`);
    await generateAndSendContract(event);

    // PASSO 4: Notificar time de vendas
    console.log(`⟶  Passo 4/4: Notificando time de vendas...`);
    await notifySalesTeam(event);

    console.log(`\n✅ [Agente] Fluxo pós-pagamento concluído com sucesso!`);
    console.log(`   Proposta #${event.proposalId} → status: APROVADA_E_PAGA`);
    console.log(`${separator}\n`);

  } catch (error) {
    console.error(`\n❌ [Agente] Erro durante execução do fluxo pós-pagamento:`);
    console.error(error);
    // Em produção: salvar em fila de retry, alertar equipe de engenharia
  }
}

/**
 * Retorna o estado atual de uma proposta (para debug/consulta).
 */
export function getProposalState(proposalId: string) {
  return proposalDatabase.get(proposalId) ?? { status: 'NÃO_ENCONTRADA' };
}

/**
 * Retorna todos os estados de propostas (para debug).
 */
export function getAllProposalStates() {
  return Object.fromEntries(proposalDatabase);
}
