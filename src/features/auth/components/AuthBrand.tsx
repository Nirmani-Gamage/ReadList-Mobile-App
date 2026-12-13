import { useMemo } from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { useAppTheme } from '../../../theme/useAppTheme';

// The splash artwork: brown book for light mode, tan book for dark mode.
const markLight: ImageSourcePropType = require('../../../../assets/splash-icon.png');
const markDark: ImageSourcePropType = require('../../../../assets/splash-icon-dark.png');

/** Branded top of the auth screens: app mark in a soft circle, "ReadList" and a tagline. */
export function AuthBrand({ tagline }: { tagline: string }) {
  const theme = useAppTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: { alignItems: 'center', gap: theme.spacing.sm, marginBottom: theme.spacing.lg },
        circle: {
          width: theme.sizes.brandCircle,
          height: theme.sizes.brandCircle,
          borderRadius: theme.radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: theme.spacing.sm,
          backgroundColor: theme.colors.primarySoft,
        },
        mark: { width: theme.sizes.brandMark, height: theme.sizes.brandMark },
        name: { ...theme.typography.display, color: theme.colors.text },
        tagline: { ...theme.typography.body, color: theme.colors.textMuted, textAlign: 'center' },
      }),
    [theme],
  );

  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <Image
          source={theme.dark ? markDark : markLight}
          style={styles.mark}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      </View>
      <Text style={styles.name} accessibilityRole="header">
        ReadList
      </Text>
      <Text style={styles.tagline}>{tagline}</Text>
    </View>
  );
}
