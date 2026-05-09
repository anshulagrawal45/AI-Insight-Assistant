import React, { useState, useEffect } from 'react';
import ChatPanel from './components/ChatPanel';
import InsightsPanel from './components/InsightsPanel';
import ChartPanel from './components/ChartPanel';
import SourceTrace from './components/SourceTrace';
import FilterBar from './components/FilterBar';
import { healthCheck } from './api';
import './App.css';

const SUGGESTED_QUESTIONS = [
  'Which titles performed best in 2025?',
  'Why is Stellar Run trending recently?',
  'Compare Dark Orbit vs Last Kingdom.',
  'Which city had the strongest engagement last month?',
  'What explains weak comedy performance?',
  'What recommendations would you give for leadership?',
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [currentChart, setCurrentChart] = useState(null);
  const [currentSources, setCurrentSources] = useState([]);
  const [currentTrace, setCurrentTrace] = useState([]);
  const [filters, setFilters] = useState({});
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    healthCheck()
      .then((data) => setBackendStatus(data.ai_configured ? 'connected' : 'demo'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  const handleResponse = (response) => {
    if (response.chart_data) setCurrentChart(response.chart_data);
    if (response.sources) setCurrentSources(response.sources);
    if (response.tool_trace) setCurrentTrace(response.tool_trace);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <span className="logo">🎬</span>
          <h1>AI Insights Assistant</h1>
        </div>
        <div className="header-right">
          <span className={`status-badge ${backendStatus}`}>
            {backendStatus === 'connected' && '● AI Connected'}
            {backendStatus === 'demo' && '● Demo Mode'}
            {backendStatus === 'offline' && '○ Backend Offline'}
            {backendStatus === 'checking' && '◌ Connecting...'}
          </span>
        </div>
      </header>

      <FilterBar filters={filters} onFilterChange={setFilters} />

      <main className="app-main">
        <div className="panel-left">
          <ChatPanel
            messages={messages}
            setMessages={setMessages}
            filters={filters}
            onResponse={handleResponse}
            suggestedQuestions={SUGGESTED_QUESTIONS}
          />
        </div>
        <div className="panel-right">
          <InsightsPanel sources={currentSources} />
          <ChartPanel chartData={currentChart} />
          <SourceTrace trace={currentTrace} />
        </div>
      </main>
    </div>
  );
}
