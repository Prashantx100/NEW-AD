const nodemailer = require('nodemailer');
const config = require('../config/config');

// ── Transport ──────────────────────────────────────────────────────────────
const transport = nodemailer.createTransport(config.email.smtp);

// Verify connection on startup (non-fatal)
transport.verify((err) => {
    if (err) console.error('[Email] Transport verification failed:', err.message);
    else console.log('[Email] Gmail SMTP ready ✓');
});

// ── Core sender ────────────────────────────────────────────────────────────
const sendEmail = async (to, subject, htmlContent) => {
    try {
        const msg = { from: config.email.from, to, subject, html: htmlContent };
        await transport.sendMail(msg);
        console.log(`[Email] ✓ Sent "${subject}" → ${to}`);
    } catch (err) {
        console.error(`[Email] ✗ Failed to send "${subject}" → ${to}:`, err.message);
        // Do NOT re-throw — email failure must never break the API
    }
};

// ── Shared layout wrapper ──────────────────────────────────────────────────
const layout = (body) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f9;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#4338ca 0%,#6366f1 100%);padding:32px 40px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;letter-spacing:-0.5px;">
              📋 Adrenaline Ads
            </h1>
            <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:13px;">Hoarding Advertisement Management</p>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:36px 40px;">${body}</td></tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f8f9fc;padding:20px 40px;text-align:center;border-top:1px solid #e8eaf0;">
            <p style="margin:0;font-size:12px;color:#9ca3af;">This is an automated email from Adrenaline Ads. Please do not reply directly.</p>
            <p style="margin:4px 0 0;font-size:12px;color:#9ca3af;">© ${new Date().getFullYear()} Adrenaline Ads. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

// Shared "info row" component
const infoRow = (label, value) => `
  <tr>
    <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;">
      <span style="color:#6b7280;font-size:13px;">${label}</span>
    </td>
    <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:right;">
      <span style="color:#111827;font-size:13px;font-weight:600;">${value}</span>
    </td>
  </tr>`;

const ctaButton = (href, text, color = '#4338ca') =>
    `<a href="${href}" style="display:inline-block;background:${color};color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:14px;font-weight:600;margin-top:20px;">${text}</a>`;

const badge = (text, bg, color) =>
    `<span style="background:${bg};color:${color};padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;">${text}</span>`;

// ── Template 1: Booking Confirmed ─────────────────────────────────────────
const bookingConfirmedTemplate = ({ bookingId, location, startDate, endDate, amount, customerName }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">🎉 Booking Confirmed!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">Hi ${customerName || 'there'}, your hoarding booking has been successfully placed.</p>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('Booking ID', `#${bookingId}`)}
    ${infoRow('Hoarding Location', location || 'N/A')}
    ${infoRow('Campaign Start', startDate)}
    ${infoRow('Campaign End', endDate)}
    ${infoRow('Amount Paid', `₹${amount}`)}
  </table>

  <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:4px;padding:14px 18px;margin-bottom:24px;">
    <p style="margin:0;font-size:13px;color:#1e40af;font-weight:600;">📌 Next Step: Upload Your Ad Image</p>
    <p style="margin:6px 0 0;font-size:13px;color:#374151;">Please log in to your dashboard and upload your advertisement image so our team can review and approve it before your campaign goes live.</p>
  </div>

  ${ctaButton(`${config.frontendUrl}/customer/bookings`, 'Upload Ad Image')}
`);

// ── Template 2: Image Received ────────────────────────────────────────────
const imageReceivedTemplate = ({ bookingId, customerName }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">📥 Image Received!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">Hi ${customerName || 'there'}, we have received your advertisement image for booking <strong>#${bookingId}</strong>.</p>

  <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px;">
    <p style="font-size:32px;margin:0;">🔍</p>
    <p style="color:#15803d;font-weight:700;font-size:16px;margin:8px 0 4px;">Under Review</p>
    <p style="color:#4b5563;font-size:13px;margin:0;">Our admin team will review your image within <strong>24–48 hours</strong>.</p>
  </div>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('Booking ID', `#${bookingId}`)}
    ${infoRow('Status', badge('Pending Review', '#fef9c3', '#854d0e'))}
    ${infoRow('Expected Review', '24–48 hours')}
  </table>

  <p style="font-size:13px;color:#6b7280;">You will receive another email once your image has been reviewed.</p>
