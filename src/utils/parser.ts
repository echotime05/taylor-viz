import { create, all, type MathNode, type FunctionNode, type SymbolNode } from 'mathjs';
import { UserFunction, Result } from './types';
import { nanoid } from 'nanoid';

const math = create(all);

// Allowed functions in user expressions
const ALLOWED_FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh',
  'exp', 'log', 'ln', 'log10', 'log2',
  'sqrt', 'abs', 'sign',
  'floor', 'ceil', 'round', 'trunc',
  'pow', '^'
]);

// Allowed constants
const ALLOWED_CONSTANTS = new Set(['e', 'pi', 'PI']);

// Type guard for FunctionNode
function isFunctionNode(node: unknown): node is FunctionNode {
  return node !== null &&
    typeof node === 'object' &&
    'type' in node &&
    (node as { type: string }).type === 'FunctionNode';
}

// Get function name from FunctionNode
function getFunctionName(node: FunctionNode): string {
  // FunctionNode has 'fn' property which can be a SymbolNode or a FunctionNode
  const fn = node.fn;
  if ('name' in fn) {
    return (fn as { name: string }).name;
  }
  return '';
}

// Type guard for SymbolNode
function isSymbolNode(node: unknown): node is SymbolNode {
  return node !== null &&
    typeof node === 'object' &&
    'type' in node &&
    (node as { type: string }).type === 'SymbolNode';
}

export class ExpressionParser {
  /**
   * Parse an expression string into a mathjs node
   */
  parse(expression: string): Result<MathNode, string> {
    // Trim whitespace
    const trimmed = expression.trim();

    if (!trimmed) {
      return { ok: false, error: 'Expression cannot be empty' };
    }

    try {
      // Parse the expression
      const node = math.parse(trimmed);

      // Validate the parsed expression
      const validation = this.validateNode(node);
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }

      return { ok: true, value: node };
    } catch (error) {
      const err = error as Error;
      return { ok: false, error: `Parse error: ${err.message}` };
    }
  }

  /**
   * Validate a parsed expression for safety and correctness
   */
  private validateNode(node: MathNode): Result<boolean, string> {
    const errors: string[] = [];

    // Collect all function names from FunctionNodes first
    const functionNames = new Set<string>();
    node.traverse((child) => {
      if (isFunctionNode(child)) {
        const fnName = getFunctionName(child);
        if (fnName) {
          functionNames.add(fnName);
        }
      }
    });

    // Then validate all nodes
    node.traverse((child) => {
      // Check for FunctionNode
      if (isFunctionNode(child)) {
        const fnName = getFunctionName(child);
        if (fnName && !ALLOWED_FUNCTIONS.has(fnName)) {
          errors.push(`Unsupported function: ${fnName}`);
        }
      }

      // Check for SymbolNode (variables)
      // Skip if this SymbolNode is used as a function name
      if (isSymbolNode(child)) {
        const name = child.name;
        // Skip if it's a function name (will be validated as FunctionNode)
        if (functionNames.has(name)) {
          return;
        }
        if (name !== 'x' && !ALLOWED_CONSTANTS.has(name)) {
          errors.push(`Unknown symbol: ${name}. Only variable 'x' is allowed.`);
        }
      }
    });

    if (errors.length > 0) {
      return { ok: false, error: errors[0] };
    }

    return { ok: true, value: true };
  }

  /**
   * Compile an expression to a callable function
   */
  compile(expression: string): Result<(x: number) => number, string> {
    const parseResult = this.parse(expression);
    if (!parseResult.ok) {
      return { ok: false, error: parseResult.error };
    }

    try {
      const node = parseResult.value;
      const code = node.compile();

      return {
        ok: true,
        value: (x: number) => {
          try {
            const result = code.evaluate({ x });
            if (typeof result === 'number' && isFinite(result)) {
              return result;
            }
            return NaN;
          } catch {
            return NaN;
          }
        }
      };
    } catch (error) {
      return { ok: false, error: `Compilation error: ${(error as Error).message}` };
    }
  }

  /**
   * Create a UserFunction from an expression string
   */
  createUserFunction(expression: string): Result<UserFunction, string> {
    const parseResult = this.parse(expression);
    if (!parseResult.ok) {
      return { ok: false, error: parseResult.error };
    }

    const node = parseResult.value;

    // Get LaTeX representation
    const latex = this.toLatex(node);

    // Create evaluate function
    let evaluateFn: (x: number) => number;
    try {
      const code = node.compile();
      evaluateFn = (x: number) => {
        try {
          const result = code.evaluate({ x });
          if (typeof result === 'number' && isFinite(result)) {
            return result;
          }
          return NaN;
        } catch {
          return NaN;
        }
      };
    } catch {
      return { ok: false, error: 'Failed to compile expression' };
    }

    // Create derivatives using numerical differentiation
    const derivatives: ((x: number) => number)[] = [evaluateFn];
    const maxOrder = 10; // Pre-compute up to 10 derivatives
    for (let n = 1; n <= maxOrder; n++) {
      const prevDeriv = derivatives[n - 1];
      derivatives.push((x: number) => this.numericalDerivative(prevDeriv, x));
    }

    // Create the UserFunction object
    const userFn: UserFunction = {
      id: `custom_${nanoid(8)}`,
      expression,
      parsed: node,
      latex,
      evaluate: evaluateFn,
      derivatives
    };

    // Validate the function
    const testResult = evaluateFn(1);
    if (isNaN(testResult)) {
      return { ok: false, error: 'Expression produces invalid result at x=1' };
    }

    return { ok: true, value: userFn };
  }

  /**
   * Convert a mathjs node to LaTeX
   */
  toLatex(node: MathNode): string {
    try {
      return node.toTex({ precision: 4 });
    } catch {
      return 'f(x)';
    }
  }

  /**
   * Get a simplified version of the expression
   */
  simplify(): Result<string, string> {
    // Placeholder - simplify is not currently used
    return { ok: false, error: 'Simplify not implemented' };
  }

  /**
   * Numerical derivative of a function
   */
  private numericalDerivative(
    fn: (x: number) => number,
    x: number,
    h: number = 0.0001
  ): number {
    const f1 = fn(x + h);
    const f2 = fn(x - h);
    return (f1 - f2) / (2 * h);
  }

  /**
   * Generate examples for the user
   */
  getExamples(): string[] {
    return [
      'x^2 + sin(x)',
      'exp(-x^2)',
      'log(x + 1)',
      'sin(x) * cos(x)',
      'x^3 - 2*x + 1',
      '1 / (1 + x^2)',
      'sqrt(x + 1)',
      'abs(sin(x))'
    ];
  }
}

// Singleton instance
export const expressionParser = new ExpressionParser();
