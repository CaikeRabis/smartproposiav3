/**
 * @file CheckoutScreen.tsx
 * @description Tela de Pagamento PIX — SmartProposia.
 *
 * Integração real com o backend de pagamentos (AbacatePay via Ngrok).
 * Fluxo: POST /billing → recebe checkoutUrl → abre no navegador via Linking.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';

// ─────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────

const API_BASE_URL = 'http://192.168.1.11:3333';

const BILLING_PAYLOAD = {
  proposalId: 'PROP-2026',
  proposalTitle: 'Desenvolvimento do App SmartProposia',
  proposalDescription:
    'Desenvolvimento completo do aplicativo mobile SmartProposia com integração de pagamentos PIX.',
  amountInCents: 150000,
  customer: {
    name: 'Caike Carvalho',
    taxId: '04761680156',
    email: 'caike.teste@smartproposia.com.br',
    cellphone: '61999999999',
  },
};

// ─────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────

type ScreenState = 'idle' | 'loading' | 'success' | 'error';

interface BillingResponse {
  success: boolean;
  message: string;
  data?: {
    billingId: string;
    proposalId: string;
    status: string;
    isSandbox: boolean;
    checkoutUrl: string;
    pixQrCode: string | null;
    amountBrl: string;
  };
  error?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─────────────────────────────────────────────
// COMPONENTE
// ─────────────────────────────────────────────

export default function CheckoutScreen() {
  const [state, setState] = useState<ScreenState>('idle');
  const [billingData, setBillingData] = useState<BillingResponse['data'] | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGeneratePix = async () => {
    setState('loading');
    setErrorMessage('');
    setBillingData(null);

    try {
      const response = await fetch(`${API_BASE_URL}/billing`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(BILLING_PAYLOAD),
      });

      const json: BillingResponse = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(json.error || json.message || 'Erro desconhecido na API');
      }

      setState('success');
      setBillingData(json.data ?? null);

      if (json.data?.checkoutUrl) {
        const url = json.data.checkoutUrl;
        const canOpen = await Linking.canOpenURL(url);
        if (canOpen) {
          await Linking.openURL(url);
        } else {
          Alert.alert('Link do Checkout', `Copie o link:\n\n${url}`);
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha de conexão com o servidor';
      setState('error');
      setErrorMessage(msg);
      Alert.alert('Erro ao Gerar PIX', msg, [
        { text: 'Tentar Novamente', onPress: () => setState('idle') },
        { text: 'OK', style: 'cancel' },
      ]);
    }
  };

  const formattedValue = `R$ ${(BILLING_PAYLOAD.amountInCents / 100)
    .toFixed(2)
    .replace('.', ',')}`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Pagamento" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Título ─── */}
        <Text style={styles.title}>Finalizar Pagamento</Text>
        <Text style={styles.subtitle}>
          Revise os dados da proposta e gere o PIX para pagamento.
        </Text>

        {/* ─── Card de Resumo ─── */}
        <View style={styles.proposalCard}>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>💼 Proposta Comercial</Text>
            </View>
            <View style={styles.badgeSandbox}>
              <Text style={styles.badgeSandboxText}>SANDBOX</Text>
            </View>
          </View>

          <Text style={styles.proposalTitle}>{BILLING_PAYLOAD.proposalTitle}</Text>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>ID da Proposta</Text>
            <Text style={styles.detailValue}>#{BILLING_PAYLOAD.proposalId}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Cliente</Text>
            <Text style={styles.detailValue}>{BILLING_PAYLOAD.customer.name}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>E-mail</Text>
            <Text style={styles.detailValueSmall}>
              {BILLING_PAYLOAD.customer.email}
            </Text>
          </View>

          <View style={styles.valueContainer}>
            <Text style={styles.valueLabel}>VALOR TOTAL</Text>
            <Text style={styles.valueAmount}>{formattedValue}</Text>
          </View>
        </View>

        {/* ─── Método de Pagamento ─── */}
        <View style={styles.methodCard}>
          <View style={styles.methodIconContainer}>
            <Text style={styles.methodIcon}>◉</Text>
          </View>
          <View style={styles.methodInfo}>
            <Text style={styles.methodTitle}>PIX — Pagamento Instantâneo</Text>
            <Text style={styles.methodDescription}>
              Aprovação imediata • Disponível 24h
            </Text>
          </View>
        </View>

        {/* ─── Sucesso ─── */}
        {state === 'success' && billingData && (
          <View style={styles.successCard}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Cobrança Gerada!</Text>
            <Text style={styles.successDetail}>ID: {billingData.billingId}</Text>
            <TouchableOpacity
              style={styles.reopenButton}
              activeOpacity={0.7}
              onPress={() => {
                if (billingData.checkoutUrl) Linking.openURL(billingData.checkoutUrl);
              }}
            >
              <Text style={styles.reopenButtonText}>Abrir Checkout Novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Erro ─── */}
        {state === 'error' && (
          <View style={styles.errorCard}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}
      </ScrollView>

      {/* ─── Botão Principal ─── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.primaryButton, state === 'loading' && styles.primaryButtonDisabled]}
          activeOpacity={0.8}
          onPress={handleGeneratePix}
          disabled={state === 'loading'}
        >
          {state === 'loading' ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={COLORS.white} />
              <Text style={styles.primaryButtonText}>  Processando...</Text>
            </View>
          ) : (
            <Text style={styles.primaryButtonText}>Gerar Pagamento via PIX</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.securityText}>
          🔒 Conexão segura • Pagamento processado via AbacatePay
        </Text>
      </View>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// ESTILOS
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.white },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: 20,
  },

  title: {
    fontSize: FONTS.size.xxl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: FONTS.size.md,
    color: COLORS.grayText,
    marginBottom: SPACING.xxl,
    lineHeight: FONTS.lineHeight.normal,
  },

  // ─── Card da Proposta ───
  proposalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    borderWidth: 1.5,
    borderColor: COLORS.blueLight,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
    }),
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  badge: {
    backgroundColor: COLORS.blueLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.xl,
  },
  badgeText: {
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.blueMedium,
  },
  badgeSandbox: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.md,
  },
  badgeSandboxText: {
    fontSize: FONTS.size.xs,
    fontWeight: FONTS.weight.bold,
    color: COLORS.orange,
    letterSpacing: 0.8,
  },
  proposalTitle: {
    fontSize: 17,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    lineHeight: 24,
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.grayDivider,
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: FONTS.size.sm + 1,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },
  detailValue: {
    fontSize: FONTS.size.sm + 1,
    color: COLORS.blueDark,
    fontWeight: FONTS.weight.semibold,
  },
  detailValueSmall: {
    fontSize: FONTS.size.sm,
    color: COLORS.blueDark,
    fontWeight: FONTS.weight.medium,
    maxWidth: SCREEN_WIDTH * 0.5,
    textAlign: 'right',
  },
  valueContainer: {
    backgroundColor: COLORS.orangeLight,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginTop: 6,
    alignItems: 'center',
  },
  valueLabel: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
    marginBottom: 4,
    letterSpacing: 1,
  },
  valueAmount: {
    fontSize: FONTS.size.hero,
    fontWeight: FONTS.weight.extrabold,
    color: COLORS.orange,
    letterSpacing: 0.5,
  },

  // ─── Método ───
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  methodIconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: COLORS.grayDivider,
  },
  methodIcon: { fontSize: 22, color: COLORS.green },
  methodInfo: { flex: 1 },
  methodTitle: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 3,
  },
  methodDescription: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },

  // ─── Sucesso ───
  successCard: {
    backgroundColor: COLORS.greenLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#B5E8CB',
  },
  successIcon: { fontSize: 28, marginBottom: 6 },
  successTitle: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: '#1E8449',
    marginBottom: 4,
  },
  successDetail: {
    fontSize: FONTS.size.sm,
    color: '#27AE60',
    fontWeight: FONTS.weight.medium,
    marginBottom: SPACING.md,
  },
  reopenButton: {
    backgroundColor: COLORS.blueMedium,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  reopenButtonText: {
    fontSize: FONTS.size.sm + 1,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.white,
  },

  // ─── Erro ───
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.redLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#F5B7B1',
  },
  errorIcon: { fontSize: 22, marginRight: SPACING.md },
  errorText: {
    flex: 1,
    fontSize: FONTS.size.sm + 1,
    color: COLORS.red,
    fontWeight: FONTS.weight.medium,
    lineHeight: FONTS.lineHeight.tight,
  },

  // ─── Footer ───
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: Platform.OS === 'ios' ? 30 : SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayDivider,
    backgroundColor: COLORS.white,
  },
  primaryButton: {
    backgroundColor: COLORS.orange,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.orangeDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: { elevation: 6 },
    }),
  },
  primaryButtonDisabled: {
    backgroundColor: COLORS.grayText,
    ...Platform.select({
      ios: { shadowOpacity: 0.1 },
      android: { elevation: 2 },
    }),
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  securityText: {
    fontSize: 11,
    color: COLORS.grayText,
    textAlign: 'center',
    marginTop: SPACING.md,
    fontWeight: FONTS.weight.medium,
  },
});
