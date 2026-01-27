'use client';

import { useState, useEffect, useCallback } from 'react';

interface TimerProps {
    initialSeconds: number;
    isRunning: boolean;
    onComplete?: () => void;
    onTick?: (remaining: number) => void;
    className?: string;
}

export function Timer({
    initialSeconds,
    isRunning,
    onComplete,
    onTick,
    className = ''
}: TimerProps) {
    const [remaining, setRemaining] = useState(initialSeconds);

    useEffect(() => {
        setRemaining(initialSeconds);
    }, [initialSeconds]);

    useEffect(() => {
        if (!isRunning || remaining <= 0) return;

        const interval = setInterval(() => {
            setRemaining((prev) => {
                const newValue = prev - 1;
                onTick?.(newValue);

                if (newValue <= 0) {
                    clearInterval(interval);
                    onComplete?.();
                    return 0;
                }
                return newValue;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning, remaining, onComplete, onTick]);

    const formatTime = useCallback((seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }, []);

    const getTimerClass = () => {
        if (remaining <= 10) return 'timer-danger';
        if (remaining <= 30) return 'timer-warning';
        return '';
    };

    return (
        <div className={`timer-display ${getTimerClass()} ${className}`}>
            {formatTime(remaining)}
        </div>
    );
}
