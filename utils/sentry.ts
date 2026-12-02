/**
 * Zero-dependency browser error telemetry bridge compatible with Sentry Envelope API.
 * Activates automatically when NEXT_PUBLIC_SENTRY_DSN is set.
 */

let listenersRegistered = false;

export async function captureFrontendException(
  error: unknown,
  extra?: Record<string, unknown>,
): Promise<void> {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn || typeof window === 'undefined') return;

  try {
    const parsed = new URL(dsn);
    const publicKey = parsed.username;
    const projectId = parsed.pathname.replace(/^\//, '');
    if (!publicKey || !projectId) return;

    const envelopeUrl = `${parsed.protocol}//${parsed.host}/api/${projectId}/envelope/`;
    const eventId = Math.random().toString(36).slice(2).padEnd(32, '0').slice(0, 32);
    const errObj = error instanceof Error ? error : new Error(String(error));

    const header = JSON.stringify({ event_id: eventId, dsn });
    const itemHeader = JSON.stringify({ type: 'event' });
    const payload = JSON.stringify({
      event_id: eventId,
      timestamp: new Date().toISOString(),
      level: 'error',
      platform: 'javascript',
      environment: process.env.NODE_ENV || 'development',
      message: errObj.message,
      request: { url: window.location.href },
      extra: {
        ...extra,
        stack: errObj.stack,
      },
    });

    await fetch(envelopeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-sentry-envelope',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${publicKey}`,
      },
      body: `${header}\n${itemHeader}\n${payload}`,
      keepalive: true,
    });
  } catch {
    // Telemetry failures should never interrupt UX
  }
}

export function initFrontendErrorMonitoring(): () => void {
  if (typeof window === 'undefined' || listenersRegistered) {
    return () => {};
  }
  listenersRegistered = true;

  const onError = (event: ErrorEvent) => {
    void captureFrontendException(event.error || event.message, {
      source: event.filename,
      line: event.lineno,
      col: event.colno,
    });
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    void captureFrontendException(event.reason, { type: 'unhandledrejection' });
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    listenersRegistered = false;
  };
}
