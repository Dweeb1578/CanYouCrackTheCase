'use client';

import { ReactNode } from 'react';

interface MonitorProps {
    children: ReactNode;
    className?: string;
    title?: string;
}

export function Monitor({ children, className = '', title }: MonitorProps) {
    return (
        <div className={`crt-screen crt-flicker p-6 ${className}`}>
            {title && (
                <div className="absolute -top-4 left-4 bg-bg-dark px-3 py-1">
                    <span className="text-xs neon-text">{title}</span>
                </div>
            )}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}
