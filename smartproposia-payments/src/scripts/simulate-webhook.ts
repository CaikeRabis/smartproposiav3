/**
 * @file simulate-webhook.ts
 * @description Script para simular requisições de Webhook do AbacatePay localmente.
 *
 * Ele reconstrói a assinatura HMAC-SHA256 usando o ABACATEPAY_WEBHOOK_TOKEN do .env,
 * realiza requisições para o servidor local e valida se:
 *  1. Assinaturas inválidas são devidamente bloqueadas (Segurança)
 *  2. Assinaturas válidas processam e ativam o fluxo pós-pagamento (Integração)
 *  3. Eventos não relacionados (ex: criados) são ignorados mas aceitos de forma limpa
 *  4. O estado interno da proposta foi atualizado com sucesso.
 */

import axios from 'axios';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const webhookToken = process.env.ABACATEPAY_WEBHOOK_TOKEN || 'smartproposia_segredo_2026_xyz';
const port = process.env.PORT || '3333';
const url = `http://localhost:${port}/webhook`;

console.log(`\n============================================================`);
console.log(`🧪 SIMULADOR DE WEBHOOK — SmartProposia Payments`);
console.log(`============================================================`);
console.log(`Alvo: ${url}`);
console.log(`Token Secreto: ${webhookToken}\n`);

