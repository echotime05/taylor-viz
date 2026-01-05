import { MathFunction, UserFunction } from './types';
import { getFactorial } from './math';

// Helper to generate sin(x) derivatives up to order 20
// Pattern: sin(x), cos(x), -sin(x), -cos(x), sin(x), ...
function generateSinDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  for (let n = 0; n <= 20; n++) {
    const mod = n % 4;
    if (mod === 0) derivs.push(Math.sin);       // f^(4k)(x) = sin(x)
    else if (mod === 1) derivs.push(Math.cos);   // f^(4k+1)(x) = cos(x)
    else if (mod === 2) derivs.push(x => -Math.sin(x));  // f^(4k+2)(x) = -sin(x)
    else derivs.push(x => -Math.cos(x));         // f^(4k+3)(x) = -cos(x)
  }
  return derivs;
}

// Helper to generate cos(x) derivatives up to order 20
// Pattern: cos(x), -sin(x), -cos(x), sin(x), cos(x), ...
function generateCosDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  for (let n = 0; n <= 20; n++) {
    const mod = n % 4;
    if (mod === 0) derivs.push(Math.cos);        // f^(4k)(x) = cos(x)
    else if (mod === 1) derivs.push(x => -Math.sin(x)); // f^(4k+1)(x) = -sin(x)
    else if (mod === 2) derivs.push(x => -Math.cos(x)); // f^(4k+2)(x) = -cos(x)
    else derivs.push(Math.sin);                   // f^(4k+3)(x) = sin(x)
  }
  return derivs;
}

// Helper to generate e^x derivatives (all are e^x)
function generateExpDerivatives(): ((x: number) => number)[] {
  return Array(21).fill(Math.exp);
}

// Helper to generate e^(-x²) derivatives using recurrence
// f(x) = e^(-x²), f'(x) = -2x * f(x)
function generateExpNegX2Derivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  derivs.push(x => Math.exp(-x * x)); // f(x) = e^(-x²)
  derivs.push(x => -2 * x * Math.exp(-x * x)); // f'(x) = -2x * e^(-x²)
  // Use recurrence: f^(n+1)(x) = d/dx [p_n(x) * e^(-x²)] = (p_n'(x) - 2x * p_n(x)) * e^(-x²)
  // where p_n(x) is the n-th derivative divided by e^(-x²)
  for (let n = 1; n < 20; n++) {
    // Use symbolic differentiation numerically
    const prev = derivs[n];
    derivs.push(x => {
      const h = 0.0001;
      return (prev(x + h) - prev(x - h)) / (2 * h);
    });
  }
  return derivs;
}

// Helper to generate ln(x) derivatives
// f(x) = ln(x), f'(x) = 1/x, f''(x) = -1/x², f'''(x) = 2/x³, f^(n)(x) = (-1)^(n-1) * (n-1)! / x^n
function generateLnDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  derivs.push(Math.log); // f(x) = ln(x)
  for (let n = 1; n <= 20; n++) {
    const factorial = getFactorial(n - 1);
    const sign = n % 2 === 0 ? -1 : 1;
    derivs.push(x => sign * factorial / Math.pow(x, n));
  }
  return derivs;
}

// Helper to generate tan(x) derivatives (有限预计算)
function generateTanDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  derivs.push(Math.tan);
  derivs.push(x => 1 + Math.tan(x) ** 2); // sec²(x)
  // 更高阶导数通过数值计算
  for (let n = 2; n <= 20; n++) {
    const prev = derivs[n - 1];
    derivs.push(x => {
      const h = 0.0001;
      return (prev(x + h) - prev(x - h)) / (2 * h);
    });
  }
  return derivs;
}

// Helper to generate 1/x derivatives
function generateOneOverXDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  derivs.push(x => 1 / x);
  for (let n = 1; n <= 20; n++) {
    const factorial = getFactorial(n);
    derivs.push(x => Math.pow(-1, n) * factorial / Math.pow(x, n + 1));
  }
  return derivs;
}

// Helper to generate 1/(1+x) derivatives
function generateInvOnePlusXDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  derivs.push(x => 1 / (1 + x));
  for (let n = 1; n <= 20; n++) {
    const factorial = getFactorial(n);
    derivs.push(x => Math.pow(-1, n) * factorial / Math.pow(1 + x, n + 1));
  }
  return derivs;
}

