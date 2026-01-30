import React, { useState } from 'react';
import {
    format,
    parseISO,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    isValid
} from 'date-fns';

export default function CalendarView({ posts, onUpdatePost, onSavePost }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [editingPost, setEditingPost] = useState(null);

    // Generate calendar days
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate
    });

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const goToToday = () => setCurrentMonth(new Date());

    // Helper to get posts for a specific day
    const getPostsForDay = (day) => {
        return posts.filter(post => {
            if (!post.datetime) return false;
            const postDate = parseISO(post.datetime);
            return isValid(postDate) && isSameDay(postDate, day);
        }).sort((a, b) => a.datetime.localeCompare(b.datetime));
    };

    const handleDayClick = (day) => {
        // Open modal to create new post for this day
        const newPost = {
            id: null, // New post
            text: '',
            status: 'draft',
            datetime: format(day, "yyyy-MM-dd'T'09:00"), // Default to 9 AM
            category: 'General',
            link: '',
            media: null
        };
        setEditingPost(newPost);
    };

    return (
        <div className="pb-20">
            {/* Header Controls */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">
                        {format(currentMonth, 'MMMM yyyy')}
                    </h2>
                    <p className="text-sm text-secondary">
                        Manage your content schedule
                    </p>
                </div>

                <div className="flex gap-2">
                    <button onClick={goToToday} className="text-sm px-3">Today</button>
                    <div className="flex bg-secondary rounded-lg border border-border">
                        <button onClick={prevMonth} className="px-3 border-r border-border hover:bg-tertiary">←</button>
                        <button onClick={nextMonth} className="px-3 hover:bg-tertiary">→</button>
                    </div>
                </div>
            </div>

            {/* Days of Week Header */}
            <div className="calendar-header">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="day-label">{d}</div>
                ))}
            </div>

            {/* Grid */}
            <div className="calendar-grid">
                {calendarDays.map((day, idx) => {
                    const dayPosts = getPostsForDay(day);
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isToday = isSameDay(day, new Date());

                    return (
                        <div
                            key={day.toISOString()}
                            className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
                            onClick={(e) => {
                                // Only trigger add if clicking empty space (though specific button is safer)
                                if (e.target === e.currentTarget) handleDayClick(day);
                            }}
                        >
                            <div className="flex justify-between items-start">
                                <span className="day-number">{format(day, 'd')}</span>
                            </div>

                            {/* Post Pills */}
                            <div className="flex flex-col gap-1 flex-1">
                                {dayPosts.slice(0, 3).map(post => (
                                    <div
                                        key={post.id}
                                        className="post-pill"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setEditingPost(post);
                                        }}
                                        title={post.text}
                                    >
                                        <div className={`status-dot status-${post.status}`} />
                                        <span className="truncate flex-1">
                                            {format(parseISO(post.datetime), 'h:mm a')}
                                        </span>
                                        {post.media && <span title="Has Media">📎</span>}
                                    </div>
                                ))}

                                {dayPosts.length > 3 && (
                                    <div className="more-posts">
                                        + {dayPosts.length - 3} more
                                    </div>
                                )}

                                {/* Add Button - Visible on Hover */}
                                <button
                                    className="add-post-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDayClick(day);
                                    }}
                                    title="Add post to this day"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {editingPost && (
                <EditModal
                    post={editingPost}
                    onClose={() => setEditingPost(null)}
                    onSave={(updated) => {
                        if (updated.id) {
                            onUpdatePost(updated);
                        } else {
                            // Create new ID and Save
                            onSavePost({ ...updated, id: crypto.randomUUID() });
                        }
                        setEditingPost(null);
                    }}
                />
            )}
        </div>
    );
}

function EditModal({ post, onClose, onSave }) {
    const [formData, setFormData] = useState({ ...post });

    // Simple handler for inputs
    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="glass-card w-full max-w-sm border-gray-700" onClick={e => e.stopPropagation()}>
                <h3 className="mb-4 text-lg">{post.id ? 'Edit Post' : 'New Post'}</h3>

                {/* Text */}
                <div className="mb-3">
                    <label className="text-xs mb-1 block">Content</label>
                    <textarea
                        className="w-full text-sm resize-none"
                        rows={3}
                        value={formData.text}
                        onChange={e => handleChange('text', e.target.value)}
                        placeholder="What's new?"
                    />
                </div>

                {/* Date */}
                <div className="mb-3">
                    <label className="text-xs mb-1 block">Time</label>
                    <input
                        type="datetime-local"
                        value={formData.datetime}
                        onChange={e => handleChange('datetime', e.target.value)}
                    />
                </div>

                {/* Status */}
                <div className="mb-4">
                    <label className="text-xs mb-1 block">Status</label>
                    <select
                        value={formData.status}
                        onChange={e => handleChange('status', e.target.value)}
                    >
                        <option value="draft">Draft</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="posted">Posted</option>
                    </select>
                </div>

                <div className="flex gap-3">
                    <button className="flex-1 bg-transparent border-gray-600 hover:bg-white/5" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="primary flex-1" onClick={() => onSave(formData)}>
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}
