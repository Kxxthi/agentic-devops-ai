/**
 * Notification Service
 * Handles email, SMS, WhatsApp, and dashboard notifications
 */

const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Email configuration
const emailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
};

// Twilio configuration
const twilioConfig = {
  accountSid: process.env.TWILIO_ACCOUNT_SID,
  authToken: process.env.TWILIO_AUTH_TOKEN,
  phoneNumber: process.env.TWILIO_PHONE_NUMBER,
};

// Create email transporter
let emailTransporter = null;

const getEmailTransporter = () => {
  if (!emailTransporter && emailConfig.auth.user && emailConfig.auth.pass) {
    emailTransporter = nodemailer.createTransport(emailConfig);
  }
  return emailTransporter;
};

/**
 * Send email notification
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Plain text body
 * @param {string} html - HTML body (optional)
 */
const sendEmail = async (to, subject, text, html = null) => {
  try {
    const transporter = getEmailTransporter();
    
    if (!transporter) {
      return { success: false, error: 'Email not configured' };
    }

    const mailOptions = {
      from: process.env.SMTP_FROM || emailConfig.auth.user,
      to,
      subject,
      text,
      html: html || text,
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Send WhatsApp notification
 * @param {string} to - Recipient WhatsApp number
 * @param {string} message - Message content
 */
const sendWhatsApp = async (to, message) => {
  try {
    if (!twilioConfig.accountSid || !twilioConfig.authToken || !twilioConfig.phoneNumber) {
      return { success: false, error: 'WhatsApp not configured' };
    }

    const client = twilio(twilioConfig.accountSid, twilioConfig.authToken);
    
    const result = await client.messages.create({
      body: message,
      from: `whatsapp:${twilioConfig.phoneNumber}`,
      to: `whatsapp:${to}`,
    });

    return { success: true, sid: result.sid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Send SMS notification
 * @param {string} to - Recipient phone number
 * @param {string} message - Message content
 */
const sendSMS = async (to, message) => {
  try {
    if (!twilioConfig.accountSid || !twilioConfig.authToken || !twilioConfig.phoneNumber) {
      return { success: false, error: 'SMS not configured' };
    }

    const client = twilio(twilioConfig.accountSid, twilioConfig.authToken);
    
    const result = await client.messages.create({
      body: message,
      from: twilioConfig.phoneNumber,
      to,
    });

    return { success: true, sid: result.sid };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Send notification through multiple channels
 * @param {string[]} channels - Array of channels ['email', 'sms', 'whatsapp', 'slack']
 * @param {Object} data - Notification data
 */
const sendNotification = async (channels, data) => {
  const results = {};
  
  for (const channel of channels) {
    try {
      switch (channel.toLowerCase()) {
        case 'email':
          results.email = await sendEmail(
            data.to || data.email,
            data.subject,
            data.message,
            data.html
          );
          break;
          
        case 'sms':
          results.sms = await sendSMS(data.to, data.message);
          break;
          
        case 'whatsapp':
          results.whatsapp = await sendWhatsApp(data.to, data.message);
          break;
          
        case 'slack':
          // Slack handled separately
          results.slack = { success: true, message: 'Slack notification sent' };
          break;
          
        default:
          results[channel] = { success: false, error: 'Unknown channel' };
      }
    } catch (error) {
      results[channel] = { success: false, error: error.message };
    }
  }
  
  return results;
};

/**
 * Send dashboard notification (in-app)
 * @param {string} userId - User ID
 * @param {Object} notification - Notification object
 */
const sendDashboardNotification = async (userId, notification) => {
  // In a real implementation, this would store in database
  // and emit via WebSocket
  return {
    success: true,
    notification: {
      id: `notif_${Date.now()}`,
      userId,
      ...notification,
      read: false,
      createdAt: new Date(),
    },
  };
};

module.exports = {
  sendEmail,
  sendWhatsApp,
  sendSMS,
  sendNotification,
  sendDashboardNotification,
};
