import { Feather } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { FeatherIconName } from '../../../components/icons';
import { useReduceMotion } from '../../../hooks/useReduceMotion';
import type { AppTheme } from '../../../theme/tokens';
import { useAppTheme } from '../../../theme/useAppTheme';

const SUBJECTS = [
  { slug: 'fiction', label: 'Fiction', icon: 'book' },
  { slug: 'fantasy', label: 'Fantasy', icon: 'star' },
  { slug: 'science_fiction', label: 'Science Fiction', icon: 'cpu' },
  { slug: 'mystery', label: 'Mystery', icon: 'search' },
  { slug: 'romance', label: 'Romance', icon: 'heart' },
  { slug: 'history', label: 'History', icon: 'clock' },
  { slug: 'science', label: 'Science', icon: 'activity' },
] as const satisfies readonly { slug: string; label: string; icon: FeatherIconName }[];

export type SubjectSlug = (typeof SUBJECTS)[number]['slug'];

/** Display name of a subject, e.g. 'science_fiction' → 'Science Fiction'. */
export function getSubjectLabel(slug: SubjectSlug): string {
  return SUBJECTS.find((subject) => subject.slug === slug)?.label ?? slug;
}

type SubjectChipsProps = {
  selected: SubjectSlug;
  onSelect: (subject: SubjectSlug) => void;
  style?: StyleProp<ViewStyle>;
};

function makeStyles(theme: AppTheme) {
  return StyleSheet.create({
    scroll: { flexGrow: 0 },
    content: { gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.xs },
    chip: {
      minHeight: theme.touchTarget,
      borderRadius: theme.radius.pill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceRaised,
      overflow: 'hidden',
    },
    layer: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    selectedLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.colors.primary },
    // Same font in both layers, so the chip keeps its width when selected.
    label: { ...theme.typography.label, color: theme.colors.text },
    labelSelected: { ...theme.typography.label, color: theme.colors.onPrimary },
  });
}

type ChipProps = {
  label: string;
  icon: FeatherIconName;
  selected: boolean;
  onPress: () => void;
  styles: ReturnType<typeof makeStyles>;
  theme: AppTheme;
  testID: string;
};

/**
 * Two stacked layers: the plain chip, and a primary-filled copy on top whose opacity
 * cross-fades on selection. Each layer is legible on its own at every moment of the fade.
 */
function SubjectChip({ label, icon, selected, onPress, styles, theme, testID }: ChipProps) {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(selected ? 1 : 0));

  useEffect(() => {
    const toValue = selected ? 1 : 0;
    if (reduceMotion) {
      progress.setValue(toValue);
      return undefined;
    }
    const fade = Animated.timing(progress, { toValue, duration: theme.motion.chipFadeMs, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [selected, reduceMotion, progress, theme.motion.chipFadeMs]);

  const iconSize = theme.typography.label.fontSize;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={styles.chip}
      testID={testID}
    >
      <View style={styles.layer}>
        <Feather name={icon} size={iconSize} color={theme.colors.textMuted} />
        <Text style={styles.label}>{label}</Text>
      </View>
      <Animated.View
        style={[styles.layer, styles.selectedLayer, { opacity: progress }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <Feather name={icon} size={iconSize} color={theme.colors.onPrimary} />
        <Text style={styles.labelSelected}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function SubjectChips({ selected, onSelect, style }: SubjectChipsProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.scroll, style]}
      contentContainerStyle={styles.content}
    >
      {SUBJECTS.map(({ slug, label, icon }) => (
        <SubjectChip
          key={slug}
          label={label}
          icon={icon}
          selected={slug === selected}
          onPress={() => onSelect(slug)}
          styles={styles}
          theme={theme}
          testID={`subject-chip-${slug}`}
        />
      ))}
    </ScrollView>
  );
}
