'use client';

import { useState, useEffect } from 'react';

interface RetroTextProps {
    text: string;
    speed?: number; // ms per character
    className?: string;
    onComplete?: () => void;
    showCursor?: boolean;
}

export function RetroText({
    text,
    speed = 50,
    className = '',
    onComplete,
    showCursor = true
}: RetroTextProps) {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        setDisplayedText('');
        setIsComplete(false);
        let currentIndex = 0;

        const interval = setInterval(() => {
            if (currentIndex < text.length) {
                setDisplayedText(text.slice(0, currentIndex + 1));
                currentIndex++;
            } else {
                clearInterval(interval);
                setIsComplete(true);
                onComplete?.();
            }
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed, onComplete]);

    return (
        <span className={`${className} ${showCursor && !isComplete ? 'typewriter-cursor' : ''}`}>
            {displayedText}
            {showCursor && !isComplete && <span className="animate-pulse">▌</span>}
        </span>
    );
}
