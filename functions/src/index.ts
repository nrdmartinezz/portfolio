import { defineSecret } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';

/**
 * Service allowlist matches src/data/inquiries.ts.
 * Live mail needs the RESEND_API_KEY secret. webnrd.me is verified in Resend.
 * Accepted inquiries are recorded in HubSpot after reCAPTCHA v3.
 * RECAPTCHA_SECRET_KEY must exist before this function deploys.
 */
const resendApiKey = defineSecret('RESEND_API_KEY');
const recaptchaSecret = defineSecret('RECAPTCHA_SECRET_KEY');
const resendFrom = 'Nate Martinez <hello@webnrd.me>';

const TO = 'nrd.martinezz@gmail.com';
const MAX_BODY = 20_000;
const RECAPTCHA_MIN_SCORE = 0.5;

const HUBSPOT_PORTAL_ID = '248184602';
const HUBSPOT_FORM_ID = '1896e267-76c7-467e-9a3a-99b8b8d68b63';
const HUBSPOT_SUBMIT_URL = `https://api-na2.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`;

const SERVICES = new Map<string, string>([
  ['web-development', 'Web development'],
  ['local-seo', 'Local SEO'],
  ['social-media', 'Social media'],
  ['unsure', 'Not sure yet'],
]);

interface Reply {
  status: number;
  ok: boolean;
  error?: string;
}

interface HubSpotField {
  objectTypeId: '0-1';
  name: string;
  value: string;
}

interface RecaptchaResult {
  success?: boolean;
  score?: number;
  action?: string;
}

function cleanLine(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanMessage(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

const CAMPAIGN_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
] as const;

function campaignLines(payload: Record<string, unknown>): string[] {
  const lines: string[] = [];
  for (const key of CAMPAIGN_KEYS) {
    const value = cleanLine(asText(payload[key])).slice(0, 120);
    if (value) lines.push(`${key}: ${value}`);
  }
  return lines;
}

function isWebsite(value: string): boolean {
  if (value.length < 4 || value.length > 200) return false;
  if (/[\s<>]/.test(value)) return false;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withProtocol);
    return url.hostname.includes('.') && !url.username && !url.password;
  } catch {
    return false;
  }
}

function readPayload(body: unknown, rawBody: Buffer | undefined): Record<string, unknown> {
  if (body && typeof body === 'object' && !Buffer.isBuffer(body) && !Array.isArray(body)) {
    return body as Record<string, unknown>;
  }

  const raw = typeof body === 'string' ? body : rawBody?.toString('utf8');
  if (!raw) return {};

  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }

  return Object.fromEntries(new URLSearchParams(raw));
}

