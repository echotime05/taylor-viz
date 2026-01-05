import React, { useState, useCallback } from 'react';
import { BentoCard } from './ui/bento-card';
import { Sliders, Activity, Play, Pause, RotateCcw, Eye } from 'lucide-react';
import { cn } from '../lib/utils';
import { TAYLOR_MIN_TERMS } from '../utils/constants';

interface SettingsPanelProps {
  expansionPoint: number;
  onExpansionPointChange: (value: number) => void;
  order: number;
  maxOrder: number;
  onOrderChange: (value: number) => void;
  showError: boolean;
  onShowErrorChange: (value: boolean) => void;
  showMultipleOrders: boolean;
  onShowMultipleOrdersChange: (value: boolean) => void;
  isPlaying: boolean;
  setIsPlaying: (p: boolean) => void;
  className?: string;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  expansionPoint,
  onExpansionPointChange,
  order,
  maxOrder,
  onOrderChange,
  showError,
  onShowErrorChange,
  showMultipleOrders,
  onShowMultipleOrdersChange,
  isPlaying,
  setIsPlaying,
  className
}) => {
  const [manualExpansionPoint, setManualExpansionPoint] = useState(expansionPoint.toString());

  const handleManualExpansionPointChange = useCallback((value: string) => {
    setManualExpansionPoint(value);
    const num = parseFloat(value);
    if (!isNaN(num)) {
      onExpansionPointChange(num);
    }
  }, [onExpansionPointChange]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setManualExpansionPoint(value.toString());
    onExpansionPointChange(value);
  }, [onExpansionPointChange]);

  const isAtMin = order <= TAYLOR_MIN_TERMS;
  const isAtMax = order >= maxOrder;

  return (
    <div className={cn("flex flex-col gap-3", className)}>

      {/* Expansion Point - Manual Input + Slider */}
      <BentoCard title="Expansion Point" icon={<Sliders size={18} />}>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base text-gray-400">a =</span>
            <input
              type="number"
              value={manualExpansionPoint}
              onChange={(e) => handleManualExpansionPointChange(e.target.value)}
              className="w-24 px-3 py-2 text-base bg-gray-950 border border-gray-700 rounded-lg text-white font-mono focus:outline-none focus:border-gray-500"
              placeholder="Enter value"
            />
          </div>
          <input
            type="range"
            min="-10"
            max="10"
            step="0.1"
            value={expansionPoint}
            onChange={handleSliderChange}
            className="w-full h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-white"
          />
          <div className="flex justify-between text-sm text-gray-500 font-mono">
            <span>-10</span>
            <span>0</span>
            <span>10</span>
          </div>
        </div>
      </BentoCard>

      {/* Order Control */}
      <BentoCard title="Order" icon={<Activity size={18} />}>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => onOrderChange(Math.max(TAYLOR_MIN_TERMS, order - 1))}
              disabled={isAtMin}
              className={cn(
                "p-2 rounded-lg border transition-colors",
                isAtMin
                  ? "opacity-40 cursor-not-allowed bg-gray-800/50 border-gray-700"
                  : "bg-gray-900 border-gray-700 hover:bg-gray-800 text-gray-300"
              )}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <div className="flex flex-col items-center">
              <span className="text-5xl font-mono font-medium text-white tabular-nums tracking-tight">
                {order}
              </span>
              <span className="text-sm text-gray-500 uppercase tracking-wider mt-1">Terms</span>
            </div>

            <button
              onClick={() => onOrderChange(Math.min(maxOrder, order + 1))}
              disabled={isAtMax}
              className={cn(
                "p-2 rounded-lg border transition-colors",
                isAtMax
                  ? "opacity-40 cursor-not-allowed bg-gray-800/50 border-gray-700"
                  : "bg-gray-900 border-gray-700 hover:bg-gray-800 text-gray-300"
              )}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>

          <input
            type="range"
            min={TAYLOR_MIN_TERMS}
            max={maxOrder}
            step="1"
            value={order}
            onChange={(e) => onOrderChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-800 rounded-full appearance-none cursor-pointer accent-white"
          />
        </div>
      </BentoCard>

      {/* Simulation */}
      <BentoCard title="Simulation" icon={isPlaying ? <Pause size={18} /> : <Play size={18} />}>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={cn(
              "flex items-center justify-center gap-2 py-3 rounded-lg border transition-colors font-medium text-base",
              isPlaying
                ? "border-gray-600 bg-gray-800 text-gray-200"
                : "border-gray-700 bg-gray-900 hover:bg-gray-800 text-gray-200"
            )}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button
            onClick={() => { setIsPlaying(false); onOrderChange(0); }}
            className="flex items-center justify-center gap-2 py-3 rounded-lg border border-gray-700 bg-gray-900 hover:bg-gray-800 text-gray-300 transition-colors font-medium text-base"
          >
            <RotateCcw size={20} />
            <span>Reset</span>
          </button>
        </div>
      </BentoCard>

      {/* Display Options */}
      <BentoCard title="Display" icon={<Eye size={18} />}>
        <div className="space-y-4">
          {/* Show Error */}
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-base text-gray-300">Show Error</span>
            <button
              onClick={() => onShowErrorChange(!showError)}
              className={cn(
                "w-12 h-6 rounded-full transition-colors relative",
                showError ? "bg-accent" : "bg-gray-800"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform",
                  showError && "translate-x-6"
                )}
              />
            </button>
          </label>

          {/* Multiple Orders */}
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-base text-gray-300">Multi Approx</span>
            <button
              onClick={() => onShowMultipleOrdersChange(!showMultipleOrders)}
              className={cn(
                "w-12 h-6 rounded-full transition-colors relative",
                showMultipleOrders ? "bg-accent" : "bg-gray-800"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform",
                  showMultipleOrders && "translate-x-6"
                )}
              />
            </button>
          </label>
        </div>
      </BentoCard>
    </div>
  );
};
