'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { RetroText } from '../_components/RetroText';
import { HealthBar } from '../_components/HealthBar';
import { Timer } from '../_components/Timer';
import { Notepad } from '../_components/Notepad';
import { useSpeech } from '@/lib/hooks/useSpeech';
import { useTTS } from '@/lib/hooks/useTTS';
import { detectFillerWords } from '@/lib/ai/groqClient';
import { getRandomCase, getCaseById, CasePrompt } from '@/lib/cases';
import { useAuth } from '@/lib/auth/AuthContext';
import { saveGameSession } from '@/lib/supabase/database';
import { calculateNewElo, getRankTitle, INITIAL_ELO } from '@/lib/elo';

type GamePhase = 'briefing' | 'prep' | 'pitch' | 'results';

interface GameState {
    phase: GamePhase;
    hp: number;
    currentCase: CasePrompt | null;
    notes: string;
    transcript: string;
    fillerCount: number;
    silenceCount: number;
    startTime: number;
    endTime: number;
}

const INITIAL_HP = 100;
const SILENCE_THRESHOLD = 4000;
const SILENCE_PENALTY = 5;
const FILLER_PENALTY = 2;
const MAX_SPEAKING_TIME = 45000;

function ArcadeContent() {
    const searchParams = useSearchParams();
    const caseId = searchParams.get('case');

    const { user } = useAuth();
    const [gameState, setGameState] = useState<GameState>({
        phase: 'briefing',
        hp: INITIAL_HP,
        currentCase: null,
        notes: '',
        transcript: '',
        fillerCount: 0,
        silenceCount: 0,
        startTime: 0,
        endTime: 0,
    });

    const [briefingComplete, setBriefingComplete] = useState(false);
    const [isPrepTimerRunning, setIsPrepTimerRunning] = useState(false);
    const [showOnAir, setShowOnAir] = useState(false);
    const [sessionSaved, setSessionSaved] = useState(false);
    const [eloChange, setEloChange] = useState<number | null>(null);


    const lastSpeechTime = useRef<number>(Date.now());
    const silenceInterval = useRef<NodeJS.Timeout | null>(null);
    const pitchStartTime = useRef<number>(0);
    const processedTranscriptRef = useRef<string>('');

    const { transcript, interimTranscript, isListening, isSupported, startListening, stopListening, resetTranscript } = useSpeech();
    const { speak, stop: stopTTS, isSpeaking } = useTTS();

    // Load specific case or random
    useEffect(() => {
        let selectedCase: CasePrompt | undefined;
        if (caseId) {
            selectedCase = getCaseById(caseId);
        }
        if (!selectedCase) {
            selectedCase = getRandomCase();
        }
        setGameState(prev => ({ ...prev, currentCase: selectedCase! }));
    }, [caseId]);

    useEffect(() => {
        if (gameState.phase === 'briefing' && gameState.currentCase && !isSpeaking) {
            const timer = setTimeout(() => {
                speak(gameState.currentCase!.prompt);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [gameState.phase, gameState.currentCase, speak, isSpeaking]);

    useEffect(() => {
        if (gameState.phase === 'pitch' && isListening) {
            if (transcript !== processedTranscriptRef.current || interimTranscript) {
                lastSpeechTime.current = Date.now();
            }

            silenceInterval.current = setInterval(() => {
                const silenceDuration = Date.now() - lastSpeechTime.current;

                if (silenceDuration > SILENCE_THRESHOLD) {
                    setGameState(prev => ({
                        ...prev,
                        hp: Math.max(0, prev.hp - SILENCE_PENALTY),
                        silenceCount: prev.silenceCount + 1,
                    }));
                }
            }, 1000);

            return () => {
                if (silenceInterval.current) {
                    clearInterval(silenceInterval.current);
                }
            };
        }
    }, [gameState.phase, isListening, transcript, interimTranscript]);

    useEffect(() => {
        if (gameState.phase === 'pitch' && transcript) {
            const newPortion = transcript.slice(processedTranscriptRef.current.length);

            if (newPortion) {
                const fillers = detectFillerWords(newPortion);

                if (fillers.length > 0) {
                    setGameState(prev => ({
                        ...prev,
                        hp: Math.max(0, prev.hp - (fillers.length * FILLER_PENALTY)),
                        fillerCount: prev.fillerCount + fillers.length,
                    }));
                }

                processedTranscriptRef.current = transcript;
            }
        }
    }, [transcript, gameState.phase]);

    useEffect(() => {
        if (gameState.phase === 'pitch' && pitchStartTime.current > 0) {
            const elapsed = Date.now() - pitchStartTime.current;
            if (elapsed >= MAX_SPEAKING_TIME) {
                handleEndPitch();
            }
        }
    }, [transcript, gameState.phase]);

    useEffect(() => {
        if (gameState.hp <= 0 && gameState.phase === 'pitch') {
            handleEndPitch();
        }
    }, [gameState.hp, gameState.phase]);

    // Save session and calculate ELO when results phase is reached
    useEffect(() => {
        async function saveSession() {
            if (gameState.phase === 'results' && user && !sessionSaved && gameState.currentCase) {
                try {
                    const scores = calculateScore();

                    // Calculate ELO change
                    const eloResult = calculateNewElo(INITIAL_ELO, gameState.currentCase.difficulty, scores.total);
                    setEloChange(eloResult.change);

                    await saveGameSession({
                        user_id: user.id,
                        case_id: gameState.currentCase.id,
                        case_title: gameState.currentCase.title,
                        logic_score: scores.logic,
                        speed_score: scores.speed,
                        total_score: scores.total,
                        filler_count: gameState.fillerCount,
                        silence_count: gameState.silenceCount,
                        transcript: gameState.transcript,
                        notes: gameState.notes,
                    });
                    setSessionSaved(true);
                } catch (error) {
                    console.error('Failed to save session:', error);
                }
            }
        }
        saveSession();
    }, [gameState.phase, user, sessionSaved]);

    const handleSkipBriefing = useCallback(() => {
        stopTTS();
        setBriefingComplete(true);
    }, [stopTTS]);

    const handleBriefingComplete = useCallback(() => {
        setBriefingComplete(true);
    }, []);

    const handleStartPrep = useCallback(() => {
        setGameState(prev => ({ ...prev, phase: 'prep' }));
        setIsPrepTimerRunning(true);
    }, []);

    const handleStartPitch = useCallback(() => {
        setGameState(prev => ({
            ...prev,
            phase: 'pitch',
            startTime: Date.now(),
        }));
        setShowOnAir(true);
        pitchStartTime.current = Date.now();
        lastSpeechTime.current = Date.now();
        processedTranscriptRef.current = '';
        resetTranscript();
        startListening();
    }, [startListening, resetTranscript]);

    const handleEndPitch = useCallback(() => {
        stopListening();
        setShowOnAir(false);

        if (silenceInterval.current) {
            clearInterval(silenceInterval.current);
        }

        setGameState(prev => ({
            ...prev,
            phase: 'results',
            endTime: Date.now(),
            transcript: transcript,
        }));
    }, [stopListening, transcript]);

    const handlePrepComplete = useCallback(() => {
        setIsPrepTimerRunning(false);
        handleStartPitch();
    }, [handleStartPitch]);

    const handleRestart = useCallback(() => {
        const newCase = caseId ? getCaseById(caseId) || getRandomCase() : getRandomCase();
        setGameState({
            phase: 'briefing',
            hp: INITIAL_HP,
            currentCase: newCase,
            notes: '',
            transcript: '',
            fillerCount: 0,
            silenceCount: 0,
            startTime: 0,
            endTime: 0,
        });
        setBriefingComplete(false);
        setIsPrepTimerRunning(false);
        setShowOnAir(false);
        setSessionSaved(false);
        setEloChange(null);
        resetTranscript();
        processedTranscriptRef.current = '';
    }, [resetTranscript, caseId]);

    const calculateScore = useCallback(() => {
        if (!gameState.currentCase) return { logic: 0, speed: 0, total: 0 };

        const foundKeywords = gameState.currentCase.keywords.required.filter(kw =>
            gameState.transcript.toLowerCase().includes(kw.toLowerCase())
        );
        const logicScore = Math.round((foundKeywords.length / gameState.currentCase.keywords.required.length) * 100);
        const speedScore = gameState.hp;
        const total = Math.round((logicScore + speedScore) / 2);

        return { logic: logicScore, speed: speedScore, total };
    }, [gameState]);

    if (!isSupported) {
        return (
            <main className="min-h-screen flex items-center justify-center p-8 bg-cream">
                <div className="card-container max-w-lg p-8">
                    <div className="text-center">
                        <h2 className="text-lg gold-text mb-4">Browser Not Supported</h2>
                        <p className="text-xs text-muted mb-6">
                            This app requires the Web Speech API. Please use Chrome or Edge.
                        </p>
                        <Link href="/" className="retro-btn retro-btn-secondary">
                            ← Back
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen flex flex-col p-4 md:p-8 bg-cream">
            <div className="paper-overlay" />

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <Link href="/" className="text-xs text-muted hover:text-gold">
                    ← Dashboard
                </Link>
                {showOnAir && (
                    <div className="on-air">
                        ● RECORDING
                    </div>
                )}
                <div className="text-xs text-muted">
                    {gameState.currentCase?.difficulty}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 max-w-4xl mx-auto w-full">
                <div className="card-container p-6 md:p-8">
                    {/* Briefing Phase */}
                    {gameState.phase === 'briefing' && gameState.currentCase && (
                        <div className="flex flex-col">
                            <h2 className="section-header text-sm">📋 Case Briefing</h2>
                            <h3 className="text-xs gold-text mb-4">{gameState.currentCase.title}</h3>

                            <div className="text-[11px] leading-relaxed text-dark mb-8 min-h-[100px]">
                                <RetroText
                                    text={gameState.currentCase.prompt}
                                    speed={25}
                                    onComplete={handleBriefingComplete}
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleSkipBriefing}
                                    className="retro-btn retro-btn-secondary text-[10px]"
                                >
                                    Skip
                                </button>
                                {briefingComplete && (
                                    <button
                                        onClick={handleStartPrep}
                                        className="retro-btn retro-btn-primary text-[10px]"
                                    >
                                        Start Prep →
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Prep Phase */}
                    {gameState.phase === 'prep' && gameState.currentCase && (
                        <div className="flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="section-header text-sm mb-0 border-0 pb-0">📝 Prep Time</h2>
                                <Timer
                                    initialSeconds={gameState.currentCase.prepTime}
                                    isRunning={isPrepTimerRunning}
                                    onComplete={handlePrepComplete}
                                />
                            </div>

                            <Notepad
                                value={gameState.notes}
                                onChange={(e) => setGameState(prev => ({ ...prev, notes: e.target.value }))}
                                label="Your Notes"
                                className="min-h-[200px] mb-6"
                            />

                            <div className="text-center">
                                <button
                                    onClick={handleStartPitch}
                                    className="retro-btn retro-btn-primary"
                                >
                                    🎤 Ready to Present
                                </button>
                                <p className="text-[8px] text-muted mt-2">
                                    Click when ready or wait for timer
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Pitch Phase */}
                    {gameState.phase === 'pitch' && (
                        <div className="flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="section-header text-sm mb-0 border-0 pb-0">🎙️ Your Response</h2>
                                <HealthBar currentHP={gameState.hp} />
                            </div>

                            <div className="bg-warm border-2 border-tan p-4 rounded-lg mb-4 min-h-[150px] max-h-[250px] overflow-y-auto">
                                <p className="text-[11px] leading-relaxed">
                                    {transcript || <span className="text-muted">Start speaking...</span>}
                                    {interimTranscript && (
                                        <span className="text-muted"> {interimTranscript}</span>
                                    )}
                                </p>
                            </div>

                            <div className="flex justify-between items-center">
                                <div className="flex gap-4 text-[10px]">
                                    <span className="text-muted">Fillers: <span className="text-danger">{gameState.fillerCount}</span></span>
                                    <span className={isListening ? 'text-success' : 'text-muted'}>
                                        {isListening ? '● Listening' : '○ Mic off'}
                                    </span>
                                </div>
                                <button
                                    onClick={handleEndPitch}
                                    className="retro-btn retro-btn-primary text-[10px]"
                                >
                                    Finish →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Results Phase */}
                    {gameState.phase === 'results' && (
                        <div className="flex flex-col items-center text-center">
                            <h2 className="text-xl gold-text mb-2">Session Complete</h2>

                            {/* ELO Change */}
                            {eloChange !== null && (
                                <p className={`text-sm mb-4 ${eloChange >= 0 ? 'text-success' : 'text-danger'}`}>
                                    {eloChange >= 0 ? '+' : ''}{eloChange} ELO
                                </p>
                            )}

                            <div className="grid grid-cols-3 gap-8 mb-8">
                                <div>
                                    <p className="text-[10px] text-muted mb-2">Logic</p>
                                    <p className="text-2xl gold-text">{calculateScore().logic}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-muted mb-2">Delivery</p>
                                    <p className="text-2xl text-amber">{calculateScore().speed}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-muted mb-2">Overall</p>
                                    <p className="text-2xl text-success">{calculateScore().total}</p>
                                </div>
                            </div>

                            <div className="text-xs text-muted mb-6">
                                <p>Filler words: {gameState.fillerCount}</p>
                                <p>Silence penalties: {gameState.silenceCount}</p>
                                {user && sessionSaved && (
                                    <p className="text-success mt-2">✓ Saved to profile</p>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleRestart}
                                    className="retro-btn retro-btn-secondary"
                                >
                                    Retry
                                </button>
                                <Link href="/" className="retro-btn retro-btn-primary">
                                    Dashboard
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}

export default function ArcadePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-[#1a1814] flex items-center justify-center text-[#d4c5a3] font-retro">
                Loading...
            </div>
        }>
            <ArcadeContent />
        </Suspense>
    );
}
