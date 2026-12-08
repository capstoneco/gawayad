import { Component, Suspense, type ReactNode } from 'react';
import styles from './lazy-boundary.module.scss';

export class LazyBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed)
      return (
        <div className={styles.fallback} role="alert">
          <strong>This view could not load.</strong>
          <p>Reload to try again. Demo changes will reset.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    return (
      <Suspense
        fallback={
          <div className={styles.fallback} role="status">
            Loading view…
          </div>
        }
      >
        {this.props.children}
      </Suspense>
    );
  }
}
