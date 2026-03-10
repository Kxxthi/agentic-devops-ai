/**
 * Middleware Tests for Validation Middleware
 * Testing validation middleware
 */

const { validationResult } = require("express-validator");
const { validate, rules } = require("../../src/middlewares/validation.middleware");

// Only mock validationResult (NOT body/query/param)
jest.mock("express-validator", () => {
  const actual = jest.requireActual("express-validator");
  return {
    ...actual,
    validationResult: jest.fn(),
  };
});

describe("Validation Middleware", () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    mockReq = {
      body: {},
      query: {},
      params: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  // -----------------------------
  // validate middleware
  // -----------------------------
  describe("validate", () => {
    it("should call next if no validation errors", () => {
      validationResult.mockReturnValue({
        isEmpty: () => true,
        array: () => [],
      });

      validate(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it("should call next with error if validation errors exist", () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          { path: "email", msg: "Invalid email" },
          { path: "name", msg: "Name is required" },
        ],
      });

      validate(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(mockNext.mock.calls[0][0]).toBeInstanceOf(Error);
      expect(mockNext.mock.calls[0][0].message).toContain('Invalid email');
    });
  });

  // -----------------------------
  // validation rules
  // -----------------------------
  describe("rules.analyze", () => {
    it("should be an array", () => {
      expect(Array.isArray(rules.analyze)).toBe(true);
    });
  });

  describe("rules.chat", () => {
    it("should be an array", () => {
      expect(Array.isArray(rules.chat)).toBe(true);
    });
  });

  describe("rules.history", () => {
    it("should be an array", () => {
      expect(Array.isArray(rules.history)).toBe(true);
    });
  });

  describe("rules.automationCreate", () => {
    it("should be an array", () => {
      expect(Array.isArray(rules.automationCreate)).toBe(true);
    });
  });
});
