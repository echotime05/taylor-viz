import { useEffect, useRef } from 'react';

/**
 * Custom hook for setInterval that works correctly with closures in React.
 * Based on Dan Abramov's implementation.
 *
 * @param callback - The function to execute at each interval
 * @param delay - The delay in milliseconds (null to pause)
 */
export function useInterval(
  callback: () => void,
  delay: number | null
): void {
  const savedCallback = useRef<() => void>();

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => {
        savedCallback.current?.();
      }, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}
