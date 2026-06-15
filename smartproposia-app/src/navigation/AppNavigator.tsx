/**
 * @file AppNavigator.tsx
 * @description Navegação principal do SmartProposia.
 * Bottom Tabs (4 abas) + Stack Navigator aninhado para fluxos internos.
 */

import React from 'react';
import { Text, View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import ProposalsScreen from '../screens/ProposalsScreen';
import TipsScreen from '../screens/TipsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import { COLORS, FONTS } from '../theme';

// ─── Tipos ───
export type HomeStackParamList = {
  HomeMain: undefined;
  Checkout: { proposalId?: string } | undefined;
};

export type ProposalsStackParamList = {
  ProposalsMain: undefined;
  Checkout: { proposalId?: string } | undefined;
};

type TabParamList = {
  Início: undefined;
  Propostas: undefined;
  Dicas: undefined;
  Perfil: undefined;
};

// ─── Stacks ───
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const ProposalsStack = createNativeStackNavigator<ProposalsStackParamList>();

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen name="Checkout" component={CheckoutScreen} />
    </HomeStack.Navigator>
  );
}

function ProposalsStackScreen() {
  return (
    <ProposalsStack.Navigator screenOptions={{ headerShown: false }}>
      <ProposalsStack.Screen name="ProposalsMain" component={ProposalsScreen} />
      <ProposalsStack.Screen name="Checkout" component={CheckoutScreen} />
    </ProposalsStack.Navigator>
  );
}

// ─── Tab Icons (usando emoji para zero dependência) ───
interface TabIconProps {
  emoji: string;
  focused: boolean;
}

function TabIcon({ emoji, focused }: TabIconProps) {
  return (
    <View style={[tabIconStyles.container, focused && tabIconStyles.containerFocused]}>
      <Text style={[tabIconStyles.icon, focused && tabIconStyles.iconFocused]}>
        {emoji}
      </Text>
    </View>
  );
}

const tabIconStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  containerFocused: {
    backgroundColor: COLORS.blueLight,
  },
  icon: {
    fontSize: 20,
  },
  iconFocused: {
    fontSize: 22,
  },
});

// ─── Bottom Tabs ───
const Tab = createBottomTabNavigator<TabParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: COLORS.tabActive,
          tabBarInactiveTintColor: COLORS.tabInactive,
          tabBarLabelStyle: {
            fontSize: FONTS.size.xs,
            fontWeight: FONTS.weight.semibold,
            marginTop: -2,
          },
          tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopWidth: 1,
            borderTopColor: COLORS.grayDivider,
            paddingTop: 6,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
            height: Platform.OS === 'ios' ? 85 : 65,
          },
        }}
      >
        <Tab.Screen
          name="Início"
          component={HomeStackScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Propostas"
          component={ProposalsStackScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="📄" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Dicas"
          component={TipsScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="▶️" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Perfil"
          component={ProfileScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
