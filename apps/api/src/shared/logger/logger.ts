import pino, { type Logger } from 'pino';

/**
 * Application-wide logger.
 * Pretty in development, JSON in production. Redacts sensitive keys.
 */
const isDevelopment = process.env.NODE_ENV !== 'production';

export const logger: Logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      '*.password',
      '*.token',
      '*.secret',
    ],
    censor: '[REDACTED]',
  },
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'SYS:HH:MM:ss.l' },
      }
    : undefined,
});

export const childLogger = (bindings: Record<string, unknown>): Logger =>
  logger.child(bindings);