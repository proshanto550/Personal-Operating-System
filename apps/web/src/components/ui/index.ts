/**
 * UI barrel. Re-exports primitive building blocks so feature pages can
 * import a curated set from a single path. Add new public UI primitives
 * here when they should be considered stable for app-level use.
 */
export {
  Button,
  Card,
  Input,
  Spinner,
  Badge,
  EmptyState,
} from '@/components/primitives';
export type {
  ButtonProps,
  ButtonVariant,
  ButtonSize,
  InputProps,
  BadgeTone,
} from '@/components/primitives';