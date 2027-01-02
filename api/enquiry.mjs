const DEFAULT_TO_EMAIL = 'absaramity@gmail.com';
const DEFAULT_FROM_EMAIL = "Ray's Digiverse <onboarding@resend.dev>";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(status, body) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function readField(body, key, max) {
  return String(body?.[key] ?? '')
    .trim()
    .slice(0, max);
}

async function sendResendEmail({ apiKey, from, to, replyTo, subject, text }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo,
      subject,
      text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider returned ${response.status}`);
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, {
      ok: false,
      message: 'Please complete the required enquiry fields before sending.',
    });
  }

  const fullName = readField(body, 'fullName', 120);
  const email = readField(body, 'email', 160);
  const company = readField(body, 'company', 160);
  const phone = readField(body, 'phone', 40);
  const service = readField(body, 'service', 120);
  const budget = readField(body, 'budget', 80);
  const websiteType = readField(body, 'websiteType', 80);
  const description = readField(body, 'description', 4000);

  if (!fullName || !email || !service || !description || (!budget && !websiteType)) {
    return json(400, {
      ok: false,
      message: 'Please complete the required enquiry fields before sending.',
    });
  }

  if (phone && phone.replace(/\D/g, '').length < 8) {
    return json(400, {
      ok: false,
      message: 'Please provide a valid phone number, or leave it blank.',
    });
  }

  if (!EMAIL_PATTERN.test(email) || description.length < 20) {
    return json(400, {
      ok: false,
      message: 'Please provide a valid business email and a short project description.',
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return json(503, {
      ok: false,
      message:
        'Enquiry email is not configured yet. Please WhatsApp us and we will reply from there.',
    });
  }

  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM_EMAIL;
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

  try {
    await sendResendEmail({
      apiKey,
      from,
      to,
      replyTo: email,
      subject: `Project enquiry from ${fullName} · ${company || 'No company'}`,
      text: ownerText,
    });
  } catch (error) {
    console.error('Enquiry email failed', error);
    return json(502, {
      ok: false,
      message:
        'We could not send your enquiry just now. Please try WhatsApp if you need a faster reply.',
    });
  }

  try {
    await sendResendEmail({
      apiKey,
      from,
      to: email,
      subject: "We received your enquiry · Ray's Digiverse",
      text: [
        `Hello ${fullName},`,
        '',
        "Thank you for contacting Ray's Digiverse. We have received your project enquiry and will review it shortly.",
        '',
        `Service: ${service}`,
        `Company: ${company || 'Not provided'}`,
        '',
        'Turning Ideas Into Digital Reality.',
        "Ray's Digiverse",
      ].join('\n'),
    });
  } catch (error) {
    console.error('Visitor acknowledgement failed', error);
  }

  return json(200, {
    ok: true,
    message:
      'Thank you. Your enquiry has been received. We will review your requirement and get back to you shortly.',
  });
}

export function GET() {
  return json(405, {
    ok: false,
    message: 'Send enquiries with POST.',
  });
}
