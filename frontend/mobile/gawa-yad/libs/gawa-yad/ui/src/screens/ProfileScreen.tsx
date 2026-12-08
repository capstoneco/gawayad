import { Contractor, PortfolioProject } from '@gawa-yad/gawa-yad/domain';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Avatar,
  Button,
  Dialog,
  Portal,
  Surface,
  Text,
  TouchableRipple,
} from 'react-native-paper';
import { AppIcon } from '../components/AppIcon';
import { ScreenHeader } from '../components/ScreenHeader';
import { FLAT_TOKENS } from '../theme/flat-tokens';

const colors = {
  navy: FLAT_TOKENS.colors.navy,
  gold: FLAT_TOKENS.colors.gold,
  background: FLAT_TOKENS.colors.background,
  surface: FLAT_TOKENS.colors.surface,
  muted: FLAT_TOKENS.colors.muted,
  soft: FLAT_TOKENS.colors.chipBg,
};

type ProfileTab = 'Overview' | 'Portfolio' | 'Reviews';
const tabs: ProfileTab[] = ['Overview', 'Portfolio', 'Reviews'];

interface Props {
  contractor: Contractor;
  contractors: Contractor[];
  favorite: boolean;
  onToggleFavorite: () => void;
  onSelectContractor: (contractor: Contractor) => void;
  onProceed: () => void;
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function ProfileAvatar({
  name,
  size,
  uri,
}: {
  name: string;
  size: number;
  uri?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        accessibilityLabel={`${name} profile photo`}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Avatar.Text
      size={size}
      label={initials(name)}
      style={styles.avatar}
      labelStyle={styles.avatarText}
    />
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function FavoriteButton({
  favorite,
  onPress,
}: {
  favorite: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduceMotion = useRef(true);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (active) reduceMotion.current = enabled;
      },
      (error) => console.warn('Unable to read reduced motion setting', error),
    );
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        reduceMotion.current = enabled;
      },
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const animatePress = (toValue: number) => {
    if (reduceMotion.current) return;
    Animated.spring(scale, {
      toValue,
      speed: 30,
      bounciness: 2,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <TouchableRipple
      style={styles.favorite}
      borderless
      onPress={onPress}
      onPressIn={() => animatePress(0.9)}
      onPressOut={() => animatePress(1)}
      accessibilityRole="button"
      accessibilityLabel={
        favorite ? 'Remove from favorites' : 'Add to favorites'
      }
      accessibilityState={{ selected: favorite }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <AppIcon
          name={favorite ? 'heart-filled' : 'heart'}
          color={colors.navy}
          size={24}
        />
      </Animated.View>
    </TouchableRipple>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Surface style={styles.statCard} elevation={0}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Surface>
  );
}

function PortfolioImage({
  project,
  featured = false,
}: {
  project: PortfolioProject;
  featured?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.portfolioImage, featured && styles.featuredImage]}>
      {failed ? (
        <Text style={styles.imageFallback}>Image unavailable</Text>
      ) : (
        <Image
          source={{ uri: project.imageUrl }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityLabel={project.title}
          onError={() => setFailed(true)}
        />
      )}
      <View style={styles.imageCaption}>
        <Text style={styles.imageCaptionText} numberOfLines={1}>
          {project.title}
        </Text>
      </View>
    </View>
  );
}

function PortfolioSection({
  projects,
  preview,
}: {
  projects: PortfolioProject[];
  preview: boolean;
}) {
  const visible = preview ? projects.slice(0, 3) : projects;
  return (
    <View style={styles.section}>
      <SectionTitle title="Portfolio" />
      {visible.length === 0 ? (
        <View style={styles.emptyPortfolio}>
          <AppIcon name="projects" color={colors.muted} size={28} />
          <Text style={styles.emptyTitle}>No portfolio photos yet</Text>
          <Text style={styles.emptyText}>
            Project photos will appear here when available.
          </Text>
        </View>
      ) : (
        <>
          <PortfolioImage key={visible[0].id} project={visible[0]} featured />
          {visible.length > 1 && (
            <View style={styles.gallery}>
              {visible.slice(1).map((project) => (
                <View key={project.id} style={styles.galleryItem}>
                  <PortfolioImage project={project} />
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

function ReviewsSection({
  contractor,
  preview,
}: {
  contractor: Contractor;
  preview: boolean;
}) {
  const reviews = contractor.reviewDetails ?? [];
  return (
    <View style={styles.section}>
      <SectionTitle title="Client reviews" />
      {reviews.length === 0 ? (
        <Surface style={styles.emptyCard} elevation={0}>
          <Text style={styles.emptyTitle}>Review details unavailable</Text>
          <Text style={styles.emptyText}>
            {contractor.rating} rating from {contractor.reviews} reviews.
          </Text>
        </Surface>
      ) : (
        (preview ? reviews.slice(0, 2) : reviews).map((review) => (
          <Surface key={review.id} style={styles.reviewCard} elevation={0}>
            <View style={styles.reviewHeader}>
              <ProfileAvatar
                name={review.author}
                size={40}
                uri={review.avatarUrl}
              />
              <View style={styles.reviewAuthor}>
                <Text style={styles.cardName}>{review.author}</Text>
                <Text style={styles.reviewRating}>★ {review.rating} / 5</Text>
              </View>
            </View>
            <Text style={styles.reviewText}>{review.comment}</Text>
          </Surface>
        ))
      )}
    </View>
  );
}

export function ProfileScreen({
  contractor,
  contractors,
  favorite,
  onToggleFavorite,
  onSelectContractor,
  onProceed,
}: Props) {
  const [tab, setTab] = useState<ProfileTab>('Overview');
  const [compareOpen, setCompareOpen] = useState(false);
  const similar = contractors.filter(
    (item) =>
      item.id !== contractor.id && item.specialty === contractor.specialty,
  );
  const alternatives = contractors.filter((item) => item.id !== contractor.id);
  const stats = [
    { label: 'Projects completed', value: String(contractor.projects) },
    {
      label: 'Response rate',
      value: contractor.responseRate ?? 'Not available',
    },
    {
      label: 'Experience',
      value:
        contractor.experienceYears === undefined
          ? 'Not available'
          : `${contractor.experienceYears} years`,
    },
    {
      label: 'Client satisfaction',
      value: contractor.clientSatisfaction ?? 'Not available',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader testID="screen-header" style={styles.profileCard}>
          <View style={styles.profileTop}>
            <ProfileAvatar
              name={contractor.name}
              size={72}
              uri={contractor.avatarUrl}
            />
            <FavoriteButton favorite={favorite} onPress={onToggleFavorite} />
          </View>
          <Text style={styles.name}>{contractor.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.specialty}>
              {contractor.specialty} contractor
            </Text>
            {contractor.verified === true && (
              <Text style={styles.verified}>✓ Verified</Text>
            )}
          </View>
          <Text style={styles.rating}>
            <Text style={styles.star}>★</Text> {contractor.rating}
            <Text style={styles.ratingDetail}>
              {' '}
              · {contractor.reviews} reviews
            </Text>
          </Text>
          {favorite && (
            <Text style={styles.favoriteHint}>Saved for this session</Text>
          )}
        </ScreenHeader>

        <View style={styles.tabs} accessibilityRole="tablist">
          {tabs.map((item) => (
            <TouchableRipple
              key={item}
              onPress={() => setTab(item)}
              style={[styles.tab, tab === item && styles.tabSelected]}
              accessibilityRole="tab"
              accessibilityLabel={item}
              accessibilityState={{ selected: tab === item }}
            >
              <Text
                style={[styles.tabText, tab === item && styles.tabTextSelected]}
              >
                {item}
              </Text>
            </TouchableRipple>
          ))}
        </View>

        {tab === 'Overview' && (
          <>
            <View style={styles.section}>
              <SectionTitle title="At a glance" />
              <View style={styles.stats}>
                {stats.map((stat) => (
                  <StatCard key={stat.label} {...stat} />
                ))}
              </View>
              <Text style={styles.onTime}>
                On-time rate: {contractor.onTimeRate}
              </Text>
            </View>
            <PortfolioSection projects={contractor.portfolio ?? []} preview />
            <ReviewsSection contractor={contractor} preview />
            <View style={styles.section}>
              <SectionTitle title="Similar contractors" />
              {similar.length === 0 ? (
                <Text style={styles.emptyText}>
                  No similar contractors available yet.
                </Text>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.similarRow}
                >
                  {similar.map((item) => (
                    <TouchableRipple
                      key={item.id}
                      style={styles.similarCard}
                      onPress={() => onSelectContractor(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${item.name}`}
                    >
                      <View>
                        <ProfileAvatar
                          name={item.name}
                          size={40}
                          uri={item.avatarUrl}
                        />
                        <Text style={styles.similarName}>{item.name}</Text>
                        <Text style={styles.similarRating}>
                          ★ {item.rating} · {item.reviews} reviews
                        </Text>
                      </View>
                    </TouchableRipple>
                  ))}
                </ScrollView>
              )}
            </View>
          </>
        )}
        {tab === 'Portfolio' && (
          <PortfolioSection
            projects={contractor.portfolio ?? []}
            preview={false}
          />
        )}
        {tab === 'Reviews' && (
          <ReviewsSection contractor={contractor} preview={false} />
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          testID="bottom-action"
          mode="contained"
          onPress={onProceed}
          buttonColor={colors.gold}
          textColor={colors.navy}
          style={styles.hireButton}
          contentStyle={styles.hireContent}
          labelStyle={styles.hireLabel}
        >
          Hire Contractor
        </Button>
        <Text style={styles.footerHint}>
          View sample project scope · No booking made
        </Text>
        <Button
          mode="text"
          onPress={() => setCompareOpen(true)}
          textColor={colors.navy}
          contentStyle={styles.compareContent}
          labelStyle={styles.compareLabel}
        >
          Compare Contractors
        </Button>
      </View>
      <Portal>
        <Dialog
          visible={compareOpen}
          onDismiss={() => setCompareOpen(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Compare contractors</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogContent}>
            <ScrollView>
              {[contractor, ...alternatives].map((item) => (
                <View key={item.id} style={styles.compareRow}>
                  <Text style={styles.cardName}>
                    {item.name}
                    {item.id === contractor.id ? ' · Current' : ''}
                  </Text>
                  <Text style={styles.emptyText}>
                    {item.specialty} · ★ {item.rating} ({item.reviews}) ·{' '}
                    {item.projects} projects · {item.onTimeRate} on time
                  </Text>
                  {item.id !== contractor.id && (
                    <Button
                      mode="text"
                      textColor={colors.navy}
                      accessibilityLabel={`View ${item.name} profile`}
                      onPress={() => {
                        setCompareOpen(false);
                        onSelectContractor(item);
                      }}
                    >
                      View profile
                    </Button>
                  )}
                </View>
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setCompareOpen(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 24 },
  profileCard: { padding: 16 },
  profileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  avatar: { backgroundColor: colors.soft },
  avatarText: { color: colors.navy, fontWeight: '700' },
  favorite: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  name: { color: colors.navy, fontSize: 24, fontWeight: '700', marginTop: 16 },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  specialty: { color: colors.muted, fontSize: 14 },
  verified: {
    color: FLAT_TOKENS.colors.success,
    fontWeight: '700',
    fontSize: 12,
    backgroundColor: FLAT_TOKENS.colors.successSoft,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rating: { color: colors.navy, fontWeight: '700', fontSize: 15, marginTop: 8 },
  star: { color: FLAT_TOKENS.colors.warning },
  ratingDetail: { color: colors.muted, fontWeight: '400' },
  favoriteHint: { color: colors.muted, fontSize: 12, marginTop: 8 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.soft,
    borderRadius: 16,
    padding: 4,
    marginTop: 16,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  tabSelected: { backgroundColor: colors.surface },
  tabText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  tabTextSelected: { color: colors.navy, fontWeight: '700' },
  section: { marginTop: 24 },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCard: {
    width: '48%',
    flexGrow: 1,
    minHeight: 88,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'center',
  },
  statValue: { color: colors.navy, fontSize: 16, fontWeight: '700' },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 4 },
  onTime: { color: colors.muted, fontSize: 13, marginTop: 8 },
  portfolioImage: {
    height: 112,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.soft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredImage: { height: 208, borderRadius: 20 },
  imageFallback: { color: colors.muted },
  imageCaption: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    alignItems: 'flex-start',
  },
  imageCaptionText: {
    color: colors.surface,
    backgroundColor: 'rgba(11, 37, 69, 0.8)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  galleryItem: { width: '48%', flexGrow: 1 },
  emptyPortfolio: {
    minHeight: 160,
    borderRadius: 20,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  emptyCard: { backgroundColor: colors.surface, borderRadius: 16, padding: 16 },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  reviewAuthor: { flex: 1 },
  cardName: { color: colors.navy, fontSize: 14, fontWeight: '700' },
  reviewRating: { color: '#8A5600', fontSize: 13, marginTop: 4 },
  reviewText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  similarRow: { gap: 8 },
  similarCard: {
    width: 184,
    minHeight: 136,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  similarName: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  similarRating: { color: colors.muted, fontSize: 12, marginTop: 4 },
  footer: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  hireButton: { borderRadius: 16 },
  hireContent: { minHeight: 48 },
  hireLabel: { fontWeight: '700', fontSize: 15 },
  footerHint: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  compareContent: { minHeight: 44 },
  compareLabel: { fontWeight: '700', fontSize: 13 },
  dialog: { backgroundColor: colors.surface, borderRadius: 24 },
  dialogContent: { maxHeight: 400, paddingHorizontal: 24 },
  compareRow: { paddingVertical: 12 },
});
