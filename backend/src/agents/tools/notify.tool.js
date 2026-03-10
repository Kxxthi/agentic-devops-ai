/**
 * Notify Tool
 * Sends notifications via email, SMS, or webhook
 */

const notificationService = require('../../services/notification.service');

module.exports = {
  name: 'notify',
  description: 'Send notifications via email, SMS, or webhook to alert team members about incidents, pipeline status, or other events.',
  category: 'notification',
  requiresApproval: false,
  retryable: true,
  timeout: 30000,
  parameters: {
    type: 'object',
    properties: {
      channel: {
        type: 'string',
        enum: ['email', 'sms', 'webhook', 'slack', 'teams'],
        description: 'The notification channel to use'
      },
      recipients: {
        type: 'array',
        items: { type: 'string' },
        description: 'List of recipient emails, phone numbers, or webhook URLs'
      },
      subject: {
        type: 'string',
        description: 'Subject of the notification (for email)'
      },
      message: {
        type: 'string',
        description: 'The notification message content'
      },
      priority: {
        type: 'string',
        enum: ['low', 'normal', 'high', 'urgent'],
        description: 'Priority level of the notification'
      },
      metadata: {
        type: 'object',
        description: 'Additional metadata to include in the notification'
      }
    },
    required: ['channel', 'recipients', 'message']
  },

  /**
   * Execute the notify tool
   * @param {Object} params - Tool parameters
   * @param {Object} context - Execution context
   * @returns {Promise<Object>} Notification result
   */
  async execute(params, context) {
    const { channel, recipients, subject, message, priority, metadata } = params;
    
    console.log(`📢 Sending ${channel} notification to:`, recipients);

    try {
      let result;

      switch (channel) {
        case 'email':
          result = await notificationService.sendEmail({
            to: recipients,
            subject: subject || 'DevOps AI Notification',
            text: message,
            html: metadata?.html || message,
            priority: priority || 'normal'
          });
          break;

        case 'sms':
          result = await notificationService.sendSMS({
            to: recipients,
            message,
            priority: priority || 'normal'
          });
          break;

        case 'webhook':
          result = await notificationService.sendWebhook({
            urls: recipients,
            payload: {
              message,
              priority: priority || 'normal',
              source: 'devops-ai',
              timestamp: new Date().toISOString(),
              metadata
            }
          });
          break;

        case 'slack':
          result = await notificationService.sendSlack({
            channels: recipients,
            message,
            priority: priority || 'normal',
            metadata
          });
          break;

        case 'teams':
          result = await notificationService.sendTeams({
            webhooks: recipients,
            message,
            priority: priority || 'normal',
            metadata
          });
          break;

        default:
          throw new Error(`Unsupported notification channel: ${channel}`);
      }

      return {
        success: true,
        message: `Notification sent successfully via ${channel}`,
        channel,
        recipients: recipients.length,
        messageId: result?.messageId || result?.id || 'unknown'
      };
    } catch (error) {
      console.error('Notify tool error:', error);
      return {
        success: false,
        message: `Failed to send notification: ${error.message}`,
        error: error.message
      };
    }
  }
};
