/**
 * @file ProposalsScreen.tsx
 * @description Tela de listagem de propostas (aba "Propostas").
 * Mostra todas as propostas salvas em cards verticais com status.
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Header from '../components/Header';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';

// ─── Dados mockados de propostas ───
interface Proposal {
  id: string;
  title: string;
  client: string;
  date: string;
  value: string;
  status: 'rascunho' | 'enviada' | 'aprovada' | 'paga';
}

const PROPOSALS: Proposal[] = [
  {
    id: 'PROP-2026',
    title: 'Desenvolvimento do App SmartProposia',
    client: 'Caike Carvalho',
    date: '14/06/2026',
    value: 'R$ 1.500,00',
    status: 'aprovada',
  },
  {
    id: 'PROP-001',
    title: 'EducaTech — Plataforma de Ensino',
    client: 'Fernanda Costa',
    date: '05/01/2024',
    value: 'R$ 8.500,00',
    status: 'paga',
  },
  {
    id: 'PROP-002',
    title: 'Verde Vida — Marketing Digital',
    client: 'João Oliveira',
    date: '02/01/2024',
    value: 'R$ 3.500,00',
    status: 'enviada',
  },
  {
    id: 'PROP-003',
    title: 'Cidade Recicla — Site Institucional',
    client: 'Maria Santos',
    date: '21/01/2023',
    value: 'R$ 4.200,00',
    status: 'rascunho',
  },
];

const STATUS_CONFIG = {
  rascunho: { label: 'Rascunho', color: COLORS.grayText, bg: COLORS.grayInput },
  enviada: { label: 'Enviada', color: COLORS.blueMedium, bg: COLORS.blueLight },
  aprovada: { label: 'Aprovada', color: COLORS.orange, bg: COLORS.orangeLight },
  paga: { label: 'Paga ✅', color: '#1E8449', bg: '#EAFAF1' },
};

export default function ProposalsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Propostas" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Suas Propostas</Text>
        <Text style={styles.subtitle}>
          Gerencie e acompanhe o status de cada proposta.
        </Text>

        {PROPOSALS.map((proposal) => {
          const statusCfg = STATUS_CONFIG[proposal.status];

          return (
            <TouchableOpacity
              key={proposal.id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => {
                if (proposal.status === 'aprovada') {
                  navigation.navigate('Checkout', { proposalId: proposal.id });
                }
              }}
            >
              {/* Linha Superior: título + badge */}
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {proposal.title}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
                  <Text style={[styles.statusText, { color: statusCfg.color }]}>
                    {statusCfg.label}
                  </Text>
                </View>
              </View>

              {/* Detalhes */}
              <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>ID</Text>
                  <Text style={styles.detailValue}>#{proposal.id}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Cliente</Text>
                  <Text style={styles.detailValue}>{proposal.client}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Valor</Text>
                  <Text style={styles.detailValueHighlight}>{proposal.value}</Text>
                </View>
              </View>

              {/* Data */}
              <Text style={styles.cardDate}>Criada em {proposal.date}</Text>

              {/* Botão de Ação para Propostas Aprovadas */}
              {proposal.status === 'aprovada' && (
                <View style={styles.actionRow}>
                  <Text style={styles.actionText}>Gerar pagamento →</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: 40,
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

  // ─── Card ───
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1.5,
    borderColor: COLORS.grayDivider,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
      },
      android: { elevation: 2 },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  cardTitle: {
    flex: 1,
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginRight: SPACING.sm,
    lineHeight: 22,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.xl,
  },
  statusText: {
    fontSize: FONTS.size.xs,
    fontWeight: FONTS.weight.bold,
    letterSpacing: 0.5,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  detailItem: {},
  detailLabel: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: FONTS.size.sm,
    color: COLORS.blueDark,
    fontWeight: FONTS.weight.semibold,
  },
  detailValueHighlight: {
    fontSize: FONTS.size.sm,
    color: COLORS.orange,
    fontWeight: FONTS.weight.bold,
  },
  cardDate: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayPlaceholder,
    fontWeight: FONTS.weight.medium,
  },
  actionRow: {
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.grayDivider,
    paddingTop: SPACING.md,
    alignItems: 'flex-end',
  },
  actionText: {
    fontSize: FONTS.size.sm,
    color: COLORS.orange,
    fontWeight: FONTS.weight.bold,
  },
});
