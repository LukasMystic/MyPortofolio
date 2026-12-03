import nodemailer from 'nodemailer';
import Message from '../models/messageModel.js';

// --- Email notification -------------------------------------------------------------
// When MAIL_USER and MAIL_APP_PASSWORD are set (a Gmail address and a Gmail app password),
// every contact-form message is also emailed to MAIL_TO (defaults to MAIL_USER).
// Reply-To is the visitor's address, so replying in Gmail answers them directly.
let transporter;
const getTransporter = () => {
  const { MAIL_USER, MAIL_APP_PASSWORD } = process.env;
  if (!MAIL_USER || !MAIL_APP_PASSWORD) return null;
  transporter ||= nodemailer.createTransport({
    service: 'gmail',
    auth: { user: MAIL_USER, pass: MAIL_APP_PASSWORD },
  });
  return transporter;
};

const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const notifyByEmail = async ({ name, email, message }) => {
  const mailer = getTransporter();
  if (!mailer) return false;
  const to = process.env.MAIL_TO || process.env.MAIL_USER;
  const site = process.env.SITE_URL || 'https://stanleypt.vercel.app';
  await mailer.sendMail({
    from: `"Portfolio contact form" <${process.env.MAIL_USER}>`,
    to,
    replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
    subject: `New message from ${name} via your portfolio`,
    text: `${name} <${email}> wrote:\n\n${message}\n\nReply to this email to answer them.\nAll messages: ${site}/admin`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;font-size:15px;line-height:1.6;color:#1D1D1F;max-width:560px">
        <p style="margin:0 0 4px;color:#6E6E73">New message from your portfolio</p>
        <p style="margin:0 0 16px;font-size:18px;font-weight:600">${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
        <div style="white-space:pre-wrap;background:#F2F2F5;border-radius:12px;padding:16px">${escapeHtml(message)}</div>
        <p style="margin:16px 0 0;color:#6E6E73;font-size:13px">Reply to this email to answer ${escapeHtml(name)}. All messages are in <a href="${site}/admin" style="color:#4646D8">your admin page</a>.</p>
      </div>`,
  });
  return true;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// --- PUBLIC: User sends a message from the contact form ---
export const sendMessage = async (req, res) => {
  const { name, email, message, honeypot } = req.body;

  // Bot Protection: Honeypot Check
  if (honeypot) {
    return res.status(400).json({ message: 'Bot detection failed.' });
  }

  // Basic validation, so the email and the database only get real messages
  const clean = {
    name: String(name || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 100),
    email: String(email || '').trim().slice(0, 200),
    message: String(message || '').trim().slice(0, 5000),
  };
  if (!clean.name || !clean.message || !EMAIL_RE.test(clean.email)) {
    return res.status(400).json({ message: 'Add your name, a valid email address and a message, then send again.' });
  }

  try {
    // Save the message to the database first, so nothing is lost if email fails
    await Message.create(clean);

    // Then email it. Awaited on purpose: on Vercel the function stops once the response is sent.
    try {
      await notifyByEmail(clean);
    } catch (mailError) {
      console.error('Contact email notification failed:', mailError.message);
    }

    res.status(200).json({ message: 'Message sent. I usually reply within a day or two.' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ message: 'Server error, please try again later.' });
  }
};

// --- PROTECTED: Admin gets all messages ---
export const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({}).sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- PROTECTED: Admin deletes a message ---
export const deleteMessage = async (req, res) => {
    try {
        const message = await Message.findById(req.params.id);
        if(message) {
            await message.deleteOne();
            res.json({ message: 'Message deleted' });
        } else {
            res.status(404).json({ message: 'Message not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

