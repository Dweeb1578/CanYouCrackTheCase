// Case prompts with full metadata

export type CaseTag =
    | 'market-entry'
    | 'profitability'
    | 'growth-strategy'
    | 'pricing'
    | 'operations'
    | 'gtm'
    | 'product-launch'
    | 'merger-acquisition'
    | 'cost-reduction'
    | 'market-sizing'
    | 'competitive-analysis'
    | 'digital-transformation';

export type CaseDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface CasePrompt {
    id: string;
    title: string;
    difficulty: CaseDifficulty;
    prompt: string;
    prepTime: number; // seconds
    keywords: {
        required: string[];
        bonus: string[];
    };
    // Metadata
    casebook: string;
    year: number;
    tags: CaseTag[];
    industry: string;
}

export const TAG_LABELS: Record<CaseTag, { label: string; emoji: string; color: string }> = {
    'market-entry': { label: 'Market Entry', emoji: '🚀', color: 'bg-blue-100 text-blue-700' },
    'profitability': { label: 'Profitability', emoji: '💰', color: 'bg-green-100 text-green-700' },
    'growth-strategy': { label: 'Growth Strategy', emoji: '📈', color: 'bg-purple-100 text-purple-700' },
    'pricing': { label: 'Pricing', emoji: '🏷️', color: 'bg-orange-100 text-orange-700' },
    'operations': { label: 'Operations', emoji: '⚙️', color: 'bg-gray-100 text-gray-700' },
    'gtm': { label: 'Go-to-Market', emoji: '🎯', color: 'bg-pink-100 text-pink-700' },
    'product-launch': { label: 'Product Launch', emoji: '🆕', color: 'bg-indigo-100 text-indigo-700' },
    'merger-acquisition': { label: 'M&A', emoji: '🤝', color: 'bg-yellow-100 text-yellow-700' },
    'cost-reduction': { label: 'Cost Reduction', emoji: '✂️', color: 'bg-red-100 text-red-700' },
    'market-sizing': { label: 'Market Sizing', emoji: '📊', color: 'bg-teal-100 text-teal-700' },
    'competitive-analysis': { label: 'Competitive', emoji: '🏆', color: 'bg-amber-100 text-amber-700' },
    'digital-transformation': { label: 'Digital', emoji: '💻', color: 'bg-cyan-100 text-cyan-700' },
};

export const CASEBOOKS = [
    'McKinsey Case Book',
    'BCG Case Collection',
    'Bain Interview Prep',
    'Wharton Casebook',
    'Kellogg Case Guide',
    'Harvard Business School',
    'LBS Case Series',
    'Original Cases',
];

