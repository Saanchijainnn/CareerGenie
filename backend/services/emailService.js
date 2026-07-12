/**
 * Sends an email notification. Supports Resend, SendGrid, and Console stubs.
 * 
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Plain text email content
 * @param {string} html - Optional HTML email content
 * @returns {Promise<boolean>}
 */
export const sendEmail = async (to, subject, text, html = '') => {
  const provider = process.env.EMAIL_PROVIDER || 'stub';
  const fromEmail = process.env.FROM_EMAIL || 'no-reply@careergenie.edu';

  if (provider === 'resend' && process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject: subject,
          text: text,
          html: html || text
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        console.error('Resend Dispatch Failed:', errData);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Resend Error:', err.message);
      return false;
    }
  }

  if (provider === 'sendgrid' && process.env.SENDGRID_API_KEY) {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: to }] }],
          from: { email: fromEmail, name: 'CareerGenie' },
          subject: subject,
          content: [
            { type: 'text/plain', value: text },
            ...(html ? [{ type: 'text/html', value: html }] : [])
          ]
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        console.error('SendGrid Dispatch Failed:', errData);
        return false;
      }
      return true;
    } catch (err) {
      console.error('SendGrid Error:', err.message);
      return false;
    }
  }

  // Fallback: Console Sim Stub
  console.log(`
========================================================================
[EMAIL SIMULATION DISPATCH]
From: ${fromEmail}
To: ${to}
Subject: ${subject}
Body:
${text}
========================================================================
  `);
  return true;
};
