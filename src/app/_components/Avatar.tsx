'use client';

interface AvatarProps {
    isSpeaking?: boolean;
    mood?: 'neutral' | 'happy' | 'stern';
    className?: string;
}

export function Avatar({ isSpeaking = false, mood = 'neutral', className = '' }: AvatarProps) {
    // Pixel art interviewer SVG
    const getMouthPath = () => {
        switch (mood) {
            case 'happy':
                return 'M28 38 Q32 42 36 38'; // Smile
            case 'stern':
                return 'M28 40 L36 40'; // Straight line
            default:
                return 'M28 39 Q32 40 36 39'; // Slight smile
        }
    };

    return (
        <div className={`relative ${isSpeaking ? 'avatar-shake' : ''} ${className}`}>
            <svg
                viewBox="0 0 64 64"
                className="w-32 h-32"
                style={{ imageRendering: 'pixelated' }}
            >
                {/* Background circle */}
                <circle cx="32" cy="32" r="30" fill="#1e293b" stroke="#39ff14" strokeWidth="2" />

                {/* Head */}
                <rect x="20" y="16" width="24" height="24" fill="#fbbf24" />

                {/* Hair */}
                <rect x="18" y="12" width="28" height="8" fill="#374151" />
                <rect x="16" y="16" width="4" height="4" fill="#374151" />
                <rect x="44" y="16" width="4" height="4" fill="#374151" />

                {/* Eyes */}
                <rect x="24" y="24" width="4" height="4" fill="#1e293b" />
                <rect x="36" y="24" width="4" height="4" fill="#1e293b" />

                {/* Glasses */}
                <rect x="22" y="22" width="8" height="8" fill="none" stroke="#64748b" strokeWidth="1" />
                <rect x="34" y="22" width="8" height="8" fill="none" stroke="#64748b" strokeWidth="1" />
                <line x1="30" y1="26" x2="34" y2="26" stroke="#64748b" strokeWidth="1" />

                {/* Mouth */}
                <path d={getMouthPath()} fill="none" stroke="#1e293b" strokeWidth="2" />

                {/* Tie */}
                <polygon points="32,40 28,44 32,56 36,44" fill="#dc2626" />

                {/* Suit collar */}
                <polygon points="20,44 28,44 32,48 24,52 16,48" fill="#1e3a5f" />
                <polygon points="44,44 36,44 32,48 40,52 48,48" fill="#1e3a5f" />
            </svg>

            {/* Speaking indicator */}
            {isSpeaking && (
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                    <div className="flex gap-1">
                        <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-neon-green rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            )}
        </div>
    );
}
