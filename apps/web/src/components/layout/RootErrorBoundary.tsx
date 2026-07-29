import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Card, EmptyState } from '@/components/primitives';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/**
 * RootErrorBoundary — last-resort renderer when a render-phase error
 * escapes the route tree. Keeps the shell responsive so users can
 * recover without a hard reload.
 */
export class RootErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // eslint-disable-next-line no-console
    console.error('[RootErrorBoundary]', error, info);
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-6">
        <Card className="w-full">
          <Card.Body>
            <EmptyState
              title="Something went wrong"
              description={this.state.error.message || 'An unexpected error occurred.'}
              action={
                <Button onClick={this.reset}>Try again</Button>
              }
            />
          </Card.Body>
        </Card>
      </div>
    );
  }
}