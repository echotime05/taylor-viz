import { useState, useMemo } from 'react';
import { BackgroundBeams } from './components/ui/background-beams';
import { InteractiveGraph } from './components/InteractiveGraph';
import { FunctionSelector } from './components/FunctionSelector';
import { ExpressionInput } from './components/ExpressionInput';
import { SettingsPanel } from './components/SettingsPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { useInterval } from './hooks/useInterval';
import { PLAYBACK_INTERVAL_MS, TAYLOR_MAX_TERMS } from './utils/constants';
import { MathFunction, UserFunction } from './utils/types';
import { functionRegistry } from './utils/functions';
import { getRecommendedExpansionPoint } from './utils/taylorMathjs';
import { taylorCalculatorMathjs } from './utils/taylorMathjs';
import { Calculator, Sigma } from 'lucide-react';

type InputMode = 'selector' | 'custom';

function App() {
  const [inputMode, setInputMode] = useState<InputMode>('selector');
  const [selectedId, setSelectedId] = useState<string | null>('sin');
  const [customFunc, setCustomFunc] = useState<UserFunction | null>(null);
  const [customExpression, setCustomExpression] = useState('');

  // Settings state
  const [expansionPoint, setExpansionPoint] = useState(0);
  const [order, setOrder] = useState(3);
  const [showError, setShowError] = useState(false);
  const [showMultipleOrders, setShowMultipleOrders] = useState(false);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);

  // Playback animation
  useInterval(
    () => {
      setOrder((prev) => {
        if (prev >= TAYLOR_MAX_TERMS) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    },
    isPlaying ? PLAYBACK_INTERVAL_MS : null
  );

  // Get current function
  const currentFunc = useMemo((): MathFunction | UserFunction | null => {
    if (inputMode === 'custom' && customFunc) {
      return customFunc;
    }
    if (selectedId) {
      return functionRegistry.get(selectedId) || null;
    }
    return null;
  }, [inputMode, selectedId, customFunc]);

  // Get function display info
  const funcInfo = useMemo(() => {
    if (!currentFunc) return null;
    if ('displayName' in currentFunc) {
      return { name: currentFunc.displayName, latex: currentFunc.latex };
    }
    return { name: currentFunc.expression, latex: currentFunc.latex };
  }, [currentFunc]);

  // Calculate Taylor formula for display
  const taylorFormula = useMemo(() => {
    if (!currentFunc) return '';
    try {
      const series = taylorCalculatorMathjs.calculate(currentFunc, expansionPoint, order);
      return series.getLatex();
    } catch {
      return '';
    }
  }, [currentFunc, expansionPoint, order]);

  // Handle function selection
  const handleSelectFunction = (id: string | null) => {
    setSelectedId(id);
    setInputMode('selector');
    setCustomFunc(null);
    setCustomExpression('');

    // Get the function and set appropriate expansion point
    if (id) {
      const func = functionRegistry.get(id);
      if (func) {
        setExpansionPoint(getRecommendedExpansionPoint(func));
      }
    } else {
      setExpansionPoint(0);
    }

    setOrder(3);
  };

  const handleSelectCustom = () => {
    setInputMode('custom');
    setSelectedId(null);
  };

  const handleCustomFunctionChange = (expression: string) => {
    setCustomExpression(expression);
  };

  const handleCustomFunctionValid = () => {
    // Just track validity state, don't activate yet
  };

  const handleCustomFunctionApply = (fn: UserFunction) => {
    setCustomFunc(fn);
    setCustomExpression(fn.expression);
    // For custom functions, default to a=0 or a=1 based on the expression
    setExpansionPoint(getRecommendedExpansionPoint(fn));
  };

  // Reset to defaults
  const handleReset = () => {
    setOrder(3);
    setExpansionPoint(0);
    setShowError(false);
    setShowMultipleOrders(false);
    setIsPlaying(false);
  };

  // Determine if we should show empty state
  const showEmptyState = inputMode === 'selector' && !currentFunc;

  if (showEmptyState) {
    return (
      <div className="min-h-screen w-full bg-gray-950 relative flex flex-col antialiased font-sans">
        <BackgroundBeams className="z-0" />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl text-gray-400">Select a function to begin</h1>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-950 relative flex flex-col antialiased font-sans">
      <BackgroundBeams className="z-0" />

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-screen p-4 md:p-6 gap-4">

        {/* Header */}
        <header className="flex items-center justify-between py-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-medium text-white">
              Taylor Series
            </h1>
            <p className="text-base text-gray-500 mt-0.5">
              Approximating <InlineMath math={funcInfo?.latex || 'f(x)'} />
              {expansionPoint !== 0 && (
                <> at <InlineMath math={`a = ${expansionPoint.toFixed(1)}`} /></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>
        </header>

        {/* Main Content - Two Column Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">

          {/* Left Sidebar: Controls */}
          <div className="lg:col-span-3 xl:col-span-2 flex flex-col gap-3 overflow-hidden">
            <ErrorBoundary>
              {/* Function Selector */}
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Calculator size={20} className="text-gray-400" />
                  <span className="text-lg font-medium text-gray-200">Function</span>
                </div>
                <FunctionSelector
                  selectedId={inputMode === 'selector' ? selectedId : null}
                  onSelect={handleSelectFunction}
                  onSelectCustom={handleSelectCustom}
                />
              </div>

              {/* Custom Expression Input */}
              {inputMode === 'custom' && (
                <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                  <ExpressionInput
                    value={customExpression}
                    onChange={handleCustomFunctionChange}
                    onValid={handleCustomFunctionValid}
                    onApply={handleCustomFunctionApply}
                  />
                </div>
              )}

              {/* Settings Panel with Order and Simulation */}
              <SettingsPanel
                expansionPoint={expansionPoint}
                onExpansionPointChange={setExpansionPoint}
                order={order}
                maxOrder={TAYLOR_MAX_TERMS}
                onOrderChange={setOrder}
                showError={showError}
                onShowErrorChange={setShowError}
                showMultipleOrders={showMultipleOrders}
                onShowMultipleOrdersChange={setShowMultipleOrders}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
              />
            </ErrorBoundary>
          </div>

          {/* Chart Area - Formula Bar + Graph */}
          <div className="lg:col-span-9 xl:col-span-10 h-full flex flex-col min-h-[300px]">
            {/* Formula Display Bar */}
            {currentFunc && taylorFormula && (
              <div className="flex-shrink-0 bg-gray-900/50 border border-gray-800 rounded-xl p-4 mb-3">
                <div className="flex items-center gap-2 mb-3">
                  <Sigma size={18} className="text-gray-400" />
                  <span className="text-base text-gray-300">
                    Taylor Series at <InlineMath math={`a = ${expansionPoint.toFixed(1)}`} />
                  </span>
                  <span className="text-base text-gray-500">·</span>
                  <span className="text-base text-gray-500">Order: {order}</span>
                </div>
                <div className="overflow-x-auto">
                  <div className="text-xl md:text-2xl text-gray-100 font-serif py-2 px-4 text-center">
                    <BlockMath math={taylorFormula} />
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Graph */}
            <div className="flex-1 min-h-0">
              <ErrorBoundary>
                <InteractiveGraph
                  func={currentFunc}
                  expansionPoint={expansionPoint}
                  order={order}
                  showError={showError}
                  showMultipleOrders={showMultipleOrders}
                />
              </ErrorBoundary>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
