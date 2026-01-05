import { describe, it, expect, beforeEach } from 'vitest';
import { FunctionRegistry, functionRegistry, computeNumericalDerivative } from './functions';
import { UserFunction, MathFunction } from './types';
import { create, all } from 'mathjs';

const math = create(all);

// Helper: tolerance for floating point comparison
const TOLERANCE = 1e-9;

function closeTo(actual: number, expected: number, tol = TOLERANCE): boolean {
  return Math.abs(actual - expected) < tol;
}

describe('FunctionRegistry', () => {
  let registry: FunctionRegistry;

  beforeEach(() => {
    registry = new FunctionRegistry();
  });

  describe('get', () => {
    it('should return built-in functions by id', () => {
      const sin = registry.get('sin') as MathFunction | undefined;
      expect(sin).toBeDefined();
      expect(sin?.id).toBe('sin');
      expect(sin?.displayName).toBe('sin(x)');
    });

    it('should return undefined for non-existent id', () => {
      const result = registry.get('non_existent');
      expect(result).toBeUndefined();
    });

    it('should return cos function', () => {
      const cos = registry.get('cos') as MathFunction | undefined;
      expect(cos).toBeDefined();
      expect(cos?.id).toBe('cos');
      expect(cos?.displayName).toBe('cos(x)');
    });

    it('should return exp function', () => {
      const exp = registry.get('exp') as MathFunction | undefined;
      expect(exp).toBeDefined();
      expect(exp?.id).toBe('exp');
      expect(exp?.displayName).toBe('e^x');
    });
  });

  describe('list', () => {
    it('should return all built-in functions', () => {
      const functions = registry.list();
      expect(functions.length).toBeGreaterThan(0);
      expect(functions.some(fn => fn.id === 'sin')).toBe(true);
      expect(functions.some(fn => fn.id === 'cos')).toBe(true);
      expect(functions.some(fn => fn.id === 'exp')).toBe(true);
    });

    it('should include all expected categories', () => {
      const functions = registry.list();
      const categories = new Set(functions.map(fn => fn.category));
      expect(categories.has('trigonometric')).toBe(true);
      expect(categories.has('exponential')).toBe(true);
      expect(categories.has('logarithmic')).toBe(true);
      expect(categories.has('polynomial')).toBe(true);
      expect(categories.has('rational')).toBe(true);
    });
  });

  describe('listByCategory', () => {
    it('should return functions in trigonometric category', () => {
      const trig = registry.listByCategory('trigonometric');
      expect(trig.length).toBeGreaterThan(0);
      expect(trig.every(fn => fn.category === 'trigonometric')).toBe(true);
      expect(trig.some(fn => fn.id === 'sin')).toBe(true);
      expect(trig.some(fn => fn.id === 'cos')).toBe(true);
      expect(trig.some(fn => fn.id === 'tan')).toBe(true);
    });

    it('should return functions in exponential category', () => {
      const exp = registry.listByCategory('exponential');
      expect(exp.length).toBeGreaterThan(0);
      expect(exp.every(fn => fn.category === 'exponential')).toBe(true);
      expect(exp.some(fn => fn.id === 'exp')).toBe(true);
      expect(exp.some(fn => fn.id === 'exp_neg_x2')).toBe(true);
    });
  });

  describe('listCategories', () => {
    it('should return all categories with their functions', () => {
      const categories = registry.listCategories();
      expect(categories.length).toBeGreaterThan(0);
      categories.forEach(({ category, functions }) => {
        expect(functions.length).toBeGreaterThan(0);
        expect(functions.every(fn => fn.category === category)).toBe(true);
      });
    });
  });

  describe('addCustom', () => {
    it('should add custom function successfully', () => {
      const customFn: UserFunction = {
        id: 'custom_test',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: [x => 2 * x, () => 2, () => 0, () => 0]
      };

      const result = registry.addCustom(customFn);
      expect(result).toBe(true);

      const retrieved = registry.get('custom_test');
      expect(retrieved).toBeDefined();
      expect(retrieved).toEqual(customFn);
    });

    it('should reject duplicate id', () => {
      const customFn: UserFunction = {
        id: 'custom_test',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: []
      };

      registry.addCustom(customFn);
      const duplicate = { ...customFn, expression: '2*x' };
      const result = registry.addCustom(duplicate);
      expect(result).toBe(false);
    });

    it('should not override built-in functions', () => {
      const customFn: UserFunction = {
        id: 'sin', // Same as built-in
        expression: 'custom sin',
        parsed: math.parse('x'),
        latex: 'x',
        evaluate: x => x,
        derivatives: []
      };

      const result = registry.addCustom(customFn);
      expect(result).toBe(false);
    });
  });

  describe('removeCustom', () => {
    it('should remove custom function', () => {
      const customFn: UserFunction = {
        id: 'custom_remove',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: []
      };

      registry.addCustom(customFn);
      expect(registry.get('custom_remove')).toBeDefined();

      const removed = registry.removeCustom('custom_remove');
      expect(removed).toBe(true);
      expect(registry.get('custom_remove')).toBeUndefined();
    });

    it('should return false for non-existent function', () => {
      const result = registry.removeCustom('non_existent');
      expect(result).toBe(false);
    });

    it('should not remove built-in functions', () => {
      const result = registry.removeCustom('sin');
      expect(result).toBe(false);
      expect(registry.get('sin')).toBeDefined();
    });
  });

  describe('listCustom', () => {
    it('should return empty array initially', () => {
      const custom = registry.listCustom();
      expect(custom).toEqual([]);
    });

    it('should return added custom functions', () => {
      const customFn1: UserFunction = {
        id: 'custom_1',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: []
      };
      const customFn2: UserFunction = {
        id: 'custom_2',
        expression: 'x^3',
        parsed: math.parse('x^3'),
        latex: 'x^3',
        evaluate: x => x * x * x,
        derivatives: []
      };

      registry.addCustom(customFn1);
      registry.addCustom(customFn2);

      const custom = registry.listCustom();
      expect(custom).toHaveLength(2);
    });
  });

  describe('clearCustom', () => {
    it('should clear all custom functions', () => {
      const customFn: UserFunction = {
        id: 'custom_clear',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: []
      };

      registry.addCustom(customFn);
      expect(registry.listCustom()).toHaveLength(1);

      registry.clearCustom();
      expect(registry.listCustom()).toEqual([]);
      // Built-in functions should still exist
      expect(registry.get('sin')).toBeDefined();
    });
  });

  describe('count', () => {
    it('should return correct counts', () => {
      const { builtin, custom } = registry.count();
      expect(builtin).toBeGreaterThan(0);
      expect(custom).toBe(0);
    });

    it('should update custom count after adding', () => {
      const customFn: UserFunction = {
        id: 'custom_count',
        expression: 'x^2',
        parsed: math.parse('x^2'),
        latex: 'x^2',
        evaluate: x => x * x,
        derivatives: []
      };

      registry.addCustom(customFn);
      const { builtin, custom } = registry.count();
      expect(builtin).toBeGreaterThan(0);
      expect(custom).toBe(1);
    });
  });
});

