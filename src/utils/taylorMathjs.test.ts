import { describe, it, expect, beforeEach } from 'vitest';
import { taylorCalculatorMathjs, TaylorCalculatorMathjs, getRecommendedExpansionPoint, functionRegistry } from './taylorMathjs';
import { MathFunction, UserFunction } from './types';
import * as mathjs from 'mathjs';

// Helper: tolerance for floating point comparison
const TOLERANCE = 1e-4;

function closeTo(actual: number, expected: number, tol = TOLERANCE): boolean {
  return Math.abs(actual - expected) < tol;
}

describe('TaylorCalculatorMathjs', () => {
  beforeEach(() => {
    taylorCalculatorMathjs.clearCache();
  });

  describe('sin(x) at a=0', () => {
    const sin: MathFunction = {
      id: 'sin',
      name: 'sin',
      displayName: 'sin(x)',
      expression: 'sin(x)',
      category: 'trigonometric',
      evaluate: Math.sin,
      derivatives: [],
      latex: '\\sin(x)'
    };

    it('T0(x) = 0', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 0);
      expect(Math.abs(series.coefficients[0]) < 1e-10).toBe(true);
    });

    it('T1(x) = x', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 1);
      expect(Math.abs(series.coefficients[0]) < 1e-10).toBe(true);
      expect(Math.abs(series.coefficients[1] - 1) < 1e-6).toBe(true);
    });

    it('T3(x) = x - x³/6', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 3);
      expect(Math.abs(series.coefficients[0]) < 1e-10).toBe(true);
      expect(Math.abs(series.coefficients[1] - 1) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[2]) < 1e-10).toBe(true);
      expect(Math.abs(series.coefficients[3] - (-1/6)) < 1e-6).toBe(true);
    });

    it('T5(x) = x - x³/6 + x⁵/120', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 5);
      expect(Math.abs(series.coefficients[5] - 1/120) < 1e-6).toBe(true);
    });

    it('even terms should be 0', () => {
      const series = taylorCalculatorMathjs.calculate(sin, 0, 10);
      for (let n = 0; n <= 10; n += 2) {
        expect(Math.abs(series.coefficients[n]) < 1e-10).toBe(true);
      }
    });
  });

  describe('cos(x) at a=0', () => {
    const cos: MathFunction = {
      id: 'cos',
      name: 'cos',
      displayName: 'cos(x)',
      expression: 'cos(x)',
      category: 'trigonometric',
      evaluate: Math.cos,
      derivatives: [],
      latex: '\\cos(x)'
    };

    it('T0(x) = 1', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 0);
      expect(Math.abs(series.coefficients[0] - 1) < 1e-6).toBe(true);
    });

    it('T2(x) = 1 - x²/2', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 2);
      expect(Math.abs(series.coefficients[0] - 1) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[1]) < 1e-10).toBe(true);
      expect(Math.abs(series.coefficients[2] - (-0.5)) < 1e-6).toBe(true);
    });

    it('odd terms should be 0', () => {
      const series = taylorCalculatorMathjs.calculate(cos, 0, 10);
      for (let n = 1; n <= 10; n += 2) {
        expect(Math.abs(series.coefficients[n]) < 1e-10).toBe(true);
      }
    });
  });

  describe('tan(x) at a=0', () => {
    const tan: MathFunction = {
      id: 'tan',
      name: 'tan',
      displayName: 'tan(x)',
      expression: 'tan(x)',
      category: 'trigonometric',
      evaluate: Math.tan,
      derivatives: [],
      latex: '\\tan(x)'
    };

    it('T0(x) = 0', () => {
      const series = taylorCalculatorMathjs.calculate(tan, 0, 0);
      expect(Math.abs(series.coefficients[0]) < 1e-6).toBe(true);
    });

    it('T1(x) = x', () => {
      const series = taylorCalculatorMathjs.calculate(tan, 0, 1);
      expect(Math.abs(series.coefficients[0]) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[1] - 1) < 1e-6).toBe(true);
    });

    it('T3(x) = x + x³/3', () => {
      const series = taylorCalculatorMathjs.calculate(tan, 0, 3);
      // tan(x) = x + (1/3)x³ + (2/15)x⁵ + ...
      expect(Math.abs(series.coefficients[0]) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[1] - 1) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[2]) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[3] - 1/3) < 1e-6).toBe(true);
    });

    it('high order should not have huge coefficients', () => {
      const series = taylorCalculatorMathjs.calculate(tan, 0, 9);
      // All coefficients should be reasonable (not millions)
      for (let n = 0; n <= 9; n++) {
        expect(Math.abs(series.coefficients[n])).toBeLessThan(10000);
      }
    });
  });

  describe('exp(x) at a=0', () => {
    const exp: MathFunction = {
      id: 'exp',
      name: 'exp',
      displayName: 'e^x',
      expression: 'exp(x)',
      category: 'exponential',
      evaluate: Math.exp,
      derivatives: [],
      latex: 'e^x'
    };

    it('all coefficients should be 1/n!', () => {
      const series = taylorCalculatorMathjs.calculate(exp, 0, 10);
      for (let n = 0; n <= 10; n++) {
        const expected = 1 / factorial(n);
        expect(Math.abs(series.coefficients[n] - expected) < 1e-6).toBe(true);
      }
    });
  });

  describe('custom expression', () => {
    it('handles x^2 + 2x + 1', () => {
      const custom: UserFunction = {
        id: 'custom',
        expression: 'x^2 + 2*x + 1',
        parsed: mathjs.parse('x^2 + 2*x + 1'),
        latex: 'x^2 + 2x + 1',
        evaluate: (x) => x * x + 2 * x + 1,
        derivatives: []
      };

      const series = taylorCalculatorMathjs.calculate(custom, 0, 3);
      expect(Math.abs(series.coefficients[0] - 1) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[1] - 2) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[2] - 1) < 1e-6).toBe(true);
      expect(Math.abs(series.coefficients[3]) < 1e-6).toBe(true);
    });
  });

  describe('getRecommendedExpansionPoint', () => {
    it('suggests a=0 for sin(x)', () => {
      const sin: MathFunction = {
        id: 'sin',
        name: 'sin',
        displayName: 'sin(x)',
        expression: 'sin(x)',
        category: 'trigonometric',
        evaluate: Math.sin,
        derivatives: [],
        latex: '\\sin(x)'
      };
      expect(getRecommendedExpansionPoint(sin)).toBe(0);
    });

    it('suggests a=1 for ln(x)', () => {
      const ln: MathFunction = {
        id: 'ln',
        name: 'ln',
        displayName: 'ln(x)',
        expression: 'ln(x)',
        category: 'logarithmic',
        evaluate: Math.log,
        derivatives: [],
        latex: '\\ln(x)'
      };
      expect(getRecommendedExpansionPoint(ln)).toBe(1);
    });

    it('suggests a=1 for 1/x', () => {
      const oneOverX: MathFunction = {
        id: 'one_over_x',
        name: 'one_over_x',
        displayName: '1/x',
        expression: '1/x',
        category: 'rational',
        evaluate: (x) => 1 / x,
        derivatives: [],
        latex: '\\frac{1}{x}'
      };
      expect(getRecommendedExpansionPoint(oneOverX)).toBe(1);
    });

    it('suggests a=1 for sqrt(x)', () => {
      const sqrt: MathFunction = {
        id: 'sqrt',
        name: 'sqrt',
        displayName: 'sqrt(x)',
        expression: 'sqrt(x)',
        category: 'other',
        evaluate: Math.sqrt,
        derivatives: [],
        latex: '\\sqrt{x}'
      };
      expect(getRecommendedExpansionPoint(sqrt)).toBe(1);
    });
  });
});

