/**
 * @file HomeScreen.tsx
 * @description Tela principal "Início" do SmartProposia.
 * Reproduz fielmente o layout do print de referência:
 *  - Saudação "Olá, Fernanda!"
 *  - Card de boas-vindas
 *  - Seção "Propostas salvas" com scroll horizontal
 *  - Botão FAB laranja
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Header from '../components/Header';
import ProposalCard, { ProposalData } from '../components/ProposalCard';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';

// ─── Dados mockados ───
const SAVED_PROPOSALS: ProposalData[] = [
  {
    id: 'PROP-001',
    title: 'EducaTech',
    date: '05/01/2024',
    progress: 81,
    isSelected: true,
  },
  {
    id: 'PROP-002',
    title: 'Verde Vida',
    date: '02/01/2024',
    progress: 62,
  },
  {
    id: 'PROP-003',
    title: 'Cidade Recicla',
    date: '21/01/2023',
    progress: 100,
  },
  {
    id: 'PROP-004',
    title: 'Digital Delas',
    date: '06/03/2023',
    progress: 13,
  },
];

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  const handleProposalPress = (proposal: ProposalData) => {
    navigation.navigate('Checkout', { proposalId: proposal.id });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Início" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Saudação ─── */}
        <Text style={styles.greeting}>Olá, Fernanda!</Text>

        {/* ─── Card de Boas-Vindas ─── */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeTitle}>Seja bem-vinda!</Text>
            <Text style={styles.welcomeText}>
              Uma nova proposta{'\n'}significa uma nova{'\n'}oportunidade de venda
            </Text>
          </View>
          <View style={styles.welcomeIconContainer}>
            <View style={styles.welcomeIconBox}>
              <Text style={styles.welcomeIcon}>📝</Text>
              <View style={styles.welcomeIconBadge}>
                <Text style={styles.welcomeIconBadgeText}>+</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ─── Seção Propostas Salvas ─── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Propostas salvas</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.seeAll}>Ver todas</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={SAVED_PROPOSALS}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.proposalsList}
          renderItem={({ item }) => (
            <ProposalCard proposal={item} onPress={handleProposalPress} />
          )}
        />

        {/* ─── Card de Ação Rápida ─── */}
        <View style={styles.quickActionCard}>
          <View style={styles.quickActionContent}>
            <Text style={styles.quickActionTitle}>💡 Dica do Dia</Text>
            <Text style={styles.quickActionText}>
              Propostas bem estruturadas aumentam em até 60% a chance de aprovação do cliente.
            </Text>
          </View>
        </View>

        {/* ─── Card para Testar o Pagamento ─── */}
        <TouchableOpacity
          style={styles.paymentTestCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Checkout')}
        >
          <View style={styles.paymentTestIcon}>
            <Text style={{ fontSize: 24 }}>💳</Text>
          </View>
          <View style={styles.paymentTestContent}>
            <Text style={styles.paymentTestTitle}>Testar Pagamento PIX</Text>
            <Text style={styles.paymentTestSubtitle}>
              Gerar cobrança via AbacatePay
            </Text>
          </View>
          <Text style={styles.paymentTestArrow}>›</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ─── FAB (Botão Flutuante) ─── */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────
// ESTILOS
// ─────────────────────────────────────────────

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
    paddingBottom: 100,
  },

  // ─── Saudação ───
  greeting: {
    fontSize: FONTS.size.xxl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.orange,
    marginBottom: SPACING.lg,
  },

  // ─── Card de Boas-Vindas ───
  welcomeCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xxl,
    borderWidth: 1.5,
    borderColor: COLORS.blueMedium,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
    }),
  },
  welcomeContent: {
    flex: 1,
    paddingRight: SPACING.md,
  },
  welcomeTitle: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 6,
  },
  welcomeText: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    lineHeight: FONTS.lineHeight.normal,
  },
  welcomeIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeIconBox: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  welcomeIcon: {
    fontSize: 28,
  },
  welcomeIconBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeIconBadgeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: FONTS.weight.bold,
    lineHeight: 16,
  },

  // ─── Seção ───
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
  },
  seeAll: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },

  // ─── Lista de Propostas ───
  proposalsList: {
    paddingBottom: SPACING.xxl,
  },

  // ─── Card Dica ───
  quickActionCard: {
    backgroundColor: COLORS.blueLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  quickActionContent: {},
  quickActionTitle: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 6,
  },
  quickActionText: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    lineHeight: FONTS.lineHeight.normal,
  },

  // ─── Card de Teste de Pagamento ───
  paymentTestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.orangeBorder,
  },
  paymentTestIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  paymentTestContent: {
    flex: 1,
  },
  paymentTestTitle: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 2,
  },
  paymentTestSubtitle: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },
  paymentTestArrow: {
    fontSize: 28,
    color: COLORS.orange,
    fontWeight: FONTS.weight.bold,
  },

  // ─── FAB ───
  fab: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.orangeDark,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
      },
      android: { elevation: 8 },
    }),
  },
  fabText: {
    fontSize: 28,
    color: COLORS.white,
    fontWeight: FONTS.weight.bold,
    lineHeight: 30,
  },
});
