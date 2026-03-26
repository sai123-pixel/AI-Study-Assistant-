"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, CheckCircle, XCircle, ChevronRight, Trophy, RefreshCw } from 'lucide-react';
import axios from 'axios';

interface QuizItem {
  question: string;
  options: { [key: string]: string };
  correct_answer: string;
  explanation: string;
  difficulty: string;
}

export default function QuizPage() {
  const [quiz, setQuiz] = useState<QuizItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchQuiz = async () => {
    const filename = localStorage.getItem('currentFile');
    if (!filename) {
      setError("Please upload a document first.");
      return;
    }

    setLoading(true);
    setError("");
    setShowResult(false);
    setCurrentIndex(0);
    setScore(0);
    setSelected(null);
    
    try {
      const res = await axios.post('http://localhost:8000/quiz', { filename });
      setQuiz(res.data.quiz || []);
    } catch (err) {
      setError("Failed to load quiz. AI might be busy.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, []);

  const handleSelect = (key: string) => {
    if (selected) return;
    setSelected(key);
    if (key === quiz[currentIndex].correct_answer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < quiz.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="header">
        <div>
          <h1>Interactive Quiz</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Test your mastery of the material.</p>
        </div>
        <div className="glass glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Trophy size={20} color="var(--warning)" />
          <span style={{ fontWeight: 700 }}>{score} / {quiz?.length ?? 0}</span>
        </div>
      </header>

      {error && (
        <div className="glass glass-card" style={{ borderColor: 'var(--error)', color: 'var(--error)', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <div className="stat-icon spin" style={{ margin: '0 auto 1.5rem auto' }}><RefreshCw size={32} /></div>
          <h2>Generating Questions...</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Analyzing concepts to challenge you.</p>
        </div>
      ) : showResult ? (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass glass-card" 
          style={{ textAlign: 'center', padding: '4rem' }}
        >
          <Trophy size={64} color="var(--warning)" style={{ marginBottom: '2rem' }} />
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Quiz Complete!</h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
            You scored <strong>{score}</strong> out of <strong>{quiz.length}</strong>
          </p>
          <button onClick={fetchQuiz} className="btn btn-primary">Try Again</button>
        </motion.div>
      ) : (quiz && quiz.length > 0) ? (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <span>Question {currentIndex + 1} of {quiz?.length ?? 0}</span>
            <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{quiz[currentIndex]?.difficulty}</span>
          </div>
          
          <div className="progress-bar" style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '3px', marginBottom: '3rem', overflow: 'hidden' }}>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / (quiz?.length ?? 1)) * 100}%` }}
              style={{ height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' }} 
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={currentIndex}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="glass glass-card"
              style={{ padding: '3rem' }}
            >
              <h2 style={{ marginBottom: '2.5rem', lineHeight: '1.4' }}>{quiz[currentIndex]?.question}</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {Object.entries(quiz[currentIndex]?.options || {}).map(([key, value]) => {
                  const isCorrect = key === quiz[currentIndex]?.correct_answer;
                  const isSelected = selected === key;
                  let borderColor = 'var(--glass-border)';
                  let bg = 'rgba(255,255,255,0.03)';
                  
                  if (selected) {
                    if (isCorrect) {
                      borderColor = 'var(--success)';
                      bg = 'rgba(16, 185, 129, 0.1)';
                    } else if (isSelected) {
                      borderColor = 'var(--error)';
                      bg = 'rgba(239, 68, 68, 0.1)';
                    }
                  }

                  return (
                    <motion.button
                      key={key}
                      whileHover={!selected ? { x: 5, background: 'rgba(255,255,255,0.05)' } : {}}
                      onClick={() => handleSelect(key)}
                      style={{
                        padding: '1.25rem 1.5rem',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${borderColor}`,
                        background: bg,
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '1rem',
                        transition: 'var(--transition)'
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: 800 }}>{key}</span>
                        {value}
                      </span>
                      {selected && isCorrect && <CheckCircle size={20} color="var(--success)" />}
                      {selected && isSelected && !isCorrect && <XCircle size={20} color="var(--error)" />}
                    </motion.button>
                  );
                })}
              </div>

              {selected && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}
                >
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    <strong>Explanation:</strong> {quiz[currentIndex].explanation}
                  </p>
                  <button onClick={nextQuestion} className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    {currentIndex < quiz.length - 1 ? 'Next Question' : 'See Results'} <ChevronRight size={18} />
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div className="glass glass-card" style={{ padding: '4rem', textAlign: 'center' }}>
          <p>Click start to generate a quiz from your study material.</p>
          <button onClick={fetchQuiz} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Start Quiz</button>
        </div>
      )}

      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
