/**
 * @file TipsScreen.tsx
 * @description Tela "Dicas" com grid de Templates.
 * Reproduz o layout de templates do print de referência:
 * Projeto, Proposta Comercial, E-mail, Orçamento, Ofício, Plano de ação.
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import TemplateCard, { TemplateData } from '../components/TemplateCard';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme';

const TEMPLATES: TemplateData[] = [
  { id: '1', title: 'Projeto', icon: '⚙️' },
  { id: '2', title: 'Proposta\nComercial', icon: '📋' },
  { id: '3', title: 'E-mail', icon: '✉️' },
  { id: '4', title: 'Orçamento', icon: '💰' },
  { id: '5', title: 'Ofício', icon: '📝' },
  { id: '6', title: 'Plano de\nação', icon: '🎯' },
];

export default function TipsScreen() {
  const handleTemplatePress = (template: TemplateData) => {
    // Placeholder — futuramente abre o editor de proposta com o template selecionado
    console.log(`Template selecionado: ${template.title}`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Header title="Início" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Saudação */}
        <Text style={styles.greeting}>Vamos lá!</Text>

        {/* Subtítulo */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionText}>
            Selecione o tipo de template{'\n'}que você gostaria de elaborar.
          </Text>
        </View>

        {/* Label */}
        <Text style={styles.sectionLabel}>Templates</Text>

        {/* Grid de Templates */}
        <View style={styles.grid}>
          {TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onPress={handleTemplatePress}
            />
          ))}
        </View>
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
  greeting: {
    fontSize: FONTS.size.xxl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.orange,
    marginBottom: SPACING.lg,
  },
  instructionCard: {
    backgroundColor: COLORS.blueLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.blueMedium,
  },
  instructionText: {
    fontSize: FONTS.size.md,
    color: COLORS.blueDark,
    lineHeight: FONTS.lineHeight.normal,
    fontWeight: FONTS.weight.medium,
  },
  sectionLabel: {
    fontSize: FONTS.size.lg,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