export const CASE_PROMPTS: CasePrompt[] = [
    {
        id: 'market-entry-1',
        title: 'Coffee Chain Expansion',
        difficulty: 'EASY',
        prompt: `Your client is a premium coffee chain based in Seattle with 50 locations. They're considering expanding into the Japanese market. The CEO wants to know: Should they enter Japan, and if so, how?`,
        prepTime: 90,
        keywords: {
            required: ['market size', 'competition', 'barriers to entry', 'consumer preferences'],
            bonus: ['franchise', 'localization', 'supply chain', 'brand positioning', 'Starbucks'],
        },
        casebook: 'McKinsey Case Book',
        year: 2023,
        tags: ['market-entry', 'growth-strategy'],
        industry: 'Food & Beverage',
    },
    {
        id: 'profitability-1',
        title: 'Airline Profit Decline',
        difficulty: 'MEDIUM',
        prompt: `A major US airline has seen its profits decline by 25% over the past two years. Revenue has remained flat. The CEO has hired you to diagnose the problem and recommend solutions.`,
        prepTime: 120,
        keywords: {
            required: ['revenue', 'costs', 'fixed costs', 'variable costs', 'load factor'],
            bonus: ['fuel costs', 'labor', 'ancillary revenue', 'route optimization', 'fleet'],
        },
        casebook: 'BCG Case Collection',
        year: 2024,
        tags: ['profitability', 'cost-reduction', 'operations'],
        industry: 'Aviation',
    },
    {
        id: 'growth-strategy-1',
        title: 'Streaming Service Growth',
        difficulty: 'MEDIUM',
        prompt: `A streaming platform with 10 million subscribers has seen subscriber growth slow from 30% to 5% year-over-year. They want to reignite growth. What would you recommend?`,
        prepTime: 120,
        keywords: {
            required: ['content', 'pricing', 'churn', 'acquisition', 'retention'],
            bonus: ['original content', 'bundling', 'international expansion', 'partnerships', 'advertising tier'],
        },
        casebook: 'Wharton Casebook',
        year: 2024,
        tags: ['growth-strategy', 'pricing', 'competitive-analysis'],
        industry: 'Media & Entertainment',
    },
    {
        id: 'ma-1',
        title: 'Tech Acquisition',
        difficulty: 'HARD',
        prompt: `A Fortune 500 tech company is considering acquiring a promising AI startup valued at $2 billion. The startup has no revenue but has developed breakthrough natural language processing technology. Should they acquire?`,
        prepTime: 150,
        keywords: {
            required: ['synergies', 'valuation', 'integration', 'strategic fit', 'technology'],
            bonus: ['due diligence', 'talent retention', 'competitive advantage', 'build vs buy', 'cultural fit'],
        },
        casebook: 'Harvard Business School',
        year: 2024,
        tags: ['merger-acquisition', 'digital-transformation'],
        industry: 'Technology',
    },
    {
        id: 'operations-1',
        title: 'Hospital Wait Times',
        difficulty: 'EASY',
        prompt: `A hospital network is experiencing patient complaints about long emergency room wait times, averaging 4 hours. The CEO wants to reduce wait times to under 2 hours without increasing costs significantly.`,
        prepTime: 90,
        keywords: {
            required: ['bottleneck', 'capacity', 'process', 'triage', 'staffing'],
            bonus: ['lean', 'technology', 'patient flow', 'peak hours', 'urgent care'],
        },
        casebook: 'Bain Interview Prep',
        year: 2023,
        tags: ['operations', 'cost-reduction'],
        industry: 'Healthcare',
    },
    {
        id: 'gtm-1',
        title: 'Electric Vehicle Launch',
        difficulty: 'HARD',
        prompt: `A traditional automotive manufacturer is launching its first electric vehicle in the US market. How should they structure their go-to-market strategy to compete with Tesla and other EV makers?`,
        prepTime: 150,
        keywords: {
            required: ['target segment', 'pricing', 'distribution', 'marketing', 'positioning'],
            bonus: ['charging infrastructure', 'dealership network', 'direct sales', 'incentives', 'brand perception'],
        },
        casebook: 'Kellogg Case Guide',
        year: 2024,
        tags: ['gtm', 'product-launch', 'competitive-analysis'],
        industry: 'Automotive',
    },
    {
        id: 'pricing-1',
        title: 'SaaS Pricing Strategy',
        difficulty: 'MEDIUM',
        prompt: `A B2B SaaS company selling project management software is struggling with pricing. They currently charge $10/user/month but are seeing high churn among small businesses and low adoption among enterprises. How should they restructure their pricing?`,
        prepTime: 120,
        keywords: {
            required: ['value-based pricing', 'tiering', 'segmentation', 'willingness to pay', 'features'],
            bonus: ['freemium', 'enterprise sales', 'annual contracts', 'usage-based', 'bundling'],
        },
        casebook: 'LBS Case Series',
        year: 2023,
        tags: ['pricing', 'growth-strategy'],
        industry: 'Technology',
    },
    {
        id: 'market-sizing-1',
        title: 'Pet Food Market Size',
        difficulty: 'EASY',
        prompt: `Your client, a pet food company, wants to understand the size of the premium pet food market in the United States. Estimate the market size and identify key trends.`,
        prepTime: 90,
        keywords: {
            required: ['households', 'pet ownership', 'spending per pet', 'premium segment'],
            bonus: ['humanization trend', 'online sales', 'subscription services', 'organic/natural'],
        },
        casebook: 'Original Cases',
        year: 2024,
        tags: ['market-sizing', 'market-entry'],
        industry: 'Consumer Goods',
    },
    {
        id: 'digital-1',
        title: 'Bank Digital Transformation',
        difficulty: 'HARD',
        prompt: `A regional bank with 200 branches is losing market share to digital-first neobanks. The CEO wants a digital transformation strategy. What would you recommend?`,
        prepTime: 150,
        keywords: {
            required: ['mobile banking', 'customer experience', 'legacy systems', 'branch network', 'digital adoption'],
            bonus: ['API banking', 'cloud migration', 'talent', 'partnerships', 'cost savings'],
        },
        casebook: 'McKinsey Case Book',
        year: 2024,
        tags: ['digital-transformation', 'growth-strategy', 'operations'],
        industry: 'Financial Services',
    },
    {
        id: 'product-launch-1',
        title: 'Smart Home Device Launch',
        difficulty: 'MEDIUM',
        prompt: `A consumer electronics company is planning to launch a new smart home security system. The market is crowded with players like Ring, Nest, and SimpliSafe. How should they approach this launch?`,
        prepTime: 120,
        keywords: {
            required: ['differentiation', 'target customer', 'pricing', 'distribution channels', 'marketing'],
            bonus: ['ecosystem integration', 'subscription model', 'installation', 'privacy concerns', 'partnerships'],
        },
        casebook: 'Wharton Casebook',
        year: 2023,
        tags: ['product-launch', 'gtm', 'competitive-analysis'],
        industry: 'Consumer Electronics',
    },
];

export function getRandomCase(): CasePrompt {
    return CASE_PROMPTS[Math.floor(Math.random() * CASE_PROMPTS.length)];
}

export function getCaseById(id: string): CasePrompt | undefined {
    return CASE_PROMPTS.find(c => c.id === id);
}

export function getCasesByTag(tag: CaseTag): CasePrompt[] {
    return CASE_PROMPTS.filter(c => c.tags.includes(tag));
}

export function getCasesByCasebook(casebook: string): CasePrompt[] {
    return CASE_PROMPTS.filter(c => c.casebook === casebook);
}

export function getCasesByYear(year: number): CasePrompt[] {
    return CASE_PROMPTS.filter(c => c.year === year);
}

export function getAllTags(): CaseTag[] {
    const tags = new Set<CaseTag>();
    CASE_PROMPTS.forEach(c => c.tags.forEach(t => tags.add(t)));
    return Array.from(tags);
}

export function getAllYears(): number[] {
    const years = new Set<number>();
    CASE_PROMPTS.forEach(c => years.add(c.year));
    return Array.from(years).sort((a, b) => b - a);
}

export function getAllCasebooks(): string[] {
    const casebooks = new Set<string>();
    CASE_PROMPTS.forEach(c => casebooks.add(c.casebook));
    return Array.from(casebooks);
}

export function getAllIndustries(): string[] {
    const industries = new Set<string>();
    CASE_PROMPTS.forEach(c => industries.add(c.industry));
    return Array.from(industries);
}
