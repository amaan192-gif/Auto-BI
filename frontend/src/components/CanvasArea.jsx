import React, { useState } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  BarChart2,
  TrendingUp,
  PieChart as PieIcon,
  Layers,
  Sparkles,
  Download,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export default function CanvasArea({
  isOpen,
  onClose,
  chartData,
  theme
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeChartType, setActiveChartType] = useState(chartData?.type || 'bar');

  if (!isOpen || !chartData) return null;

  const { title, data = [], xKey = 'name', yKey = 'value', narrative, metrics = [] } = chartData;

  const COLORS = ['#4285F4', '#9B72CF', '#D96570', '#00D2FF', '#10B981', '#F59E0B', '#EC4899'];
  const gridStroke = theme === 'dark' ? '#232936' : '#E2E8F0';
  const axisStroke = theme === 'dark' ? '#94A3B8' : '#475569';

  return (
    <div className={`canvas-panel ${isOpen ? 'open' : ''} ${isFullscreen ? 'fullscreen' : ''} animate-slide-in-right`}>
      {/* Canvas Header */}
      <div className="canvas-header">
        <div className="canvas-title-group">
          <div className="canvas-badge">
            <Sparkles size={12} />
            <span>Canvas View</span>
          </div>
          <span className="canvas-title">{title || 'Data Visualization'}</span>
        </div>

        <div className="canvas-controls">
          <button
            className="icon-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button
            className="icon-btn"
            onClick={onClose}
            title="Close Canvas"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Canvas Body */}
      <div className="canvas-body">
        {/* Main Chart Card */}
        <div className="chart-container-card">
          <div className="chart-header-row">
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{title}</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Visualized {data.length} records dynamically
              </p>
            </div>

            {/* Chart Type Tabs */}
            <div className="chart-type-selector">
              <button
                className={`type-tab ${activeChartType === 'bar' ? 'active' : ''}`}
                onClick={() => setActiveChartType('bar')}
                title="Bar Chart"
              >
                <BarChart2 size={14} style={{ display: 'inline', marginRight: 4 }} />
                Bar
              </button>
              <button
                className={`type-tab ${activeChartType === 'line' ? 'active' : ''}`}
                onClick={() => setActiveChartType('line')}
                title="Line Chart"
              >
                <TrendingUp size={14} style={{ display: 'inline', marginRight: 4 }} />
                Line
              </button>
              <button
                className={`type-tab ${activeChartType === 'area' ? 'active' : ''}`}
                onClick={() => setActiveChartType('area')}
                title="Area Chart"
              >
                <Layers size={14} style={{ display: 'inline', marginRight: 4 }} />
                Area
              </button>
              <button
                className={`type-tab ${activeChartType === 'pie' ? 'active' : ''}`}
                onClick={() => setActiveChartType('pie')}
                title="Pie Chart"
              >
                <PieIcon size={14} style={{ display: 'inline', marginRight: 4 }} />
                Pie
              </button>
            </div>
          </div>

          {/* Recharts Render Area */}
          <div className="chart-render-area">
            <ResponsiveContainer width="100%" height="100%">
              {activeChartType === 'bar' ? (
                <BarChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey={xKey} stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey={yKey} fill="url(#barGradient)" radius={[6, 6, 0, 0]}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4285F4" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#9B72CF" stopOpacity={0.7} />
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              ) : activeChartType === 'line' ? (
                <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey={xKey} stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey={yKey}
                    stroke="#4285F4"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#9B72CF' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              ) : activeChartType === 'area' ? (
                <AreaChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
                  <defs>
                    <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4285F4" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#4285F4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey={xKey} stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <YAxis stroke={axisStroke} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey={yKey}
                    stroke="#4285F4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#areaGradient)"
                  />
                </AreaChart>
              ) : (
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-medium)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <Legend />
                  <Pie
                    data={data}
                    dataKey={yKey}
                    nameKey={xKey}
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    innerRadius={45}
                    paddingAngle={3}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Narrative & Statistical Insights Card */}
        <div className="canvas-narrative-card">
          <div className="narrative-title">
            <Sparkles size={16} style={{ color: 'var(--primary-purple)' }} />
            <span>AI Analytical Summary</span>
          </div>

          <p className="narrative-text">
            {narrative || 'The chart highlights the distribution and comparative variance across the selected attributes in your dataset.'}
          </p>

          {/* Key Metrics Chips */}
          {metrics.length > 0 && (
            <div className="insights-key-metrics">
              {metrics.map((metric, idx) => (
                <div key={idx} className="metric-chip">
                  <span className="metric-label">{metric.label}</span>
                  <span className="metric-value">{metric.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
