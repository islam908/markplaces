/**
 * Global Error Handler — catches unhandled errors and promise rejections.
 * Sets up structured logging and prevents uncaught crashes.
 * 
 * Import this in main.tsx to activate.
 */

interface ErrorLog {
  type: 'error' | 'unhandledrejection' | 'api' | 'render';
  message: string;
  stack?: string;
  url?: string;
  timestamp: string;
  extra?: Record<string, unknown>;
}

const MAX_LOGS = 50;
const errorLogs: ErrorLog[] = [];

/** Add an error to the structured log buffer. */
export function logError(entry: Omit<ErrorLog, 'timestamp'>) {
  const log: ErrorLog = {
    ...entry,
    timestamp: new Date().toISOString(),
  };

  errorLogs.push(log);
  if (errorLogs.length > MAX_LOGS) errorLogs.shift();

  // Console output in development
  if (import.meta.env.DEV) {
    console.error(`[${log.type}] ${log.message}`, log.extra ?? '');
  }
}

/** Get all buffered error logs (for debugging / sending to server). */
export function getErrorLogs(): readonly ErrorLog[] {
  return errorLogs;
}

/** Clear log buffer. */
export function clearErrorLogs(): void {
  errorLogs.length = 0;
}

/** Initialize global listeners. Call once in main.tsx. */
export function initGlobalErrorHandlers(): void {
  // Catch unhandled JS errors
  window.addEventListener('error', (event) => {
    logError({
      type: 'error',
      message: event.message || 'Unknown error',
      stack: event.error?.stack,
      url: event.filename,
      extra: { line: event.lineno, col: event.colno },
    });
  });

  // Catch unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    logError({
      type: 'unhandledrejection',
      message: reason?.message || String(reason) || 'Unhandled promise rejection',
      stack: reason?.stack,
    });
  });
}
