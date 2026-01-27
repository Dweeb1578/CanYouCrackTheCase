'use client';

import { TextareaHTMLAttributes } from 'react';

interface NotepadProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}

export function Notepad({ label, className = '', ...props }: NotepadProps) {
    return (
        <div className="flex flex-col gap-2">
            {label && (
                <label className="text-xs neon-text-blue">{label}</label>
            )}
            <textarea
                className={`retro-notepad w-full h-48 ${className}`}
                placeholder="Take your notes here..."
                {...props}
            />
        </div>
    );
}
