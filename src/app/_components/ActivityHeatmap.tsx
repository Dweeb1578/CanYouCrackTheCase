'use client';

import { useMemo } from 'react';

interface ActivityData {
    [date: string]: number;
}

interface ActivityHeatmapProps {
    data: ActivityData;
    className?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getColor(count: number, isFuture: boolean): string {
    if (isFuture) return 'bg-[#f5f2ea]'; // Very light for future dates
    if (count === 0) return 'bg-[#e8e4d9]'; // No activity
    if (count === 1) return 'bg-[#d9cf99]'; // 1 question
    if (count === 2) return 'bg-[#c9b56a]'; // 2 questions
    if (count === 3) return 'bg-[#b99a3f]'; // 3 questions
    if (count === 4) return 'bg-[#a88520]'; // 4 questions
    return 'bg-[#8b6914]'; // 5+ questions (darkest)
}

export function ActivityHeatmap({ data, className = '' }: ActivityHeatmapProps) {
    const { grid, monthPositions, totalSessions, currentStreak } = useMemo(() => {
        const today = new Date();
        const currentYear = today.getFullYear();

        // Start from January 1st, end at December 31st
        const startDate = new Date(currentYear, 0, 1); // Jan 1st
        const endDate = new Date(currentYear, 11, 31); // Dec 31st

        // Build weeks x 7 days grid
        const weeks: Array<Array<{ date: string; count: number; isFuture: boolean } | null>> = [];
        const positions: Array<{ month: string; col: number }> = [];

        let currentDate = new Date(startDate);
        let weekIndex = 0;
        let lastMonth = -1;
        let total = 0;
        let streak = 0;

        // Initialize first week with nulls for days before Jan 1
        weeks[0] = Array(7).fill(null);

        while (currentDate <= endDate) {
            const dayOfWeek = currentDate.getDay();
            const dateStr = currentDate.toISOString().split('T')[0];
            const count = data[dateStr] || 0;
            const month = currentDate.getMonth();
            const isFuture = currentDate > today;

            // Track month changes at the start of each month
            if (month !== lastMonth) {
                positions.push({ month: MONTHS[month], col: weekIndex });
                lastMonth = month;
            }

            // Start new week on Sunday (except first week)
            if (dayOfWeek === 0 && weeks[weekIndex]?.some(d => d !== null)) {
                weekIndex++;
                weeks[weekIndex] = Array(7).fill(null);
            }

            if (!weeks[weekIndex]) {
                weeks[weekIndex] = Array(7).fill(null);
            }

            weeks[weekIndex][dayOfWeek] = { date: dateStr, count, isFuture };
            if (!isFuture) total += count;

            currentDate.setDate(currentDate.getDate() + 1);
        }

        // Calculate current streak from today backwards
        const allDates: string[] = [];
        const d = new Date(startDate);
        while (d <= today) {
            allDates.push(d.toISOString().split('T')[0]);
            d.setDate(d.getDate() + 1);
        }
        for (let i = allDates.length - 1; i >= 0; i--) {
            if ((data[allDates[i]] || 0) > 0) streak++;
            else break;
        }

        return {
            grid: weeks,
            monthPositions: positions,
            totalSessions: total,
            currentStreak: streak,
        };
    }, [data]);

    const CELL_SIZE = 11;
    const GAP = 2;
    const COL_WIDTH = CELL_SIZE + GAP;

    return (
        <div className={`card-container p-4 ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs gold-text">📅 Activity</h3>
                <div className="flex gap-4 text-[9px] text-muted">
                    <span>{totalSessions} sessions this year</span>
                    <span>🔥 {currentStreak} day streak</span>
                </div>
            </div>

            {/* Centered Heatmap Container */}
            <div className="flex justify-center">
                <div>
                    {/* Month Labels */}
                    <div className="flex ml-5 mb-1" style={{ height: '14px' }}>
                        {monthPositions.map((pos, i) => {
                            const nextPos = monthPositions[i + 1];
                            const colSpan = nextPos ? nextPos.col - pos.col : grid.length - pos.col;
                            return (
                                <div
                                    key={i}
                                    className="text-[9px] text-muted"
                                    style={{
                                        width: `${colSpan * COL_WIDTH}px`,
                                        textAlign: 'left',
                                        paddingLeft: '2px'
                                    }}
                                >
                                    {colSpan >= 3 ? pos.month : ''}
                                </div>
                            );
                        })}
                    </div>

                    {/* Grid with day labels */}
                    <div className="flex">
                        {/* Day Labels */}
                        <div className="flex flex-col mr-1" style={{ gap: `${GAP}px` }}>
                            {['', 'M', '', 'W', '', 'F', ''].map((day, i) => (
                                <div
                                    key={i}
                                    className="text-[8px] text-muted flex items-center justify-end pr-1"
                                    style={{ height: `${CELL_SIZE}px`, width: '16px' }}
                                >
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Weeks Grid */}
                        <div className="flex" style={{ gap: `${GAP}px` }}>
                            {grid.map((week, weekIdx) => (
                                <div key={weekIdx} className="flex flex-col" style={{ gap: `${GAP}px` }}>
                                    {week.map((day, dayIdx) => (
                                        <div
                                            key={dayIdx}
                                            className={`rounded-sm ${day ? getColor(day.count, day.isFuture) : 'bg-transparent'}`}
                                            style={{ width: `${CELL_SIZE}px`, height: `${CELL_SIZE}px` }}
                                            title={day ? (day.isFuture ? day.date : `${day.date}: ${day.count} question${day.count !== 1 ? 's' : ''}`) : ''}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Legend with question counts */}
                    <div className="flex items-center justify-end gap-1 mt-3">
                        <span className="text-[8px] text-muted mr-1">0</span>
                        {[0, 1, 2, 3, 4, 5].map(n => (
                            <div
                                key={n}
                                className={`rounded-sm ${getColor(n, false)}`}
                                style={{ width: `${CELL_SIZE}px`, height: `${CELL_SIZE}px` }}
                                title={n === 0 ? '0 questions' : n === 5 ? '5+ questions' : `${n} question${n > 1 ? 's' : ''}`}
                            />
                        ))}
                        <span className="text-[8px] text-muted ml-1">5+</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
