import type { HTMLAttributes, ReactNode } from 'react';
import { cna } from '@/lib/cna';

/**
 * Card — neutral surface for grouping content. Provides:
 *   - <Card>           : base panel
 *   - <Card.Header>    : padded title row with optional eyebrow
 *   - <Card.Body>      : main content area
 *   - <Card.Footer>    : bottom row, separated by a hairline
 *
 * Padding and shadow are configurable via props so dashboards can opt into
 * more or less breathing room.
 */

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'raised';
  children?: ReactNode;
}

function CardRoot({
  elevation = 'flat',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cna(
        'rounded-lg border border-border bg-white',
        elevation === 'raised' && 'shadow-card',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

interface SectionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

function CardHeader({ className, children, ...rest }: SectionProps) {
  return (
    <div
      className={cna('border-b border-border px-5 py-4', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

function CardBody({ className, children, ...rest }: SectionProps) {
  return (
    <div className={cna('px-5 py-4', className)} {...rest}>
      {children}
    </div>
  );
}

function CardFooter({ className, children, ...rest }: SectionProps) {
  return (
    <div
      className={cna('border-t border-border px-5 py-3', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
});