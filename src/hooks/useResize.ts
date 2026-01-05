import { useState, useEffect, type RefObject } from 'react';

export interface ResizeState {
  width: number;
  height: number;
}

/**
 * Custom hook for tracking element resize using ResizeObserver.
 *
 * @param ref - The ref to the element to observe
 * @returns The current dimensions of the element
 */
export function useResize(ref: RefObject<HTMLElement>): ResizeState {
  const [dimensions, setDimensions] = useState<ResizeState>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    if (!ref.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref]);

  return dimensions;
}