describe('computeNumericalDerivative', () => {
  it('should return function value at order 0', () => {
    const fn = (x: number) => x * x;
    expect(computeNumericalDerivative(fn, 2, 0)).toBe(4);
  });

  it('should approximate first derivative of x^2 as 2x', () => {
    const fn = (x: number) => x * x;
    expect(closeTo(computeNumericalDerivative(fn, 2, 1), 4, 1e-3)).toBe(true);
    expect(closeTo(computeNumericalDerivative(fn, 5, 1), 10, 1e-3)).toBe(true);
  });

  it('should approximate second derivative of x^2 as 2', () => {
    const fn = (x: number) => x * x;
    expect(closeTo(computeNumericalDerivative(fn, 0, 2), 2, 1e-2)).toBe(true);
    expect(closeTo(computeNumericalDerivative(fn, 5, 2), 2, 1e-2)).toBe(true);
  });

  it('should work with sin function', () => {
    const fn = Math.sin;
    // f'(x) = cos(x)
    expect(closeTo(computeNumericalDerivative(fn, 0, 1), 1, 1e-3)).toBe(true);
    expect(closeTo(computeNumericalDerivative(fn, Math.PI / 2, 1), 0, 1e-3)).toBe(true);
    // f''(x) = -sin(x)
    expect(closeTo(computeNumericalDerivative(fn, 0, 2), 0, 1e-2)).toBe(true);
    expect(closeTo(computeNumericalDerivative(fn, Math.PI / 2, 2), -1, 1e-2)).toBe(true);
  });

  it('should work with exp function', () => {
    const fn = Math.exp;
    // All derivatives of e^x are e^x - test first derivative which is reliable
    expect(closeTo(computeNumericalDerivative(fn, 1, 1), Math.E, 1e-3)).toBe(true);
    // Test at another point
    expect(closeTo(computeNumericalDerivative(fn, 2, 1), Math.exp(2), 1e-3)).toBe(true);
  });

  it('should handle larger step size', () => {
    const fn = (x: number) => x * x;
    const result1 = computeNumericalDerivative(fn, 2, 1, 0.0001);
    const result2 = computeNumericalDerivative(fn, 2, 1, 0.001);
    expect(closeTo(result1, 4, 1e-3)).toBe(true);
    expect(closeTo(result2, 4, 1e-2)).toBe(true);
  });
});

describe('singleton functionRegistry', () => {
  it('should be properly initialized', () => {
    expect(functionRegistry).toBeDefined();
    expect(functionRegistry.get('sin')).toBeDefined();
  });

  it('should be a FunctionRegistry instance', () => {
    expect(functionRegistry).toBeInstanceOf(FunctionRegistry);
  });
});
