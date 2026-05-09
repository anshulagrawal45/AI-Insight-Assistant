import React from 'react';
import './InsightsPanel.css';

export default function InsightsPanel({ sources }) {
  return (
    <div className="insights-panel">
      <h3>Data Sources Used</h3>
      {sources.length === 0 ? (
        <p className="empty-state">Ask a question to see which data sources are consulted.</p>
      ) : (
        <div className="source-list">
          {sources.map((source, i) => (
            <div key={i} className="source-card">
              <div className="source-icon">
                {source.source_type === 'query_database' && '🗄️'}
                {source.source_type === 'search_documents' && '📄'}
                {source.source_type === 'get_analytics_summary' && '📊'}
              </div>
              <div className="source-info">
                <strong>{source.source_name}</strong>
                <span>{source.details}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
