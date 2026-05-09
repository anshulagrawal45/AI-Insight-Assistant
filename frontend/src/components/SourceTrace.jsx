import React from 'react';
import './SourceTrace.css';

export default function SourceTrace({ trace }) {
  return (
    <div className="source-trace">
      <h3>Tool Call Trace</h3>
      {trace.length === 0 ? (
        <p className="empty-state">Tool calls will be shown here for transparency.</p>
      ) : (
        <div className="trace-list">
          {trace.map((item, i) => (
            <div key={i} className="trace-item">
              <div className="trace-header">
                <span className="trace-round">R{item.round}</span>
                <span className="trace-tool">{item.tool}</span>
              </div>
              <pre className="trace-args">{JSON.stringify(item.arguments, null, 2)}</pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
