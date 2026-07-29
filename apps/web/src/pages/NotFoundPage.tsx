import { Link } from 'react-router-dom';
import { Card, EmptyState } from '@/components/primitives';

/**
 * NotFoundPage — rendered for every unknown route.
 */
export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-6 py-16">
      <Card>
        <Card.Body>
          <EmptyState
            title="Page not found"
            description="The page you're looking for doesn't exist or was moved."
            action={
              <Link
                to="/"
                className="inline-flex h-10 items-center justify-center rounded bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-ring"
              >
                Back to home
              </Link>
            }
          />
        </Card.Body>
      </Card>
    </div>
  );
}