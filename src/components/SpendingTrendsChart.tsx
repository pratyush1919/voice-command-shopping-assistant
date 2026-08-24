import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  ShoppingBag, 
  ArrowUpRight, 
  ArrowDownRight, 
  Info,
  Layers
} from 'lucide-react';
import { DailySpendingData, CategoryType, ShoppingItem } from '../types';
import { generate30DaySpendingHistory } from '../data/spendingHistory';

interface SpendingTrendsChartProps {
  currentShoppingList?: ShoppingItem[];
}

export const SpendingTrendsChart: React.FC<SpendingTrendsChartProps> = ({
  currentShoppingList = []
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Timeframe and category filter state
  const [timeframeDays, setTimeframeDays] = useState<30 | 14 | 7>(30);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [hoveredData, setHoveredData] = useState<DailySpendingData | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  // Base 30-day data generated from historical shopping trips
  const baseSpendingData = useMemo(() => {
    const data = generate30DaySpendingHistory();

    // Check if there are checked items in today's current shopping list to reflect real-time activity
    const checkedItems = currentShoppingList.filter(item => item.checked);
    if (checkedItems.length > 0 && data.length > 0) {
      const todayIndex = data.length - 1;
      const todayItem = { ...data[todayIndex] };

      // Add checked items from active shopping list
      checkedItems.forEach(item => {
        // approximate price based on attributes or default
        const price = item.attributes?.estimatedPrice || item.attributes?.max_price || 3.99;
        const exists = todayItem.items.some(i => i.name.toLowerCase() === item.name.toLowerCase());
        if (!exists) {
          todayItem.items.push({
            name: item.name,
            category: item.category,
            price: Number(price.toFixed(2)),
            quantity: item.quantity
          });
        }
      });

      todayItem.amount = Number(todayItem.items.reduce((acc, curr) => acc + curr.price, 0).toFixed(2));
      todayItem.orderCount = todayItem.items.length > 0 ? 1 : 0;
      data[todayIndex] = todayItem;
    }

    return data;
  }, [currentShoppingList]);

  // Filter data by timeframe and category
  const filteredData = useMemo(() => {
    const sliceCount = timeframeDays;
    const sliced = baseSpendingData.slice(baseSpendingData.length - sliceCount);

    if (selectedCategory === 'ALL') {
      return sliced;
    }

    return sliced.map(day => {
      const categoryItems = day.items.filter(it => it.category === selectedCategory);
      const categoryAmount = Number(categoryItems.reduce((sum, it) => sum + it.price, 0).toFixed(2));
      return {
        ...day,
        amount: categoryAmount,
        items: categoryItems,
        orderCount: categoryItems.length > 0 ? 1 : 0
      };
    });
  }, [baseSpendingData, timeframeDays, selectedCategory]);

  // Key metrics calculation
  const metrics = useMemo(() => {
    const totalSpent = filteredData.reduce((acc, d) => acc + d.amount, 0);
    const dailyAverage = totalSpent / (filteredData.length || 1);
    
    let maxDay = filteredData[0] || { displayDate: 'N/A', amount: 0 };
    filteredData.forEach(d => {
      if (d.amount > maxDay.amount) {
        maxDay = d;
      }
    });

    // Simulated month-over-month trend
    const trendPercentage = -5.4;

    return {
      totalSpent: Number(totalSpent.toFixed(2)),
      dailyAverage: Number(dailyAverage.toFixed(2)),
      maxDay,
      trendPercentage
    };
  }, [filteredData]);

  // D3 Rendering with ResizeObserver
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const renderChart = () => {
      const container = containerRef.current;
      const svg = d3.select(svgRef.current);
      if (!container) return;

      const width = container.clientWidth || 480;
      const height = 220;
      const margin = { top: 20, right: 20, bottom: 35, left: 45 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;

      svg.selectAll('*').remove();

      svg
        .attr('width', width)
        .attr('height', height)
        .attr('viewBox', `0 0 ${width} ${height}`);

      // Defs: Gradients and Glow Filters
      const defs = svg.append('defs');

      // Gradient for area under the curve
      const areaGradient = defs
        .append('linearGradient')
        .attr('id', 'spending-area-gradient')
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '0%')
        .attr('y2', '100%');

      areaGradient
        .append('stop')
        .attr('offset', '0%')
        .attr('stop-color', '#22d3ee') // Cyan 400
        .attr('stop-opacity', 0.45);

      areaGradient
        .append('stop')
        .attr('offset', '60%')
        .attr('stop-color', '#06b6d4') // Cyan 500
        .attr('stop-opacity', 0.15);

      areaGradient
        .append('stop')
        .attr('offset', '100%')
        .attr('stop-color', '#0f172a')
        .attr('stop-opacity', 0.0);

      // Line Gradient
      const lineGradient = defs
        .append('linearGradient')
        .attr('id', 'spending-line-gradient')
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '100%')
        .attr('y2', '0%');

      lineGradient.append('stop').attr('offset', '0%').attr('stop-color', '#38bdf8');
      lineGradient.append('stop').attr('offset', '50%').attr('stop-color', '#22d3ee');
      lineGradient.append('stop').attr('offset', '100%').attr('stop-color', '#34d399');

      // Drop shadow filter for points
      const filter = defs.append('filter').attr('id', 'glow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
      filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
      const feMerge = filter.append('feMerge');
      feMerge.append('feMergeNode').attr('in', 'coloredBlur');
      feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

      const g = svg
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      // X Scale (Linear index or Time scale)
      const xScale = d3
        .scaleLinear()
        .domain([0, filteredData.length - 1])
        .range([0, innerWidth]);

      // Y Scale
      const maxVal = d3.max(filteredData, (d: DailySpendingData) => d.amount) ?? 10;
      const yScale = d3
        .scaleLinear()
        .domain([0, Math.max(Number(maxVal) * 1.15, 10)])
        .range([innerHeight, 0])
        .nice();

      // Horizontal Grid lines
      const yAxisGrid = d3
        .axisLeft(yScale)
        .tickSize(-innerWidth)
        .tickFormat(() => '')
        .ticks(4);

      g.append('g')
        .attr('class', 'grid')
        .call(yAxisGrid)
        .selectAll('line')
        .attr('stroke', 'rgba(255, 255, 255, 0.07)')
        .attr('stroke-dasharray', '3,3');

      g.selectAll('.grid .domain').remove();

      // X Axis
      const xAxisTicks = timeframeDays === 30 ? 5 : timeframeDays === 14 ? 7 : 7;
      const xAxis = d3
        .axisBottom(xScale)
        .ticks(xAxisTicks)
        .tickFormat((idx) => {
          const index = Math.round(Number(idx));
          return filteredData[index] ? filteredData[index].displayDate : '';
        });

      const xAxisGroup = g
        .append('g')
        .attr('transform', `translate(0,${innerHeight})`)
        .call(xAxis);

      xAxisGroup.select('.domain').attr('stroke', 'rgba(255, 255, 255, 0.15)');
      xAxisGroup
        .selectAll('text')
        .attr('fill', '#94a3b8')
        .attr('font-size', '10px')
        .attr('font-family', 'ui-sans-serif, system-ui, sans-serif')
        .attr('dy', '10px');

      xAxisGroup.selectAll('.tick line').attr('stroke', 'rgba(255, 255, 255, 0.1)');

      // Y Axis
      const yAxis = d3
        .axisLeft(yScale)
        .ticks(4)
        .tickFormat((d) => `$${d}`);

      const yAxisGroup = g.append('g').call(yAxis);
      yAxisGroup.select('.domain').remove();
      yAxisGroup
        .selectAll('text')
        .attr('fill', '#94a3b8')
        .attr('font-size', '10px')
        .attr('font-family', 'ui-monospace, monospace');
      yAxisGroup.selectAll('.tick line').remove();

      // Area Generator
      const area = d3
        .area<DailySpendingData>()
        .x((_, i) => xScale(i))
        .y0(innerHeight)
        .y1((d) => yScale(d.amount))
        .curve(d3.curveMonotoneX);

      // Line Generator
      const line = d3
        .line<DailySpendingData>()
        .x((_, i) => xScale(i))
        .y((d) => yScale(d.amount))
        .curve(d3.curveMonotoneX);

      // Draw Area
      g.append('path')
        .datum(filteredData)
        .attr('fill', 'url(#spending-area-gradient)')
        .attr('d', area);

      // Draw Line
      g.append('path')
        .datum(filteredData)
        .attr('fill', 'none')
        .attr('stroke', 'url(#spending-line-gradient)')
        .attr('stroke-width', 2.5)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', line);

      // Data Circles on days with spending > 0
      const activeDays = filteredData.filter((d) => d.amount > 0);
      g.selectAll<SVGCircleElement, DailySpendingData>('.data-circle')
        .data(activeDays)
        .enter()
        .append('circle')
        .attr('class', 'data-circle')
        .attr('cx', (d: DailySpendingData) => {
          const index = filteredData.findIndex((item) => item.date === d.date);
          return xScale(index);
        })
        .attr('cy', (d: DailySpendingData) => yScale(d.amount))
        .attr('r', (d: DailySpendingData) => (d.amount > 15 ? 4.5 : 3.5))
        .attr('fill', '#22d3ee')
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 2)
        .attr('filter', 'url(#glow)');

      // Interactive Overlay & Hover Marker
      const focusLine = g
        .append('line')
        .attr('stroke', 'rgba(34, 211, 238, 0.5)')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '3,3')
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .style('opacity', 0);

      const focusCircle = g
        .append('circle')
        .attr('r', 5.5)
        .attr('fill', '#22d3ee')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 2)
        .attr('filter', 'url(#glow)')
        .style('opacity', 0);

      const handlePointerMove = (event: any) => {
        const [mouseX] = d3.pointer(event);
        const ratio = Math.max(0, Math.min(1, mouseX / innerWidth));
        const index = Math.min(
          filteredData.length - 1,
          Math.max(0, Math.round(ratio * (filteredData.length - 1)))
        );
        const dataPoint = filteredData[index];

        if (dataPoint) {
          const cx = xScale(index);
          const cy = yScale(dataPoint.amount);

          focusLine.attr('x1', cx).attr('x2', cx).style('opacity', 1);
          focusCircle.attr('cx', cx).attr('cy', cy).style('opacity', 1);

          setHoveredData(dataPoint);
          setHoverPos({
            x: cx + margin.left,
            y: cy + margin.top
          });
        }
      };

      const handlePointerLeave = () => {
        focusLine.style('opacity', 0);
        focusCircle.style('opacity', 0);
        setHoveredData(null);
        setHoverPos(null);
      };

      // Interactive rect for mouse & touch tracking
      g.append('rect')
        .attr('width', innerWidth)
        .attr('height', innerHeight)
        .attr('fill', 'transparent')
        .style('cursor', 'crosshair')
        .on('mousemove', handlePointerMove)
        .on('touchstart', handlePointerMove)
        .on('touchmove', handlePointerMove)
        .on('mouseleave', handlePointerLeave)
        .on('touchend', handlePointerLeave);
    };

    renderChart();

    let animationFrameId: number | null = null;
    const resizeObserver = new ResizeObserver(() => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      animationFrameId = requestAnimationFrame(() => {
        renderChart();
      });
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      resizeObserver.disconnect();
    };
  }, [filteredData, timeframeDays]);

  const CATEGORY_FILTERS = [
    { label: 'All', value: 'ALL' },
    { label: 'Produce', value: 'Produce' },
    { label: 'Dairy', value: 'Dairy' },
    { label: 'Pantry', value: 'Pantry' },
    { label: 'Personal Care', value: 'Personal Care' },
    { label: 'Beverages', value: 'Beverages' }
  ];

  return (
    <div className="bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-3xl overflow-hidden flex flex-col text-slate-100 transition-all">
      {/* Header */}
      <div className="p-5 sm:p-6 border-b border-white/15 bg-white/5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  Spending Trends ({timeframeDays} Days)
                </h3>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-mono">
                  D3.js
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily expenditure & shopping history analytics
              </p>
            </div>
          </div>

          {/* Timeframe selector */}
          <div className="flex items-center space-x-1 bg-white/10 p-1 rounded-xl border border-white/15 backdrop-blur-md self-start sm:self-auto">
            {([30, 14, 7] as const).map((days) => (
              <button
                key={days}
                id={`btn-timeframe-${days}d`}
                onClick={() => setTimeframeDays(days)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  timeframeDays === days
                    ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 shadow-[0_0_10px_rgba(34,211,238,0.2)] font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>

        {/* Metric Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Total Spent
            </span>
            <div className="flex items-baseline space-x-1.5">
              <span className="text-lg font-bold font-mono text-cyan-300">
                ${metrics.totalSpent.toFixed(2)}
              </span>
              <span className="text-[10px] text-emerald-400 flex items-center font-medium">
                <ArrowDownRight className="w-3 h-3 mr-0.5" />
                {Math.abs(metrics.trendPercentage)}%
              </span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Daily Average
            </span>
            <span className="text-lg font-bold font-mono text-white">
              ${metrics.dailyAverage.toFixed(2)}
            </span>
          </div>

          <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Highest Day
            </span>
            <div className="flex items-baseline justify-between sm:justify-start sm:space-x-2">
              <span className="text-lg font-bold font-mono text-amber-300">
                ${metrics.maxDay.amount.toFixed(2)}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                ({metrics.maxDay.displayDate})
              </span>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pt-3 mt-3 border-t border-white/10 scrollbar-none text-xs">
          <span className="text-[11px] text-slate-400 flex items-center mr-1 shrink-0">
            <Layers className="w-3 h-3 text-cyan-300 mr-1" />
            Filter:
          </span>
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-2.5 py-0.5 rounded-lg text-[11px] whitespace-nowrap transition-all backdrop-blur-md ${
                selectedCategory === cat.value
                  ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.25)] font-semibold'
                  : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* D3 Chart Area */}
      <div className="p-5 sm:p-6 relative">
        <div ref={containerRef} className="w-full relative min-h-[220px]">
          <svg ref={svgRef} className="w-full overflow-visible" />

          {/* Interactive Floating Hover Tooltip */}
          {hoveredData && hoverPos && (
            <div
              className="absolute z-20 pointer-events-none transition-transform duration-75 ease-out"
              style={{
                left: `${Math.min(Math.max(hoverPos.x - 90, 8), (containerRef.current?.clientWidth || 400) - 190)}px`,
                top: `${Math.max(hoverPos.y - 120, -10)}px`
              }}
            >
              <div className="p-3 rounded-2xl bg-slate-900/95 border border-cyan-400/40 shadow-2xl backdrop-blur-xl text-xs w-48 space-y-1.5 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between border-b border-white/10 pb-1">
                  <span className="text-slate-300 font-medium flex items-center">
                    <Calendar className="w-3 h-3 mr-1 text-cyan-300" />
                    {hoveredData.fullDate}
                  </span>
                  <span className="font-mono font-bold text-cyan-300 text-sm">
                    ${hoveredData.amount.toFixed(2)}
                  </span>
                </div>

                {hoveredData.items.length > 0 ? (
                  <div className="space-y-1 pt-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Purchased ({hoveredData.items.length}):
                    </span>
                    <div className="max-h-24 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
                      {hoveredData.items.map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[11px] text-slate-300">
                          <span className="truncate pr-1">• {it.name}</span>
                          <span className="font-mono text-cyan-200 shrink-0">${it.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 italic py-0.5">
                    No grocery purchases recorded
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer tip */}
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
          <span className="flex items-center">
            <Info className="w-3 h-3 mr-1 text-cyan-300 shrink-0" />
            Hover over any point to inspect receipt items
          </span>
          <span className="font-mono text-slate-400">
            Avg: <span className="text-cyan-300">${metrics.dailyAverage}/day</span>
          </span>
        </div>
      </div>
    </div>
  );
};
