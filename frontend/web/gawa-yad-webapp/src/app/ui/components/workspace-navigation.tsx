import type { ReactNode } from 'react';
import type { ContractorSection } from '../../domain/models/contractor';
import styles from '../screens/contractor.module.scss';

type IconName =
  | 'dashboard'
  | 'projects'
  | 'opportunities'
  | 'quotes'
  | 'inspections'
  | 'payments'
  | 'closure'
  | 'profile'
  | 'screening';

const NAV_GROUPS: {
  label: string;
  items: { section: ContractorSection; icon: IconName; primary?: true }[];
}[] = [
  {
    label: 'Work',
    items: [
      { section: 'Overview', icon: 'dashboard', primary: true },
      { section: 'Projects', icon: 'projects', primary: true },
      { section: 'Opportunities', icon: 'opportunities', primary: true },
      { section: 'Quotations', icon: 'quotes' },
      { section: 'Inspections', icon: 'inspections' },
      { section: 'Payments', icon: 'payments', primary: true },
      { section: 'Closure', icon: 'closure' },
    ],
  },
  {
    label: 'Credentials',
    items: [
      { section: 'Profile', icon: 'profile' },
      { section: 'Screening', icon: 'screening' },
    ],
  },
];

const ICON_PATHS: Record<IconName, ReactNode> = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  projects: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" />
    </>
  ),
  opportunities: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.8 8.2-2.5 5.1-5.1 2.5 2.5-5.1 5.1-2.5Z" />
    </>
  ),
  quotes: (
    <>
      <path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
      <path d="M14 3.5v5h5M9 13h6m-6 4h6" />
    </>
  ),
  inspections: (
    <>
      <path d="M8 3.5h8l4 4V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5l4-4Z" />
      <path d="M8 3.5v5h8v-5m-6 10 1.5 1.5L15 12" />
    </>
  ),
  payments: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 8.5c-.6-.7-1.6-1-2.8-1-1.4 0-2.5.8-2.5 1.9 0 2.9 5.6 1.1 5.6 4.2 0 1.2-1.2 2.1-2.8 2.1-1.2 0-2.3-.4-3-1.3M12 5.5v13" />
    </>
  ),
  closure: (
    <>
      <path d="M5 21V4m1 1h12l-2.5 3L18 11H6" />
      <path d="M9 16h6" />
    </>
  ),
  profile: (
    <>
      <path d="M3 21h18M5 21V8l7-4 7 4v13M9 21v-7h6v7M8 10h.01M12 10h.01M16 10h.01" />
    </>
  ),
  screening: (
    <>
      <path d="m12 3 8 3v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z" />
      <path d="m9 11.5 2 2 4-4" />
    </>
  ),
};

function WorkspaceIcon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.navIcon}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

// On mobile the primary destinations live in the bottom bar, not the drawer.
export function WorkspaceNavigation({
  section,
  mobile,
  onNavigate,
}: {
  section: ContractorSection;
  mobile: boolean;
  onNavigate: (section: ContractorSection) => void;
}) {
  return (
    <nav
      id="contractor-workspace-navigation"
      className={styles.navigation}
      aria-label="Contractor workspace"
    >
      {NAV_GROUPS.map((group) => {
        const items = mobile
          ? group.items.filter((item) => !item.primary)
          : group.items;
        if (items.length === 0) return null;
        return (
          <div className={styles.navGroup} key={group.label}>
            <span className={styles.navGroupLabel}>{group.label}</span>
            {items.map(({ section: item, icon }) => (
              <button
                key={item}
                type="button"
                title={item}
                aria-current={section === item ? 'page' : undefined}
                onClick={() => onNavigate(item)}
              >
                <WorkspaceIcon name={icon} />
                <span>{item}</span>
              </button>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

export function BottomNavigation({
  section,
  inert,
  onNavigate,
}: {
  section: ContractorSection;
  inert: boolean;
  onNavigate: (section: ContractorSection) => void;
}) {
  return (
    <nav className={styles.bottomNav} aria-label="Primary" inert={inert}>
      {NAV_GROUPS.flatMap((group) => group.items)
        .filter((item) => item.primary)
        .map(({ section: item, icon }) => (
          <button
            key={item}
            type="button"
            aria-current={section === item ? 'page' : undefined}
            onClick={() => onNavigate(item)}
          >
            <WorkspaceIcon name={icon} />
            <span>{item}</span>
          </button>
        ))}
    </nav>
  );
}
