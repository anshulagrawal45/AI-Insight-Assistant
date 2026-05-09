import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { sendMessage } from '../api';
import './ChatPanel.css';

export default function ChatPanel({ messages, setMessages, filters, onResponse, suggestedQuestions }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text) => {
    const question = (text || input).trim();
    if (!question || loading) return;

    const userMsg = { role: 'user', content: question, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await sendMessage(question, filters);
      const assistantMsg = {
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        chart_data: response.chart_data,
        tool_trace: response.tool_trace,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      onResponse(response);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'error', content: err.message, timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-welcome">
            <h2>Welcome to AI Insights Assistant</h2>
            <p>Ask questions about movies, audience engagement, marketing performance, and more.</p>
            <div className="suggested-questions">
              {suggestedQuestions.map((q, i) => (
                <button key={i} className="suggestion-btn" onClick={() => handleSend(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user' ? '👤' : msg.role === 'error' ? '⚠️' : '🤖'}
            </div>
            <div className="message-content">
              {msg.role === 'assistant' ? (
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              ) : (
                <p>{msg.content}</p>
              )}
              {msg.sources && msg.sources.length > 0 && (
                <div className="message-sources">
                  {msg.sources.map((s, j) => (
                    <span key={j} className="source-tag">{s.source_name}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-message assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="chat-input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a business question..."
          rows={1}
          disabled={loading}
        />
        <button onClick={() => handleSend()} disabled={!input.trim() || loading} className="send-btn">
          Send
        </button>
      </div>
    </div>
  );
}
