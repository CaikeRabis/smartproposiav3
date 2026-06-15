/**
 * @file TemplateCard.tsx
 * @description Card de template — usado na tela de Templates/Dicas.
 * Reproduz o grid de opções (Projeto, Proposta Comercial, E-mail, etc.)
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../theme';

export interface TemplateData {
  id: string;
  title: string;
  icon: string; // emoji
}

interface TemplateCardProps {
  template: TemplateData;
  onPress?: (template: TemplateData) => void;
}

export default function TemplateCard({ template, onPress }: TemplateCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => onPress?.(template)}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>{template.icon}</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {template.title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.blueLight,
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.blueDark,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
    }),
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.blueLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  icon: {
    fontSize: 26,
  },
  title: {
    fontSize: FONTS.size.sm,
    fontWeight: FONTS.weight.semibold,
    color: COLORS.blueDark,
    textAlign: 'center',
    lineHeight: 18,
  },
});
