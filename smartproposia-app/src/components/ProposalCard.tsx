/**
 * @file ProposalCard.tsx
 * @description Card de proposta salva — usado na Home e na tela Propostas.
 * Reproduz os cards com título, data, ícone e barra de progresso do design.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../theme';

export interface ProposalData {
  id: string;
  title: string;
  date: string;
  progress: number; // 0 a 100
  isSelected?: boolean;
}

interface ProposalCardProps {
  proposal: ProposalData;
  onPress?: (proposal: ProposalData) => void;
}

export default function ProposalCard({ proposal, onPress }: ProposalCardProps) {
  const isSelected = proposal.isSelected ?? false;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isSelected && styles.cardSelected,
      ]}
      activeOpacity={0.8}
      onPress={() => onPress?.(proposal)}
    >
      {/* Título */}
      <Text style={[styles.title, isSelected && styles.titleSelected]} numberOfLines={2}>
        {proposal.title}
      </Text>

      {/* Ícone decorativo */}
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📄</Text>
      </View>

      {/* Rodapé com data e progresso */}
      <View style={styles.footer}>
        <Text style={[styles.date, isSelected && styles.dateSelected]}>
          {proposal.date}
        </Text>
        <Text style={[styles.progress, isSelected && styles.progressSelected]}>
          {proposal.progress}%
        </Text>
      </View>

      {/* Barra de progresso */}
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${Math.min(proposal.progress, 100)}%` },
            isSelected && styles.progressBarFillSelected,
          ]}
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 155,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: COLORS.grayDivider,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
    }),
  },
  cardSelected: {
    backgroundColor: COLORS.blueMedium,
    borderColor: COLORS.blueMedium,
  },
  title: {
    fontSize: FONTS.size.md,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: 8,
    lineHeight: 20,
  },
  titleSelected: {
    color: COLORS.white,
  },
  iconContainer: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  icon: {
    fontSize: 28,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  date: {
    fontSize: FONTS.size.xs,
    color: COLORS.grayText,
    fontWeight: FONTS.weight.medium,
  },
  dateSelected: {
    color: COLORS.blueLight,
  },
  progress: {
    fontSize: FONTS.size.sm,
    color: COLORS.blueMedium,
    fontWeight: FONTS.weight.bold,
  },
  progressSelected: {
    color: COLORS.white,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: COLORS.grayDivider,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.blueMedium,
    borderRadius: 2,
  },
  progressBarFillSelected: {
    backgroundColor: COLORS.white,
  },
});
