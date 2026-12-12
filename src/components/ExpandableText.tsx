import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type TextLayoutEvent, type TextStyle } from 'react-native';

import { useAppTheme } from '../theme/useAppTheme';

type ExpandableTextProps = {
  children: string;
  numberOfLines?: number;
  style?: TextStyle;
  testID?: string;
};

/**
 * Collapses long text to `numberOfLines` with a "Read more" / "Show less" toggle.
 * A hidden copy of the full text is measured so the toggle only appears when needed.
 */
export function ExpandableText({ children, numberOfLines = 6, style, testID }: ExpandableTextProps) {
  const theme = useAppTheme();
  const [needsToggle, setNeedsToggle] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        measure: { position: 'absolute', left: 0, right: 0, opacity: 0 },
        toggle: { minHeight: theme.touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
        toggleText: {
          ...theme.typography.body,
          color: theme.colors.primary,
          fontWeight: theme.typography.heading.fontWeight,
        },
      }),
    [theme],
  );

  const onMeasure = (event: TextLayoutEvent) => {
    setNeedsToggle(event.nativeEvent.lines.length > numberOfLines);
  };

  return (
    <View>
      <Text
        style={[style, styles.measure]}
        onTextLayout={onMeasure}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        {children}
      </Text>
      <Text style={style} numberOfLines={needsToggle && !expanded ? numberOfLines : undefined} testID={testID}>
        {children}
      </Text>
      {needsToggle ? (
        <Pressable
          onPress={() => setExpanded((value) => !value)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          style={styles.toggle}
          testID={testID ? `${testID}-toggle` : undefined}
        >
          <Text style={styles.toggleText}>{expanded ? 'Show less' : 'Read more'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
