import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState, type ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { withAlpha, type AppTheme } from '../../../theme/tokens';
import { useAppTheme } from '../../../theme/useAppTheme';
import { coverUrl } from '../types';
import { BookCover } from './BookCover';
import { SubjectTags } from './SubjectTags';

const COVER_ASPECT = 3 / 2;
/** Share of the cover that sits on the backdrop; the rest overlaps its bottom edge. */
const COVER_ON_BACKDROP = 0.7;

type BookHeroProps = {
  coverId?: number;
  title: string;
  authorName: string;
  authorAccessibilityLabel: string;
  firstPublishDate?: string;
  subjects: string[];
  /** Wide layout (>= 600): cover left, details and subjects right. */
  wide: boolean;
  /** Cover width for the wide layout. */
  wideCoverWidth: number;
  /** Shown under the author and year (the reading-shelf selector). */
  actions?: ReactNode;
};

/** Phones: backdrop gradient fades to transparent at the top, so the blurred cover shows. */
function backdropColors(theme: AppTheme, hasCover: boolean, wide: boolean) {
  const { background, primary } = theme.colors;
  if (!hasCover) {
    return [withAlpha(primary, 0.28), withAlpha(primary, 0.1), background] as const;
  }
  // Wide: text sits on the backdrop, so the background veil is strong everywhere.
  return wide
    ? ([withAlpha(background, 0.7), withAlpha(background, 0.85), background] as const)
    : ([withAlpha(background, 0), withAlpha(background, 0.45), background] as const);
}

/**
 * Details hero: a blurred copy of the cover as a backdrop fading into the page
 * (or a soft primary gradient when there is no cover), the sharp cover on top,
 * then title, author and year.
 */
export function BookHero({
  coverId,
  title,
  authorName,
  authorAccessibilityLabel,
  firstPublishDate,
  subjects,
  wide,
  wideCoverWidth,
  actions,
}: BookHeroProps) {
  const theme = useAppTheme();
  const backdropUri = coverUrl(coverId, 'M');
  // Tracks the failed URL (not a boolean) so a new cover gets a fresh attempt.
  const [failedUri, setFailedUri] = useState<string | undefined>(undefined);
  const hasCover = backdropUri !== undefined && backdropUri !== failedUri;

  const coverWidth = wide ? wideCoverWidth : theme.sizes.coverHero;

  const styles = useMemo(() => {
    const narrowCoverTop = Math.round(
      theme.sizes.heroBackdrop - theme.sizes.coverHero * COVER_ASPECT * COVER_ON_BACKDROP,
    );
    return StyleSheet.create({
      hero: wide
        ? { padding: theme.spacing.lg, alignItems: 'center' }
        : { paddingTop: narrowCoverTop, paddingHorizontal: theme.spacing.lg, alignItems: 'center' },
      backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: wide ? '100%' : theme.sizes.heroBackdrop,
        overflow: 'hidden',
        backgroundColor: theme.colors.background,
      },
      layout: wide
        ? {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.xl,
            width: '100%',
            maxWidth: theme.sizes.readableWidth,
          }
        : { alignItems: 'center', gap: theme.spacing.lg, width: '100%' },
      info: wide
        ? { flex: 1, gap: theme.spacing.sm, alignItems: 'flex-start' }
        : { gap: theme.spacing.sm, alignItems: 'center', alignSelf: 'stretch' },
      title: {
        ...theme.typography.display,
        color: theme.colors.text,
        textAlign: wide ? 'left' : 'center',
      },
      author: { ...theme.typography.body, color: theme.colors.textMuted, textAlign: wide ? 'left' : 'center' },
      yearPill: {
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.xs / 2,
        borderRadius: theme.radius.pill,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surfaceRaised,
      },
      year: { ...theme.typography.caption, color: theme.colors.textMuted },
      subjects: { marginTop: theme.spacing.sm },
    });
  }, [theme, wide]);

  return (
    <View style={styles.hero}>
      <View style={styles.backdrop} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {hasCover ? (
          <Image
            source={{ uri: backdropUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            blurRadius={theme.backdropBlur}
            onError={() => setFailedUri(backdropUri)}
            testID="book-details-backdrop"
          />
        ) : null}
        <LinearGradient
          colors={backdropColors(theme, hasCover, wide)}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View style={styles.layout}>
        <BookCover coverId={coverId} width={coverWidth} size="L" shadow="md" testID="book-details-cover" />

        <View style={styles.info}>
          <Text style={styles.title} accessibilityRole="header" testID="book-details-title">
            {title}
          </Text>
          <Text style={styles.author} accessibilityLabel={authorAccessibilityLabel}>
            {authorName}
          </Text>
          {firstPublishDate ? (
            <View style={styles.yearPill}>
              <Text style={styles.year} accessibilityLabel={`First published ${firstPublishDate}`}>
                {firstPublishDate}
              </Text>
            </View>
          ) : null}

          {actions}

          {wide ? (
            <View style={styles.subjects}>
              <SubjectTags subjects={subjects} />
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}