// Helper to generate sqrt(x) derivatives
// f(x) = x^(1/2), f'(x) = (1/2)x^(-1/2), f''(x) = (1/2)(-1/2)x^(-3/2), ...
// f^(n)(x) = (1/2)(-1/2)(-3/2)...(3/2-n) * x^(1/2-n)
function generateSqrtDerivatives(): ((x: number) => number)[] {
  const derivs: ((x: number) => number)[] = [];
  // Pre-compute coefficients
  const coeffs: number[] = [1]; // coefficient for f(x)
  let coeff = 1;
  for (let n = 1; n <= 20; n++) {
    coeff *= (1 / 2 - (n - 1));
    coeffs.push(coeff);
  }
  for (let n = 0; n <= 20; n++) {
    derivs.push(x => coeffs[n] * Math.pow(x, 1 / 2 - n));
  }
  return derivs;
}

// Helper to generate x² derivatives
function generateX2Derivatives(): ((x: number) => number)[] {
  return [
    x => x * x,   // f(x)
    x => 2 * x,   // f'(x)
    () => 2,      // f''(x)
    () => 0,      // f'''(x) = 0
    () => 0,      // f^(4)(x) = 0
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0
  ];
}

// Helper to generate x³ derivatives
function generateX3Derivatives(): ((x: number) => number)[] {
  return [
    x => x * x * x,  // f(x)
    x => 3 * x * x,  // f'(x)
    x => 6 * x,      // f''(x)
    () => 6,         // f'''(x)
    () => 0,         // f^(4)(x) = 0
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0,
    () => 0
  ];
}

// Built-in mathematical functions
const BUILTIN_FUNCTIONS: MathFunction[] = [
  // Trigonometric
  {
    id: 'sin',
    name: 'sin',
    displayName: 'sin(x)',
    expression: 'sin(x)',
    category: 'trigonometric',
    evaluate: Math.sin,
    derivatives: generateSinDerivatives(),
    latex: '\\sin(x)',
    defaultRange: [-2 * Math.PI, 2 * Math.PI]
  },
  {
    id: 'cos',
    name: 'cos',
    displayName: 'cos(x)',
    expression: 'cos(x)',
    category: 'trigonometric',
    evaluate: Math.cos,
    derivatives: generateCosDerivatives(),
    latex: '\\cos(x)',
    defaultRange: [-2 * Math.PI, 2 * Math.PI]
  },
  {
    id: 'tan',
    name: 'tan',
    displayName: 'tan(x)',
    expression: 'tan(x)',
    category: 'trigonometric',
    evaluate: Math.tan,
    derivatives: generateTanDerivatives(),
    latex: '\\tan(x)',
    domain: [-Math.PI / 2 + 0.01, Math.PI / 2 - 0.01] as [number, number],
    defaultRange: [-Math.PI, Math.PI]
  },

  // Exponential
  {
    id: 'exp',
    name: 'exp',
    displayName: 'e^x',
    expression: 'exp(x)',
    category: 'exponential',
    evaluate: Math.exp,
    derivatives: generateExpDerivatives(),
    latex: 'e^x',
    defaultRange: [-3, 3]
  },
  {
    id: 'exp_neg_x2',
    name: 'exp_neg_x2',
    displayName: 'e^{-x^2}',
    expression: 'exp(-x^2)',
    category: 'exponential',
    evaluate: x => Math.exp(-x * x),
    derivatives: generateExpNegX2Derivatives(),
    latex: 'e^{-x^2}',
    defaultRange: [-3, 3]
  },

  // Logarithmic
  {
    id: 'ln',
    name: 'ln',
    displayName: 'ln(x)',
    expression: 'ln(x)',
    category: 'logarithmic',
    evaluate: Math.log,
    derivatives: generateLnDerivatives(),
    latex: '\\ln(x)',
    domain: [0.01, Infinity],
    defaultRange: [0.01, 5]
  },
  {
    id: 'log10',
    name: 'log10',
    displayName: 'log₁₀(x)',
    expression: 'log10(x)',
    category: 'logarithmic',
    evaluate: Math.log10,
    derivatives: [
      Math.log10,
      x => 1 / (x * Math.LN10),
      x => -1 / (x * x * Math.LN10),
      x => 2 / (x * x * x * Math.LN10),
      () => 0, () => 0, () => 0, () => 0, () => 0, () => 0,
      () => 0, () => 0, () => 0, () => 0, () => 0, () => 0,
      () => 0, () => 0, () => 0, () => 0, () => 0
    ],
    latex: '\\log_{10}(x)',
    domain: [0.01, Infinity],
    defaultRange: [0.01, 10]
  },

  // Polynomial
  {
    id: 'x2',
    name: 'x2',
    displayName: 'x²',
    expression: 'x^2',
    category: 'polynomial',
    evaluate: x => x * x,
    derivatives: generateX2Derivatives(),
    latex: 'x^2',
    defaultRange: [-3, 3]
  },
  {
    id: 'x3',
    name: 'x3',
    displayName: 'x³',
    expression: 'x^3',
    category: 'polynomial',
    evaluate: x => x * x * x,
    derivatives: generateX3Derivatives(),
    latex: 'x^3',
    defaultRange: [-2, 2]
  },

  // Rational
  {
    id: 'inv_one_plus_x',
    name: 'inv_one_plus_x',
    displayName: '1/(1+x)',
    expression: '1/(1+x)',
    category: 'rational',
    evaluate: x => 1 / (1 + x),
    derivatives: generateInvOnePlusXDerivatives(),
    latex: '\\frac{1}{1+x}',
    domain: [-0.99, Infinity],
    defaultRange: [-0.9, 2]
  },
  {
    id: 'one_over_x',
    name: 'one_over_x',
    displayName: '1/x',
    expression: '1/x',
    category: 'rational',
    evaluate: x => 1 / x,
    derivatives: generateOneOverXDerivatives(),
    latex: '\\frac{1}{x}',
    domain: [-Infinity, -0.01] as unknown as [number, number],
    defaultRange: [-5, 5]
  },

  // Other useful functions
  {
    id: 'sqrt',
    name: 'sqrt',
    displayName: '√x',
    expression: 'sqrt(x)',
    category: 'other',
    evaluate: Math.sqrt,
    derivatives: generateSqrtDerivatives(),
    latex: '\\sqrt{x}',
    domain: [0, Infinity] as unknown as [number, number],
    defaultRange: [0, 4]
  }
];

