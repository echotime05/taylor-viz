import { describe, it, expect } from 'vitest';
import { getFactorial, clampY, generatePathPoints } from './math';

// Helper: tolerance for floating point comparison
const TOLERANCE = 1e-9;

function closeTo(actual: number, expected: number, tol = TOLERANCE): boolean {
  return Math.abs(actual - expected) < tol;
}

describe('math utilities', () => {
  describe('getFactorial', () => {
    it('should return correct factorials for small numbers', () => {
      expect(getFactorial(0)).toBe(1);
      expect(getFactorial(1)).toBe(1);
      expect(getFactorial(2)).toBe(2);
      expect(getFactorial(3)).toBe(6);
      expect(getFactorial(4)).toBe(24);
      expect(getFactorial(5)).toBe(120);
    });

    it('should return correct factorials for larger numbers', () => {
      expect(getFactorial(6)).toBe(720);
      expect(getFactorial(7)).toBe(5040);
      expect(getFactorial(8)).toBe(40320);
      expect(getFactorial(9)).toBe(362880);
      expect(getFactorial(10)).toBe(3628800);
    });

    it('should cache previously computed factorials', () => {
      // Call again - should use cached value
      expect(getFactorial(5)).toBe(120);
      expect(getFactorial(6)).toBe(720);
    });
  });

  describe('clampY', () => {
    it('should return original value within limits', () => {
      expect(clampY(0, [-10, 10])).toBe(0);
      expect(clampY(5, [-10, 10])).toBe(5);
      expect(clampY(-5, [-10, 10])).toBe(-5);
      expect(clampY(10, [-10, 10])).toBe(10);
      expect(clampY(-10, [-10, 10])).toBe(-10);
    });

    it('should clamp positive values exceeding limit', () => {
      // Limit = max(|-10|, |10|) * 2 = 20
      expect(clampY(21, [-10, 10])).toBe(20);
      expect(clampY(100, [-10, 10])).toBe(20);
      expect(clampY(9999, [-10, 10])).toBe(20);
    });

    it('should clamp negative values exceeding limit', () => {
      expect(clampY(-21, [-10, 10])).toBe(-20);
      expect(clampY(-100, [-10, 10])).toBe(-20);
      expect(clampY(-9999, [-10, 10])).toBe(-20);
    });

    it('should return 0 for non-finite values', () => {
      expect(clampY(Infinity, [-10, 10])).toBe(0);
      expect(clampY(-Infinity, [-10, 10])).toBe(0);
      expect(clampY(NaN, [-10, 10])).toBe(0);
    });

    it('should work with asymmetric domains', () => {
      // Limit = max(|-5|, |20|) * 2 = 40
      expect(clampY(0, [-5, 20])).toBe(0);
      expect(clampY(50, [-5, 20])).toBe(40);
      expect(clampY(-50, [-5, 20])).toBe(-40);
    });

    it('should work with zero-length domain', () => {
      // Limit = max(0, 0) * 2 = 0
      // All values should be clamped to 0
      expect(clampY(5, [0, 0])).toBe(0);
      expect(clampY(-5, [0, 0])).toBe(0);
      // But 0 stays 0
      expect(clampY(0, [0, 0])).toBe(0);
    });
  });

  describe('generatePathPoints', () => {
    it('should generate correct number of points', () => {
      const evaluate = (x: number) => x;
      const points = generatePathPoints(evaluate, 0, 10, 5, [-100, 100]);
      expect(points).toHaveLength(6); // pointsCount + 1
    });

    it('should generate points with correct x values', () => {
      const evaluate = (x: number) => x;
      const points = generatePathPoints(evaluate, 0, 10, 4, [-100, 100]);
      // With 4 points from 0 to 10, step = 10/4 = 2.5
      expect(points[0].x).toBe(0);
      expect(points[1].x).toBe(2.5);
      expect(points[2].x).toBe(5);
      expect(points[3].x).toBe(7.5);
      expect(points[4].x).toBe(10);
    });

    it('should clamp y values outside domain', () => {
      // Function that returns values way outside the domain
      const evaluate = (x: number) => x * 1000;
      const points = generatePathPoints(evaluate, 0, 1, 10, [-10, 10]);
      // Limit = max(|-10|, |10|) * 2 = 20
      points.forEach(point => {
        expect(Math.abs(point.y)).toBeLessThanOrEqual(20);
      });
    });

    it('should handle constant function', () => {
      const evaluate = () => 5;
      const points = generatePathPoints(evaluate, 0, 10, 5, [-100, 100]);
      points.forEach(point => {
        expect(point.y).toBe(5);
      });
    });
  });
});
