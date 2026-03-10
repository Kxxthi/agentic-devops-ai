/**
 * Error Handling Tests
 * Testing error handling middleware
 */

const { errorHandler } = require('../../src/middlewares/error.middleware');
const { AppError } = require('../../src/utils/AppError');

describe('Error Handling Tests', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    mockReq = {
      originalUrl: '/test',
      method: 'GET',
      headers: { host: 'localhost:3000' },
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      setHeader: jest.fn(),
    };
    mockNext = jest.fn();
  });

  describe('errorHandler', () => {
    it('should handle AppError with custom status code', () => {
      const error = new AppError('Custom error', 400);

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            message: 'Custom error',
            code: 'ERROR',
          }),
        })
      );
    });

    it('should handle 404 errors', () => {
      const error = new AppError('Not found', 404);

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should handle 500 errors', () => {
      const error = new Error('Internal server error');

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });

    it('should handle validation errors', () => {
      const error = new AppError('Validation failed', 400);

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });

    it('should include request info in error response', () => {
      const error = new AppError('Error', 500);

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            requestId: undefined,
          }),
        })
      );
    });
  });

  describe('AppError', () => {
    it('should create error with message and status code', () => {
      const error = new AppError('Test error', 400);

      expect(error.message).toBe('Test error');
      expect(error.statusCode).toBe(400);
    });

    it('should default to 500 status code', () => {
      const error = new AppError('Test error');

      expect(error.statusCode).toBe(500);
    });

    it('should set isOperational flag', () => {
      const error = new AppError('Test error', 400);

      expect(error.isOperational).toBe(true);
    });
  });

  describe('Async Error Handling', () => {
    it('should wrap async route handlers', async () => {
      const asyncHandler = (fn) => (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
      };

      const mockRouteHandler = jest.fn().mockRejectedValue(new Error('Async error'));

      await expect(
        asyncHandler(mockRouteHandler)(mockReq, mockRes, mockNext)
      ).rejects.toThrow('Async error');
    });
  });
});
