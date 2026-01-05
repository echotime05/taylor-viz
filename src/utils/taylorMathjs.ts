import { parse, derivative, type MathNode } from 'mathjs';
import { MathFunction, UserFunction, TaylorSeries } from './types';
import { getFactorial } from './math';

/**
 * Normalize expression string for mathjs compatibility
 * - ln(x) -> log(x) (mathjs uses log for natural logarithm)
 */
function normalizeForMathjs(expr: string): string {
  // Replace ln(...) with log(...)
  // Handle nested parentheses by matching balanced parens
  return expr.replace(/ln\(([^)]+)\)/gi, 'log($1)');
}

/**
 * Symbolic Taylor Series Calculator using mathjs
 * Uses symbolic differentiation to compute exact derivatives
 */
export class TaylorCalculatorMathjs {
  private cache: Map<string, MathNode[]> = new Map();

  /**
   * Get or compute symbolic derivatives of an expression
   */
  private getDerivatives(exprStr: string, maxOrder: number): MathNode[] {
    const cacheKey = `${exprStr}:${maxOrder}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const derivatives: MathNode[] = [];
    const normalizedExpr = normalizeForMathjs(exprStr);
    let current = parse(normalizedExpr);

    for (let n = 0; n <= maxOrder; n++) {
      derivatives.push(current);

      if (n < maxOrder) {
        try {
          current = derivative(current, 'x');
        } catch {
          // If derivative fails, use a constant zero function
          current = parse('0');
        }
      }
    }

    this.cache.set(cacheKey, derivatives);
    return derivatives;
  }

  /**
   * Calculate Taylor series coefficients
   * T(x) = Σ [f^(n)(a) / n!] * (x-a)^n
   */
  calculate(
    func: MathFunction | UserFunction,
    a: number,
    n: number
  ): TaylorSeries {
    const coefficients: number[] = [];

    try {
      // Get the expression string
      const exprStr = func.expression;

      // Get symbolic derivatives
      const derivatives = this.getDerivatives(exprStr, n);

      // Compute coefficients: c_n = f^(n)(a) / n!
      for (let k = 0; k <= n; k++) {
        const derivExpr = derivatives[k];

        try {
          // Evaluate derivative at x = a
          const scope = { x: a };
          const derivValue = derivExpr.evaluate(scope);

          if (typeof derivValue === 'number' && isFinite(derivValue)) {
            const coeff = derivValue / getFactorial(k);
            coefficients.push(coeff);
          } else {
            // Derivative is undefined at this point
            coefficients.push(0);
          }
        } catch {
          coefficients.push(0);
        }
      }
    } catch {
      // Fallback to zeros if anything fails
      for (let k = 0; k <= n; k++) {
        coefficients.push(0);
      }
    }

    return new TaylorSeriesMathjs(coefficients, a);
  }

  /**
   * Clear the derivative cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

/**
 * Taylor Series implementation using computed coefficients
 */
class TaylorSeriesMathjs implements TaylorSeries {
  coefficients: number[];
  expansionPoint: number;

  constructor(coefficients: number[], center: number) {
    this.coefficients = coefficients;
    this.expansionPoint = center;
  }

  evaluate(x: number): number {
    const dx = x - this.expansionPoint;

    // Horner's method: O(n) instead of O(n²) with Math.pow
    // T(x) = c₀ + c₁(dx) + c₂(dx)² + ... + cn(dx)ⁿ
    //     = c₀ + dx(c₁ + dx(c₂ + ... + dx(cn)...))
    let result = 0;
    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      result = result * dx + this.coefficients[i];
    }

    return result;
  }

  getLatex(): string {
    const terms: string[] = [];

    for (let n = 0; n < this.coefficients.length; n++) {
      const coeff = this.coefficients[n];

      if (Math.abs(coeff) < 1e-10) continue;

      let term = '';

      if (this.expansionPoint === 0) {
        switch (n) {
          case 0:
            term = coeff.toFixed(4);
            break;
          case 1:
            term = coeff === 1 ? 'x' : coeff === -1 ? '-x' : `${coeff.toFixed(4)}x`;
            break;
          default:
            term = `${coeff.toFixed(4)}x^{${n}}`;
        }
      } else {
        const center = this.expansionPoint;
        const dx = `(x ${center >= 0 ? '-' : '+'} ${Math.abs(center).toFixed(1)})`;
        switch (n) {
          case 0:
            term = coeff.toFixed(4);
            break;
          case 1:
            term = coeff === 1 ? dx : coeff === -1 ? `-${dx}` : `${coeff.toFixed(4)}${dx}`;
            break;
          default:
            term = `${coeff.toFixed(4)}${dx}^{${n}}`;
        }
      }

      // Handle sign
      if (terms.length === 0) {
        if (coeff < 0) term = '-' + term;
        terms.push(term);
      } else {
        terms.push(coeff >= 0 ? `+ ${term}` : `- ${Math.abs(coeff).toFixed(4)}${this.expansionPoint === 0 ? `x^{${n}}` : `(${this.getDxString()})^{${n}}`}`);
      }
    }

    if (terms.length === 0) return '0';

    let formula = terms.join(' ');
    formula = formula.replace(/\s+/g, ' ').trim();
    formula = formula.replace(/\+\s+-/g, '- ').replace(/-\s+-/g, '+ ');

    return formula || '0';
  }

  private getDxString(): string {
    const center = this.expansionPoint;
    return `(x ${center >= 0 ? '-' : '+'} ${Math.abs(center).toFixed(1)})`;
  }

  getTerms(): { coefficient: number; power: number; latex: string }[] {
    const terms: { coefficient: number; power: number; latex: string }[] = [];

    for (let n = 0; n < this.coefficients.length; n++) {
      const coeff = this.coefficients[n];

      if (Math.abs(coeff) < 1e-10) continue;

      let latex = '';
      if (n === 0) {
        latex = coeff.toFixed(4);
      } else if (n === 1) {
        latex = this.expansionPoint === 0
          ? (coeff === 1 ? 'x' : coeff === -1 ? '-x' : `${coeff.toFixed(4)}x`)
          : `${coeff.toFixed(4)}(x - ${this.expansionPoint.toFixed(1)})`;
      } else {
        latex = this.expansionPoint === 0
          ? `${coeff.toFixed(4)}x^{${n}}`
          : `${coeff.toFixed(4)}(x - ${this.expansionPoint.toFixed(1)})^{${n}}`;
      }

      terms.push({ coefficient: coeff, power: n, latex });
    }

    return terms;
  }
}

/**
 * Utility function to check if a function is defined at a point
 */
export function isFunctionDefined(func: MathFunction | UserFunction, x: number): boolean {
  try {
    const value = func.evaluate(x);
    return typeof value === 'number' && isFinite(value);
  } catch {
    return false;
  }
}

/**
 * Get a recommended expansion point for a function
 */
export function getRecommendedExpansionPoint(func: MathFunction | UserFunction): number {
  // For functions undefined at 0, suggest a point away from singularities
  const expr = func.expression.toLowerCase();
  if (expr.includes('log') || expr.includes('ln')) {
    return 1; // ln(x) is undefined for x <= 0
  }
  if (expr.includes('/x') || expr.includes('1/x') || expr.includes('x^-1')) {
    return 1; // 1/x is undefined at x = 0
  }
  if (expr.includes('sqrt') || expr.includes('√')) {
    return 1; // sqrt(x) derivatives blow up at x = 0
  }

  // Default to 0 for well-behaved functions
  return 0;
}

// Singleton instance
export const taylorCalculatorMathjs = new TaylorCalculatorMathjs();

// Re-export functionRegistry for convenience
export { functionRegistry } from './functions';
