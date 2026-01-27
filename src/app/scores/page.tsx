'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { getGlobalLeaderboard, UserProfile } from '@/lib/supabase/database';
import { getRankTitle } from '@/lib/elo';

export default function ScoresPage() {
    const { user } = useAuth();
    const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadLeaderboard() {
            const data = await getGlobalLeaderboard(20);
            setLeaderboard(data);
            setLoading(false);
        }
        loadLeaderboard();
    }, []);

    // Mock data when Supabase isn't configured
    const displayData = leaderboard.length > 0 ? leaderboard : [
        { id: '1', display_name: 'ConsultingPro', elo_rating: 1856, total_sessions: 45, best_score: 98, current_streak: 7, longest_streak: 12 },
        { id: '2', display_name: 'CaseCracker99', elo_rating: 1723, total_sessions: 38, best_score: 95, current_streak: 5, longest_streak: 9 },
        { id: '3', display_name: 'StrategyMaster', elo_rating: 1689, total_sessions: 52, best_score: 92, current_streak: 3, longest_streak: 11 },
        { id: '4', display_name: 'AnalystPrime', elo_rating: 1567, total_sessions: 28, best_score: 89, current_streak: 2, longest_streak: 6 },
        { id: '5', display_name: 'BCGWannabe', elo_rating: 1498, total_sessions: 33, best_score: 91, current_streak: 4, longest_streak: 8 },
    ] as UserProfile[];

    return (
        <main className="min-h-screen p-4 md:p-8 bg-cream">
            <div className="paper-overlay" />

            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <Link href="/" className="text-xs text-muted hover:text-gold">
                        ← Dashboard
                    </Link>
                    <h1 className="text-sm gold-text">🏆 Global Leaderboard</h1>
                    <div className="w-16" />
                </div>

                {/* Leaderboard */}
                <div className="card-container p-4">
                    {loading ? (
                        <p className="text-center text-muted py-8">Loading...</p>
                    ) : (
                        <div className="space-y-2">
                            {/* Header Row */}
                            <div className="grid grid-cols-12 gap-2 text-[8px] text-muted px-2 pb-2 border-b border-tan">
                                <div className="col-span-1">#</div>
                                <div className="col-span-5">Player</div>
                                <div className="col-span-2 text-right">ELO</div>
                                <div className="col-span-2 text-right">Sessions</div>
                                <div className="col-span-2 text-right">Best</div>
                            </div>

                            {/* Leaderboard Entries */}
                            {displayData.map((player, index) => {
                                const isCurrentUser = user?.id === player.id;
                                const rank = getRankTitle(player.elo_rating);

                                return (
                                    <div
                                        key={player.id}
                                        className={`grid grid-cols-12 gap-2 items-center py-2 px-2 rounded ${isCurrentUser ? 'bg-gold/10 border border-gold' :
                                                index < 3 ? 'bg-warm' : ''
                                            }`}
                                    >
                                        <div className="col-span-1 text-sm">
                                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' :
                                                <span className="text-muted">{index + 1}</span>
                                            }
                                        </div>
                                        <div className="col-span-5 flex items-center gap-2">
                                            <span className="text-lg">{rank.emoji}</span>
                                            <div>
                                                <p className={`text-[10px] ${isCurrentUser ? 'gold-text' : ''}`}>
                                                    {player.display_name}
                                                    {isCurrentUser && <span className="text-[8px] text-muted ml-1">(You)</span>}
                                                </p>
                                                <p className={`text-[8px] ${rank.color}`}>{rank.title}</p>
                                            </div>
                                        </div>
                                        <div className="col-span-2 text-right">
                                            <span className="text-xs gold-text">{player.elo_rating}</span>
                                        </div>
                                        <div className="col-span-2 text-right">
                                            <span className="text-[10px] text-muted">{player.total_sessions}</span>
                                        </div>
                                        <div className="col-span-2 text-right">
                                            <span className="text-[10px] text-success">{player.best_score}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* User Position (if not in top 20) */}
                {user && !displayData.find(p => p.id === user.id) && (
                    <div className="card-container p-4 mt-4 border-gold">
                        <p className="text-center text-xs text-muted">
                            Keep playing to appear on the leaderboard!
                        </p>
                    </div>
                )}

                {/* Sign in prompt */}
                {!user && (
                    <p className="text-center text-[8px] text-muted mt-6">
                        Sign in to compete on the leaderboard
                    </p>
                )}
            </div>
        </main>
    );
}
