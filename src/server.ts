import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { mkdir, appendFile } from 'node:fs/promises';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json({ limit: '32kb' }));

type EnquiryBody = {
  fullName?: string;
  email?: string;
  company?: string;
  phone?: string;
  service?: string;
  budget?: string;
  websiteType?: string;
  description?: string;
};

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function sendResendEmail(options: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  text: string;
}): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: options.from,
      to: [options.to],
      subject: options.subject,
      text: options.text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider returned ${response.status}`);
  }
}

app.post('/api/enquiry', async (req, res) => {
  const body = (req.body ?? {}) as EnquiryBody;
  const fullName = String(body.fullName ?? '').trim();
  const email = String(body.email ?? '').trim();
  const company = String(body.company ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const service = String(body.service ?? '').trim();
  const budget = String(body.budget ?? '').trim();
  const websiteType = String(body.websiteType ?? '').trim();
  const description = String(body.description ?? '').trim();

  if (!fullName || !email || !service || !description || (!budget && !websiteType)) {
    res.status(400).json({
      ok: false,
      message: 'Please complete the required enquiry fields before sending.',
    });
    return;
  }

  if (phone && phone.replace(/\D/g, '').length < 8) {
    res.status(400).json({
      ok: false,
      message: 'Please provide a valid phone number, or leave it blank.',
    });
    return;
  }

  if (!isEmail(email) || description.length < 20) {
    res.status(400).json({
      ok: false,
      message: 'Please provide a valid business email and a short project description.',
    });
    return;
  }

  const record = {
    receivedAt: new Date().toISOString(),
    fullName,
    email,
    company,
    phone,
    service,
    budget,
    websiteType,
    description,
  };

  try {
    const dataDir = join(process.cwd(), 'data');
    await mkdir(dataDir, { recursive: true });
    await appendFile(join(dataDir, 'enquiries.jsonl'), `${JSON.stringify(record)}\n`, 'utf8');
  } catch (error) {
    console.error('Unable to persist enquiry locally', error);
  }

  const ownerText = [
    "New enquiry from the Ray's Digiverse website",
    '',
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Company: ${company || 'Not provided'}`,
    `Phone: ${phone || 'Not provided'}`,
    `Service: ${service}`,
    ...(websiteType ? [`Website type: ${websiteType}`] : []),
    ...(budget ? [`Budget: ${budget}`] : []),
    '',
    description,
  ].join('\n');

  const visitorText = [
    `Hello ${fullName},`,
    '',
    "Thank you for contacting Ray's Digiverse. We have received your project enquiry and will review it shortly.",
    '',
    `Service: ${service}`,
    `Company: ${company || 'Not provided'}`,
    '',
    'Turning Ideas Into Digital Reality.',
    "Ray's Digiverse",
  ].join('\n');

  const apiKey = process.env['RESEND_API_KEY'];
  const to = process.env['CONTACT_TO_EMAIL'] || 'absaramity@gmail.com';
  const from =
    process.env['CONTACT_FROM_EMAIL'] || "Ray's Digiverse <onboarding@resend.dev>";

  if (apiKey) {
    try {
      await sendResendEmail({
        apiKey,
        from,
        to,
        subject: `Project enquiry from ${fullName} · ${company}`,
        text: ownerText,
      });
      await sendResendEmail({
        apiKey,
        from,
        to: email,
        subject: "We received your enquiry · Ray's Digiverse",
        text: visitorText,
      });
    } catch (error) {
      console.error('Enquiry email failed', error);
      res.status(502).json({
        ok: false,
        message:
          'Your enquiry was saved, but email delivery failed. Please try WhatsApp if you need a faster reply.',
      });
      return;
    }
  } else {
    console.info('Enquiry received. Configure RESEND_API_KEY to send email.', record);
  }

  res.json({
    ok: true,
    message:
      "Thank you. Your enquiry has been received. We will review your requirement and get back to you shortly.",
  });
});

app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => {
      if (response) {
        writeResponseToNodeResponse(response, res);
        return;
      }
      if (req.method === 'GET' || req.method === 'HEAD') {
        res.status(404).sendFile(join(browserDistFolder, '404.html'));
        return;
      }
      next();
    })
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
