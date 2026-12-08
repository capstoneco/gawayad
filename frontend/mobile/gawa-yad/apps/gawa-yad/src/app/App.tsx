import { GawaYadRoute, useGawaYad } from '@gawa-yad/gawa-yad/data-access';
import {
  ApproveScreen,
  AppIcon,
  DiscoverScreen,
  FLAT_TOKENS,
  ProfileScreen,
  ProgressScreen,
} from '@gawa-yad/gawa-yad/ui';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import {
  MD3LightTheme,
  PaperProvider,
  Text,
  TouchableRipple,
} from 'react-native-paper';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { GlassBackground } from './GlassBackground';

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: FLAT_TOKENS.colors.navy,
    secondary: FLAT_TOKENS.colors.gold,
    background: FLAT_TOKENS.colors.background,
    surface: FLAT_TOKENS.colors.surface,
    outline: FLAT_TOKENS.colors.border,
  },
};

const NAV_ITEMS: {
  key: GawaYadRoute;
  label: string;
  icon: 'home' | 'profile' | 'projects' | 'approve';
}[] = [
  { key: 'discover', label: 'Home', icon: 'home' },
  { key: 'profile', label: 'Profile', icon: 'profile' },
  { key: 'progress', label: 'Projects', icon: 'projects' },
  { key: 'approve', label: 'Approve', icon: 'approve' },
];

export default function App({
  mapsApiKeyConfigured,
}: {
  mapsApiKeyConfigured?: boolean;
}) {
  const {
    screen,
    setScreen,
    filter,
    setFilter,
    search,
    setSearch,
    filteredContractors,
    contractors,
    selectedContractor,
    selectContractor,
    favoriteIds,
    toggleFavorite,
    project,
    milestones,
    releaseMilestonePayment,
  } = useGawaYad();
  const insets = useSafeAreaInsets();
  const floatingNav = Platform.OS === 'ios' && screen === 'discover';

  return (
    <PaperProvider theme={theme}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />
      <SafeAreaView
        testID="app-safe-area"
        style={styles.container}
        edges={floatingNav ? ['left', 'right'] : ['top', 'left', 'right']}
      >
        {screen === 'discover' && (
          <DiscoverScreen
            search={search}
            onSearchChange={setSearch}
            filter={filter}
            onFilterChange={setFilter}
            contractors={filteredContractors}
            onSelectContractor={selectContractor}
            mapsAvailable={
              Platform.OS !== 'android' || mapsApiKeyConfigured === true
            }
            topInset={floatingNav ? insets.top : 0}
            bottomInset={floatingNav ? insets.bottom + 72 : 0}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            key={selectedContractor.id}
            contractor={selectedContractor}
            contractors={contractors}
            favorite={favoriteIds.includes(selectedContractor.id)}
            onToggleFavorite={() => toggleFavorite(selectedContractor.id)}
            onSelectContractor={selectContractor}
            onProceed={() => setScreen('progress')}
          />
        )}

        {screen === 'progress' && (
          <ProgressScreen
            project={project}
            milestones={milestones}
            onReviewApproval={() => setScreen('approve')}
          />
        )}

        {screen === 'approve' && (
          <ApproveScreen
            milestones={milestones}
            onReleasePayment={releaseMilestonePayment}
          />
        )}

        <SafeAreaView
          style={[
            styles.navSafeArea,
            Platform.OS === 'ios' && styles.iosNavSafeArea,
            floatingNav && styles.floatingNavSafeArea,
          ]}
          edges={['bottom']}
        >
          <View
            testID="main-tab-bar"
            accessibilityRole="tablist"
            style={[
              styles.bottomNav,
              Platform.OS === 'ios' && styles.iosBottomNav,
            ]}
          >
            {Platform.OS === 'ios' && <GlassBackground />}
            {NAV_ITEMS.map((nav) => (
              <TouchableRipple
                key={nav.key}
                style={styles.navItem}
                onPress={() => setScreen(nav.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: screen === nav.key }}
                accessibilityLabel={nav.label}
              >
                <View
                  style={[
                    styles.navItemContent,
                    Platform.OS === 'ios' &&
                      screen === nav.key &&
                      styles.iosNavItemActive,
                  ]}
                >
                  <AppIcon
                    name={nav.icon}
                    size={Platform.OS === 'ios' ? 24 : 20}
                    color={
                      screen === nav.key
                        ? FLAT_TOKENS.colors.navy
                        : FLAT_TOKENS.colors.muted
                    }
                  />
                  <Text
                    style={[
                      styles.navText,
                      Platform.OS === 'ios' && styles.iosNavText,
                      screen === nav.key && styles.navTextActive,
                    ]}
                  >
                    {nav.label}
                  </Text>
                </View>
              </TouchableRipple>
            ))}
          </View>
        </SafeAreaView>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.background },
  navSafeArea: { backgroundColor: FLAT_TOKENS.colors.surface },
  iosNavSafeArea: { backgroundColor: FLAT_TOKENS.colors.background },
  floatingNavSafeArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: FLAT_TOKENS.colors.surface,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: FLAT_TOKENS.colors.chipBg,
  },
  iosBottomNav: {
    backgroundColor: 'transparent',
    minHeight: 49,
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: FLAT_TOKENS.colors.border,
    borderRadius: 28,
    shadowColor: FLAT_TOKENS.colors.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  navItem: {
    flex: 1,
    minHeight: 48,
  },
  navItemContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iosNavItemActive: {
    backgroundColor: 'rgba(11, 37, 69, 0.08)',
    borderRadius: 22,
  },
  navText: { fontSize: 11, color: FLAT_TOKENS.colors.muted, fontWeight: '600' },
  iosNavText: { fontSize: 10, fontWeight: '500' },
  navTextActive: { color: FLAT_TOKENS.colors.navy, fontWeight: '800' },
});