`);

// ── Template 3: Image Approved ────────────────────────────────────────────
const imageApprovedTemplate = ({ bookingId, customerName, location, startDate }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">✅ Image Approved!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">Great news, ${customerName || 'there'}! Your advertisement image has been approved for booking <strong>#${bookingId}</strong>.</p>

  <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px;">
    <p style="font-size:40px;margin:0;">🎊</p>
    <p style="color:#16a34a;font-weight:700;font-size:18px;margin:8px 0 4px;">Your campaign is cleared for launch!</p>
  </div>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('Booking ID', `#${bookingId}`)}
    ${infoRow('Location', location || 'N/A')}
    ${infoRow('Go-Live Date', startDate || 'As scheduled')}
    ${infoRow('Status', badge('Approved', '#dcfce7', '#15803d'))}
  </table>

  <p style="font-size:13px;color:#374151;">Our team will install your advertisement at the scheduled date. You'll receive a final notification once your hoarding is live.</p>

  ${ctaButton(`${config.frontendUrl}/customer/bookings`, 'Track My Campaign')}
`);

// ── Template 4: Image Rejected ────────────────────────────────────────────
const imageRejectedTemplate = ({ bookingId, customerName, rejectionReason }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">⚠️ Image Not Approved</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">Hi ${customerName || 'there'}, unfortunately your advertisement image for booking <strong>#${bookingId}</strong> could not be approved.</p>

  <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:20px;margin-bottom:24px;">
    <p style="color:#b91c1c;font-weight:700;font-size:14px;margin:0 0 8px;">Rejection Reason:</p>
    <p style="color:#374151;font-size:14px;margin:0;">${rejectionReason || 'Your image did not meet our content guidelines. Please review our guidelines and upload a revised image.'}</p>
  </div>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('Booking ID', `#${bookingId}`)}
    ${infoRow('Status', badge('Rejected', '#fee2e2', '#b91c1c'))}
    ${infoRow('Re-upload Allowed', 'Yes — 1 attempt remaining')}
  </table>

  <p style="font-size:13px;color:#374151;">Please upload a revised image that meets our guidelines. <strong>You have 1 re-upload attempt.</strong></p>

  ${ctaButton(`${config.frontendUrl}/customer/bookings`, 'Re-upload Image', '#dc2626')}
`);

// ── Template 5: Hoarding Live ─────────────────────────────────────────────
const hoardingLiveTemplate = ({ bookingId, customerName, location, startDate, endDate }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">🚀 Your Hoarding is LIVE!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
    Congratulations ${customerName || 'there'}! Your advertisement for booking <strong>#${bookingId}</strong> is now live and visible to the public.
  </p>

  <div style="background:linear-gradient(135deg,#4338ca,#7c3aed);border-radius:10px;padding:24px;text-align:center;margin-bottom:24px;">
    <p style="font-size:40px;margin:0;">📣</p>
    <p style="color:#fff;font-size:20px;font-weight:700;margin:8px 0 4px;">Your Brand is Now Visible!</p>
    <p style="color:rgba(255,255,255,0.8);font-size:13px;margin:0;">${location || 'At your booked location'}</p>
  </div>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('Booking ID', `#${bookingId}`)}
    ${infoRow('Location', location || 'N/A')}
    ${infoRow('Live Date', startDate || 'Today')}
    ${infoRow('End Date', endDate || 'N/A')}
    ${infoRow('Status', badge('LIVE', '#d1fae5', '#065f46'))}
  </table>

  ${ctaButton(`${config.frontendUrl}/customer/bookings`, 'View Campaign Status')}
