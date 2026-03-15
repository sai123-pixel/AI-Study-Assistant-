"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, User, Bot, RefreshCw } from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: "Hello! I'm your AI Study Assistant. Ask me anything about your document." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const filename = localStorage.getItem('currentFile');
    if (!filename) {
      setMessages(prev => [...prev, { role: 'bot', text: "Please upload a document on the Dashboard first!" }]);
      return;
    }

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8000/chat', { 
        filename, 
        query: userMsg 
      });
      setMessages(prev => [...prev, { role: 'bot', text: res.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I lost connection to the brain. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 150px)', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div>
          <h1>Study Chat</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Answers only from your study material.</p>
        </div>
      </header>

      <div className="glass glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', overflow: 'hidden' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {messages.map((msg, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                display: 'flex',
                gap: '1rem',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-start'
              }}
            >
              <div style={{ 
                width: '36px', 
                height: '36px', 
                borderRadius: '50%', 
                background: msg.role === 'user' ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              <div className="glass" style={{ 
                padding: '1rem 1.25rem', 
                borderRadius: '1.25rem', 
                maxWidth: '80%',
                background: msg.role === 'user' ? 'rgba(129, 140, 248, 0.1)' : 'rgba(255,255,255,0.03)',
                borderColor: msg.role === 'user' ? 'rgba(129, 140, 248, 0.3)' : 'var(--glass-border)'
              }}>
                <div style={{ fontSize: '0.95rem', lineHeight: '1.6' }} className="markdown-content">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <RefreshCw size={18} className="spin" />
              </div>
              <div className="glass" style={{ padding: '1rem 1.25rem', borderRadius: '1.25rem', background: 'rgba(255,255,255,0.03)' }}>
                <span className="dot-pulse">AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        <form onSubmit={handleSend} style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', padding: '0.5rem' }}>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your study notes..."
            className="glass"
            style={{ 
              flex: 1, 
              padding: '1rem 1.5rem', 
              borderRadius: 'var(--radius-md)', 
              color: 'white',
              outline: 'none',
              border: '1px solid var(--glass-border)'
            }}
          />
          <button type="submit" className="btn btn-primary" style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Send size={20} />
          </button>
        </form>
      </div>

      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .markdown-content p { margin-bottom: 0.5rem; }
        .markdown-content ul { margin-left: 1.5rem; margin-bottom: 0.5rem; }
        .dot-pulse { font-style: italic; color: var(--text-secondary); opacity: 0.7; }
      `}</style>
    </div>
  );
}
