import { handleLocalApi } from './localBackend';

const TOKEN_KEY = 'operix_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // On static deployments (e.g. *.vercel.app) without a configured API backend,
  // use the standalone browser persistence engine directly.
  const isLocalHost =
    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
  if (!isLocalHost || (token && token.startsWith('local-token-'))) {
    return handleLocalApi<T>(path, options, token);
  }

  try {
    const response = await fetch(path, { ...options, headers });
    if (response.status === 404 || response.status === 405 || response.status >= 502) {
      return handleLocalApi<T>(path, options, token);
    }
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const errData = await response.json();
        if (typeof errData.detail === 'string') {
          message = errData.detail;
        } else if (Array.isArray(errData.detail) && errData.detail[0]?.msg) {
          message = errData.detail[0].msg;
        }
      } catch {
        // Static 404/HTML error page from Vercel -> fallback to localBackend
        return handleLocalApi<T>(path, options, token);
      }
      throw new Error(message);
    }
    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof TypeError) {
      return handleLocalApi<T>(path, options, token);
    }
    throw err;
  }
}

export async function downloadCsvReport(reportType: string): Promise<void> {
  const token = getStoredToken();
  let csvText = '';
  try {
    const res = await fetch(`/api/reports/export/csv?report_type=${encodeURIComponent(reportType)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) {
      csvText = await res.text();
    }
  } catch {
    // fallback below
  }

  if (!csvText) {
    const data = await handleLocalApi<{ items: Array<Record<string, unknown>> }>(
      reportType === 'customers'
        ? '/api/crm/customers'
        : reportType === 'orders'
        ? '/api/supply-chain/orders'
        : reportType === 'attendance'
        ? '/api/employees'
        : '/api/inventory/products',
      {},
      token
    );
    const rows = data.items || [];
    if (rows.length > 0) {
      const keys = Object.keys(rows[0]);
      csvText = [keys.join(','), ...rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? '')).join(','))].join('\n');
    } else {
      csvText = 'No records\n';
    }
  }

  const blob = new Blob([csvText], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `operix-${reportType}-report.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
