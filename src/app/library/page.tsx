'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/lib/auth/AuthContext';
import {
    CASE_PROMPTS,
    CasePrompt,
    CaseTag,
    CaseDifficulty,
    TAG_LABELS,
    getAllTags,
    getAllCasebooks,
    getAllYears,
    getAllIndustries,
} from '@/lib/cases';
import { getUserSessions, getCaseLeaderboard } from '@/lib/supabase/database';

export default function LibraryPage() {
    const { user, isConfigured } = useAuth();
    const [completedCases, setCompletedCases] = useState<Set<string>>(new Set());
    const [expandedCase, setExpandedCase] = useState<string | null>(null);
    const [caseLeaderboard, setCaseLeaderboard] = useState<Array<{
        display_name?: string;
        total_score: number;
    }>>([]);
    const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

    // Filters
    const [selectedTags, setSelectedTags] = useState<CaseTag[]>([]);
    const [selectedDifficulty, setSelectedDifficulty] = useState<CaseDifficulty | null>(null);
    const [selectedCasebook, setSelectedCasebook] = useState<string | null>(null);
    const [selectedYear, setSelectedYear] = useState<number | null>(null);
    const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Get all filter options
    const allTags = getAllTags();
    const allCasebooks = getAllCasebooks();
    const allYears = getAllYears();
    const allIndustries = getAllIndustries();

    useEffect(() => {
        async function loadUserData() {
            if (user && isConfigured) {
                const sessions = await getUserSessions(user.id, 100);
                const caseIds = new Set(sessions.map(s => s.case_id));
                setCompletedCases(caseIds);
            }
        }
        loadUserData();
    }, [user, isConfigured]);

    useEffect(() => {
        async function loadCaseLeaderboard() {
            if (expandedCase && isConfigured) {
                setLoadingLeaderboard(true);
                const leaderboard = await getCaseLeaderboard(expandedCase, 5);
                setCaseLeaderboard(leaderboard.map(s => ({
                    display_name: (s.user_profile as unknown as { display_name?: string })?.display_name || 'Anonymous',
                    total_score: s.total_score,
                })));
                setLoadingLeaderboard(false);
            }
        }
        loadCaseLeaderboard();
    }, [expandedCase, isConfigured]);

    // Filter cases
    const filteredCases = useMemo(() => {
        return CASE_PROMPTS.filter(c => {
            // Search query
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const matchesSearch =
                    c.title.toLowerCase().includes(query) ||
                    c.prompt.toLowerCase().includes(query) ||
                    c.industry.toLowerCase().includes(query) ||
                    c.casebook.toLowerCase().includes(query);
                if (!matchesSearch) return false;
            }

            // Tags filter (OR logic - case must have at least one selected tag)
            if (selectedTags.length > 0) {
                const hasTag = selectedTags.some(tag => c.tags.includes(tag));
                if (!hasTag) return false;
            }

            // Difficulty filter
            if (selectedDifficulty && c.difficulty !== selectedDifficulty) return false;

            // Casebook filter
            if (selectedCasebook && c.casebook !== selectedCasebook) return false;

            // Year filter
            if (selectedYear && c.year !== selectedYear) return false;

            // Industry filter
            if (selectedIndustry && c.industry !== selectedIndustry) return false;

            return true;
        });
    }, [searchQuery, selectedTags, selectedDifficulty, selectedCasebook, selectedYear, selectedIndustry]);

    const toggleTag = (tag: CaseTag) => {
        setSelectedTags(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        );
    };

    const clearAllFilters = () => {
        setSelectedTags([]);
        setSelectedDifficulty(null);
        setSelectedCasebook(null);
        setSelectedYear(null);
        setSelectedIndustry(null);
        setSearchQuery('');
    };

    const activeFiltersCount =
        selectedTags.length +
        (selectedDifficulty ? 1 : 0) +
        (selectedCasebook ? 1 : 0) +
        (selectedYear ? 1 : 0) +
        (selectedIndustry ? 1 : 0);

    const expandedCaseData = expandedCase ? CASE_PROMPTS.find(c => c.id === expandedCase) : null;

    return (
        <main className="min-h-screen p-4 md:p-8 bg-cream">
            <div className="paper-overlay" />

            <div className="max-w-7xl mx-auto">

                {/* Search Bar */}
                <div className="card-container p-4 mb-4">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search cases by title, industry, or content..."
                            className="flex-1 text-[10px] bg-warm border-2 border-tan rounded px-3 py-2 focus:border-gold outline-none"
                        />
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`text-[10px] px-3 py-2 rounded border-2 transition-all ${showFilters || activeFiltersCount > 0
                                ? 'border-gold bg-gold/10 gold-text'
                                : 'border-tan text-muted hover:border-gold'
                                }`}
                        >
                            🔍 Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                        </button>
                    </div>
                </div>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="card-container p-4 mb-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xs gold-text">Filter Cases</h3>
                            {activeFiltersCount > 0 && (
                                <button
                                    onClick={clearAllFilters}
                                    className="text-[10px] text-danger hover:underline"
                                >
                                    Clear All
                                </button>
                            )}
                        </div>

                        {/* Difficulty */}
                        <div className="mb-4">
                            <p className="text-[10px] text-muted mb-2">Difficulty</p>
                            <div className="flex flex-wrap gap-2">
                                {(['EASY', 'MEDIUM', 'HARD'] as CaseDifficulty[]).map(diff => (
                                    <button
                                        key={diff}
                                        onClick={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
                                        className={`text-[10px] px-3 py-1 rounded border-2 transition-all ${selectedDifficulty === diff
                                            ? 'border-gold bg-gold/10 gold-text'
                                            : 'border-tan text-muted hover:border-gold'
                                            }`}
                                    >
                                        {diff}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tags */}
                        <div className="mb-4">
                            <p className="text-[10px] text-muted mb-2">Tags</p>
                            <div className="flex flex-wrap gap-2">
                                {allTags.map(tag => {
                                    const tagInfo = TAG_LABELS[tag];
                                    return (
                                        <button
                                            key={tag}
                                            onClick={() => toggleTag(tag)}
                                            className={`text-[8px] px-2 py-1 rounded transition-all ${selectedTags.includes(tag)
                                                ? tagInfo.color + ' border-2 border-current'
                                                : 'bg-tan/30 text-muted hover:bg-tan/50'
                                                }`}
                                        >
                                            {tagInfo.emoji} {tagInfo.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Casebook & Year Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Casebook */}
                            <div>
                                <p className="text-[10px] text-muted mb-2">Casebook</p>
                                <select
                                    value={selectedCasebook || ''}
                                    onChange={(e) => setSelectedCasebook(e.target.value || null)}
                                    className="w-full text-[10px] bg-warm border-2 border-tan rounded px-2 py-1 focus:border-gold outline-none"
                                >
                                    <option value="">All Casebooks</option>
                                    {allCasebooks.map(cb => (
                                        <option key={cb} value={cb}>{cb}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Year */}
                            <div>
                                <p className="text-[10px] text-muted mb-2">Year</p>
                                <select
                                    value={selectedYear || ''}
                                    onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : null)}
                                    className="w-full text-[10px] bg-warm border-2 border-tan rounded px-2 py-1 focus:border-gold outline-none"
                                >
                                    <option value="">All Years</option>
                                    {allYears.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Industry */}
                            <div>
                                <p className="text-[10px] text-muted mb-2">Industry</p>
                                <select
                                    value={selectedIndustry || ''}
                                    onChange={(e) => setSelectedIndustry(e.target.value || null)}
                                    className="w-full text-[10px] bg-warm border-2 border-tan rounded px-2 py-1 focus:border-gold outline-none"
                                >
                                    <option value="">All Industries</option>
                                    {allIndustries.map(ind => (
                                        <option key={ind} value={ind}>{ind}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Results Count */}
                <div className="flex justify-between items-center mb-4">
                    <p className="text-[10px] text-muted">
                        Showing {filteredCases.length} of {CASE_PROMPTS.length} cases
                    </p>
                    <Link href="/arcade" className="text-[10px] text-gold hover:underline">
                        🎲 Random Case
                    </Link>
                </div>

                {/* Case Grid */}
                <div className="grid gap-4 mb-6">
                    {filteredCases.map((caseItem) => {
                        const isCompleted = completedCases.has(caseItem.id);
                        const isExpanded = expandedCase === caseItem.id;

                        return (
                            <div key={caseItem.id}>
                                <button
                                    onClick={() => setExpandedCase(isExpanded ? null : caseItem.id)}
                                    className={`card-container p-4 w-full text-left transition-all ${isExpanded ? 'border-gold' : 'hover:border-gold/50'
                                        }`}
                                >
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            {/* Title Row */}
                                            <div className="flex items-center gap-2 mb-1">
                                                {isCompleted && <span className="text-success text-sm">✓</span>}
                                                <h3 className="text-xs gold-text">{caseItem.title}</h3>
                                            </div>

                                            {/* Prompt Preview */}
                                            <p className="text-[10px] text-muted line-clamp-2 mb-2">
                                                {caseItem.prompt.slice(0, 100)}...
                                            </p>

                                            {/* Tags */}
                                            <div className="flex flex-wrap gap-1">
                                                {caseItem.tags.map(tag => {
                                                    const tagInfo = TAG_LABELS[tag];
                                                    return (
                                                        <span
                                                            key={tag}
                                                            className={`text-[8px] px-2 py-0.5 rounded ${tagInfo.color}`}
                                                        >
                                                            {tagInfo.emoji} {tagInfo.label}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Right Side Info */}
                                        <div className="text-right shrink-0">
                                            <span className={`text-[8px] px-2 py-1 rounded ${caseItem.difficulty === 'EASY' ? 'bg-green-100 text-green-700' :
                                                caseItem.difficulty === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                {caseItem.difficulty}
                                            </span>
                                            <p className="text-[8px] text-muted mt-1">{caseItem.industry}</p>
                                            <p className="text-[8px] text-muted">{caseItem.casebook}</p>
                                            <p className="text-[8px] text-muted">{caseItem.year}</p>
                                        </div>
                                    </div>
                                </button>

                                {/* Expanded Case Details */}
                                {isExpanded && expandedCaseData && (
                                    <div className="card-container p-4 mt-2 border-gold bg-warm">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            {/* Case Info */}
                                            <div>
                                                <h4 className="text-[10px] gold-text mb-2">📋 Case Details</h4>

                                                <div className="text-[9px] text-muted space-y-1">
                                                    <p>⏱️ Prep Time: {expandedCaseData.prepTime}s</p>
                                                    <p>📁 Source: {expandedCaseData.casebook} ({expandedCaseData.year})</p>
                                                    <p>🏢 Industry: {expandedCaseData.industry}</p>
                                                    <p>🎯 Key Topics: {expandedCaseData.keywords.required.join(', ')}</p>
                                                </div>
                                            </div>

                                            {/* Right Side: Leaderboard + Start Button */}
                                            <div className="flex flex-col">
                                                <h4 className="text-[10px] gold-text mb-2">🏆 Top Scores</h4>
                                                {loadingLeaderboard ? (
                                                    <p className="text-[10px] text-muted">Loading...</p>
                                                ) : caseLeaderboard.length > 0 ? (
                                                    <div className="space-y-1 mb-4">
                                                        {caseLeaderboard.map((entry, i) => (
                                                            <div key={i} className="flex justify-between items-center text-[10px] py-1">
                                                                <span className="text-muted">
                                                                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} {entry.display_name}
                                                                </span>
                                                                <span className="gold-text">{entry.total_score}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-[10px] text-muted mb-4">No scores yet. Be the first!</p>
                                                )}

                                                <Link
                                                    href={`/arcade?case=${expandedCaseData.id}`}
                                                    className="retro-btn retro-btn-primary text-[10px] mt-auto text-center"
                                                >
                                                    Start Case →
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Empty State */}
                {filteredCases.length === 0 && (
                    <div className="card-container p-8 text-center">
                        <p className="text-muted mb-4">No cases match your filters</p>
                        <button
                            onClick={clearAllFilters}
                            className="retro-btn retro-btn-secondary text-[10px]"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}
