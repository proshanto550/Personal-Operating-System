/**
 * Ambient module declarations.
 * Augment the Express Request with our shared properties.
 */
declare global {
  namespace Express {
    interface Request {
      requestId: string;
      user?: import('./auth-context').AuthUser;
    }
  }
}

export {};
