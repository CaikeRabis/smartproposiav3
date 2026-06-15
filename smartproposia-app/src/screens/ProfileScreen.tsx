/**
 * @file ProfileScreen.tsx
 * @description Tela de Perfil do usuário (aba "Perfil").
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
import Header from '../components/Header';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';

interface MenuItem {
  icon: string;
  label: string;
  subtitle?: string;
}

const MENU_ITEMS: MenuItem[] = [
  { icon: '👤', label: 'Dados Pessoais', subtitle: 'Nome, e-mail, telefone' },
  { icon: '🏢', label: 'Dados da Empresa', subtitle: 'CNPJ, razão social' },
  { icon: '💳', label: 'Pagamentos', subtitle: 'Histórico e métodos' },
  { icon: '🔔', label: 'Notificações', subtitle: 'Preferências de alerta' },
  { icon: '🔒', label: 'Segurança', subtitle: 'Senha e autenticação' },
  { icon: '❓', label: 'Ajuda & Suporte', subtitle: 'FAQ, contato' },
];

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Perfil" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Avatar e Info ─── */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>FC</Text>
          </View>
          <Text style={styles.profileName}>Fernanda Costa</Text>
          <Text style={styles.profileEmail}>fernanda@smartproposia.com.br</Text>
          <View style={styles.planBadge}>
            <Text style={styles.planBadgeText}>Plano Profissional</Text>
          </View>
        </View>

        {/* ─── Estatísticas Rápidas ─── */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Propostas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>8</Text>
            <Text style={styles.statLabel}>Aprovadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.green }]}>67%</Text>
            <Text style={styles.statLabel}>Conversão</Text>
          </View>
        </View>

        {/* ─── Menu ─── */}
        <View style={styles.menuContainer}>
          {MENU_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index === MENU_ITEMS.length - 1 && { borderBottomWidth: 0 },
              ]}
              activeOpacity={0.7}
            >
              <View style={styles.menuIcon}>
                <Text style={{ fontSize: 20 }}>{item.icon}</Text>
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.subtitle && (
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                )}
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ─── Logout ─── */}
        <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8}>
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>

        <Text style={styles.version}>SmartProposia v1.0.0</Text>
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

  // ─── Profile Card ───
  profileCard: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.blueMedium,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: FONTS.weight.bold,
    color: COLORS.white,
  },
  profileName: {
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: FONTS.size.sm,
    color: COLORS.grayText,
    marginBottom: SPACING.md,
  },
  planBadge: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.orangeBorder,
  },
  planBadgeText: {
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.bold,
    color: COLORS.orange,
  },

  // ─── Stats ───
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.blueLight,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.lg,
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: FONTS.weight.extrabold,
    color: COLORS.blueDark,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },

  // ─── Menu ───
  menuContainer: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.grayDivider,
    marginBottom: SPACING.xxl,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayDivider,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.blueDark,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },
  menuArrow: {
    fontSize: 24,
    color: COLORS.grayPlaceholder,
    fontWeight: FONTS.weight.bold,
  },

  // ─── Logout ───
  logoutButton: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.red,
    marginBottom: SPACING.lg,
  },
  logoutText: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    color: COLORS.red,
  },

  version: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayPlaceholder,
    textAlign: 'center',
  },
});
