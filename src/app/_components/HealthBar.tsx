'use client';

interface HealthBarProps {
    currentHP: number;
    maxHP?: number;
    showLabel?: boolean;
}

export function HealthBar({ currentHP, maxHP = 100, showLabel = true }: HealthBarProps) {
    // 10 hearts, each worth 10 HP
    const totalHearts = 10;
    const hpPerHeart = maxHP / totalHearts;

    const fullHearts = Math.floor(currentHP / hpPerHeart);
    const hasPartialHeart = (currentHP % hpPerHeart) > 0;

    return (
        <div className="flex flex-col gap-2">
            {showLabel && (
                <div className="flex items-center gap-2">
                    <span className="text-xs text-arcade-red">HP</span>
                    <span className="text-xs neon-text">{Math.max(0, currentHP)}/{maxHP}</span>
                </div>
            )}
            <div className="health-bar flex-wrap">
                {Array.from({ length: totalHearts }).map((_, index) => {
                    const isFull = index < fullHearts;
                    const isPartial = index === fullHearts && hasPartialHeart;

                    return (
                        <div
                            key={index}
                            className={`health-heart ${isFull || isPartial ? 'active' : 'depleted'}`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill={isFull ? '#dc2626' : isPartial ? '#f87171' : '#374151'}
                                className="w-full h-full"
                            >
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
