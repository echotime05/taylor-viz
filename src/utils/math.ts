/**
 * Mathematical utility functions
 */

// Pre-computed factorials with memoization
const FACTORIALS: number[] = [1, 1];

/**
 * Calculate factorial with memoization for efficiency
 */
export function getFactorial(n: number): number {
  if (FACTORIALS[n] !== undefined) return FACTORIALS[n];
  let f = FACTORIALS[FACTORIALS.length - 1];
  for (let i = FACTORIALS.length; i <= n; i++) {
    f *= i;
    FACTORIALS[i] = f;
  }
  return FACTORIALS[n];
}

/**
 * Clamp Y value to prevent rendering issues with extreme values
 * @param y - The y value to clamp
 * @param yDomain - The y-axis domain [min, max]
 * @returns Clamped y value
 */
export function clampY(y: number, yDomain: [number, number]): number {
  // Check non-finite values first
  if (!isFinite(y)) return 0;
  const limit = Math.max(Math.abs(yDomain[0]), Math.abs(yDomain[1])) * 2;
  let result: number;
  if (y > limit) result = limit;
  else if (y < -limit) result = -limit;
  else result = y;
  // Ensure we return +0, not -0
  return result === 0 ? 0 : result;
}

/**
 * Generate path data points for plotting
 */
export function generatePathPoints(
  evaluate: (x: number) => number,
  xMin: number,
  xMax: number,
  pointsCount: number,
  yDomain: [number, number]
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const step = (xMax - xMin) / pointsCount;

  for (let i = 0; i <= pointsCount; i++) {
    const x = xMin + i * step;
    const y = clampY(evaluate(x), yDomain);
    points.push({ x, y });
  }

  return points;
}
