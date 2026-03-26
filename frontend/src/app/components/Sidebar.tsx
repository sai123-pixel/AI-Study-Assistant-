"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  HelpCircle, 
  Layers, 
  MessageSquare,
  Zap
} from 'lucide-react';

const Sidebar = () => {
  const pathname = usePathname();

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
    { name: 'Summary', icon: <FileText size={20} />, path: '/summary' },
    { name: 'AI Lectures', icon: <Zap size={20} />, path: '/lecture' },
    { name: 'Quiz AI', icon: <HelpCircle size={20} />, path: '/quiz' },
    { name: 'Flashcards', icon: <Layers size={20} />, path: '/flashcards' },
    { name: 'Study Chat', icon: <MessageSquare size={20} />, path: '/chat' },
  ];

  return (
    <div className="sidebar glass">
      <Link href="/" className="brand">
        <Zap fill="currentColor" />
        <span>StudyBuddy</span>
      </Link>

      <nav className="nav-links">
        {menuItems.map((item) => (
          <Link 
            key={item.path} 
            href={item.path}
            className={`nav-item ${pathname === item.path ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

    </div>
  );
};

export default Sidebar;
