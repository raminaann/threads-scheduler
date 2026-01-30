import React from 'react';
import { format } from 'date-fns';

export default function ExportTools({ posts }) {

    const downloadFile = (content, fileName, contentType) => {
        const a = document.createElement("a");
        const file = new Blob([content], { type: contentType });
        a.href = URL.createObjectURL(file);
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    const handleJsonExport = () => {
        // Group by day
        const grouped = posts.reduce((acc, post) => {
            if (!post.datetime) return acc;
            const dateKey = post.datetime.split('T')[0];
            if (!acc[dateKey]) acc[dateKey] = [];
            // Simplify post object for export
            const cleanPost = {
                time: post.datetime,
                text: post.text,
                status: post.status,
                category: post.category,
                link: post.link,
                mediaType: post.media ? post.media.type : null,
                mediaName: post.media ? post.media.name : null
            };
            acc[dateKey].push(cleanPost);
            return acc;
        }, {});

        downloadFile(
            JSON.stringify(grouped, null, 2),
            `threads-schedule-${format(new Date(), 'yyyy-MM-dd')}.json`,
            'application/json'
        );
    };

    const handleCsvExport = () => {
        // Flatten
        const headers = ['ID', 'DateTime', 'Status', 'Category', 'Text', 'Link', 'MediaName', 'MediaType'];
        const rows = posts.map(p => [
            p.id,
            p.datetime,
            p.status,
            p.category,
            `"${p.text.replace(/"/g, '""')}"`, // Escape quotes
            p.link,
            p.media ? p.media.name : '',
            p.media ? p.media.type : ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        downloadFile(
            csvContent,
            `threads-schedule-${format(new Date(), 'yyyy-MM-dd')}.csv`,
            'text/csv'
        );
    };

    return (
        <div className="glass-card">
            <h2 className="mb-4">Export Data</h2>
            <p className="mb-4 text-sm text-secondary">Download your schedule for backup or automation (n8n, Zapier).</p>

            <div className="flex flex-col gap-3">
                <button className="primary" onClick={handleJsonExport}>
                    Download JSON (Grouped by Day)
                </button>

                <button className="" onClick={handleCsvExport}>
                    Download CSV (Spreadsheet)
                </button>
            </div>
        </div>
    );
}
