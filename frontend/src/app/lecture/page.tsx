"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Lightbulb, RefreshCw, ChevronRight } from 'lucide-react';
import axios from 'axios';
import SummarySkeleton from '../components/SummarySkeleton';

interface LectureSection {
  heading: string;
  content: string;
  key_takeaway: string;
}

interface LectureData {
  title: string;
  introduction: string;
  sections: LectureSection[];
  analogy: string;
  conclusion: string;
  practice_prompt: string;
}

export default function LecturePage() {
  const [lecture, setLecture] = useState<LectureData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchLecture = async () => {
    const filename = localStorage.getItem('currentFile');
    if (!filename) {
      setError("Please upload a document first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await axios.post('http://localhost:8000/lecture', { filename });
      setLecture(res.data.lecture);
    } catch (err) {
      setError("Failed to generate AI Lecture. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLecture();
  }, []);

  return (
    <div className="animate-fade-in" style={{ padding: '2rem' }}>
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>AI Lectures</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Transforming your documents into engaging educational sessions.</p>
        </div>
        <button onClick={fetchLecture} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RefreshCw size={18} className={loading ? 'spin' : ''} />
          <span>New Session</span>
        </button>
      </header>

      {error && (
        <div className="glass glass-card" style={{ borderColor: 'var(--error)', color: 'var(--error)', padding: '1rem', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass glass-card" style={{ padding: '6rem', textAlign: 'center' }}>
          <motion.div 
            animate={{ scale: [1, 1.1, 1] }} 
            transition={{ repeat: Infinity, duration: 2 }}
            style={{ marginBottom: '2rem', display: 'inline-block' }}
          >
            <GraduationCap size={64} color="var(--accent-primary)" />
          </motion.div>
          <h2>Preparing Your Lecture...</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Analyzing core concepts and structuring the explanation.</p>
        </div>
      ) : lecture ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          
          {/* Lecture Intro */}
          <section className="glass glass-card" style={{ borderLeft: '4px solid var(--accent-primary)', padding: '2rem' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>{lecture.title}</h2>
            <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-primary)' }}>
              {lecture.introduction}
            </p>
          </section>

          {/* Core Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {lecture.sections.map((section, index) => (
              <motion.section 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="glass glass-card"
                style={{ padding: '2.5rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div className="stat-icon" style={{ 
                    width: '45px', 
                    height: '45px', 
                    fontSize: '1.2rem',
                    flexShrink: 0
                  }}>{index + 1}</div>
                  <h3 style={{ fontSize: '1.75rem', fontWeight: 600 }}>{section.heading}</h3>
                </div>
                <p style={{ lineHeight: '1.9', fontSize: '1.1rem', marginBottom: '2rem', color: 'var(--text-primary)' }}>{section.content}</p>
                <div style={{ 
                  padding: '1.25rem', 
                  background: 'rgba(129, 140, 248, 0.05)', 
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  border: '1px dashed rgba(129, 140, 248, 0.3)'
                }}>
                  <div style={{ background: 'var(--accent-primary)', borderRadius: '50%', padding: '0.4rem', display: 'flex' }}>
                    <Lightbulb size={20} color="white" />
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--accent-primary)' }}>LECTURER'S NOTE: {section.key_takeaway}</span>
                </div>
              </motion.section>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
            {/* Analogy Box */}
            <section className="glass glass-card" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(129, 140, 248, 0.1), transparent)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <BookOpen color="var(--accent-secondary)" /> Practical Analogy
              </h3>
              <p style={{ fontStyle: 'italic', lineHeight: '1.8', fontSize: '1.1rem' }}>{lecture.analogy}</p>
            </section>

            {/* Conclusion */}
            <section className="glass glass-card" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                Final Wrap Up
              </h3>
              <p style={{ marginBottom: '2rem', color: 'var(--text-primary)', lineHeight: '1.7' }}>{lecture.conclusion}</p>
              <div style={{ 
                padding: '2rem', 
                background: 'rgba(255, 255, 255, 0.03)', 
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-primary)' }}>
                   <ChevronRight size={22} /> Thought Experiment
                </h4>
                <p style={{ fontSize: '1.05rem', lineHeight: '1.6' }}>{lecture.practice_prompt}</p>
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <p>No lecture sessions active. Start by uploading a PDF and click "New Session".</p>
        </div>
      )}

      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        h1, h2, h3, h4 { color: white; }
      `}</style>
    </div>
  );
}
