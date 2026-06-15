/**
 * @file Header.tsx
 * @description Header padrão do SmartProposia.
 * Logo à esquerda, título centralizado, menu hambúrguer à direita.
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../theme';

interface HeaderProps {
  title: string;
  onMenuPress?: () => void;
}

export default function Header({ title, onMenuPress }: HeaderProps) {
  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>P</Text>
        </View>
      </View>

      {/* Título */}
      <Text style={styles.title}>{title}</Text>

      {/* Menu Hambúrguer */}
      <TouchableOpacity
        style={styles.menuButton}
        activeOpacity={0.7}
        onPress={onMenuPress}
      >
        <View style={styles.menuLine} />
        <View style={styles.menuLine} />
        <View style={styles.menuLine} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayDivider,
  },
  logoContainer: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.blueMedium,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blueLight,
  },
  logoText: {
    fontSize: 18,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueMedium,
  },
  title: {
    fontSize: FONTS.size.xl,
    fontWeight: FONTS.weight.bold,
    color: COLORS.blueDark,
    letterSpacing: 0.3,
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLine: {
    width: 22,
    height: 2.5,
    backgroundColor: COLORS.blueDark,
    borderRadius: 2,
    marginVertical: 2,
  },
});
