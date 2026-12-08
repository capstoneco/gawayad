import { GawaYadRoute, useGawaYad } from '@gawa-yad/gawa-yad/data-access';
import {
  ActivityScreen,
  AgreementScreen,
  ClosureScreen,
  FeedbackScreen,
  HelpScreen,
  PaymentScreen,
  ApproveScreen,
  CompareScreen,
  ConcernScreen,
  InspectionScreen,
  MilestoneScreen,
  BottomNavigation,
  DiscoverScreen,
  FLAT_TOKENS,
  NavItem,
  ProfileScreen,
  ProgressScreen,
  QuotationScreen,
} from '@gawa-yad/gawa-yad/ui';
import { Platform, StatusBar, StyleSheet } from 'react-native';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';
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

const NAV_ITEMS: NavItem<GawaYadRoute>[] = [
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
    projectState,
    milestoneId,
    openMilestone,
    approveMilestone,
    raiseConcern,
    quotations,
    quotationId,
    openQuotation,
    selectedQuotationId,
    confirmSelection,
    agreementSetup,
    closure,
    activity,
    submitFeedback,
    openActivity,
  } = useGawaYad();
  const profileQuotation = quotations.find(
    (q) => q.contractorId === selectedContractor.id,
  );
  const selectedQuotation = quotations.find(
    (q) => q.id === selectedQuotationId,
  );
  const milestone = projectState.milestones.find((m) => m.id === milestoneId);
  const inspection = projectState.inspections.find(
    (i) => i.milestoneId === milestoneId,
  );
  const activeTab: GawaYadRoute =
    screen === 'compare' || screen === 'quotation'
      ? 'profile'
      : [
            'agreement',
            'milestone',
            'inspection',
            'concern',
            'payment',
            'closure',
            'feedback',
          ].includes(screen)
        ? 'progress'
        : screen === 'activity'
          ? 'discover'
          : screen === 'help'
            ? 'profile'
            : screen;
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
            unreadActivity={activity.filter((a) => !a.read).length}
            onOpenActivity={() => setScreen('activity')}
            topInset={floatingNav ? insets.top : 0}
            bottomInset={floatingNav ? insets.bottom + 72 : 0}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            key={selectedContractor.id}
            contractor={selectedContractor}
            favorite={favoriteIds.includes(selectedContractor.id)}
            onToggleFavorite={() => toggleFavorite(selectedContractor.id)}
            onReviewQuotation={
              profileQuotation && (() => openQuotation(profileQuotation.id))
            }
            onCompare={() => setScreen('compare')}
            onOpenHelp={() => setScreen('help')}
          />
        )}

        {screen === 'compare' && (
          <CompareScreen
            contractors={contractors}
            quotations={quotations}
            onViewQuotation={openQuotation}
            onBack={() => setScreen('profile')}
          />
        )}

        {screen === 'quotation' && (
          <QuotationScreen
            quotations={quotations}
            quotationId={quotationId}
            contractors={contractors}
            selectedQuotationId={selectedQuotationId}
            onNavigate={openQuotation}
            onConfirmSelection={confirmSelection}
            onReviewAgreement={() => setScreen('agreement')}
            onBack={() => setScreen('compare')}
          />
        )}

        {screen === 'agreement' && (
          <AgreementScreen
            contractor={contractors.find(
              (c) => c.id === selectedQuotation?.contractorId,
            )}
            quotation={selectedQuotation}
            setup={agreementSetup}
            onViewProject={() => setScreen('progress')}
            onBack={() => setScreen('quotation')}
          />
        )}

        {screen === 'progress' && (
          <ProgressScreen
            project={project}
            milestones={projectState.milestones}
            updates={projectState.updates}
            onOpenMilestone={openMilestone}
            onOpenClosure={() => setScreen('closure')}
          />
        )}

        {screen === 'milestone' && (
          <MilestoneScreen
            milestone={milestone}
            updates={projectState.updates.filter(
              (u) => u.milestoneId === milestoneId,
            )}
            inspection={inspection}
            concerns={projectState.concerns}
            onApprove={approveMilestone}
            onRaiseConcern={(id) => openMilestone(id, 'concern')}
            onOpenInspection={() =>
              openMilestone(milestone?.id ?? '', 'inspection')
            }
            onOpenPayment={() => openMilestone(milestone?.id ?? '', 'payment')}
            onBack={() => setScreen('progress')}
          />
        )}

        {screen === 'payment' && (
          <PaymentScreen
            project={project}
            milestone={milestone}
            inspection={inspection}
            payment={closure.payments.find(
              (p) => p.milestoneId === milestoneId,
            )}
            onBack={() => setScreen('milestone')}
          />
        )}

        {screen === 'closure' && (
          <ClosureScreen
            project={project}
            milestones={projectState.milestones}
            closure={closure}
            onOpenPayment={(id) => openMilestone(id, 'payment')}
            onFeedback={() => setScreen('feedback')}
            onBack={() => setScreen('progress')}
          />
        )}

        {screen === 'feedback' && (
          <FeedbackScreen
            closure={closure}
            onSubmit={submitFeedback}
            onBack={() => setScreen('closure')}
          />
        )}

        {screen === 'activity' && (
          <ActivityScreen
            events={activity}
            onOpen={openActivity}
            onBack={() => setScreen('discover')}
          />
        )}

        {screen === 'help' && (
          <HelpScreen onBack={() => setScreen('profile')} />
        )}

        {screen === 'inspection' && (
          <InspectionScreen
            milestone={milestone}
            inspection={inspection}
            onBack={() => setScreen('milestone')}
          />
        )}

        {screen === 'concern' && (
          <ConcernScreen
            key={milestoneId}
            milestone={milestone}
            onSubmit={raiseConcern}
            onViewMilestone={() => setScreen('milestone')}
            onBack={() => setScreen('milestone')}
          />
        )}

        {screen === 'approve' && (
          <ApproveScreen
            project={project}
            state={projectState}
            onApprove={approveMilestone}
            onRaiseConcern={(id) => openMilestone(id, 'concern')}
            onOpenInspection={(id) => openMilestone(id, 'inspection')}
          />
        )}

        <BottomNavigation
          items={NAV_ITEMS}
          activeKey={activeTab}
          onChange={setScreen}
          overlay={floatingNav}
          background={<GlassBackground />}
        />
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.background },
});