`);

// ── Template 6: Campaign Completed ───────────────────────────────────────
const campaignCompletedTemplate = ({ bookingId, customerName, location, startDate, endDate, amount }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">🏁 Campaign Completed!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
    Thank you, ${customerName || 'there'}! Your advertising campaign for booking <strong>#${bookingId}</strong> has been successfully completed.
  </p>

  <div style="background:#f8f9fc;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
    <p style="color:#374151;font-weight:700;font-size:14px;margin:0 0 12px;">📊 Campaign Summary</p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${infoRow('Booking ID', `#${bookingId}`)}
      ${infoRow('Location', location || 'N/A')}
      ${infoRow('Campaign Start', startDate || 'N/A')}
      ${infoRow('Campaign End', endDate || 'N/A')}
      ${infoRow('Total Investment', `₹${amount || 'N/A'}`)}
      ${infoRow('Status', badge('Completed', '#dbeafe', '#1e40af'))}
    </table>
  </div>

  <p style="font-size:14px;color:#374151;">We hope your campaign delivered great results! 🎯 We'd love to have you back for your next campaign.</p>

  <div style="display:flex;gap:12px;margin-top:4px;">
    ${ctaButton(`${config.frontendUrl}/customer/bookings`, 'Leave a Review ⭐', '#f59e0b')}
  </div>
  <br/>
  ${ctaButton(`${config.frontendUrl}/search`, 'Book Again')}
`);

// ── Template 7: Contact Inquiry (to admin) ─────────────────────────────────
const contactInquiryAdminTemplate = ({ name, email, message }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">📩 New Contact Inquiry</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">A new inquiry has been submitted via the Contact Us page.</p>

  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${infoRow('From', name)}
    ${infoRow('Email', email)}
  </table>

  <div style="background:#f8f9fc;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
    <p style="color:#374151;font-weight:700;font-size:13px;margin:0 0 10px;">Message:</p>
    <p style="color:#374151;font-size:14px;margin:0;white-space:pre-wrap;">${message}</p>
  </div>

  <p style="font-size:12px;color:#9ca3af;">Reply directly to this email to respond to the inquiry.</p>
`);

// ── Template 8: Contact Auto-Reply (to sender) ─────────────────────────────
const contactAutoReplyTemplate = ({ name }) =>
    layout(`
  <h2 style="color:#111827;margin:0 0 6px;font-size:22px;">✅ We've received your message!</h2>
  <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
    Hi ${name}, thank you for reaching out to Adrenaline Ads. Our team will get back to you within <strong>24–48 hours</strong>.
  </p>

  <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:4px;padding:14px 18px;margin-bottom:24px;">
    <p style="margin:0;font-size:13px;color:#1e40af;font-weight:600;">📌 What happens next?</p>
    <p style="margin:6px 0 0;font-size:13px;color:#374151;">Our dedicated team will review your inquiry and respond to your email as soon as possible.</p>
  </div>

  <p style="font-size:13px;color:#6b7280;">
    In the meantime, you can reach us directly at 
    <a href="mailto:adrenalineads10@gmail.com" style="color:#4338ca;">adrenalineads10@gmail.com</a> 
    or call us at <strong>+91 70487 30696</strong>.
  </p>
`);

// ── Contact Inquiry Trigger ────────────────────────────────────────────────
const sendContactInquiry = async ({ name, email, message }) => {
    const adminEmail = config.email.from.match(/<(.+)>/)?.[1] || process.env.EMAIL_USER;
    // Email to admin
    await sendEmail(
        adminEmail,
        `📩 New Inquiry from ${name} — Adrenaline Ads`,
        contactInquiryAdminTemplate({ name, email, message })
    );
    // Auto-reply to sender
    await sendEmail(
        email,
        '✅ We received your inquiry — Adrenaline Ads',
        contactAutoReplyTemplate({ name })
    );
};

// ── Trigger helpers (called by services) ──────────────────────────────────
const sendBookingConfirmed = (to, data) =>
    sendEmail(to, '✅ Booking Confirmed — Adrenaline Ads', bookingConfirmedTemplate(data));

