import express from 'express';
import cors from 'cors';
import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.SERVER_PORT || 3001;

app.use(cors({ origin: process.env.APP_URL || 'http://localhost:3000' }));
app.use(express.json());

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM; // e.g. "whatsapp:+14155238886"

// ─── Send WhatsApp Message ────────────────────────────────────────────────────
app.post('/api/send-whatsapp', async (req, res) => {
  const { to, message } = req.body as { to: string; message: string };

  if (!to || !message) {
    return res.status(400).json({ success: false, error: 'Missing "to" or "message" in request body.' });
  }

  if (!accountSid || !authToken || !fromNumber) {
    console.error('[WhatsApp] Twilio credentials not set in .env');
    return res.status(500).json({ success: false, error: 'Server WhatsApp configuration is missing.' });
  }

  try {
    const client = twilio(accountSid, authToken);

    // Clean phone: strip non-digits, then prefix with country code if missing
    let cleanPhone = to.replace(/\D/g, '');
    // If 10-digit Indian number, add country code 91
    if (cleanPhone.length === 10) cleanPhone = `91${cleanPhone}`;

    const msg = await client.messages.create({
      from: fromNumber,
      to: `whatsapp:+${cleanPhone}`,
      body: message,
    });

    console.log(`[WhatsApp] Message sent → SID: ${msg.sid}`);
    return res.json({ success: true, sid: msg.sid });

  } catch (err: any) {
    console.error('[WhatsApp] Failed to send:', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`\n✅ WhatsApp notification server running at http://localhost:${PORT}`);
  console.log(`   Twilio from: ${fromNumber ?? '⚠️  NOT SET'}\n`);
});
