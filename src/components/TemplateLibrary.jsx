import React, { useState } from 'react';

export default function TemplateLibrary({ templates, onUpdateTemplates, onSelectTemplate }) {
    const [editingId, setEditingId] = useState(null);
    const [tempText, setTempText] = useState('');

    const handleEdit = (t) => {
        setEditingId(t.id);
        setTempText(t.text);
    };

    const handleSave = () => {
        onUpdateTemplates(templates.map(t =>
            t.id === editingId ? { ...t, text: tempText } : t
        ));
        setEditingId(null);
    };

    return (
        <div className="pb-20">
            <div className="glass-card">
                <h2 className="mb-4">Template Library</h2>
                <p className="text-sm text-secondary mb-4">Customize your 10 recurring post formats.</p>

                <div className="flex flex-col gap-4">
                    {templates.map((t, index) => (
                        <div key={t.id} className="p-4 border border-gray-800 rounded-lg bg-white/5 transition hover:border-gray-600">
                            <div className="flex justify-between items-center mb-2">
                                <div>
                                    <span className="text-xs font-bold text-accent uppercase tracking-wider block mb-1">
                                        {t.name || `Template ${index + 1}`}
                                    </span>
                                    {t.category && (
                                        <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-secondary uppercase tracking-wide">
                                            {t.category}
                                        </span>
                                    )}
                                </div>
                                {editingId !== t.id && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(t)}
                                            className="text-xs px-2 py-1"
                                        >
                                            Edit
                                        </button>
                                        {onSelectTemplate && (
                                            <button
                                                onClick={() => onSelectTemplate(t.text)}
                                                className="primary text-xs px-2 py-1"
                                            >
                                                Use
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {editingId === t.id ? (
                                <div>
                                    <textarea
                                        value={tempText}
                                        onChange={e => setTempText(e.target.value)}
                                        rows={4}
                                        className="mb-3 w-full"
                                        placeholder="Enter template text..."
                                    />
                                    <div className="flex gap-2 justify-end">
                                        <button onClick={() => setEditingId(null)} className="text-sm">Cancel</button>
                                        <button onClick={handleSave} className="primary text-sm">Save Changes</button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-sm whitespace-pre-wrap opacity-90 mb-3">{t.text || "(Empty template)"}</p>
                                    {t.tip && ( // Strategist Tip
                                        <p className="text-xs text-secondary italic border-l-2 border-accent pl-2">
                                            💡 {t.tip}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
