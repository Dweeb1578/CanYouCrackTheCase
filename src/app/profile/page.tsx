'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import { getUserProfile, updateUserProfile, getUserStats, UserProfile, UserStats } from '@/lib/supabase/database';
import { INITIAL_ELO, getRankTitle } from '@/lib/elo';

// Default avatars for users to choose from
const DEFAULT_AVATARS = [
    '👔', '💼', '📊', '🎯', '🏆', '⭐', '🎓', '💡',
    '📈', '🔥', '💪', '🧠', '🌟', '🎮', '👨‍💼', '👩‍💼',
];

export default function ProfilePage() {
    const { user, isLoading, isConfigured, signOut } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [stats, setStats] = useState<UserStats | null>(null);
    const [displayName, setDisplayName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
    const [customAvatarUrl, setCustomAvatarUrl] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        async function loadProfile() {
            if (user && isConfigured) {
                const [userProfile, userStats] = await Promise.all([
                    getUserProfile(user.id),
                    getUserStats(user.id),
                ]);

                if (userProfile) {
                    setProfile(userProfile);
                    setDisplayName(userProfile.display_name);
                    setCustomAvatarUrl(userProfile.avatar_url || '');
                } else {
                    // Use Google profile data as fallback
                    setDisplayName(user.user_metadata?.full_name || 'Case Cracker');
                    setCustomAvatarUrl(user.user_metadata?.avatar_url || '');
                }

                if (userStats) {
                    setStats(userStats);
                }
            }
        }

        if (!isLoading) {
            loadProfile();
        }
    }, [user, isLoading, isConfigured]);

    const handleSave = async () => {
        if (!user || !displayName.trim()) return;

        setIsSaving(true);
        setMessage(null);

        try {
            const avatarUrl = selectedAvatar || customAvatarUrl || null;
            await updateUserProfile(user.id, {
                display_name: displayName.trim(),
                avatar_url: avatarUrl,
            });

            setProfile(prev => prev ? {
                ...prev,
                display_name: displayName.trim(),
                avatar_url: avatarUrl,
            } : null);

            setIsEditing(false);
            setMessage({ type: 'success', text: 'Profile updated!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update profile' });
        }

        setIsSaving(false);
    };

    if (isLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-cream">
                <p className="text-muted">Loading...</p>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="min-h-screen flex items-center justify-center p-8 bg-cream">
                <div className="card-container max-w-md p-8 text-center">
                    <h2 className="text-lg gold-text mb-4">Sign In Required</h2>
                    <p className="text-xs text-muted mb-6">
                        Please sign in to view your profile.
                    </p>
                    <Link href="/" className="retro-btn retro-btn-primary">
                        ← Back Home
                    </Link>
                </div>
            </main>
        );
    }

    const rank = getRankTitle(stats?.eloRating || INITIAL_ELO);
    const currentAvatar = selectedAvatar || customAvatarUrl || profile?.avatar_url;

    return (
        <main className="min-h-screen p-4 md:p-8 bg-cream">
            <div className="paper-overlay" />

            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <Link href="/" className="text-xs text-muted hover:text-gold">
                        ← Dashboard
                    </Link>
                    <h1 className="text-sm gold-text">👤 My Profile</h1>
                    <button onClick={signOut} className="text-[10px] text-muted hover:text-danger">
                        Sign Out
                    </button>
                </div>

                {/* Profile Card */}
                <div className="card-container p-6 mb-6">
                    <div className="flex flex-col items-center mb-6">
                        {/* Avatar Display */}
                        <div className="relative mb-4">
                            {currentAvatar?.startsWith('http') ? (
                                <img
                                    src={currentAvatar}
                                    alt="Avatar"
                                    className="w-24 h-24 rounded-full border-4 border-gold object-cover"
                                />
                            ) : (
                                <div className="w-24 h-24 rounded-full border-4 border-gold bg-warm flex items-center justify-center text-4xl">
                                    {currentAvatar || '👤'}
                                </div>
                            )}
                            {!isEditing && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="absolute bottom-0 right-0 w-8 h-8 bg-gold text-white rounded-full flex items-center justify-center text-sm hover:bg-amber"
                                >
                                    ✏️
                                </button>
                            )}
                        </div>

                        {/* Name Display/Edit */}
                        {isEditing ? (
                            <input
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="text-lg gold-text bg-warm border-2 border-tan rounded px-3 py-2 text-center w-full max-w-xs"
                                placeholder="Enter display name"
                                maxLength={30}
                            />
                        ) : (
                            <h2 className="text-lg gold-text">{profile?.display_name || displayName}</h2>
                        )}
                        <p className={`text-xs ${rank.color} mt-1`}>{rank.emoji} {rank.title}</p>
                    </div>

                    {/* Avatar Selection (Edit Mode) */}
                    {isEditing && (
                        <div className="mb-6">
                            <p className="text-[10px] text-muted mb-2 text-center">Choose an avatar:</p>
                            <div className="flex flex-wrap justify-center gap-2 mb-4">
                                {DEFAULT_AVATARS.map((emoji) => (
                                    <button
                                        key={emoji}
                                        onClick={() => {
                                            setSelectedAvatar(emoji);
                                            setCustomAvatarUrl('');
                                        }}
                                        className={`w-10 h-10 rounded-full flex items-center justify-center text-xl border-2 transition-all ${selectedAvatar === emoji
                                                ? 'border-gold bg-gold/20'
                                                : 'border-tan hover:border-gold'
                                            }`}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                            <p className="text-[8px] text-muted text-center mb-2">Or enter a custom avatar URL:</p>
                            <input
                                type="url"
                                value={customAvatarUrl}
                                onChange={(e) => {
                                    setCustomAvatarUrl(e.target.value);
                                    setSelectedAvatar(null);
                                }}
                                className="text-[10px] bg-warm border-2 border-tan rounded px-3 py-2 w-full"
                                placeholder="https://example.com/avatar.png"
                            />
                        </div>
                    )}

                    {/* Action Buttons */}
                    {isEditing ? (
                        <div className="flex justify-center gap-3">
                            <button
                                onClick={() => {
                                    setIsEditing(false);
                                    setDisplayName(profile?.display_name || '');
                                    setSelectedAvatar(null);
                                    setCustomAvatarUrl(profile?.avatar_url || '');
                                }}
                                className="retro-btn retro-btn-secondary text-[10px]"
                                disabled={isSaving}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="retro-btn retro-btn-primary text-[10px]"
                                disabled={isSaving || !displayName.trim()}
                            >
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <button
                                onClick={() => setIsEditing(true)}
                                className="retro-btn retro-btn-secondary text-[10px]"
                            >
                                Edit Profile
                            </button>
                        </div>
                    )}

                    {/* Message */}
                    {message && (
                        <p className={`text-[10px] text-center mt-3 ${message.type === 'success' ? 'text-success' : 'text-danger'
                            }`}>
                            {message.text}
                        </p>
                    )}
                </div>

                {/* Stats Summary */}
                {stats && (
                    <div className="card-container p-6">
                        <h3 className="text-xs gold-text mb-4">📊 Career Statistics</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="text-center">
                                <p className="text-xl gold-text">{stats.eloRating}</p>
                                <p className="text-[8px] text-muted">ELO Rating</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl text-amber">{stats.totalSessions}</p>
                                <p className="text-[8px] text-muted">Total Sessions</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl text-success">{stats.bestScore}</p>
                                <p className="text-[8px] text-muted">Best Score</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl gold-text">{stats.averageScore}</p>
                                <p className="text-[8px] text-muted">Avg Score</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl text-success">{stats.winRate}%</p>
                                <p className="text-[8px] text-muted">Win Rate</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl gold-text">{stats.casesCompleted}</p>
                                <p className="text-[8px] text-muted">Cases Done</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
