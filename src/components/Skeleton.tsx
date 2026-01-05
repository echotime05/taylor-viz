import { cn } from '../lib/utils';

interface SkeletonProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

export const Skeleton = ({
  className,
  width = '100%',
  height = '1rem',
}: SkeletonProps) => {
  return (
    <div
      role="progressbar"
      aria-busy="true"
      aria-label="Loading"
      className={cn(
        'animate-pulse bg-neutral-700/50 rounded',
        className
      )}
      style={{ width, height }}
    />
  );
};
