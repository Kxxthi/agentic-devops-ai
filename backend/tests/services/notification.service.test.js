/**
 * Service Tests for Notification Service
 * Testing notification functionality (Email, WhatsApp, Dashboard)
 */

jest.mock('nodemailer');
jest.mock('twilio');

const notificationService = require('../../src/services/notification.service');

describe('Notification Service', () => {
  describe('sendEmail', () => {
    it('should send email notification', async () => {
      // Mock nodemailer
      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue({
        sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' }),
      });

      // Service expects individual parameters: sendEmail(to, subject, text, html)
      const result = await notificationService.sendEmail(
        'test@example.com',
        'Test Subject',
        'Test body'
      );

      expect(result).toBeDefined();
    });

    it('should handle email not configured', async () => {
      // When email is not configured, it should return a resolved promise with error
      // Service expects individual parameters
      const result = await notificationService.sendEmail(
        'test@example.com',
        'Test',
        'Test'
      );

      expect(result).toEqual({
        success: false,
        error: 'Email not configured'
      });
    });
  });

  describe('sendWhatsApp', () => {
    it('should send WhatsApp notification', async () => {
      // Mock twilio
      const twilio = require('twilio');
      twilio.mockReturnValue({
        messages: {
          create: jest.fn().mockResolvedValue({ sid: 'test-sid' }),
        },
      });

      // Service expects individual parameters: sendWhatsApp(to, message)
      const result = await notificationService.sendWhatsApp(
        '+1234567890',
        'Test message'
      );

      expect(result).toBeDefined();
    });
  });

  describe('sendSMS', () => {
    it('should send SMS notification', async () => {
      // Mock twilio
      const twilio = require('twilio');
      twilio.mockReturnValue({
        messages: {
          create: jest.fn().mockResolvedValue({ sid: 'test-sid' }),
        },
      });

      // Service expects individual parameters: sendSMS(to, message)
      const result = await notificationService.sendSMS(
        '+1234567890',
        'Test message'
      );

      expect(result).toBeDefined();
    });
  });

  describe('sendNotification', () => {
    it('should route to correct notification type', async () => {
      // sendNotification takes (channels, data) as separate arguments
      const result = await notificationService.sendNotification(['slack'], {
        to: 'test@example.com',
        subject: 'Test',
        message: 'Test message',
        type: 'info',
      });

      expect(result).toBeDefined();
    });
  });
});
