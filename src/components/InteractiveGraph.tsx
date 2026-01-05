import React, { useRef, useEffect, useState, useMemo } from 'react';
import { scaleLinear, zoomIdentity, zoom, select, line, curveLinear } from 'd3';
import { motion } from 'framer-motion';
import {
  ZOOM_MIN,
  ZOOM_MAX,
  ZOOM_INITIAL,
  PATH_POINTS_INTERACTIVE,
  INITIAL_SVG_WIDTH,
  INITIAL_SVG_HEIGHT,
} from '../utils/constants';
import { useResize } from '../hooks/useResize';
import { MathFunction, UserFunction, VisualizationData } from '../utils/types';
import { taylorCalculatorMathjs } from '../utils/taylorMathjs';
import { clampY } from '../utils/math';
import { cn } from '../lib/utils';

interface InteractiveGraphProps {
  func: MathFunction | UserFunction | null;
  expansionPoint: number;
  order: number;
  showError?: boolean;
  showMultipleOrders?: boolean;
  className?: string;
}

const InteractiveGraphComponent: React.FC<InteractiveGraphProps> = ({
  func,
  expansionPoint,
  order,
  showError = false,
  showMultipleOrders = false,
  className
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const dimensions = useResize(containerRef);
  const [transform, setTransform] = useState({
    k: ZOOM_INITIAL,
    x: INITIAL_SVG_WIDTH / 2,
    y: INITIAL_SVG_HEIGHT / 2,
  });

  // Initialize with actual dimensions when available
  useEffect(() => {
    if (dimensions.width > 0 && dimensions.height > 0) {
      setTransform({
        k: ZOOM_INITIAL,
        x: dimensions.width / 2,
        y: dimensions.height / 2,
      });
    }
  }, [dimensions.width, dimensions.height]);

  // D3 Scales - memoized
  const { currentXScale, currentYScale, yScale } = useMemo(() => {
    const x = scaleLinear()
      .domain([-dimensions.width / 2 / transform.k, dimensions.width / 2 / transform.k])
      .range([0, dimensions.width]);

    const y = scaleLinear()
      .domain([-dimensions.height / 2 / transform.k, dimensions.height / 2 / transform.k])
      .range([dimensions.height, 0]);

    const cx = transform.k === ZOOM_INITIAL && transform.x === dimensions.width / 2
      ? x
      : zoomIdentity.translate(transform.x, transform.y).scale(transform.k / ZOOM_INITIAL).rescaleX(x);

    const cy = transform.k === ZOOM_INITIAL && transform.y === dimensions.height / 2
      ? y
      : zoomIdentity.translate(transform.x, transform.y).scale(transform.k / ZOOM_INITIAL).rescaleY(y);

    return { currentXScale: cx, currentYScale: cy, yScale: y };
  }, [dimensions, transform]);

  // Custom transform logic to use D3 Zoom behavior but render with React
  useEffect(() => {
    if (!svgRef.current) return;

    const zoomBehavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([ZOOM_MIN, ZOOM_MAX])
      .on('zoom', (event) => {
        setTransform({
          k: event.transform.k,
          x: event.transform.x,
          y: event.transform.y
        });
      });

    const selection = select(svgRef.current);
    selection.call(zoomBehavior);
  }, []);

  // Calculate Taylor series - only if func is available
  const taylorSeries = useMemo(() => {
    if (!func) return null;
    return taylorCalculatorMathjs.calculate(func, expansionPoint, order);
  }, [func, expansionPoint, order]);

  // Multiple orders for comparison
  const multipleSeries = useMemo(() => {
    if (!func || !showMultipleOrders) return [];
    return [1, 3, 5, 10].filter(o => o <= order).map(o => ({
      order: o,
      series: taylorCalculatorMathjs.calculate(func, expansionPoint, o)
    }));
  }, [func, expansionPoint, order, showMultipleOrders]);

  // Path Generation - memoized
  const visualizationData = useMemo((): VisualizationData => {
    if (!func || dimensions.width === 0 || dimensions.height === 0) {
      return { trueFunctionPath: '', taylorPath: '' };
    }

    const xDomain = currentXScale.domain();
    const xMin = xDomain[0];
    const xMax = xDomain[1];
    const pointsCount = PATH_POINTS_INTERACTIVE;
    const yDomain = currentYScale.domain() as [number, number];
    const step = (xMax - xMin) / pointsCount;

    // Generate true function path
    const truePoints: [number, number][] = [];
    for (let i = 0; i <= pointsCount; i++) {
      const x = xMin + i * step;
      const y = clampY(func.evaluate(x), yDomain);
      truePoints.push([currentXScale(x), currentYScale(y)]);
    }

    const lineGenerator = line()
      .curve(curveLinear)
      .defined((d) => isFinite(d[1]));

    const truePath = lineGenerator(truePoints) || "";

    // Generate Taylor approximation path
    const taylorPoints: [number, number][] = [];
    if (taylorSeries) {
      for (let i = 0; i <= pointsCount; i++) {
        const x = xMin + i * step;
        const y = clampY(taylorSeries.evaluate(x), yDomain);
        taylorPoints.push([currentXScale(x), currentYScale(y)]);
      }
    }

    const taylorPath = lineGenerator(taylorPoints) || "";

    // Generate error path
    let errorPath = "";
    if (showError && taylorSeries) {
      const errorPoints: [number, number][] = [];
      for (let i = 0; i <= pointsCount; i++) {
        const x = xMin + i * step;
        const trueY = func.evaluate(x);
        const approxY = taylorSeries.evaluate(x);
        const error = Math.abs(trueY - approxY);

        // Scale error for visibility
        const scaledError = Math.min(error * 2, yScale.domain()[1] * 0.3);

        errorPoints.push([currentXScale(x), currentYScale(scaledError)]);
      }
      errorPath = lineGenerator(errorPoints) || "";
    }

    // Generate multiple approximation paths
    let multiplePaths: { order: number; path: string }[] = [];
    if (showMultipleOrders) {
      multiplePaths = multipleSeries.map(({ order, series }) => {
        const points: [number, number][] = [];
        for (let i = 0; i <= pointsCount; i++) {
          const x = xMin + i * step;
          const y = clampY(series.evaluate(x), yDomain);
          points.push([currentXScale(x), currentYScale(y)]);
        }
        return { order, path: lineGenerator(points) || "" };
      });
    }

    return {
      trueFunctionPath: truePath,
      taylorPath,
      errorPath,
      multipleTaylorPaths: multiplePaths
    };
  }, [currentXScale, currentYScale, func, taylorSeries, showError, showMultipleOrders, multipleSeries, dimensions, yScale]);

  // Ticks - memoized
  const { xTicks, yTicks } = useMemo(() => {
    const xt = currentXScale.ticks(10).map(tick => ({
      value: tick,
      xOffset: currentXScale(tick)
    }));
    const yt = currentYScale.ticks(10).map(tick => ({
      value: tick,
      yOffset: currentYScale(tick)
    }));
    return { xTicks: xt, yTicks: yt };
  }, [currentXScale, currentYScale]);

  // Show placeholder when no function is selected
  if (!func) {
    return (
      <div className={cn("w-full h-full relative overflow-hidden rounded border border-gray-800 bg-gray-900 flex items-center justify-center", className)}>
        <div className="text-center">
          <p className="text-gray-500 text-sm">Enter a function above and click Apply</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn("w-full h-full relative overflow-hidden rounded border border-gray-800 bg-gray-900", className)}>
      <svg
        ref={svgRef}
        width={dimensions.width || INITIAL_SVG_WIDTH}
        height={dimensions.height || INITIAL_SVG_HEIGHT}
        className="cursor-move"
        role="img"
        aria-label={`Taylor series visualization for ${'name' in func ? func.name : 'custom'} with ${order} terms. Drag to pan, scroll to zoom.`}
      >
        {/* Grid Lines */}
        <g className="grid-lines">
          {xTicks.map((tick) => (
            <line
              key={`x-grid-${tick.value}`}
              x1={tick.xOffset} y1={0}
              x2={tick.xOffset} y2={dimensions.height || INITIAL_SVG_HEIGHT}
              stroke="#262626"
              strokeWidth={tick.value === 0 ? 2 : 0.5}
            />
          ))}
          {yTicks.map((tick) => (
            <line
              key={`y-grid-${tick.value}`}
              x1={0} y1={tick.yOffset}
              x2={dimensions.width || INITIAL_SVG_WIDTH} y2={tick.yOffset}
              stroke="#262626"
              strokeWidth={tick.value === 0 ? 2 : 0.5}
            />
          ))}
        </g>

        {/* Axis Labels */}
        <g className="axis-labels font-mono text-xs text-gray-500 select-none">
          {xTicks.map(tick => (
            <text key={`xt-${tick.value}`} x={tick.xOffset + 4} y={currentYScale(0) + 14} fill="#71717a">{tick.value}</text>
          ))}
          {yTicks.map(tick => (
            <text key={`yt-${tick.value}`} x={currentXScale(0) + 6} y={tick.yOffset - 4} fill="#71717a">{tick.value}</text>
          ))}
        </g>

        {/* Expansion Point Indicator */}
        {expansionPoint !== 0 && (
          <line
            x1={currentXScale(expansionPoint)} y1={0}
            x2={currentXScale(expansionPoint)} y2={dimensions.height || INITIAL_SVG_HEIGHT}
            stroke="#3b82f6"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity="0.5"
          />
        )}

        {/* Multiple Approximation Paths (behind main) */}
        {visualizationData.multipleTaylorPaths?.map((item) => (
          <path
            key={`multi-${item.order}`}
            d={item.path}
            fill="none"
            stroke="#525252"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity={0.4}
          />
        ))}

        {/* True Function */}
        <path
          d={visualizationData.trueFunctionPath}
          fill="none"
          stroke="#525252"
          strokeWidth="2"
          strokeDasharray="6,6"
        />

        {/* Error Plot */}
        {showError && visualizationData.errorPath && (
          <g>
            <path
              d={visualizationData.errorPath}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
              opacity="0.7"
            />
            <text
              x={dimensions.width - 60}
              y={20}
              fill="#ef4444"
              fontSize="12"
              fontFamily="monospace"
            >
              |f - T|
            </text>
          </g>
        )}

        {/* Main Taylor Approximation */}
        <motion.path
          d={visualizationData.taylorPath}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          animate={{ d: visualizationData.taylorPath }}
          transition={{
            duration: 0.4,
            ease: "easeOut"
          }}
        />
      </svg>

      {/* Overlay Info */}
      <div className="absolute top-3 right-3 px-2 py-1 bg-gray-950/80 border border-gray-800 rounded text-xs text-gray-400 font-mono">
        {(transform.k / ZOOM_INITIAL).toFixed(2)}x
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 flex gap-4 px-2 py-1 bg-gray-950/80 border border-gray-800 rounded text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0 border-t-2 border-dashed border-gray-500" />
          <span className="text-gray-500">f(x)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0 border-t-2 border-white" />
          <span className="text-gray-300">T{order}(x)</span>
        </div>
        {showMultipleOrders && (
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-0 border-t-2 border-dashed border-gray-600" />
            <span className="text-gray-600">Multi</span>
          </div>
        )}
      </div>
    </div>
  );
};

// Memoize to prevent unnecessary re-renders when parent updates but props are unchanged
export const InteractiveGraph = React.memo(InteractiveGraphComponent);
