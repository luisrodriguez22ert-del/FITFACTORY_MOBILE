import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

/**
 * CustomTabBar
 * -----------------------------------------------------------------------
 * Barra flotante oscura con esquinas muy redondeadas, separada del borde
 * inferior de la pantalla. El tab activo se muestra en un círculo blanco.
 *
 * Se conecta pasándola como prop `tabBar` a <Tabs> en (tabs)/_layout.tsx:
 *   <Tabs tabBar={(props) => <CustomTabBar {...props} />}>
 *
 * NOTA sobre el tipado: en vez de `import type { BottomTabBarProps }
 * from '@react-navigation/bottom-tabs'`, derivamos el tipo directamente
 * de la prop "tabBar" del propio <Tabs> de expo-router. Esto evita el
 * error ts(2322) que sale porque expo-router trae su propia copia
 * interna de esos tipos, distinta a la que instalas tú por separado —
 * TypeScript las trata como incompatibles aunque sean casi idénticas.
 * Con este enfoque, el tipo SIEMPRE coincide exacto con lo que
 * expo-router espera, sin depender de qué versión tengas instalada.
 * -----------------------------------------------------------------------
 */

type TabsProps = React.ComponentProps<typeof Tabs>;
type CustomTabBarProps = Parameters<NonNullable<TabsProps['tabBar']>>[0];

// Mapeo nombre de archivo/ruta -> ícono de Ionicons
const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  principal: 'grid',
  calendario: 'calendar-outline',
  asistencias: 'bar-chart',
  perfil: 'settings-outline',
};

const DARK = '#1A1A2E';

export default function CustomTabBar({ state, descriptors, navigation }: CustomTabBarProps) {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const iconName = ICONS[route.name] ?? 'ellipse-outline';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              activeOpacity={0.8}
              style={styles.tabButton}
            >
              <View style={[styles.iconWrapper, isFocused && styles.iconWrapperActive]}>
                <Ionicons
                  name={iconName}
                  size={20}
                  color={isFocused ? DARK : 'rgba(255,255,255,0.7)'}
                />
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: DARK,
    borderRadius: 32,
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  tabButton: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperActive: {
    backgroundColor: '#FFFFFF',
  },
});
