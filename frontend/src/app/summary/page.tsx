"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, List, Info, RefreshCw } from 'lucide-react';
import axios from 'axios';
import SummarySkeleton from '../components/SummarySkeleton';

interface SummaryData {
  short_summary: string;
  detailed_summary: string;
  key_points: string[];
  topics_covered: string[];
}

export default function SummaryPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchSummary = async () => {
    const filename = localStorage.getItem('currentFile');
    if (!filename) {
      setError("Please upload a document first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.post('http://localhost:8000/summary', { filename });
      setSummary(res.data.summary);
    } catch (err: any) {
      console.error(err);
      const detail = err.response?.data?.detail || "Is the backend running?";
      setError(`Failed to generate summary. ${detail}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <div className="animate-fade-in">
      <header className="header">
        <div>
          <h1>AI Summary</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Get the essence of your document in seconds.</p>
        </div>
        <button onClick={fetchSummary} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} />
          <span>Regenerate</span>
        </button>
      </header>

      {error && (
        <div className="glass glass-card" style={{ borderColor: 'var(--error)', color: 'var(--error)', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <SummarySkeleton />
      ) : summary ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section className="glass glass-card">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <Info color="var(--accent-primary)" /> Overview
            </h2>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>{summary.short_summary}</p>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)' }}>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Detailed Breakdown</h4>
              <p style={{ lineHeight: '1.7' }}>{summary.detailed_summary}</p>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="glass glass-card">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <List color="var(--accent-primary)" /> Key Points
              </h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {summary.key_points.map((point, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    style={{ listStyle: 'none', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
                  >
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>•</span>
                    <span>{point}</span>
                  </motion.li>
                ))}
              </ul>
            </section>

            <section className="glass glass-card">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <FileText color="var(--accent-secondary)" /> Topics Covered
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {summary.topics_covered.map((topic, i) => (
                  <span 
                    key={i} 
                    className="glass"
                    style={{ padding: '0.5rem 1rem', borderRadius: '2rem', fontSize: '0.85rem', background: 'rgba(129, 140, 248, 0.1)' }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <p>No summary generated yet. Click regenerate or ensure a file is uploaded.</p>
        </div>
      )}

      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
