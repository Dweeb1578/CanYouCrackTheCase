import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export interface GameSession {
    id?: string;
    user_id: string;
    case_id: string;
    case_title: string;
    logic_score: number;
    speed_score: number;
    total_score: number;
    filler_count: number;
    silence_count: number;
    transcript: string;
    notes: string;
    elo_change?: number;
    created_at?: string;
    // Joined fields
    user_profile?: UserProfile;
}

export interface UserProfile {
    id: string;
    display_name: string;
    avatar_url: string | null;
    elo_rating: number;
    total_sessions: number;
    best_score: number;
    current_streak: number;
    longest_streak: number;
    created_at?: string;
    updated_at?: string;
}

export interface UserStats {
    totalSessions: number;
    bestScore: number;
    averageScore: number;
    eloRating: number;
    currentStreak: number;
    longestStreak: number;
    casesCompleted: number;
    totalFillers: number;
    avgLogicScore: number;
    avgSpeedScore: number;
    winRate: number;
}

export async function saveGameSession(session: Omit<GameSession, 'id' | 'created_at'>) {
    if (!isSupabaseConfigured()) return null;

    const supabase = createClient();
    const { data, error } = await supabase
        .from('game_sessions')
        .insert([session])
        .select()
        .single();

    if (error) {
        console.error('Error saving game session:', error);
        throw error;
    }

    // Update user profile stats
    await updateUserStats(session.user_id, session.total_score, session.elo_change || 0);

    return data;
}

async function updateUserStats(userId: string, score: number, eloChange: number) {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();

    // Get current profile
    const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (!profile) return;

    // Update profile
    const newElo = Math.max(100, profile.elo_rating + eloChange);
    const newBestScore = Math.max(profile.best_score, score);
    const newStreak = score >= 70 ? profile.current_streak + 1 : 0;
    const newLongestStreak = Math.max(profile.longest_streak, newStreak);

    await supabase
        .from('user_profiles')
        .update({
            elo_rating: newElo,
            total_sessions: profile.total_sessions + 1,
            best_score: newBestScore,
            current_streak: newStreak,
            longest_streak: newLongestStreak,
            updated_at: new Date().toISOString(),
        })
        .eq('id', userId);
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    if (!isSupabaseConfigured()) return null;

    const supabase = createClient();
    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) return null;
    return data;
}

export async function updateUserProfile(userId: string, updates: Partial<Pick<UserProfile, 'display_name' | 'avatar_url'>>) {
    if (!isSupabaseConfigured()) return null;

    const supabase = createClient();
    const { data, error } = await supabase
        .from('user_profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

    if (error) {
        console.error('Error updating profile:', error);
        throw error;
    }
    return data;
}

export async function getUserSessions(userId: string, limit = 10): Promise<GameSession[]> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
        .from('game_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) return [];
    return data as GameSession[];
}

export async function getUserStats(userId: string): Promise<UserStats> {
    const defaultStats: UserStats = {
        totalSessions: 0,
        bestScore: 0,
        averageScore: 0,
        eloRating: 1000,
        currentStreak: 0,
        longestStreak: 0,
        casesCompleted: 0,
        totalFillers: 0,
        avgLogicScore: 0,
        avgSpeedScore: 0,
        winRate: 0,
    };

    if (!isSupabaseConfigured()) return defaultStats;

    const supabase = createClient();

    // Get profile
    const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

    // Get all sessions for detailed stats
    const { data: sessions } = await supabase
        .from('game_sessions')
        .select('*')
        .eq('user_id', userId);

    if (!sessions || sessions.length === 0) {
        return {
            ...defaultStats,
            eloRating: profile?.elo_rating || 1000,
        };
    }

    const uniqueCases = new Set((sessions as GameSession[]).map((s: GameSession) => s.case_id));
    const wins = (sessions as GameSession[]).filter((s: GameSession) => s.total_score >= 70).length;
    const totalFillers = (sessions as GameSession[]).reduce((sum: number, s: GameSession) => sum + s.filler_count, 0);
    const avgLogic = (sessions as GameSession[]).reduce((sum: number, s: GameSession) => sum + s.logic_score, 0) / sessions.length;
    const avgSpeed = (sessions as GameSession[]).reduce((sum: number, s: GameSession) => sum + s.speed_score, 0) / sessions.length;
    const avgScore = (sessions as GameSession[]).reduce((sum: number, s: GameSession) => sum + s.total_score, 0) / sessions.length;

    return {
        totalSessions: profile?.total_sessions || sessions.length,
        bestScore: profile?.best_score || Math.max(...(sessions as GameSession[]).map((s: GameSession) => s.total_score)),
        averageScore: Math.round(avgScore),
        eloRating: profile?.elo_rating || 1000,
        currentStreak: profile?.current_streak || 0,
        longestStreak: profile?.longest_streak || 0,
        casesCompleted: uniqueCases.size,
        totalFillers,
        avgLogicScore: Math.round(avgLogic),
        avgSpeedScore: Math.round(avgSpeed),
        winRate: Math.round((wins / sessions.length) * 100),
    };
}

export async function getCaseLeaderboard(caseId: string, limit = 10): Promise<GameSession[]> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
        .from('game_sessions')
        .select(`
      *,
      user_profile:user_profiles(display_name, avatar_url)
    `)
        .eq('case_id', caseId)
        .order('total_score', { ascending: false })
        .limit(limit);

    if (error) {
        console.error('Error fetching case leaderboard:', error);
        return [];
    }

    return data as GameSession[];
}