async function testInvalidSignature(): Promise<boolean> {
  console.log(`\n------------------------------------------------------------`);
  console.log(`❌ TESTE 1: Assinatura Criptográfica Inválida (Simulação de Ataque)`);
  console.log(`------------------------------------------------------------`);

  const payload = {
    event: 'billing.paid',
    data: {
      billing: {
        id: 'bill_fake_hack_999',
        amount: 15000,
        status: 'PAID',
        devMode: true,
        methods: ['PIX'],
        products: [
          {
            externalId: 'PROP-001',
            name: 'Proposta Invasiva',
            description: 'Tentativa de burlar assinatura',
            quantity: 1,
            price: 15000,
          },
        ],
        customer: {
          name: 'Hacker Invasor',
          email: 'hacker@malicioso.com',
          cellphone: '11999999999',
          taxId: '04761680156',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    },
  };

  const fakeSignature = 'a'.repeat(64); // 64 caracteres hex inválidos

  try {
    const response = await axios.post(url, payload, {
      headers: {
        'x-webhook-signature': fakeSignature,
        'Content-Type': 'application/json',
      },
      validateStatus: () => true, // Não lança exceção para status != 2xx
    });

    console.log(`Status HTTP retornado: ${response.status}`);
    console.log(`Resposta do Servidor :`, response.data);

    if (response.status === 401) {
      console.log(`✅ SUCESSO: A requisição não autorizada foi bloqueada corretamente!`);
      return true;
    } else {
      console.error(`🚨 FALHA: O servidor deveria retornar 401, mas retornou ${response.status}`);
      return false;
    }
  } catch (error: any) {
    console.error(`🚨 Erro no teste de assinatura inválida:`, error.message);
    return false;
  }
}

async function testValidSignature(): Promise<boolean> {
  console.log(`\n------------------------------------------------------------`);
  console.log(`✅ TESTE 2: Assinatura Criptográfica Válida (Fluxo Normal)`);
  console.log(`------------------------------------------------------------`);

  const payload = {
    event: 'billing.paid',
    data: {
      billing: {
        id: 'bill_valida_real_777',
        amount: 25000, // R$ 250,00
        status: 'PAID',
        devMode: true,
        methods: ['PIX'],
        products: [
          {
            externalId: 'PROP-002', // Proposta pré-populada no banco mockado com status AGUARDANDO_PAGAMENTO
            name: 'Consultoria de Desenvolvimento de Software',
            description: 'Desenvolvimento e design de APIs seguras',
            quantity: 1,
            price: 25000,
          },
        ],
        customer: {
          name: 'Carlos Alberto Valido',
          email: 'carlos.valido@exemplo.com.br',
          cellphone: '11987654321',
          taxId: '04761680156',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    },
  };

  const bodyString = JSON.stringify(payload);

  // Computa a assinatura HMAC-SHA256 usando o segredo
  const hmac = crypto.createHmac('sha256', webhookToken);
  hmac.update(bodyString);
  const correctSignature = hmac.digest('hex');

  console.log(`Assinatura Calculada: ${correctSignature}`);

  try {
    const response = await axios.post(url, payload, {
      headers: {
        'x-webhook-signature': correctSignature,
        'Content-Type': 'application/json',
      },
      validateStatus: () => true,
    });

    console.log(`Status HTTP retornado: ${response.status}`);
    console.log(`Resposta do Servidor :`, response.data);

    if (response.status === 200) {
      console.log(`✅ SUCESSO: Assinatura aceita com sucesso pelo webhook!`);
      return true;
    } else {
      console.error(`🚨 FALHA: O webhook rejeitou a assinatura válida. Status: ${response.status}`);
      return false;
    }
  } catch (error: any) {
    console.error(`🚨 Erro no teste de assinatura válida:`, error.message);
    return false;
  }
}

async function testIgnoredEvent(): Promise<boolean> {
  console.log(`\n------------------------------------------------------------`);
  console.log(`ℹ️ TESTE 3: Evento Não Crítico Ignorado (Ex: billing.created)`);
  console.log(`------------------------------------------------------------`);

  const payload = {
    event: 'billing.created',
    data: {
      billing: {
        id: 'bill_valida_real_777',
        amount: 25000,
        status: 'PENDING',
        devMode: true,
        methods: ['PIX'],
        products: [
          {
            externalId: 'PROP-002',
            name: 'Consultoria de Desenvolvimento de Software',
            description: 'Desenvolvimento e design de APIs seguras',
            quantity: 1,
            price: 25000,
          },
        ],
        customer: {
          name: 'Carlos Alberto Valido',
          email: 'carlos.valido@exemplo.com.br',
          cellphone: '11987654321',
          taxId: '04761680156',
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    },
  };

  const bodyString = JSON.stringify(payload);
  const hmac = crypto.createHmac('sha256', webhookToken);
  hmac.update(bodyString);
  const correctSignature = hmac.digest('hex');

  try {
    const response = await axios.post(url, payload, {
      headers: {
        'x-webhook-signature': correctSignature,
        'Content-Type': 'application/json',
      },
      validateStatus: () => true,
    });

    console.log(`Status HTTP retornado: ${response.status}`);
    console.log(`Resposta do Servidor :`, response.data);

    if (response.status === 200 && response.data.message?.includes('ignorado')) {
      console.log(`✅ SUCESSO: O evento foi recebido, validado e ignorado corretamente.`);
      return true;
    } else {
      console.error(`🚨 FALHA: Resposta inadequada para evento ignorado. Status: ${response.status}`);
      return false;
    }
  } catch (error: any) {
    console.error(`🚨 Erro no teste de evento ignorado:`, error.message);
    return false;
  }
}

async function verifyProposalState(): Promise<boolean> {
  console.log(`\n------------------------------------------------------------`);
  console.log(`🔍 TESTE 4: Verificação do Banco de Dados de Propostas (PROP-002)`);
  console.log(`------------------------------------------------------------`);

  try {
    const response = await axios.get(`http://localhost:${port}/proposals/PROP-002`);
    console.log(`Status HTTP retornado: ${response.status}`);
    console.log(`Dados da Proposta    :`, response.data);

    if (response.data?.success && response.data?.data?.status === 'APROVADA_E_PAGA') {
      console.log(`✅ SUCESSO: O banco de dados reflete o pagamento! Status: APROVADA_E_PAGA`);
      return true;
    } else {
      console.error(`🚨 FALHA: O status da proposta não foi atualizado. Status atual:`, response.data?.data?.status);
      return false;
    }
  } catch (error: any) {
    console.error(`🚨 Erro ao verificar estado da proposta:`, error.message);
    return false;
  }
}

async function runAll() {
  console.log(`Iniciando testes integrados de segurança e funcionalidade...`);
  
  const r1 = await testInvalidSignature();
  const r2 = await testValidSignature();
  const r3 = await testIgnoredEvent();
  
  // Aguarda 1 segundo para garantir que o Agente Autônomo processou em background
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  const r4 = await verifyProposalState();

  console.log(`\n============================================================`);
  console.log(`📊 RESUMO DOS TESTES`);
  console.log(`============================================================`);
  console.log(`1. Assinatura Inválida Rejeitada : ${r1 ? '✅ PASSOU' : '❌ FALHOU'}`);
  console.log(`2. Assinatura Válida Aceita      : ${r2 ? '✅ PASSOU' : '❌ FALHOU'}`);
  console.log(`3. Evento Ignorado com Sucesso   : ${r3 ? '✅ PASSOU' : '❌ FALHOU'}`);
  console.log(`4. Banco de Dados Atualizado     : ${r4 ? '✅ PASSOU' : '❌ FALHOU'}`);
  
  if (r1 && r2 && r3 && r4) {
    console.log(`\n🎉 EXCELENTE! Todas as validações passaram de forma limpa e segura.`);
    console.log(`🔒 O módulo de pagamentos está pronto para integração de produção!`);
  } else {
    console.error(`\n🚨 ATENÇÃO: Um ou mais testes falharam. Verifique o console do servidor.`);
  }
  console.log(`============================================================\n`);
}

runAll();
