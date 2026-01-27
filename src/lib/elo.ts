// ELO Rating System for Case Interview Practice
// Starting ELO: 1000, K-factor: 32

export const INITIAL_ELO = 1000;
const K_FACTOR = 32;

export interface EloResult {
    newElo: number;
    change: number;
}

// Case difficulty ratings (expected performance baseline)
export const DIFFICULTY_ELO: Record<string, number> = {
    'EASY': 800,
    'MEDIUM': 1000,
    'HARD': 1200,
};

// Calculate expected score based on ELO difference
function expectedScore(playerElo: number, opponentElo: number): number {
    return 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
}

// Calculate new ELO after a game
export function calculateNewElo(
    currentElo: number,
    caseDifficulty: string,
    scorePercentage: number // 0-100
): EloResult {
    const caseElo = DIFFICULTY_ELO[caseDifficulty] || 1000;
    const expected = expectedScore(currentElo, caseElo);

    // Convert score percentage to actual score (0-1)
    // Score >= 70% = win, 40-69% = draw, < 40% = loss
    let actualScore: number;
    if (scorePercentage >= 70) {
        actualScore = 1; // Win
    } else if (scorePercentage >= 40) {
        actualScore = 0.5; // Draw
    } else {
        actualScore = 0; // Loss
    }

    const change = Math.round(K_FACTOR * (actualScore - expected));
    const newElo = Math.max(100, currentElo + change); // Minimum ELO of 100

    return { newElo, change };
}

// Get rank title based on ELO
export function getRankTitle(elo: number): { title: string; emoji: string; color: string } {
    if (elo >= 2000) return { title: 'Partner', emoji: '👔', color: 'text-purple-500' };
    if (elo >= 1800) return { title: 'Principal', emoji: '⭐', color: 'text-yellow-500' };
    if (elo >= 1600) return { title: 'Senior Consultant', emoji: '🎯', color: 'text-blue-500' };
    if (elo >= 1400) return { title: 'Consultant', emoji: '📊', color: 'gold-text' };
    if (elo >= 1200) return { title: 'Associate', emoji: '📈', color: 'text-green-500' };
    if (elo >= 1000) return { title: 'Analyst', emoji: '📋', color: 'text-muted' };
    if (elo >= 800) return { title: 'Intern', emoji: '📝', color: 'text-muted' };
    return { title: 'Trainee', emoji: '🎓', color: 'text-muted' };
}

// Calculate streak bonus
export function getStreakBonus(streak: number): number {
    if (streak >= 7) return 10;
    if (streak >= 5) return 5;
    if (streak >= 3) return 2;
    return 0;
}

// Rank thresholds
export const RANK_THRESHOLDS = [
    { elo: 2000, title: 'Partner', emoji: '👔' },
    { elo: 1800, title: 'Principal', emoji: '⭐' },
    { elo: 1600, title: 'Senior Consultant', emoji: '🎯' },
    { elo: 1400, title: 'Consultant', emoji: '📊' },
    { elo: 1200, title: 'Associate', emoji: '📈' },
    { elo: 1000, title: 'Analyst', emoji: '📋' },
    { elo: 800, title: 'Intern', emoji: '📝' },
    { elo: 0, title: 'Trainee', emoji: '🎓' },
];

// Get next rank info
export function getNextRank(currentElo: number): { nextRank: string; eloNeeded: number; progress: number } | null {
    // Find the next rank to achieve (first threshold above current ELO)
    // RANK_THRESHOLDS is sorted descending, so reverse to find immediate next
    for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
        if (currentElo < RANK_THRESHOLDS[i].elo) {
            const nextThreshold = RANK_THRESHOLDS[i].elo;
            const prevThreshold = i < RANK_THRESHOLDS.length - 1 ? RANK_THRESHOLDS[i + 1].elo : 0;
            const eloNeeded = nextThreshold - currentElo;
            const progress = ((currentElo - prevThreshold) / (nextThreshold - prevThreshold)) * 100;
            return {
                nextRank: RANK_THRESHOLDS[i].title,
                eloNeeded,
                progress: Math.max(0, Math.min(100, progress)),
            };
        }
    }
    return null; // Already at max rank
}

