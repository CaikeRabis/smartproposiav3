/**
 * @file abacatepay.types.ts
 * @description Interfaces TypeScript que espelham os contratos da API AbacatePay.
 * Referência: https://abacatepay.readme.io/reference
 */

// ─────────────────────────────────────────────
// ENTIDADES COMUNS
// ─────────────────────────────────────────────

/** Métodos de pagamento suportados */
export type PaymentMethod = 'PIX';

/** Status possíveis de uma cobrança */
export type BillingStatus =
  | 'PENDING'   // Aguardando pagamento
  | 'EXPIRED'   // Prazo expirado
  | 'CANCELLED' // Cancelada
  | 'PAID'      // Paga e confirmada ✅
  | 'REFUNDED'; // Reembolsada

// ─────────────────────────────────────────────
// REQUEST — CRIAR COBRANÇA
// ─────────────────────────────────────────────

/** Dados do cliente enviados ao criar uma cobrança */
export interface AbacatePayCustomer {
  name: string;
  cellphone: string; // Formato: '11999990000'
  email: string;
  taxId: string;     // CPF ou CNPJ (apenas dígitos)
}

/** Produto/item da cobrança */
export interface AbacatePayProduct {
  externalId: string;  // ID da proposta no SmartProposia
  name: string;        // Ex: "Proposta Comercial #42"
  description: string;
  quantity: number;
  price: number;       // Valor em centavos (ex: 15000 = R$ 150,00)
}

/** Payload para POST /billing/create */
export interface CreateBillingRequest {
  frequency: 'ONE_TIME'; // Cobranças únicas por enquanto
  methods: PaymentMethod[];
  products: AbacatePayProduct[];
  customer: AbacatePayCustomer;
  returnUrl: string;   // URL de retorno após pagamento
  completionUrl: string;
}

// ─────────────────────────────────────────────
// RESPONSE — CRIAR COBRANÇA
// ─────────────────────────────────────────────

/** Dados do PIX retornados pela API */
export interface AbacatePayPixData {
  code: string;        // Código PIX Copia e Cola
  expiresAt: string;   // ISO 8601
}

/** Estrutura de uma cobrança criada */
export interface AbacatePayBilling {
  id: string;           // ID interno AbacatePay (ex: "bill_abc123")
  url: string;          // URL do checkout
  amount: number;       // Total em centavos
  status: BillingStatus;
  devMode: boolean;     // true = Sandbox
  methods: PaymentMethod[];
  products: AbacatePayProduct[];
  frequency: 'ONE_TIME';
  nextBilling: null | string;
  pixQrCode: string | null;   // QR Code base64 (pode vir em alguns planos)
  createdAt: string;
  updatedAt: string;
}

/** Envelope de resposta da API AbacatePay */
export interface AbacatePayApiResponse<T> {
  data: T;
  error: string | null;
}

export type CreateBillingResponse = AbacatePayApiResponse<AbacatePayBilling>;

// ─────────────────────────────────────────────
// WEBHOOK — EVENTO DE PAGAMENTO
// ─────────────────────────────────────────────

/** Payload recebido pelo Webhook do AbacatePay */
export interface AbacatePayWebhookPayload {
  event: 'billing.paid' | 'billing.expired' | 'billing.cancelled';
  data: {
    billing: AbacatePayBilling & {
      customer: AbacatePayCustomer;
    };
  };
}

// ─────────────────────────────────────────────
// INTERNOS — SmartProposia
// ─────────────────────────────────────────────

/** Status da proposta no sistema SmartProposia */
export type ProposalStatus =
  | 'RASCUNHO'
  | 'AGUARDANDO_PAGAMENTO'
  | 'APROVADA_E_PAGA'
  | 'EXPIRADA'
  | 'CANCELADA';

/** Representa uma proposta comercial do SmartProposia */
export interface SmartProposiaProposal {
  id: string;
  title: string;
  amount: number;       // Em centavos
  status: ProposalStatus;
  billingId?: string;   // ID da cobrança AbacatePay vinculada
  pixCopyPaste?: string;
  checkoutUrl?: string;
  customer: {
    name: string;
    email: string;
    cellphone: string;
    taxId: string;
  };
}

/** Evento emitido internamente após pagamento confirmado */
export interface PaymentConfirmedEvent {
  proposalId: string;
  billingId: string;
  paidAt: string;       // ISO 8601
  amountPaid: number;   // Em centavos
  customer: AbacatePayCustomer;
}
