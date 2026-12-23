import net from 'net';
import tls from 'tls';

function sanitizeHeaderValue(val) {
  return String(val || '').replace(/[\r\n]+/g, ' ').trim();
}

function getMailFrom() {
  return sanitizeHeaderValue(
    process.env.MAIL_FROM || process.env.SMTP_FROM || 'ResaleHub Security <no-reply@resalehub.com>'
  );
}

export function getMailerStatus() {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasWebhook = Boolean(process.env.MAIL_WEBHOOK_URL?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );

  let provider = 'console-dev';
  if (hasResend) provider = 'resend';
  else if (hasSmtp) provider = 'smtp';
  else if (hasWebhook) provider = 'webhook';

  return {
    configured: hasResend || hasSmtp || hasWebhook,
    provider,
  };
}

function sendRawSmtpEmail({ host, port, secure, user, pass, from, to, subject, text }) {
  return new Promise((resolve, reject) => {
    const cleanTo = sanitizeHeaderValue(to);
    const cleanFrom = sanitizeHeaderValue(from);
    const fromMatch = cleanFrom.match(/<([^>]+)>/);
    const envelopeFrom = fromMatch ? fromMatch[1] : cleanFrom;
    const cleanSubject = sanitizeHeaderValue(subject);

    const payload = [
      `From: ${cleanFrom}`,
      `To: ${cleanTo}`,
      `Subject: ${cleanSubject}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      '',
      text.replace(/^\./gm, '..'),
      '.',
    ].join('\r\n');

    let socket = secure
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });

    socket.setTimeout(10000);
    let buffer = '';
    let step = 0;

    const sendLine = (line) => {
      socket.write(`${line}\r\n`);
    };

    const fail = (err) => {
      try {
        socket.destroy();
      } catch {
        // Ignore cleanup errors
      }
      reject(err);
    };

    socket.on('timeout', () => fail(new Error('SMTP connection timed out')));
    socket.on('error', fail);

    const handleLines = () => {
      const lines = buffer.split('\r\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line || /^\d{3}-/.test(line)) continue;
        const code = Number(line.slice(0, 3));
        if (!Number.isFinite(code)) continue;

        if (code >= 400) {
          return fail(new Error(`SMTP rejected step ${step}: ${line}`));
        }

        if (step === 0 && code === 220) {
          step = 1;
          sendLine(`EHLO ${sanitizeHeaderValue(host)}`);
        } else if (step === 1 && code === 250) {
          if (!secure && port === 587) {
            step = 2;
            sendLine('STARTTLS');
          } else {
            step = 3;
            const authToken = Buffer.from(`\u0000${user}\u0000${pass}`, 'utf8').toString('base64');
            sendLine(`AUTH PLAIN ${authToken}`);
          }
        } else if (step === 2 && code === 220) {
          socket.removeAllListeners('data');
          socket = tls.connect({ socket, servername: host }, () => {
            buffer = '';
            step = 21;
            attachListeners();
            sendLine(`EHLO ${sanitizeHeaderValue(host)}`);
          });
          socket.on('error', fail);
          return;
        } else if (step === 21 && code === 250) {
          step = 3;
          const authToken = Buffer.from(`\u0000${user}\u0000${pass}`, 'utf8').toString('base64');
          sendLine(`AUTH PLAIN ${authToken}`);
        } else if (step === 3 && code === 235) {
          step = 4;
          sendLine(`MAIL FROM:<${envelopeFrom}>`);
        } else if (step === 4 && code === 250) {
          step = 5;
          sendLine(`RCPT TO:<${cleanTo}>`);
        } else if (step === 5 && (code === 250 || code === 251)) {
          step = 6;
          sendLine('DATA');
        } else if (step === 6 && code === 354) {
          step = 7;
          sendLine(payload);
        } else if (step === 7 && code === 250) {
          step = 8;
          sendLine('QUIT');
          socket.end();
          return resolve({ delivered: true, provider: 'smtp' });
        }
      }
    };

    function attachListeners() {
      socket.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        handleLines();
      });
    }

    attachListeners();
  });
}

/**
 * Sends a transactional message via Resend, SMTP, or a custom webhook.
 * Logs cleanly in non-production when no external provider is configured.
 */
export async function sendTransactionalEmail({ to, subject, text, html, devPreview }) {
  const from = getMailFrom();
  const status = getMailerStatus();

  if (status.provider === 'resend') {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [sanitizeHeaderValue(to)],
        subject: sanitizeHeaderValue(subject),
        text,
        ...(html ? { html } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Resend API error (${res.status})`);
    }
    return { delivered: true, provider: 'resend' };
  }

  if (status.provider === 'smtp') {
    const port = Number(process.env.SMTP_PORT || 587);
    return sendRawSmtpEmail({
      host: process.env.SMTP_HOST.trim(),
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS,
      from,
      to,
      subject,
      text,
    });
  }

  if (status.provider === 'webhook') {
    const res = await fetch(process.env.MAIL_WEBHOOK_URL.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: sanitizeHeaderValue(to),
        subject: sanitizeHeaderValue(subject),
        text,
        ...(html ? { html } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Mail webhook error (${res.status})`);
    }
    return { delivered: true, provider: 'webhook' };
  }

  if (process.env.NODE_ENV !== 'production' && devPreview) {
    console.info(devPreview);
  }
  return { delivered: false, provider: 'console-dev' };
}

export async function sendVerificationEmail({ to, name, link, otp }) {
  const safeName = sanitizeHeaderValue(name || 'ResaleHub Member');
  const text = [
    `Hello ${safeName},`,
    '',
    'Confirm email ownership for your ResaleHub brokerage account using either option:',
    '',
    `1. One-click verification link: ${link}`,
    `2. 6-digit verification OTP code: ${otp}`,
    '',
    'This verification request expires in 24 hours.',
  ].join('\n');

  return sendTransactionalEmail({
    to,
    subject: 'Verify your ResaleHub account email',
    text,
    devPreview: `[Auth Dev] Verify email link: ${link} | OTP: ${otp} (${to})`,
  });
}

export async function sendPasswordResetEmail({ to, name, link, otp }) {
  const safeName = sanitizeHeaderValue(name || 'ResaleHub Member');
  const text = [
    `Hello ${safeName},`,
    '',
    'A password reset was requested for your ResaleHub account.',
    '',
    `Reset via secure link: ${link}`,
    `Or enter 6-digit OTP code on /reset-password: ${otp}`,
    '',
    'This reset code expires in 30 minutes. If you did not request this, you can safely ignore this message.',
  ].join('\n');

  return sendTransactionalEmail({
    to,
    subject: 'ResaleHub password reset instructions',
    text,
    devPreview: `[Auth Dev] Reset password link: ${link} | OTP: ${otp} (${to})`,
  });
}