describe('TaylorCalculator (mathjs) - Edge Cases', () => {
  const calculator = new TaylorCalculatorMathjs();

  describe('getLatex formatting', () => {
    it('should format series with negative expansion point', () => {
      const cos = functionRegistry.get('cos')!;
      const series = calculator.calculate(cos, -1, 2);
      const latex = series.getLatex();
      expect(latex).toContain('x + 1');
    });

    it('should handle zero coefficients', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 4);
      const latex = series.getLatex();
      // Should not include zero terms like x^2, x^4
      expect(latex).not.toContain('x^2');
      expect(latex).not.toContain('x^4');
    });

    it('should handle all zero coefficients', () => {
      const mockFunc: MathFunction = {
        id: 'mock',
        name: 'mock',
        displayName: 'mock',
        expression: 'invalid_func_not_exists',
        category: 'other',
        evaluate: () => 0,
        derivatives: [],
        latex: 'mock'
      };
      const series = calculator.calculate(mockFunc, 0, 3);
      const latex = series.getLatex();
      expect(latex).toBe('0');
    });

    it('should format coefficient of 1 correctly', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 1);
      const latex = series.getLatex();
      expect(latex).toBe('x');
    });

    it('should format coefficient of -1 correctly', () => {
      const cos = functionRegistry.get('cos')!;
      const series = calculator.calculate(cos, 0, 2);
      const latex = series.getLatex();
      // cos(x) = 1 - x^2/2 + ... so coefficient of x^2 is -0.5
      // The formula should show "1.0000 - 0.5000x^{2}"
      expect(latex).toContain('1.0000');
      expect(latex).toContain('0.5000');
      expect(latex).toContain('x^{2}');
    });
  });

  describe('getTerms', () => {
    it('should return correct term structure', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 3);
      const terms = series.getTerms();

      expect(terms).toHaveLength(2); // x and -x^3/6
      expect(terms[0]).toEqual({ coefficient: 1, power: 1, latex: 'x' });
      expect(terms[1].power).toBe(3);
      expect(terms[1].coefficient).toBeCloseTo(-1/6, 4);
    });

    it('should filter out zero coefficients', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 5);
      const terms = series.getTerms();

      // Should only have 2 terms (n=1 and n=3, n=5)
      // n=0, n=2, n=4 are zero
      expect(terms.every(t => Math.abs(t.coefficient) > 1e-10)).toBe(true);
    });

    it('should return empty array for all zero coefficients', () => {
      const mockFunc: MathFunction = {
        id: 'mock',
        name: 'mock',
        displayName: 'mock',
        expression: 'non_existent',
        category: 'other',
        evaluate: () => 0,
        derivatives: [],
        latex: 'mock'
      };
      const series = calculator.calculate(mockFunc, 0, 3);
      const terms = series.getTerms();
      expect(terms).toEqual([]);
    });
  });

  describe('evaluate', () => {
    it('should evaluate at expansion point correctly', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 3);
      // At x=0, sin(x) ≈ 0
      expect(closeTo(series.evaluate(0), 0, 1e-6)).toBe(true);
    });

    it('should approximate sin(x) near zero', () => {
      const sin = functionRegistry.get('sin')!;
      const series = calculator.calculate(sin, 0, 5);
      const x = 0.1;
      const approx = series.evaluate(x);
      const actual = Math.sin(x);
      expect(closeTo(approx, actual, 1e-4)).toBe(true);
    });

    it('should improve approximation with more terms', () => {
      const sin = functionRegistry.get('sin')!;
      const x = 0.5;

      const series3 = calculator.calculate(sin, 0, 3);
      const series5 = calculator.calculate(sin, 0, 5);
      const series7 = calculator.calculate(sin, 0, 7);

      const error3 = Math.abs(series3.evaluate(x) - Math.sin(x));
      const error5 = Math.abs(series5.evaluate(x) - Math.sin(x));
      const error7 = Math.abs(series7.evaluate(x) - Math.sin(x));

      expect(error5).toBeLessThan(error3);
      expect(error7).toBeLessThan(error5);
    });
  });

  describe('cache management', () => {
    it('should clear cache correctly', () => {
      const cos = functionRegistry.get('cos')!;
      calculator.calculate(cos, 0, 5);
      calculator.clearCache();
      // Should not throw, just run again
      const result = calculator.calculate(cos, 0, 5);
      expect(result.coefficients.length).toBe(6);
    });
  });
});

function factorial(n: number): number {
  if (n <= 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}
