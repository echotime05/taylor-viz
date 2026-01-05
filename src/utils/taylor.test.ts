import { describe, it, expect } from 'vitest';
import { taylorCalculatorMathjs } from './taylorMathjs';
import { functionRegistry } from './functions';
import { MathFunction } from './types';

// Helper: tolerance for floating point comparison
const TOLERANCE = 1e-4;

function closeTo(actual: number, expected: number, tol = TOLERANCE): boolean {
  return Math.abs(actual - expected) < tol;
}

describe('TaylorCalculator (mathjs)', () => {
  describe('sin(x) at a=0', () => {
    const sin = functionRegistry.get('sin')!;

    it('T0(x) = 0', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 0);
      expect(series.coefficients).toEqual([0]);
    });

    it('T1(x) = x', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 1);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 1)).toBe(true);
    });

    it('T2(x) = x (even terms are 0)', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 2);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 1)).toBe(true);
      expect(closeTo(series.coefficients[2], 0)).toBe(true);
    });

    it('T3(x) = x - x³/6', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 3);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 1)).toBe(true);
      expect(closeTo(series.coefficients[2], 0)).toBe(true);
      expect(closeTo(series.coefficients[3], -1/6)).toBe(true);
    });

    it('T5(x) = x - x³/6 + x⁵/120', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 5);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 1)).toBe(true);
      expect(closeTo(series.coefficients[2], 0)).toBe(true);
      expect(closeTo(series.coefficients[3], -1/6)).toBe(true);
      expect(closeTo(series.coefficients[4], 0)).toBe(true);
      expect(closeTo(series.coefficients[5], 1/120)).toBe(true);
    });

    it('T6(x) should have 0 coefficient for x⁶ (even term)', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 6);
      // Even terms should be exactly 0 for sin(x)
      expect(closeTo(series.coefficients[6], 0, 1e-10)).toBe(true);
    });

    it('T7(x) should have correct 7th coefficient', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 7);
      // f^(7)(0) = -cos(0) = -1, coeff = -1/5040
      expect(closeTo(series.coefficients[7], -1/5040)).toBe(true);
    });

    it('high order n=15 should have reasonable values', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 15);
      // sin(x) only has odd powers, so even indices should be ~0
      for (let i = 0; i <= 15; i++) {
        if (i % 2 === 0) {
          // Even terms (except n=0) should be very close to 0
          if (i > 0) {
            expect(closeTo(series.coefficients[i], 0, 1e-6)).toBe(true);
          }
        }
      }
      // Check a few odd terms
      expect(closeTo(series.coefficients[9], 1/362880)).toBe(true);  // 9! = 362880
    });
  });

  describe('cos(x) at a=0', () => {
    const cos = functionRegistry.get('cos')!;

    it('T0(x) = 1', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 0);
      expect(closeTo(series.coefficients[0], 1)).toBe(true);
    });

    it('T2(x) = 1 - x²/2', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 2);
      expect(closeTo(series.coefficients[0], 1)).toBe(true);
      expect(closeTo(series.coefficients[1], 0)).toBe(true);
      expect(closeTo(series.coefficients[2], -0.5)).toBe(true);
    });

    it('T4(x) = 1 - x²/2 + x⁴/24', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 4);
      expect(closeTo(series.coefficients[4], 1/24, 1e-4)).toBe(true);
    });

    it('odd terms should be 0', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 5);
      expect(closeTo(series.coefficients[1], 0, 1e-10)).toBe(true);
      expect(closeTo(series.coefficients[3], 0, 1e-10)).toBe(true);
      expect(closeTo(series.coefficients[5], 0, 1e-10)).toBe(true);
    });
  });

  describe('e^x at a=0', () => {
    const exp = functionRegistry.get('exp')!;

    it('all coefficients should be 1/n!', () => {
      const series = taylorCalculatorMathjs.calculate(exp, 0, 10);
      for (let n = 0; n <= 10; n++) {
        const expected = 1 / factorial(n);
        expect(closeTo(series.coefficients[n], expected)).toBe(true);
      }
    });

    it('evaluates correctly at x=1', () => {
      const series = taylorCalculatorMathjs.calculate(exp, 0, 10);
      // e^1 ≈ 2.71828, Taylor series should converge to this
      const approx = series.evaluate(1);
      expect(closeTo(approx, Math.E, 0.01)).toBe(true);
    });
  });

  describe('x² at a=0', () => {
    const x2 = functionRegistry.get('x2')!;

    it('T0(x) = 0', () => {
      const series = taylorCalculatorMathjs.calculate(x2, 0, 0);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
    });

    it('T1(x) = 0', () => {
      const series = taylorCalculatorMathjs.calculate(x2, 0, 1);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 0)).toBe(true);
    });

    it('T2(x) = x²', () => {
      const series = taylorCalculatorMathjs.calculate(x2, 0, 2);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 0)).toBe(true);
      expect(closeTo(series.coefficients[2], 1)).toBe(true);
    });

    it('higher terms should be 0', () => {
      const series = taylorCalculatorMathjs.calculate(x2, 0, 5);
      expect(closeTo(series.coefficients[3], 0, 1e-10)).toBe(true);
      expect(closeTo(series.coefficients[4], 0, 1e-10)).toBe(true);
      expect(closeTo(series.coefficients[5], 0, 1e-10)).toBe(true);
    });
  });

  describe('x³ at a=0', () => {
    const x3 = functionRegistry.get('x3')!;

    it('T3(x) = x³', () => {
      const series = taylorCalculatorMathjs.calculate(x3, 0, 3);
      expect(closeTo(series.coefficients[0], 0)).toBe(true);
      expect(closeTo(series.coefficients[1], 0)).toBe(true);
      expect(closeTo(series.coefficients[2], 0)).toBe(true);
      expect(closeTo(series.coefficients[3], 1)).toBe(true);
    });
  });

  describe('non-zero center', () => {
    const sin = functionRegistry.get('sin')!;

    it('sin(x) at a=π/2', () => {
      const series = taylorCalculatorMathjs.calculate(sin, Math.PI / 2, 3);
      // At x=π/2: f(π/2)=1, f'(π/2)=0, f''(π/2)=-1, f'''(π/2)=0
      // T3(x) = 1 + 0*(x-π/2) + (-1)/2!*(x-π/2)² + 0*(x-π/2)³
      expect(closeTo(series.coefficients[0], 1, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[1], 0, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[2], -0.5, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[3], 0, 1e-4)).toBe(true);
    });

    it('sin(x) at a=π', () => {
      const series = taylorCalculatorMathjs.calculate(sin, Math.PI, 3);
      // At x=π: f(π)=0, f'(π)=-1, f''(π)=0, f'''(π)=1
      expect(closeTo(series.coefficients[0], 0, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[1], -1, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[2], 0, 1e-4)).toBe(true);
      expect(closeTo(series.coefficients[3], 1/6, 1e-4)).toBe(true);
    });
  });

  describe('evaluate polynomial', () => {
    const sin = functionRegistry.get('sin')!;

    it('evaluates correctly at various points', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 5);
      const testPoints = [0, 0.5, 1, 1.5, Math.PI / 4];

      for (const x of testPoints) {
        const approx = series.evaluate(x);
        const actual = Math.sin(x);
        expect(closeTo(approx, actual, 0.01)).toBe(true);
      }
    });

    it('evaluates exactly at center', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0.5, 5);
      // Taylor polynomial should equal function exactly at center
      expect(closeTo(series.evaluate(0.5), Math.sin(0.5), 1e-10)).toBe(true);
    });
  });

  describe('custom functions', () => {
    it('handles user-defined functions', () => {
      // Test with a simple polynomial: f(x) = x² + 2x + 1
      const testFn: MathFunction = {
        id: 'test',
        name: 'test',
        displayName: 'test',
        expression: 'x^2 + 2x + 1',
        category: 'polynomial',
        evaluate: (x) => x * x + 2 * x + 1,
        derivatives: [
          (x) => x * x + 2 * x + 1,  // f(x)
          (x) => 2 * x + 2,           // f'(x)
          () => 2,                     // f''(x)
          () => 0                      // f'''(x) = 0
        ],
        latex: 'x^2 + 2x + 1'
      };
      const series = taylorCalculatorMathjs.calculate(testFn, 0, 3);

      expect(closeTo(series.coefficients[0], 1)).toBe(true);
      expect(closeTo(series.coefficients[1], 2)).toBe(true);
      expect(closeTo(series.coefficients[2], 1)).toBe(true);
      expect(closeTo(series.coefficients[3], 0, 1e-10)).toBe(true);
    });
  });

  describe('coefficient patterns', () => {
    const sin = functionRegistry.get('sin')!;

    it('sin(x) has alternating sign for odd powers', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 9);
      // Sign should be: +, -, +, -, + for powers 1, 3, 5, 7, 9
      expect(series.coefficients[1] > 0).toBe(true);
      expect(series.coefficients[3] < 0).toBe(true);
      expect(series.coefficients[5] > 0).toBe(true);
      expect(series.coefficients[7] < 0).toBe(true);
      expect(series.coefficients[9] > 0).toBe(true);
    });

    it('sin(x) magnitude decreases with order', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 9);
      // |coeff| should decrease for sin(x)
      for (let i = 1; i < 9; i += 2) {
        expect(Math.abs(series.coefficients[i]) > Math.abs(series.coefficients[i + 2])).toBe(true);
      }
    });
  });
});

// Helper function
function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}