function wantsJson(accept: string | undefined, contentType: string | undefined): boolean {
  return (
    (accept ?? '').includes('application/json') || (contentType ?? '').includes('application/json')
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function contactPageUri(referer: string | undefined): string | undefined {
  if (!referer) return undefined;

  try {
    const url = new URL(referer);
    if (url.protocol !== 'https:' || url.hostname !== 'webnrd.me') return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function sendReply(
  res: {
    status: (code: number) => {
      json: (body: unknown) => void;
      type: (type: string) => { send: (body: string) => void };
    };
    set: (field: string, value: string) => void;
  },
  json: boolean,
  reply: Reply,
) {
  if (json) {
    res.status(reply.status).json(reply.ok ? { ok: true } : { ok: false, error: reply.error });
    return;
  }

  const title = reply.ok ? 'Message sent' : 'Message not sent';
  const text = reply.ok ? 'Your message is on its way.' : (reply.error ?? 'Message not sent.');
  res
    .status(reply.status)
    .type('html')
    .send(
      `<!doctype html><meta charset="utf-8"><title>${title}</title><p>${escapeHtml(text)}</p><p><a href="/#contact">Back to the site</a></p>`,
    );
}

const notSent: Reply = {
  status: 502,
  ok: false,
  error: 'Message not sent. Call or email instead.',
};

async function recaptchaAccepts(token: string): Promise<boolean> {
  const body = new URLSearchParams({
    secret: recaptchaSecret.value(),
    response: token,
  });
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return false;

  const result = (await response.json()) as RecaptchaResult;
  const accepted =
    result.success === true &&
    result.action === 'contact' &&
    typeof result.score === 'number' &&
    result.score >= RECAPTCHA_MIN_SCORE;

  if (!accepted) {
    console.error('reCAPTCHA rejected the submission', result.score ?? 'none');
  }
  return accepted;
}

async function recordInHubSpot(
  fields: HubSpotField[],
  pageUri: string | undefined,
): Promise<boolean> {
  const response = await fetch(HUBSPOT_SUBMIT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields,
      ...(pageUri ? { context: { pageUri } } : {}),
    }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    console.error('HubSpot rejected the submission', response.status);
    return false;
  }
  return true;
}

export const contact = onRequest(
  {
    region: 'us-west1',
    secrets: [resendApiKey, recaptchaSecret],
    invoker: 'public',
    cors: false,
    memory: '256MiB',
    timeoutSeconds: 20,
    maxInstances: 2,
  },
  async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const json = wantsJson(req.get('accept'), req.get('content-type'));

    if (req.method !== 'POST') {
      res.set('Allow', 'POST');
      sendReply(res, json, { status: 405, ok: false, error: 'Method not allowed.' });
      return;
    }

    const declaredLength = Number(req.get('content-length') ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY) {
      sendReply(res, json, { status: 413, ok: false, error: 'Message is too long.' });
      return;
    }

    const payload = readPayload(req.body, req.rawBody);
    if (cleanLine(asText(payload.hp_field))) {
      sendReply(res, json, { status: 200, ok: true });
      return;
    }

    const name = cleanLine(asText(payload.name));
    const email = cleanLine(asText(payload.email)).toLowerCase();
    const phone = cleanLine(asText(payload.phone));
    const city = cleanLine(asText(payload.city));
    const recaptchaToken = asText(payload.recaptchaToken).trim();
    const checkup = cleanLine(asText(payload.offer)) === 'checkup';

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
    const phoneOk = phone === '' || /^[0-9+().\-\s]{7,40}$/.test(phone);
    const nameOk = name.length >= 2 && name.length <= 80;
    const cityOk = city.length >= 2 && city.length <= 80;

    let serviceLabel = '';
    let message = '';
    let subject = '';

    if (checkup) {
      const practice = cleanLine(asText(payload.practice));
      const website = cleanLine(asText(payload.website));
      const issue = cleanMessage(asText(payload.issue));
      const practiceOk = practice.length >= 2 && practice.length <= 120;
      const issueOk = issue.length >= 10 && issue.length <= 4000;
      if (
        !nameOk ||
        !emailOk ||
        !phoneOk ||
        !cityOk ||
        !practiceOk ||
        !isWebsite(website) ||
        !issueOk
      ) {
        sendReply(res, json, {
          status: 400,
          ok: false,
          error: 'Check the name, practice, city, website, email, and the issue.',
        });
        return;
      }
      serviceLabel = SERVICES.get('web-development') ?? 'Web development';
      const campaign = campaignLines(payload);
      message = [
        `Practice: ${practice}`,
        `Website: ${website}`,
        `City: ${city}`,
        '',
        'Biggest issue:',
        issue,
        ...(campaign.length ? ['', 'Campaign:', ...campaign] : []),
      ].join('\n');
      subject = `Checkup inquiry from ${name} — ${practice}, ${city}`;
    } else {
      const service = cleanLine(asText(payload.service));
      message = cleanMessage(asText(payload.message));
      serviceLabel = SERVICES.get(service) ?? '';
      if (
        !nameOk ||
        !emailOk ||
        !phoneOk ||
        !serviceLabel ||
        !cityOk ||
        message.length < 10 ||
        message.length > 4000
      ) {
        sendReply(res, json, {
          status: 400,
          ok: false,
          error: 'Check the name, email, service, city, and message.',
        });
        return;
      }
      subject = `Inquiry from ${name} — ${serviceLabel}, ${city}`;
    }

    if (recaptchaToken.length < 20 || recaptchaToken.length > 4000) {
      sendReply(res, json, notSent);
      return;
    }

    try {
      const accepted = await recaptchaAccepts(recaptchaToken);
      if (!accepted) {
        sendReply(res, json, notSent);
        return;
      }
    } catch (error) {
      console.error('reCAPTCHA request failed', error instanceof Error ? error.name : 'unknown');
      sendReply(res, json, notSent);
      return;
    }

    const fields: HubSpotField[] = [
      { objectTypeId: '0-1', name: 'full_name', value: name },
      { objectTypeId: '0-1', name: 'email', value: email },
      { objectTypeId: '0-1', name: 'interested_in', value: serviceLabel },
      { objectTypeId: '0-1', name: 'city', value: city },
      { objectTypeId: '0-1', name: 'message', value: message },
    ];
    if (phone) {
      fields.push({ objectTypeId: '0-1', name: 'phone', value: phone });
    }

    try {
      const recorded = await recordInHubSpot(fields, contactPageUri(req.get('referer')));
      if (!recorded) {
        sendReply(res, json, notSent);
        return;
      }
    } catch (error) {
      console.error('HubSpot request failed', error instanceof Error ? error.name : 'unknown');
      sendReply(res, json, notSent);
      return;
    }

    const text = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || 'Not provided'}`,
      `Service: ${serviceLabel}`,
      `City: ${city}`,
      '',
      message,
    ].join('\n');

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey.value()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [TO],
          reply_to: email,
          subject,
          text,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        console.error('Resend rejected the message', response.status);
        sendReply(res, json, notSent);
        return;
      }
    } catch (error) {
      console.error('Resend request failed', error instanceof Error ? error.name : 'unknown');
      sendReply(res, json, notSent);
      return;
    }

    sendReply(res, json, { status: 200, ok: true });
  },
);
