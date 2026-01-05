import * as math from 'mathjs';

// Built-in function type
export interface MathFunction {
  id: string;
  name: string;
  displayName: string;
  expression: string; // e.g., "sin(x)"
  category: 'trigonometric' | 'exponential' | 'logarithmic' | 'polynomial' | 'rational' | 'other';
  evaluate: (x: number) => number;
  derivatives: ((x: number) => number)[]; // f, f', f'', ...
  latex: string; // LaTeX representation
  domain?: [number, number]; // natural domain restriction
  defaultRange?: [number, number]; // recommended x-axis range
}

// User-defined custom function
export interface UserFunction {
  id: string;
  expression: string; // user input like "x^2 + sin(x)"
  parsed: math.MathNode; // parsed expression tree
  latex: string; // LaTeX representation
  evaluate: (x: number) => number; // evaluation function
  derivatives: ((x: number) => number)[]; // f, f', f'', ...
  error?: string; // validation error if any
}

// Result type for operations that might fail
export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// Taylor series configuration
export interface TaylorConfig {
  function: MathFunction | UserFunction;
  expansionPoint: number; // a in f(a) + f'(a)(x-a) + ...
  order: number; // number of terms
}

// Computed Taylor series
export interface TaylorSeries {
  coefficients: number[]; // a0, a1, a2, ... where T(x) = sum an * (x-a)^n
  expansionPoint: number;
  evaluate: (x: number) => number; // polynomial evaluation
  getLatex: () => string; // LaTeX representation
  getTerms: () => { coefficient: number; power: number; latex: string }[]; // individual terms
}

// Graph settings
export interface GraphSettings {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  showError: boolean;
  showMultipleOrders: boolean;
  multipleOrders?: number[]; // e.g., [1, 3, 5, 10] when showMultipleOrders is true
}

// Visualization data
export interface VisualizationData {
  trueFunctionPath: string;
  taylorPath: string;
  errorPath?: string;
  multipleTaylorPaths?: { order: number; path: string }[];
}

// Function category for UI organization
export const FUNCTION_CATEGORIES = {
  trigonometric: 'Trigonometric',
  exponential: 'Exponential',
  logarithmic: 'Logarithmic',
  polynomial: 'Polynomial',
  rational: 'Rational',
  other: 'Other',
} as const;
