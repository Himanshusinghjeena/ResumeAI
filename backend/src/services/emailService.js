const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = "ResumeAI <onboarding@resend.dev>";

/**
 * Send email verification link
 */
async function sendVerificationEmail(email, name, token) {
  const verifyUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify-email?token=${token}`;

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Verify your ResumeAI account",
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: 'Inter', -apple-system, sans-serif; background: #0f172a; margin: 0; padding: 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background: #0f172a; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="480" cellpadding="0" cellspacing="0" style="background: #1e293b; border-radius: 16px; padding: 40px; border: 1px solid rgba(255,255,255,0.08);">
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <div style="display: inline-block; width: 48px; height: 48px; background: linear-gradient(135deg, #6366f1, #4f46e5); border-radius: 12px; line-height: 48px; text-align: center; font-size: 22px;">📄</div>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 8px;">
                      <h1 style="color: #ffffff; font-size: 22px; font-weight: 700; margin: 0; letter-spacing: -0.3px;">Verify your email address</h1>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0;">Hi <strong style="color: #e2e8f0;">${name}</strong>,<br/>Thanks for signing up! Click the button below to verify your email and start optimizing your resume.</p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(135deg, #6366f1, #4f46e5); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 14px; font-weight: 600;">Verify Email Address</a>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <p style="color: #64748b; font-size: 12px; line-height: 1.5; margin: 0;">Or copy this link into your browser:<br/><a href="${verifyUrl}" style="color: #818cf8; text-decoration: underline; word-break: break-all;">${verifyUrl}</a></p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center">
                      <p style="color: #475569; font-size: 11px; margin: 0;">This link expires in 24 hours. If you didn't create an account, you can ignore this email.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send verification email:", error);
    throw error;
  }
}

/**
 * Send password reset link
 */
async function sendPasswordResetEmail(email, name, token) {
  const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${token}`;

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Reset your ResumeAI password",
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: 'Inter', -apple-system, sans-serif; background: #0f172a; margin: 0; padding: 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background: #0f172a; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="480" cellpadding="0" cellspacing="0" style="background: #1e293b; border-radius: 16px; padding: 40px; border: 1px solid rgba(255,255,255,0.08);">
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <div style="display: inline-block; width: 48px; height: 48px; background: linear-gradient(135deg, #6366f1, #4f46e5); border-radius: 12px; line-height: 48px; text-align: center; font-size: 22px;">🔑</div>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 8px;">
                      <h1 style="color: #ffffff; font-size: 22px; font-weight: 700; margin: 0; letter-spacing: -0.3px;">Reset your password</h1>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0;">Hi <strong style="color: #e2e8f0;">${name}</strong>,<br/>We received a request to reset your password. Click the button below to set a new one.</p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #6366f1, #4f46e5); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 14px; font-weight: 600;">Reset Password</a>
                    </td>
                  </tr>
                  <tr>
                    <td align="center" style="padding-bottom: 24px;">
                      <p style="color: #64748b; font-size: 12px; line-height: 1.5; margin: 0;">Or copy this link into your browser:<br/><a href="${resetUrl}" style="color: #818cf8; text-decoration: underline; word-break: break-all;">${resetUrl}</a></p>
                    </td>
                  </tr>
                  <tr>
                    <td align="center">
                      <p style="color: #475569; font-size: 11px; margin: 0;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });
    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    throw error;
  }
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
};
