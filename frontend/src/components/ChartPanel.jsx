import React from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './ChartPanel.css';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

export default function ChartPanel({ chartData }) {
  if (!chartData) {
    return (
      <div className="chart-panel">
        <h3>Visualizations</h3>
        <p className="empty-state">Charts will appear here when data is available.</p>
      </div>
    );
  }

  const data = chartData.labels.map((label, i) => {
    const point = { name: label };
    chartData.datasets.forEach((ds) => {
      point[ds.label] = ds.data[i];
    });
    return point;
  });

  return (
    <div className="chart-panel">
      <h3>Visualizations</h3>
      <div className="chart-title">{chartData.title}</div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={250}>
          {chartData.chart_type === 'bar' && (
            <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 8 }}
                labelStyle={{ color: '#f1f5f9' }}
              />
              <Legend />
              {chartData.datasets.map((ds, i) => (
                <Bar key={i} dataKey={ds.label} fill={COLORS[i % COLORS.length]} radius={[4,4,0,0]} />
              ))}
            </BarChart>
          )}
          {chartData.chart_type === 'line' && (
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-35} textAnchor="end" />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 8 }}
                labelStyle={{ color: '#f1f5f9' }}
              />
              <Legend />
              {chartData.datasets.map((ds, i) => (
                <Line key={i} type="monotone" dataKey={ds.label} stroke={COLORS[i % COLORS.length]} strokeWidth={2} />
              ))}
            </LineChart>
          )}
          {chartData.chart_type === 'pie' && (
            <PieChart>
              <Pie
                data={data}
                dataKey={chartData.datasets[0]?.label || 'value'}
                nameKey="name"
                cx="50%" cy="50%"
                outerRadius={90}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 8 }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
