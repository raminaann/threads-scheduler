import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CATEGORIES = ['General', 'Digital Products', 'Fashion', 'Tourism', 'Horror', 'Motivation'];

export default function PostEditor({ onSave, initialData = null }) {
    const [text, setText] = useState('');
    const [status, setStatus] = useState('draft');
    const [dateTime, setDateTime] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [link, setLink] = useState('');
    const [media, setMedia] = useState(null); // { name, type } only
    const [mediaPreviewUrl, setMediaPreviewUrl] = useState(null);

    // Load initial data if editing
    useEffect(() => {
        if (initialData) {
            setText(initialData.text || '');
            setStatus(initialData.status || 'draft');
            setDateTime(initialData.datetime || '');
            setCategory(initialData.category || CATEGORIES[0]);
            setLink(initialData.link || '');
            setMedia(initialData.media || null);
        }
    }, [initialData]);

    // Clean up object URL to avoid memory leaks
    useEffect(() => {
        return () => {
            if (mediaPreviewUrl) URL.revokeObjectURL(mediaPreviewUrl);
        };
    }, [mediaPreviewUrl]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // 1. Create a preview URL (temp)
            const url = URL.createObjectURL(file);
            setMediaPreviewUrl(url);

            // 2. Save ONLY metadata
            setMedia({
                name: file.name,
                type: file.type.startsWith('video') ? 'video' : 'image'
            });
        }
    };

    const addHashtags = () => {
        const tags = " #Threads #Creator #Growth";
        if (text.length + tags.length <= 280) {
            setText(prev => prev + tags);
        }
    };

    const handleSave = () => {
        const post = {
            id: initialData?.id || uuidv4(),
            text,
            status,
            datetime: dateTime,
            category,
            link,
            media // Contains only metadata
        };
        onSave(post);

        if (!initialData) {
            // Reset form if creating new
            setText('');
            setStatus('draft');
            setDateTime('');
            setCategory(CATEGORIES[0]);
            setLink('');
            setMedia(null);
            setMediaPreviewUrl(null);
        }
    };

    return (
        <div className="glass-card">
            <h2 className="mb-2">{initialData ? 'Edit Post' : 'New Post'}</h2>

            {/* Category & Status */}
            <div className="flex gap-4 mb-2">
                <div className="w-full">
                    <label className="text-xs">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="w-full">
                    <label className="text-xs">Status</label>
                    <select value={status} onChange={e => setStatus(e.target.value)}>
                        <option value="draft">Draft</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="posted">Posted</option>
                    </select>
                </div>
            </div>

            {/* Main Text Input */}
            <div className="mb-2">
                <textarea
                    rows={5}
                    placeholder="Start a thread..."
                    value={text}
                    onChange={e => setText(e.target.value)}
                    maxLength={280}
                />
                <div className="flex justify-between mt-4">
                    <small className={text.length >= 280 ? 'text-secondary' : ''}>
                        {text.length} / 280
                    </small>
                    <button className="text-sm" onClick={addHashtags} type="button">
                        # Generate Hashtags
                    </button>
                </div>
            </div>

            {/* Media Input */}
            <div className="mb-2">
                <label className="text-xs">Media (Metadata Only)</label>
                <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                />
                {media && (
                    <div className="mt-4 p-2 border border-dashed border-gray-600 rounded text-center">
                        {mediaPreviewUrl && media.type === 'image' && (
                            <img src={mediaPreviewUrl} alt="Preview" style={{ maxHeight: 150, maxWidth: '100%' }} />
                        )}
                        {mediaPreviewUrl && media.type === 'video' && (
                            <video src={mediaPreviewUrl} style={{ maxHeight: 150, maxWidth: '100%' }} controls />
                        )}
                        <p className="text-sm mt-4">Selected: {media.name}</p>
                        <small className="text-yellow-500">Note: File is not saved. Upload manually when posting.</small>
                    </div>
                )}
            </div>

            {/* Date & Link */}
            <div className="flex flex-col gap-4 mb-2">
                <div>
                    <label className="text-xs">Schedule Time</label>
                    <input
                        type="datetime-local"
                        value={dateTime}
                        onChange={e => setDateTime(e.target.value)}
                    />
                    <small>Times shown in your local timezone</small>
                </div>

                <div>
                    <label className="text-xs">Link (Gumroad, etc)</label>
                    <input
                        type="url"
                        placeholder="https://..."
                        value={link}
                        onChange={e => setLink(e.target.value)}
                    />
                </div>
            </div>

            <button className="primary w-full mt-4" onClick={handleSave}>
                {initialData ? 'Update Post' : 'Add to Schedule'}
            </button>
        </div>
    );
}
