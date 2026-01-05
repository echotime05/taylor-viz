import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { expressionParser } from '../utils/parser';
import { UserFunction } from '../utils/types';

interface ExpressionInputProps {
  value: string;
  onChange: (value: string) => void;
  onValid: (fn: UserFunction | null) => void;
  onApply?: (fn: UserFunction) => void;
  className?: string;
}

export const ExpressionInput: React.FC<ExpressionInputProps> = ({
  value,
  onChange,
  onValid,
  onApply,
  className
}) => {
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(false);
  const [pendingFunc, setPendingFunc] = useState<UserFunction | null>(null);

  // Validate on each change
  useEffect(() => {
    if (!value.trim()) {
      setError(null);
      setIsValid(false);
      setPendingFunc(null);
      onValid(null);
      return;
    }

    const result = expressionParser.createUserFunction(value);
    if (result.ok) {
      setError(null);
      setIsValid(true);
      setPendingFunc(result.value);
      onValid(result.value);
    } else {
      setError(result.error);
      setIsValid(false);
      setPendingFunc(null);
      onValid(null);
    }
  }, [value, onValid]);

  const handleApply = () => {
    if (pendingFunc && onApply) {
      onApply(pendingFunc);
    }
  };

  const examples = useMemo(() => expressionParser.getExamples(), []);

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Input Field */}
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <span className="text-xs font-mono text-accent">f(x) =</span>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter expression like x^2 + sin(x)"
          className={cn(
            "w-full pl-16 pr-10 py-2 text-sm bg-gray-900 border rounded-lg",
            "text-gray-200 placeholder-gray-600",
            "focus:outline-none transition-colors",
            error
              ? "border-red-500/50 focus:border-red-500"
              : isValid && value
                ? "border-green-500/50 focus:border-green-500"
                : "border-gray-800 focus:border-gray-700"
          )}
        />

        {/* Status Icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {error ? (
            <AlertCircle size={16} className="text-red-500" />
          ) : isValid && value ? (
            <CheckCircle2 size={16} className="text-green-500" />
          ) : null}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-1 px-1 text-xs text-red-400">
          <AlertCircle size={12} />
          <span>{error}</span>
        </div>
      )}

      {/* Success Message */}
      {isValid && !error && (
        <div className="flex items-center gap-1 px-1 text-xs text-green-400">
          <CheckCircle2 size={12} />
          <span>Valid expression</span>
        </div>
      )}

      {/* Apply Button */}
      {onApply && isValid && !error && (
        <button
          onClick={handleApply}
          className={cn(
            "flex items-center justify-center gap-2 w-full py-2",
            "bg-accent text-white rounded-lg text-sm",
            "hover:bg-accent/80 transition-colors"
          )}
        >
          <span>Apply</span>
          <ArrowRight size={14} />
        </button>
      )}

      {/* Examples */}
      <div className="flex flex-wrap gap-1">
        <span className="text-xs text-gray-600">Examples:</span>
        {examples.slice(0, 4).map((example, i) => (
          <button
            key={i}
            onClick={() => onChange(example)}
            className="text-xs px-1.5 py-0.5 rounded bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200 transition-colors font-mono"
          >
            {example}
          </button>
        ))}
      </div>

      {/* Syntax Tips */}
      <div className="text-xs text-gray-600 mt-1">
        Supported: <code className="text-gray-500">sin</code>, <code className="text-gray-500">cos</code>, <code className="text-gray-500">exp</code>, <code className="text-gray-500">log</code>, <code className="text-gray-500">^</code>, <code className="text-gray-500">*</code>
      </div>
    </div>
  );
};
