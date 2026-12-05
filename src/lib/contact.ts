/**
 * Contact form delivery.
 *
 * If VITE_WEB3FORMS_KEY is set at build time, messages are posted to Web3Forms
 * (free, no backend) and arrive in the inbox tied to that key. The key is meant
 * to be public (it is restricted to your domain in the Web3Forms dashboard).
 * Without the key, the form falls back to opening the visitor's mail client.
 */
const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ?? '';

export const HAS_DIRECT_DELIVERY = WEB3FORMS_KEY.length > 0;

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  subject: string;
}

export async function sendContactMessage(payload: ContactPayload, honeypot: string): Promise<void> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        from_name: payload.name,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        botcheck: honeypot,
      }),
      signal: controller.signal,
    });
    const result = (await response.json()) as { success?: boolean };
    if (!response.ok || !result.success) {
      throw new Error('Contact delivery failed');
    }
  } finally {
    window.clearTimeout(timeout);
  }
}
