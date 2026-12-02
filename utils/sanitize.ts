/**
 * Frontend XSS & HTML Sanitization Utilities.
 * Delegates to window.DOMPurify when loaded via CDN/package and applies a strict
 * zero-dependency sanitizer baseline for scripts, inline event handlers, and unsafe protocols.
 */

const UNSAFE_TAG_RE = /<\s*(script|iframe|object|embed|style|link|meta|base|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>|<\s*(script|iframe|object|embed|link|meta|base)[^>]*\/?>/gi;
const EVENT_HANDLER_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const UNSAFE_PROTOCOL_RE = /(href|src|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi;

export function sanitizePlainText(input: string | null | undefined): string {
  if (!input) return '';
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

export function sanitizeHtml(dirtyHtml: string | null | undefined): string {
  if (!dirtyHtml) return '';
  const raw = String(dirtyHtml);

  if (
    typeof window !== 'undefined' &&
    (window as any).DOMPurify &&
    typeof (window as any).DOMPurify.sanitize === 'function'
  ) {
    return (window as any).DOMPurify.sanitize(raw, {
      FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'style', 'form'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
    });
  }

  return raw
    .replace(UNSAFE_TAG_RE, '')
    .replace(EVENT_HANDLER_RE, '')
    .replace(UNSAFE_PROTOCOL_RE, '$1="#"');
}

export function sanitizeSafeUrl(url: string | null | undefined): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '#';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html')
  ) {
    return '#';
  }
  return trimmed;
}
