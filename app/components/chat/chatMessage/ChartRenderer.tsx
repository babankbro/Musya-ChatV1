'use client';

import { useEffect, useRef } from 'react';

interface ChartRendererProps {
  chartData: unknown;
}

export function ChartRenderer({ chartData }: ChartRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<unknown>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const Chart = (window as unknown as Record<string, unknown>).Chart as {
      new (el: HTMLCanvasElement, config: unknown): unknown;
    } & { getChart: (el: HTMLCanvasElement) => { destroy: () => void } | undefined };
    if (!Chart) return;

    Chart.getChart(canvasRef.current)?.destroy();

    try {
      const data = typeof chartData === 'string' ? JSON.parse(chartData) : (chartData as Record<string, unknown>);
      chartRef.current = new Chart(canvasRef.current, data);
    } catch { /* ignore invalid chart data */ }
  }, [chartData]);

  return (
    <div className="chart-container mt-3 max-w-full overflow-x-auto">
      <canvas ref={canvasRef} style={{ maxHeight: '300px' }} />
    </div>
  );
}
