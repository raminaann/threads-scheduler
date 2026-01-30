import React, { useState } from 'react';
import { usePersistentState } from './hooks/usePersistentState';
import PostEditor from './components/PostEditor';
import CalendarView from './components/CalendarView';
import TemplateLibrary from './components/TemplateLibrary';
import ExportTools from './components/ExportTools';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_TEMPLATES = [
    // --- GROWTH ---
    {
        id: "t1",
        name: "The Perspective Shift",
        category: "Growth",
        tip: "Shifts limiting beliefs and empowers the reader, which drives saves.",
        text: "People think you need [Common Resource] to start [Action].\n\nTruth is, you only need [Alternative].\n\nStop waiting for permission."
    },
    {
        id: "t2",
        name: "The Hard Truth",
        category: "Growth",
        tip: "Polarity creates engagement; challenging norms invites debate.",
        text: "Unpopular opinion:\n\n[Common Advice] is actually keeping you stuck.\n\nFocus on [Better Approach] instead."
    },

    // --- ENGAGEMENT ---
    {
        id: "t3",
        name: "The Low-Stakes Debate",
        category: "Engagement",
        tip: "Binary choices are the easiest way to get a comment (low friction).",
        text: "Settling a debate:\n\n[Option A] or [Option B]?\n\nI’m team [Option A] all the way."
    },
    {
        id: "t4",
        name: "The Vulnerable Ask",
        category: "Engagement",
        tip: "People love to be the expert; asking for help triggers the 'helper' instinct.",
        text: "I’m struggling with [Problem] right now.\n\nHow do you handle this?\n\nAdvice needed 👇"
    },

    // --- AUTHORITY ---
    {
        id: "t5",
        name: "The Mini-System",
        category: "Authority",
        tip: "Scannable value that gets saved for later reference.",
        text: "How to [Result] in 3 steps:\n\n1. [Step One]\n2. [Step Two]\n3. [Step Three]\n\nSimple systems beat complex goals."
    },
    {
        id: "t6",
        name: "The Credibility Story",
        category: "Authority",
        tip: "The 'Hero's Journey' micro-structure builds trust and reliability.",
        text: "I used to [Old Struggle].\n\nThen I realized [Key Insight].\n\nNow I [Current Success].\n\nGrowth is just consistent correction."
    },

    // --- BUILD IN PUBLIC ---
    {
        id: "t7",
        name: "The Behind-The-Scenes",
        category: "Build in Public",
        tip: "Shows the messy middle, which is more relatable than the polished finish.",
        text: "Building [Project] day [Number].\n\nWins: [Small Win]\nLosses: [Small Fail]\n\nNext: [Next Task].\n\nBack to work 🧱"
    },
    {
        id: "t8",
        name: "The Pivot",
        category: "Build in Public",
        tip: "Demonstrates responsiveness and transparency, building confidence.",
        text: "I was going to build [Feature A].\n\nI decided to build [Feature B] instead.\n\nHere’s why: [Reason].\n\nLesson: Listen to users, not your assumptions."
    }
];

export default function App() {
    const [posts, setPosts] = usePersistentState('threads-posts', []);
    const [templates, setTemplates] = usePersistentState('threads-templates', DEFAULT_TEMPLATES);
    const [currentView, setCurrentView] = useState('editor'); // editor, calendar, templates, export

    // State to hold data for the editor (when editing from calendar or using template)
    const [activePost, setActivePost] = useState(null);

    const handleSavePost = (newPost) => {
        setPosts(prev => {
            const index = prev.findIndex(p => p.id === newPost.id);
            if (index >= 0) {
                const updated = [...prev];
                updated[index] = newPost;
                return updated;
            } else {
                return [...prev, newPost];
            }
        });

        // Nice touch: notification
        const banner = document.createElement('div');
        banner.innerText = 'Post Saved';
        banner.style.position = 'fixed';
        banner.style.bottom = '20px';
        banner.style.left = '50%';
        banner.style.transform = 'translateX(-50%)';
        banner.style.background = '#3b82f6';
        banner.style.color = 'white';
        banner.style.padding = '8px 16px';
        banner.style.borderRadius = '20px';
        banner.style.zIndex = '1000';
        document.body.appendChild(banner);
        setTimeout(() => banner.remove(), 2000);

        // If we were editing a specific post (not creating new), maybe go back?
        // For now, stay on editor but clear activePost if it was new.
        // PostEditor handles checking if it was initialData or not for clearing.
    };

    const handleUpdatePost = (updatedPost) => {
        setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
    };

    const selectTemplate = (text) => {
        setActivePost({
            id: null, // Null ID means creation mode in Editor (it will generate new UUID)
            text: text,
            status: 'draft',
            datetime: '',
            category: 'General',
            link: '',
            media: null
        });
        setCurrentView('editor');
    };

    const handleNavClick = (view) => {
        setCurrentView(view);
        if (view === 'editor') {
            // If clicking Editor tab, we want a fresh state? Or keep partial?
            // Usually a fresh state is expected if navigating explicitly.
            setActivePost(null);
        }
    };

    return (
        <div className="container">
            <header className="mb-6 mt-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                    Threads<span style={{ color: 'var(--accent)' }}>.net</span> Scheduler
                </h1>
            </header>

            <nav className="nav-tabs">
                <button
                    className={`nav-tab ${currentView === 'editor' ? 'active' : ''}`}
                    onClick={() => handleNavClick('editor')}
                >
                    Write
                </button>
                <button
                    className={`nav-tab ${currentView === 'calendar' ? 'active' : ''}`}
                    onClick={() => handleNavClick('calendar')}
                >
                    Calendar
                </button>
                <button
                    className={`nav-tab ${currentView === 'templates' ? 'active' : ''}`}
                    onClick={() => handleNavClick('templates')}
                >
                    Templates
                </button>
                <button
                    className={`nav-tab ${currentView === 'export' ? 'active' : ''}`}
                    onClick={() => handleNavClick('export')}
                >
                    Export
                </button>
            </nav>

            <main>
                {currentView === 'editor' && (
                    <PostEditor
                        onSave={handleSavePost}
                        initialData={activePost}
                    />
                )}

                {currentView === 'calendar' && (
                    <CalendarView
                        posts={posts}
                        onUpdatePost={handleUpdatePost}
                        onSavePost={handleSavePost}
                    />
                )}

                {currentView === 'templates' && (
                    <TemplateLibrary
                        templates={templates}
                        onUpdateTemplates={setTemplates}
                        onSelectTemplate={selectTemplate}
                    />
                )}

                {currentView === 'export' && (
                    <ExportTools posts={posts} />
                )}
            </main>
        </div>
    );
}
