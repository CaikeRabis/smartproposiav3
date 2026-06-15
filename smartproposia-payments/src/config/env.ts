/**
 * @file env.ts
 * @description Carrega e valida todas as variáveis de ambiente.
 * Falha rapidamente (fail-fast) se alguma variável obrigatória estiver ausente.
 */

import dotenv from 'dotenv';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `❌ Variável de ambiente obrigatória não definida: "${key}"\n` +
      `   Configure o arquivo .env baseado no .env.example`
    );
  }
  return value;
}

export const env = {
  /** Porta do servidor Express */
  PORT: parseInt(process.env['PORT'] ?? '3333', 10),

  /** Chave de API do AbacatePay (Sandbox começa com "abacate_live_") */
  ABACATEPAY_API_KEY: requireEnv('ABACATEPAY_API_KEY'),

  /** Token secreto para validar Webhooks recebidos */
  ABACATEPAY_WEBHOOK_TOKEN: requireEnv('ABACATEPAY_WEBHOOK_TOKEN'),

  /** URL pública do Ngrok (necessária para configurar o Webhook no painel) */
  NGROK_PUBLIC_URL: process.env['NGROK_PUBLIC_URL'] ?? 'http://localhost:3333',

  /** URL base da API AbacatePay */
  ABACATEPAY_API_BASE_URL: 'https://api.abacatepay.com/v1',
} as const;