export async function getGlobalLeaderboard(limit = 20): Promise<UserProfile[]> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('elo_rating', { ascending: false })
        .limit(limit);

    if (error) return [];
    return data as UserProfile[];
}

// Get activity data for heatmap (sessions per day)
export async function getActivityByDay(userId: string): Promise<Record<string, number>> {
    if (!isSupabaseConfigured()) return {};

    const supabase = createClient();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const { data, error } = await supabase
        .from('game_sessions')
        .select('created_at')
        .eq('user_id', userId)
        .gte('created_at', oneYearAgo.toISOString());

    if (error || !data) return {};

    // Group by date
    const activity: Record<string, number> = {};
    data.forEach((session: { created_at: string | null }) => {
        if (session.created_at) {
            const date = session.created_at.split('T')[0];
            activity[date] = (activity[date] || 0) + 1;
        }
    });

    return activity;
}

// Get weak topics based on session performance
export async function getWeakTopics(userId: string): Promise<Array<{ tag: string; avgScore: number; count: number }>> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data: sessions, error } = await supabase
        .from('game_sessions')
        .select('case_id, total_score')
        .eq('user_id', userId);

    if (error || !sessions || sessions.length === 0) return [];

    // Import cases to get tags
    const { CASE_PROMPTS } = await import('@/lib/cases');

    // Calculate average score per tag
    const tagScores: Record<string, { total: number; count: number }> = {};

    sessions.forEach((session: { case_id: string; total_score: number }) => {
        const caseData = CASE_PROMPTS.find(c => c.id === session.case_id);
        if (caseData) {
            caseData.tags.forEach(tag => {
                if (!tagScores[tag]) {
                    tagScores[tag] = { total: 0, count: 0 };
                }
                tagScores[tag].total += session.total_score;
                tagScores[tag].count += 1;
            });
        }
    });

    // Convert to array and sort by average score (ascending - weakest first)
    const result = Object.entries(tagScores)
        .map(([tag, data]) => ({
            tag,
            avgScore: Math.round(data.total / data.count),
            count: data.count,
        }))
        .sort((a, b) => a.avgScore - b.avgScore)
        .slice(0, 5); // Top 5 weak topics

    return result;
}

// Get history for a specific case
export async function getCaseHistory(userId: string, caseId: string): Promise<GameSession[]> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
        .from('game_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('case_id', caseId)
        .order('created_at', { ascending: true });

    if (error) return [];
    return data as GameSession[];
}

// Get score progression over time
export async function getScoreProgression(userId: string, limit = 20): Promise<Array<{ date: string; score: number }>> {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
        .from('game_sessions')
        .select('created_at, total_score')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
        .limit(limit);

    if (error || !data) return [];

    return data.map((s: { created_at: string | null; total_score: number }) => ({
        date: s.created_at?.split('T')[0] || '',
        score: s.total_score,
    }));
}
