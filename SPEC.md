# PRODUCT SPECIFICATION: CanYouCrackTheCase? (F2P Edition)

## 1. PRODUCT VISION
"CanYouCrackTheCase?" is a PC-first, voice-interactive training ground for management consulting interviews. It gamifies the case prep experience using **8-bit / Retro Arcade aesthetics**.

**The Core Loop:**
1.  **Briefing (Passive):** The AI (Pixel Avatar) reads the case prompt.
2.  **Prep Phase (Safe):** User gets a "Think Timer" to take notes.
3.  **The Pitch (Action):** User clicks **[ READY ]**. The "On Air" light turns on. The Health Bar activates and penalties for silence/fillers apply immediately.

---

## 2. TECH STACK (ZERO COST)
- **Frontend:** Next.js 14 (App Router) - *Deploy on Vercel Free Tier*.
- **Styling:** Tailwind CSS + **NES.css**.
- **Backend/DB:** **Supabase** (Free Tier) - *For saving high scores/users*.
- **AI & Audio (The "Free" Stack):**
  - **STT (Ears):** **Web Speech API** (`window.SpeechRecognition`).
    - *Why:* Built into Chrome/Edge. Zero cost. Low latency.
  - **LLM (Brain):** **Groq Cloud** (Free Beta Tier) running `Llama 3 8B`.
    - *Why:* Currently offers free, instant inference speeds suitable for voice.
  - **TTS (Mouth):** **Web Speech API** (`window.speechSynthesis`).
    - *Why:* Zero cost. The "Robotic/Microsoft Sam" voice fits the 8-bit aesthetic perfectly.

---

## 3. UI / DESIGN SYSTEM ("The Arcade Cabinet")
**Visual Style:** CRT Monitor, Scanlines, Pixel Art.

**Color Palette:**
- `bg-slate-900` (#0f172a): Screen background.
- `text-neon-green` (#39ff14): Terminal text.
- `border-gray-500`: Bezel borders.
- **Action:** `bg-rose-600`: The [READY] button.

**Components:**
- **The Monitor:** CSS "scanline" overlay (`pointer-events: none`).
- **Avatar:** A static pixel art image that "shakes" (CSS animation) when the browser is speaking.
- **The Notepad:** Simple `<textarea>` styled with a retro font.

---

## 4. GAMEFLOW LOGIC

### Phase 1: The Briefing
- **Action:** Browser TTS reads the prompt text.
- **Visual:** Text types out letter-by-letter (`Typewriter` effect).
- **Controls:** `[SKIP]` (Stop TTS).

### Phase 2: Prep Time
- **UI:** Countdown timer (e.g., "01:30").
- **Mechanic:** Mic is off. User types notes in the "Notepad".
- **Exit:** User clicks **[ READY TO ANSWER ]**.

### Phase 3: The Pitch (Danger Zone)
- **Action:** `SpeechRecognition` starts listening.
- **Mechanic (The Punishment):**
  - **Silence > 4s:** Health drain (-5 HP/sec).
  - **Fillers:** Regex match for words like "um", "uh", "like" in the transcript stream. (-2 HP).
  - **Interrupts:** If User talks > 45 seconds without pausing, AI forces a "Stop" command.

---

## 5. SCORING & PROGRESSION
**The "High Score" Screen:**
- **Stats:**
  - `LOGIC` (Compare keywords in User Transcript vs. Case Keywords).
  - `SPEED` (Time remaining).
- **Storage:** Save to Supabase `leaderboard` table.

---

## 6. FILE STRUCTURE SCAFFOLD
/app /layout.tsx // Global Font Loaders (Press Start 2P) /page.tsx // Main Menu /arcade /page.tsx // Main Game Controller /_components /Monitor.tsx // CSS Scanlines container /RetroText.tsx // Typewriter effect /HealthBar.tsx // Pixel hearts /lib /hooks useSpeech.ts // Wraps window.SpeechRecognition useTTS.ts // Wraps window.speechSynthesis /ai groqClient.ts // Free Llama 3 calls

## 7. PHASE 1 BUILD INSTRUCTIONS (For Agent)
1. **Setup:** Initialize Next.js 14 + Tailwind. Install `nes.css`.
2. **Assets:** Configure `Press Start 2P` font.
3. **Audio Hook:** Create `useSpeech.ts`. It should check if `window.SpeechRecognition` exists and return `transcript` + `listening` state.
4. **TTS Hook:** Create `useTTS.ts`. It should grab the default system voice (e.g., "Google US English").
5. **The Shell:** Build the `Monitor` component with the CRT scanline effect.