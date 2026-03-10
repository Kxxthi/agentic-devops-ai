const chatService = require('../services/chat.service');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Send a message to the AI assistant
 * @route POST /api/v1/chat/message
 * @access Private
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { message, sessionId, context } = req.body;
    const userId = req.user.id;

    const response = await chatService.processMessage({
      message,
      userId,
      sessionId,
      context
    });

    res.status(200).json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get chat history
 * @route GET /api/v1/chat/history
 * @access Private
 */
exports.getHistory = async (req, res, next) => {
  try {
    const { sessionId, limit = 50, skip = 0 } = req.query;
    const userId = req.user.id;

    const history = await chatService.getHistory({
      userId,
      sessionId,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });

    res.status(200).json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all chat sessions for user
 * @route GET /api/v1/chat/sessions
 * @access Private
 */
exports.getSessions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const sessions = await chatService.getSessions(userId);

    res.status(200).json({
      success: true,
      data: sessions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a chat session
 * @route DELETE /api/v1/chat/sessions/:sessionId
 * @access Private
 */
exports.deleteSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    await chatService.deleteSession(userId, sessionId);

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get chat session by ID
 * @route GET /api/v1/chat/sessions/:sessionId
 * @access Private
 */
exports.getSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const session = await chatService.getSession(userId, sessionId);

    if (!session) {
      return next(new AppError('Session not found', 404));
    }

    res.status(200).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new chat session
 * @route POST /api/v1/chat/sessions
 * @access Private
 */
exports.createSession = async (req, res, next) => {
  try {
    const { title } = req.body;
    const userId = req.user.id;

    const session = await chatService.createSession(userId, title);

    res.status(201).json({
      success: true,
      data: session
    });
  } catch (error) {
    next(error);
  }
};
