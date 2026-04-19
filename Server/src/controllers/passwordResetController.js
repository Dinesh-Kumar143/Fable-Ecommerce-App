import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import User from '../models/User.js';

const OTP_EXPIRY_MINUTES = 10;

// ── Send OTP email via Brevo REST API ─────────────────────────────────────────
const sendOtpEmail = async (toEmail, toName, otp) => {
  await axios.post(
    'https://api.brevo.com/v3/smtp/email',
    {
      sender: {
        name: process.env.BREVO_SENDER_NAME ?? 'Fable',
        email: process.env.BREVO_SENDER_EMAIL ?? 'no-reply@fable.com',
      },
      to: [{ email: toEmail, name: toName }],
      subject: 'Your Fable password reset code',
      htmlContent: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
          <h2 style="font-size:24px;font-weight:900;letter-spacing:-0.5px;margin-bottom:8px">
            Reset your password
          </h2>
          <p style="color:#666;font-size:14px;margin-bottom:32px">
            Use the code below to reset your Fable account password.
            It expires in <strong>${OTP_EXPIRY_MINUTES} minutes</strong>.
          </p>
          <div style="background:#f4f4f8;border-radius:12px;padding:24px;text-align:center;margin-bottom:32px">
            <span style="font-size:40px;font-weight:900;letter-spacing:12px;color:#000">${otp}</span>
          </div>
          <p style="color:#999;font-size:12px">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      `,
    },
    {
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
    }
  );
};

// ── POST /api/auth/forgot-password ────────────────────────────────────────────
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // Always respond with success to prevent email enumeration
  if (!user) {
    return res.json({ message: 'If that email exists, an OTP has been sent.' });
  }

  // Generate 6-digit OTP
  const otp = String(Math.floor(100000 + Math.random() * 900000));

  // Hash before storing
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

  user.resetOtp = hashedOtp;
  user.resetOtpExpiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  await user.save();

  try {
    await sendOtpEmail(user.email, user.name, otp);
  } catch (err) {
    // Clear OTP if email fails so user can retry
    user.resetOtp = undefined;
    user.resetOtpExpiry = undefined;
    await user.save();
    console.error('Brevo email error:', err?.response?.data ?? err.message);
    return res.status(500).json({ message: 'Failed to send email. Please try again.' });
  }

  res.json({ message: 'If that email exists, an OTP has been sent.' });
};

// ── POST /api/auth/verify-otp ─────────────────────────────────────────────────
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user || !user.resetOtp || !user.resetOtpExpiry) {
    return res.status(400).json({ message: 'Invalid or expired OTP' });
  }

  if (user.resetOtpExpiry < new Date()) {
    return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
  }

  const hashedInput = crypto.createHash('sha256').update(otp).digest('hex');
  if (hashedInput !== user.resetOtp) {
    return res.status(400).json({ message: 'Incorrect OTP' });
  }

  // OTP valid — issue a short-lived reset token (5 min)
  const resetToken = jwt.sign(
    { id: user._id, purpose: 'password_reset' },
    process.env.JWT_SECRET,
    { expiresIn: '5m' }
  );

  // Clear OTP now that it's been used
  user.resetOtp = undefined;
  user.resetOtpExpiry = undefined;
  await user.save();

  res.json({ resetToken });
};

// ── POST /api/auth/reset-password ─────────────────────────────────────────────
export const resetPassword = async (req, res) => {
  const { resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword) {
    return res.status(400).json({ message: 'Reset token and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  let decoded;
  try {
    decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
  } catch {
    return res.status(400).json({ message: 'Reset link has expired. Please start over.' });
  }

  if (decoded.purpose !== 'password_reset') {
    return res.status(400).json({ message: 'Invalid reset token' });
  }

  const user = await User.findById(decoded.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.password = newPassword; // pre-save hook hashes it
  user.tokenVersion += 1;      // invalidate all existing sessions
  await user.save();

  res.json({ message: 'Password reset successfully. You can now sign in.' });
};