// Function Registry class
export class FunctionRegistry {
  private builtins: Map<string, MathFunction>;
  private customFunctions: Map<string, UserFunction>;

  constructor() {
    this.builtins = new Map();
    this.customFunctions = new Map();

    // Register all built-in functions
    for (const fn of BUILTIN_FUNCTIONS) {
      this.builtins.set(fn.id, fn);
    }
  }

  // Get a function by ID
  get(id: string): MathFunction | UserFunction | undefined {
    return this.builtins.get(id) || this.customFunctions.get(id);
  }

  // List all available functions
  list(): MathFunction[] {
    return Array.from(this.builtins.values());
  }

  // List functions by category
  listByCategory(category: MathFunction['category']): MathFunction[] {
    return this.list().filter(fn => fn.category === category);
  }

  // List all categories with their functions
  listCategories(): { category: string; functions: MathFunction[] }[] {
    const categories = new Map<string, MathFunction[]>();

    for (const fn of this.list()) {
      const existing = categories.get(fn.category) || [];
      existing.push(fn);
      categories.set(fn.category, existing);
    }

    return Array.from(categories.entries()).map(([category, functions]) => ({
      category,
      functions
    }));
  }

  // Add a custom function
  addCustom(fn: UserFunction): boolean {
    if (this.builtins.has(fn.id) || this.customFunctions.has(fn.id)) {
      return false;
    }
    this.customFunctions.set(fn.id, fn);
    return true;
  }

  // Remove a custom function
  removeCustom(id: string): boolean {
    return this.customFunctions.delete(id);
  }

  // Get all custom functions
  listCustom(): UserFunction[] {
    return Array.from(this.customFunctions.values());
  }

  // Clear all custom functions
  clearCustom(): void {
    this.customFunctions.clear();
  }

  // Get total count
  count(): { builtin: number; custom: number } {
    return {
      builtin: this.builtins.size,
      custom: this.customFunctions.size
    };
  }
}

// Singleton instance
export const functionRegistry = new FunctionRegistry();

// Utility function to calculate n-th derivative at a point numerically
export function computeNumericalDerivative(
  fn: (x: number) => number,
  x: number,
  order: number,
  h: number = 0.0001
): number {
  if (order === 0) return fn(x);

  // Use central difference for numerical differentiation
  let result = 0;

  for (let k = 0; k <= order; k++) {
    const binomial = binomialCoefficient(order, k);
    const sign = (k + order) % 2 === 0 ? 1 : -1;
    result += sign * binomial * fn(x + (k - order) * h);
  }

  return result / Math.pow(h, order);
}

function binomialCoefficient(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;

  let result = 1;
  for (let i = 0; i < k; i++) {
    result = result * (n - i) / (i + 1);
  }
  return result;
}
