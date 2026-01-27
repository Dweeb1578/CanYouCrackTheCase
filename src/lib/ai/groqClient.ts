const GROQ_API_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

interface EvaluationResult {
    logicScore: number; // 0-100
    feedback: string;
    keyPointsHit: string[];
    keyPointsMissed: string[];
}

interface CaseKeywords {
    required: string[];
    bonus: string[];
}

export async function evaluateResponse(
    userTranscript: string,
    casePrompt: string,
    caseKeywords: CaseKeywords
): Promise<EvaluationResult> {
    if (!GROQ_API_KEY) {
        // Fallback to basic keyword matching if no API key
        return basicEvaluation(userTranscript, caseKeywords);
    }

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama3-8b-8192',
                messages: [
                    {
                        role: 'system',
                        content: `You are a strict consulting case interview evaluator. Analyze the candidate's response and provide a score from 0-100 based on:
1. Structure and framework usage
2. Key insights and analysis
3. Logical reasoning
4. Actionable recommendations

Respond ONLY in this exact JSON format:
{
  "logicScore": <number 0-100>,
  "feedback": "<brief feedback in 1-2 sentences>",
  "keyPointsHit": ["<point1>", "<point2>"],
  "keyPointsMissed": ["<point1>", "<point2>"]
}`
                    },
                    {
                        role: 'user',
                        content: `CASE PROMPT: ${casePrompt}

EXPECTED KEY POINTS: ${caseKeywords.required.join(', ')}
BONUS POINTS: ${caseKeywords.bonus.join(', ')}

CANDIDATE'S RESPONSE: ${userTranscript}

Evaluate this response:`
                    }
                ],
                temperature: 0.3,
                max_tokens: 500,
            }),
        });

        if (!response.ok) {
            throw new Error('Groq API request failed');
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content || '';

        // Parse JSON from response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        throw new Error('Invalid response format');
    } catch (error) {
        console.error('Groq evaluation failed:', error);
        return basicEvaluation(userTranscript, caseKeywords);
    }
}

function basicEvaluation(transcript: string, keywords: CaseKeywords): EvaluationResult {
    const lowerTranscript = transcript.toLowerCase();

    const requiredHits = keywords.required.filter(kw =>
        lowerTranscript.includes(kw.toLowerCase())
    );

    const bonusHits = keywords.bonus.filter(kw =>
        lowerTranscript.includes(kw.toLowerCase())
    );

    const requiredMissed = keywords.required.filter(kw =>
        !lowerTranscript.includes(kw.toLowerCase())
    );

    const requiredScore = (requiredHits.length / keywords.required.length) * 70;
    const bonusScore = (bonusHits.length / keywords.bonus.length) * 30;
    const logicScore = Math.round(requiredScore + bonusScore);

    return {
        logicScore,
        feedback: logicScore >= 70
            ? 'Solid analysis with good coverage of key points.'
            : logicScore >= 40
                ? 'Decent attempt but missing some critical elements.'
                : 'Need to focus on structured frameworks and key insights.',
        keyPointsHit: [...requiredHits, ...bonusHits],
        keyPointsMissed: requiredMissed,
    };
}

// Filler word detection
export function detectFillerWords(text: string): string[] {
    const fillerPatterns = [
        /\bum+\b/gi,
        /\buh+\b/gi,
        /\blike\b/gi,
        /\byou know\b/gi,
        /\bbasically\b/gi,
        /\bactually\b/gi,
        /\bso+\b/gi,
        /\bi mean\b/gi,
        /\bkind of\b/gi,
        /\bsort of\b/gi,
    ];

    const fillers: string[] = [];

    for (const pattern of fillerPatterns) {
        const matches = text.match(pattern);
        if (matches) {
            fillers.push(...matches);
        }
    }

    return fillers;
}
