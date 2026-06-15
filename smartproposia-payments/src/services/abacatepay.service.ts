/**
 * @file abacatepay.service.ts
 * @description Cliente HTTP para a API do AbacatePay.
 *
 * Responsabilidades:
 *  - Centralizar toda comunicação com api.abacatepay.com
 *  - Formatar os payloads de request
 *  - Tratar erros da API com mensagens claras
 *  - Retornar dados tipados com as interfaces do projeto
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import { env } from '../config/env';
import type {
  CreateBillingRequest,
  AbacatePayBilling,
  AbacatePayProduct,
  AbacatePayCustomer,
  CreateBillingResponse,
} from '../types/abacatepay.types';

// ─────────────────────────────────────────────
// INSTÂNCIA AXIOS PRÉ-CONFIGURADA
// ─────────────────────────────────────────────

const abacatePayClient: AxiosInstance = axios.create({
  baseURL: env.ABACATEPAY_API_BASE_URL,
  headers: {
    Authorization: `Bearer ${env.ABACATEPAY_API_KEY}`,
    'Content-Type': 'application/json',
  },
  timeout: 15_000, // 15 segundos
});

// Log de todas as requisições saindo
abacatePayClient.interceptors.request.use((config) => {
  console.log(`\n🌐 [AbacatePay] → ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

// Log de respostas recebidas
abacatePayClient.interceptors.response.use(
  (response) => {
    console.log(`✅ [AbacatePay] ← HTTP ${response.status} ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status ?? 'N/A';
    const data = error.response?.data ?? error.message;
    console.error(`❌ [AbacatePay] Erro HTTP ${status}:`, JSON.stringify(data, null, 2));
    return Promise.reject(error);
  }
);

// ─────────────────────────────────────────────
// PARÂMETROS PARA CRIAÇÃO DE COBRANÇA
// ─────────────────────────────────────────────

export interface CreatePixBillingParams {
  /** ID da proposta no SmartProposia — será embedado nos metadados */
  proposalId: string;
  /** Título da proposta (ex: "Proposta de Marketing Digital #42") */
  proposalTitle: string;
  /** Descrição detalhada */
  proposalDescription: string;
  /** Valor total em centavos (ex: 15000 = R$ 150,00) */
  amountInCents: number;
  /** Dados do cliente que receberá a cobrança */
  customer: AbacatePayCustomer;
}

// ─────────────────────────────────────────────
// FUNÇÕES EXPORTADAS
// ─────────────────────────────────────────────

/**
 * Cria uma nova cobrança PIX no AbacatePay.
 *
 * O `proposalId` do SmartProposia é passado como `externalId` do produto,
 * permitindo que o Webhook rastreie qual proposta foi paga.
 *
 * @returns Objeto AbacatePayBilling com url de checkout e dados do PIX
 */
export async function createPixBilling(
  params: CreatePixBillingParams
): Promise<AbacatePayBilling> {
  const {
    proposalId,
    proposalTitle,
    proposalDescription,
    amountInCents,
    customer,
  } = params;

  const product: AbacatePayProduct = {
    externalId: proposalId,       // ← CHAVE: o Webhook usa isso para identificar a proposta
    name: proposalTitle,
    description: proposalDescription,
    quantity: 1,
    price: amountInCents,
  };

  const payload: CreateBillingRequest = {
    frequency: 'ONE_TIME',
    methods: ['PIX'],
    products: [product],
    customer,
    returnUrl: `${env.NGROK_PUBLIC_URL}/payment-return`,
    completionUrl: `${env.NGROK_PUBLIC_URL}/payment-complete`,
  };

  console.log(`\n📋 [AbacatePay] Criando cobrança PIX para proposta: ${proposalId}`);
  console.log(`   Cliente: ${customer.name} | Valor: R$ ${(amountInCents / 100).toFixed(2)}`);

  const response = await abacatePayClient.post<CreateBillingResponse>(
    '/billing/create',
    payload
  );

  const apiData = response.data;

  if (apiData.error) {
    throw new Error(`AbacatePay retornou erro: ${apiData.error}`);
  }

  return apiData.data;
}

/**
 * Busca os detalhes de uma cobrança existente pelo ID.
 * Útil para polling ou verificação manual de status.
 */
export async function getBillingById(billingId: string): Promise<AbacatePayBilling> {
  console.log(`\n🔍 [AbacatePay] Buscando cobrança: ${billingId}`);

  const response = await abacatePayClient.get<{ data: AbacatePayBilling }>(
    `/billing/${billingId}`
  );

  return response.data.data;
}