const sendImageReceived = (to, data) =>
    sendEmail(to, '📥 Image Received — Under Admin Review', imageReceivedTemplate(data));

const sendImageApproved = (to, data) =>
    sendEmail(to, '✅ Image Approved — Your Campaign is Ready!', imageApprovedTemplate(data));

const sendImageRejected = (to, data) =>
    sendEmail(to, '⚠️ Image Rejected — Action Required', imageRejectedTemplate(data));

const sendHoardingLive = (to, data) =>
    sendEmail(to, '🚀 Your Hoarding is LIVE!', hoardingLiveTemplate(data));

const sendCampaignCompleted = (to, data) =>
    sendEmail(to, '🏁 Campaign Completed — Thank You!', campaignCompletedTemplate(data));

module.exports = {
    transport,
    sendEmail,
    sendResetPasswordEmail: async (to, token) => {
        const subject = '🔐 Reset Your Password — Adrenaline Ads';
        const resetLink = `${config.frontendUrl}/reset-password?token=${token}`;
        const html = layout(`
      <h2 style="color:#111827;margin:0 0 8px;font-size:22px;">Reset Your Password</h2>
      <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
        We received a request to reset the password for your Adrenaline Ads account.
        Click the button below to choose a new password.
      </p>

      <div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:4px;padding:14px 18px;margin-bottom:28px;">
        <p style="margin:0;font-size:13px;color:#b91c1c;font-weight:600;">⏳ This link expires in 15 minutes</p>
        <p style="margin:6px 0 0;font-size:13px;color:#374151;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>

      <div style="text-align:center;margin-bottom:28px;">
        ${ctaButton(resetLink, '🔐 Reset My Password', '#dc2626')}
      </div>

      <p style="font-size:12px;color:#9ca3af;margin-top:16px;">
        Or copy and paste this link into your browser:<br/>
        <a href="${resetLink}" style="color:#4338ca;word-break:break-all;">${resetLink}</a>
      </p>

      <div style="border-top:1px solid #f0f0f0;margin-top:24px;padding-top:16px;">
        <p style="font-size:12px;color:#9ca3af;margin:0;">🔒 For your security: Adrenaline Ads will never ask for your password via email or phone.</p>
      </div>
    `);
        await sendEmail(to, subject, html);
    },
    sendBookingConfirmed,
    sendImageReceived,
    sendImageApproved,
    sendImageRejected,
    sendHoardingLive,
    sendCampaignCompleted,
    sendContactInquiry,
    sendPasswordChangedEmail: async (to, data) => {
        const subject = '🔐 Security Alert: Your Password was Changed';
        const html = layout(`
      <h2 style="color:#111827;margin:0 0 8px;font-size:22px;">Password Changed Successfully</h2>
      <p style="color:#6b7280;font-size:14px;margin:0 0 24px;">
        Hi ${data.customerName || 'there'}, this is a confirmation that the password for your Adrenaline Ads account was recently changed.
      </p>

      <div style="background:#f8f9fc;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          ${infoRow('Activity', 'Password Change')}
          ${infoRow('Time', data.timestamp)}
          ${infoRow('Status', badge('Successful', '#dcfce7', '#15803d'))}
        </table>
      </div>

      <div style="background:#fff7ed;border-left:4px solid #f59e0b;border-radius:4px;padding:14px 18px;margin-bottom:24px;">
        <p style="margin:0;font-size:13px;color:#92400e;font-weight:600;">Didn't recognize this activity?</p>
        <p style="margin:6px 0 0;font-size:13px;color:#374151;">If you did not change your password, please secure your account immediately by resetting your password.</p>
      </div>

      <div style="text-align:center;margin-bottom:20px;">
        ${ctaButton(`${config.frontendUrl}/forgot-password`, '🔒 Secure My Account', '#f59e0b')}
      </div>

      <p style="font-size:12px;color:#9ca3af;text-align:center;">
        For your protection, we've logged you out of all other devices.
      </p>
    `);
        await sendEmail(to, subject, html);
    },
};
