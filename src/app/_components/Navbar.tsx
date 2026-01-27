'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth/AuthContext';
import { useTheme } from '@/lib/ThemeContext';

const NAV_LINKS = [
    { href: '/', label: 'Dashboard', emoji: '📊' },
    { href: '/library', label: 'Library', emoji: '📚' },
    { href: '/scores', label: 'Leaderboard', emoji: '🏆' },
];

export function Navbar() {
    const pathname = usePathname();
    const { user, isLoading, signInWithGoogle, isConfigured } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const avatarUrl = user?.user_metadata?.avatar_url;

    return (
        <nav className="sticky top-0 z-50 border-b-2 transition-colors duration-300"
            style={{
                backgroundColor: 'var(--navbar-bg)',
                borderBottomColor: 'var(--navbar-border)'
            }}
        >
            <div className="w-full px-6 md:px-12 py-3">
                <div className="flex items-center justify-between">
                    {/* Left Section: Logo + Navigation Links */}
                    <div className="flex items-center gap-8">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                            <img
                                src="/logo.png"
                                alt="Cracked.Inc"
                                className="h-10 w-auto"
                            />
                        </Link>

                        {/* Navigation Links - Desktop */}
                        <div className="hidden md:flex items-center gap-6">
                            {NAV_LINKS.map((link) => {
                                const isActive = pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="text-sm font-medium transition-colors hover:text-[var(--accent-gold)]"
                                        style={{
                                            color: isActive ? 'var(--accent-gold)' : 'var(--nav-text)',
                                            borderBottom: isActive ? '2px solid var(--accent-gold)' : '2px solid transparent',
                                            paddingBottom: '2px'
                                        }}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Section: Mobile Nav + Theme Toggle + Profile */}
                    <div className="flex items-center gap-4">
                        {/* Mobile Nav Toggle (Visible on Mobile) */}
                        <div className="flex md:hidden items-center gap-2">
                            {NAV_LINKS.map((link) => {
                                const isActive = pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="text-lg p-1.5 rounded transition-all"
                                        style={{
                                            backgroundColor: isActive ? 'var(--nav-active-bg)' : 'transparent',
                                            color: isActive ? 'var(--nav-active-text)' : 'var(--nav-text)',
                                        }}
                                        title={link.label}
                                    >
                                        {link.emoji}
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-lg transition-all hover:scale-105"
                            style={{
                                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                                color: 'var(--nav-text)'
                            }}
                            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        >
                            {theme === 'dark' ? '☀️' : '🌙'}
                        </button>

                        {/* Profile Section */}
                        {isLoading ? (
                            <div className="w-9 h-9 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent-gold)', opacity: 0.3 }} />
                        ) : user ? (
                            <Link
                                href="/profile"
                                className="flex items-center hover:opacity-90 transition-opacity"
                                title="Profile Settings"
                            >
                                {avatarUrl ? (
                                    <img
                                        src={avatarUrl}
                                        alt="Profile"
                                        className="w-9 h-9 rounded-full border-2 object-cover"
                                        style={{ borderColor: 'var(--accent-gold)' }}
                                    />
                                ) : (
                                    <div
                                        className="w-9 h-9 rounded-full border-2 flex items-center justify-center text-base"
                                        style={{
                                            borderColor: 'var(--accent-gold)',
                                            backgroundColor: 'rgba(201, 162, 39, 0.2)'
                                        }}
                                    >
                                        👤
                                    </div>
                                )}
                            </Link>
                        ) : (
                            <button
                                onClick={signInWithGoogle}
                                className="text-xs px-4 py-2 rounded font-semibold transition-all shadow-sm opacity-90 hover:opacity-100"
                                style={{
                                    backgroundColor: 'var(--nav-active-bg)',
                                    color: 'var(--nav-active-text)',
                                    cursor: 'pointer'
                                }}
                            >
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
