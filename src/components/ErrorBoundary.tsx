import { ReactNode } from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

interface ErrorBoundaryProps {
  children: ReactNode;
  onError?: (error: Error, info: { componentStack: string | null }) => void;
}

export function ErrorBoundary({ children, onError }: ErrorBoundaryProps) {
  const handleError = (error: Error, info: { componentStack: string | null }) => {
    console.error('Error caught by ErrorBoundary:', error);
    if (info.componentStack) {
      console.error('Component stack:', info.componentStack);
    }
    onError?.(error, info);
  };

  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback as React.ComponentType<any>}
      onError={handleError as (error: Error, info: any) => void}
    >
      {children}
    </ReactErrorBoundary>
  );
}

// Default error fallback component
export function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center p-6 bg-red-900/20 border border-red-500/30 rounded-xl"
    >
      <h2 className="text-xl font-bold text-red-400 mb-2">
        Something went wrong
      </h2>
      <p className="text-red-300 text-sm mb-4 font-mono">
        {error.message || 'Unknown error'}
      </p>
      <button
        onClick={resetErrorBoundary}
        className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 rounded-lg transition-colors"
        aria-label="Retry rendering the component"
      >
        Retry
      </button>
    </div>
  );
}
