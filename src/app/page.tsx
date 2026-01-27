'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { INITIAL_ELO, getRankTitle, getNextRank } from '@/lib/elo';
import {
  getUserStats,
  getUserSessions,
  getUserProfile,
  getActivityByDay,
  getWeakTopics,
  getScoreProgression,
  UserStats,
  UserProfile
} from '@/lib/supabase/database';
import { ActivityHeatmap } from './_components/ActivityHeatmap';
import { TAG_LABELS } from '@/lib/cases';

export default function Home() {
  const { user, isLoading, isConfigured } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UserStats>({
    totalSessions: 0,
    bestScore: 0,
    averageScore: 0,
    eloRating: INITIAL_ELO,
    currentStreak: 0,
    longestStreak: 0,
    casesCompleted: 0,
    totalFillers: 0,
    avgLogicScore: 0,
    avgSpeedScore: 0,
    winRate: 0,
  });
  const [recentSessions, setRecentSessions] = useState<Array<{
    case_id: string;
    case_title: string;
    total_score: number;
    elo_change?: number;
    created_at?: string;
  }>>([]);
  const [activityData, setActivityData] = useState<Record<string, number>>({});
  const [weakTopics, setWeakTopics] = useState<Array<{ tag: string; avgScore: number; count: number }>>([]);
  const [scoreProgression, setScoreProgression] = useState<Array<{ date: string; score: number }>>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadUserData() {
      if (user && isConfigured) {
        try {
          const [userProfile, userStats, sessions, activity, topics, progression] = await Promise.all([
            getUserProfile(user.id),
            getUserStats(user.id),
            getUserSessions(user.id, 5),
            getActivityByDay(user.id),
            getWeakTopics(user.id),
            getScoreProgression(user.id, 15),
          ]);

          if (userProfile) setProfile(userProfile);
          setStats(userStats);
          setRecentSessions(sessions);
          setActivityData(activity);
          setWeakTopics(topics);
          setScoreProgression(progression);
        } catch (error) {
          console.error('Error loading user data:', error);
        }
      }
      setLoadingData(false);
    }

    if (!isLoading) {
      loadUserData();
    }
  }, [user, isLoading, isConfigured]);

  const rank = getRankTitle(stats.eloRating);
  const nextRankInfo = getNextRank(stats.eloRating);
  const displayName = profile?.display_name || user?.user_metadata?.full_name || 'Guest';

  // Calculate ELO range for progress bar
  const currentElo = stats.eloRating;
  const targetElo = nextRankInfo ? currentElo + nextRankInfo.eloNeeded : currentElo;

  return (
    <main className="min-h-screen p-4 md:p-8 bg-cream">
      <div className="paper-overlay" />

      <div className="max-w-5xl mx-auto">
        {/* Welcome Card with Primary CTA */}
        <div className="card-container p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            {/* Left: User Info */}
            <div className="flex items-center gap-4 flex-1">
              <div className="text-5xl">{rank.emoji}</div>
              <div>
                <h2 className="font-retro text-sm gold-text mb-1">Welcome, {displayName}!</h2>
                <p className={`text-sm font-medium ${rank.color}`}>{rank.title}</p>
                {!user && !isLoading && (
                  <p className="text-xs text-muted mt-1 flex items-center gap-1">
                    <span className="text-amber-500">⚠️</span>
                    Sign in to save your progress
                  </p>
                )}
              </div>
            </div>

            {/* Center: ELO Display */}
            <div className="text-center px-6 border-l border-r border-tan/30">
              <p className="font-retro text-3xl gold-text">{stats.eloRating}</p>
              <p className="text-xs text-muted">ELO Rating</p>
            </div>

            {/* Right: Primary CTA */}
            <div className="flex flex-col gap-2">
              <Link href="/library" className="retro-btn retro-btn-primary text-center whitespace-nowrap">
                🎯 Crack a Case
              </Link>
              <Link href="/arcade" className="text-xs text-center text-muted hover:text-gold transition-colors">
                or try a random case →
              </Link>
            </div>
          </div>

          {/* Progress to Next Rank with Labels */}
          {nextRankInfo && (
            <div className="mt-6 pt-4 border-t border-tan/30">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-muted">Progress to {nextRankInfo.nextRank}</span>
                <span className="text-xs font-medium gold-text">{nextRankInfo.eloNeeded} ELO to go</span>
              </div>
              <div className="relative">
                <div className="h-3 bg-[#e8e4d9] border-2 border-[#d4cbb8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#c9a227] to-[#f5a623] rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, nextRankInfo.progress)}%` }}
                  />
                </div>
                {/* ELO Labels */}
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-muted font-medium">{currentElo}</span>
                  <span className="text-[10px] text-muted font-medium">{targetElo}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Stats - Compact Row */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="card-container p-3 text-center">
            <p className="font-retro text-lg gold-text">{stats.totalSessions}</p>
            <p className="text-xs text-muted">Sessions</p>
          </div>
          <div className="card-container p-3 text-center">
            <p className="font-retro text-lg text-green-600">{stats.bestScore}</p>
            <p className="text-xs text-muted">Best</p>
          </div>
          <div className="card-container p-3 text-center">
            <p className="font-retro text-lg text-amber-600">{stats.averageScore}</p>
            <p className="text-xs text-muted">Avg</p>
          </div>
          <div className="card-container p-3 text-center">
            <p className="font-retro text-lg gold-text">{stats.winRate}%</p>
            <p className="text-xs text-muted">Win Rate</p>
          </div>
        </div>

        {/* Two-column layout for charts and recommendations */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Score Progression Chart */}
          <div className="card-container p-4">
            <h3 className="font-retro text-xs gold-text mb-4">📈 Score Progression</h3>
            {scoreProgression.length > 0 ? (
              <div className="relative h-32">
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-between text-xs text-muted">
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>
                {/* Chart area */}
                <div className="ml-10 h-full flex items-end gap-1">
                  {scoreProgression.map((point, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-amber-200 to-amber-400 rounded-t transition-all hover:from-amber-300 hover:to-amber-500"
                      style={{ height: `${(point.score / 100) * 100}%` }}
                      title={`${point.date}: ${point.score} pts`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="relative h-36">
                {/* Ghost line graph visualization */}
                <svg className="w-full h-full" viewBox="0 0 200 80" preserveAspectRatio="none">
                  {/* Grid lines */}
                  <line x1="0" y1="20" x2="200" y2="20" stroke="#e8dcc4" strokeWidth="0.5" strokeDasharray="4,4" />
                  <line x1="0" y1="40" x2="200" y2="40" stroke="#e8dcc4" strokeWidth="0.5" strokeDasharray="4,4" />
                  <line x1="0" y1="60" x2="200" y2="60" stroke="#e8dcc4" strokeWidth="0.5" strokeDasharray="4,4" />
                  {/* Ghost area fill */}
                  <path
                    d="M0,70 Q20,60 40,50 T80,40 T120,30 T160,25 T200,20 L200,80 L0,80 Z"
                    fill="url(#ghostGradient)"
                    opacity="0.3"
                  />
                  {/* Ghost line */}
                  <path
                    d="M0,70 Q20,60 40,50 T80,40 T120,30 T160,25 T200,20"
                    stroke="#d4a017"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.4"
                    strokeDasharray="4,2"
                  />
                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="ghostGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#d4a017" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#d4a017" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Overlay message */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/80 px-4 py-2 rounded-lg shadow-sm">
                    <p className="text-sm text-muted text-center">Complete cases to track your progress</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Topics to Improve */}
          <div className="card-container p-4">
            <h3 className="font-retro text-xs gold-text mb-4">🎯 Topics to Improve</h3>
            {weakTopics.length > 0 ? (
              <div className="space-y-3">
                {weakTopics.map((topic, i) => {
                  const tagInfo = TAG_LABELS[topic.tag as keyof typeof TAG_LABELS];
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-lg">{tagInfo?.emoji || '📋'}</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-muted">{tagInfo?.label || topic.tag}</span>
                          <span className="text-xs font-medium text-red-500">{topic.avgScore}%</span>
                        </div>
                        <div className="h-1.5 bg-tan/30 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${topic.avgScore < 50 ? 'bg-red-400' :
                              topic.avgScore < 70 ? 'bg-amber-400' : 'bg-green-400'
                              }`}
                            style={{ width: `${topic.avgScore}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <Link
                  href="/library"
                  className="block text-center text-xs text-amber-600 hover:text-amber-700 font-medium mt-2"
                >
                  Practice these topics →
                </Link>
              </div>
            ) : (
              <div className="relative h-36">
                {/* Ghost topic list */}
                <div className="space-y-3 opacity-40">
                  {[
                    { emoji: '📊', label: 'Market Sizing', width: '45%' },
                    { emoji: '💡', label: 'Profitability', width: '62%' },
                    { emoji: '📈', label: 'Growth Strategy', width: '38%' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-lg opacity-50">{item.emoji}</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm text-muted/60">{item.label}</span>
                          <span className="text-xs text-muted/40">--</span>
                        </div>
                        <div className="h-1.5 bg-tan/30 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-tan/50"
                            style={{ width: item.width }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Overlay message */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/80 px-4 py-2 rounded-lg shadow-sm">
                    <p className="text-sm text-muted text-center">Complete cases to see recommendations</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Sessions - only show if there's data */}
        {recentSessions.length > 0 && (
          <div className="card-container p-4 mb-6">
            <h3 className="font-retro text-xs gold-text mb-3">📋 Recent Sessions</h3>
            <div className="space-y-2">
              {recentSessions.slice(0, 3).map((session, i) => (
                <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-tan/30 last:border-0">
                  <div>
                    <span className="text-muted">{session.case_title}</span>
                    {session.created_at && (
                      <span className="text-xs text-muted ml-2">
                        {new Date(session.created_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {session.elo_change !== undefined && (
                      <span className={`text-sm font-medium ${session.elo_change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {session.elo_change >= 0 ? '+' : ''}{session.elo_change}
                      </span>
                    )}
                    <span className="font-medium gold-text">{session.total_score} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Heatmap - Always Visible */}
        <ActivityHeatmap data={activityData} className="mb-6" />

        {/* Streak Stats - Compact */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="card-container p-3 flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <div>
              <p className="font-retro text-sm gold-text">{stats.currentStreak}</p>
              <p className="text-xs text-muted">Current Streak</p>
            </div>
          </div>
          <div className="card-container p-3 flex items-center gap-3">
            <span className="text-2xl">🏆</span>
            <div>
              <p className="font-retro text-sm gold-text">{stats.longestStreak}</p>
              <p className="text-xs text-muted">Best Streak</p>
            </div>
          </div>
          <div className="card-container p-3 flex items-center gap-3">
            <span className="text-2xl">📚</span>
            <div>
              <p className="font-retro text-sm gold-text">{stats.casesCompleted}</p>
              <p className="text-xs text-muted">Cases Done</p>
            </div>
          </div>
        </div>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/library" className="retro-btn retro-btn-secondary text-center text-sm">
            📚 Browse Library
          </Link>
          <Link href="/scores" className="retro-btn retro-btn-secondary text-center text-sm">
            🏆 Leaderboard
          </Link>
        </div>
      </div>
    </main>
  );
}
