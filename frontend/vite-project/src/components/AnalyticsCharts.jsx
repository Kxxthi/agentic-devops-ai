import { useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="chart-tooltip">
        <p className="chart-tooltip-label">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="chart-tooltip-value" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Tab Component for Chart Types
function ChartTabs({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'bar', label: 'Bar Chart', icon: '📊' },
    { id: 'pie', label: 'Pie Chart', icon: '🥧' },
    { id: 'line', label: 'Trend Line', icon: '📈' },
  ];

  return (
    <div className="chart-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`chart-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          <span>{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// Bar Chart Component
function BarChartComponent({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart width={500} height={280} data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
        <XAxis 
          dataKey="name" 
          stroke="#94a3b8" 
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
        />
        <YAxis 
          stroke="#94a3b8" 
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar 
          dataKey="value" 
          name="Count"
          fill="#6366f1" 
          radius={[4, 4, 0, 0]}
          animationDuration={1000}
          animationEasing="ease-out"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Pie Chart Component
function PieChartComponent({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <div className="pie-chart-container">
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
            nameKey="name"
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pie-chart-legend">
        {data.map((item, index) => (
          <div key={index} className="pie-legend-item">
            <div 
              className="pie-legend-dot" 
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></div>
            <span className="pie-legend-label">{item.name}</span>
            <span className="pie-legend-value">
              {item.value} ({((item.value / total) * 100).toFixed(1)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Line Chart Component
function LineChartComponent({ data }) {
  // Generate trend data from existing data (deterministic based on index)
  const trendData = data.map((item, index) => ({
    name: item.name,
    value: item.value,
    trend: index === 0 ? item.value : Math.max(0, item.value + (index % 3 === 0 ? 3 : index % 3 === 1 ? -2 : 1)),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart width={500} height={280} data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <XAxis 
          dataKey="name" 
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
        />
        <YAxis 
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#334155' }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="value"
          name="Current"
          stroke="#6366f1"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorValue)"
          animationDuration={1000}
          animationEasing="ease-out"
        />
        <Line
          type="monotone"
          dataKey="trend"
          name="Trend"
          stroke="#8b5cf6"
          strokeWidth={2}
          strokeDasharray="5 5"
          dot={false}
          animationDuration={1000}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function AnalyticsCharts({ analytics }) {
  const [activeTab, setActiveTab] = useState('bar');

  if (!analytics || !analytics.byErrorType) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <div className="empty-state-title">No Analytics Data</div>
        <div className="empty-state-description">Run some analyses to see failure analytics</div>
      </div>
    );
  }

  const errorData = Object.entries(analytics.byErrorType).map(
    ([name, value]) => ({ name, value })
  );

  if (errorData.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✅</div>
        <div className="empty-state-title">No Errors Yet</div>
        <div className="empty-state-description">Great job! No CI failures detected.</div>
      </div>
    );
  }

  const renderChart = () => {
    switch (activeTab) {
      case 'bar':
        return <BarChartComponent data={errorData} />;
      case 'pie':
        return <PieChartComponent data={errorData} />;
      case 'line':
        return <LineChartComponent data={errorData} />;
      default:
        return <BarChartComponent data={errorData} />;
    }
  };

  return (
    <div className="analytics-charts-container">
      <div className="chart-header">
        <h3 className="chart-title">
          <span>📊</span>
          Error Distribution
        </h3>
        <ChartTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
      <div className="chart-content">
        {renderChart()}
      </div>
    </div>
  );
}
