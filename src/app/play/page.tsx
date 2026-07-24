"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const TOTAL_TIME = 60;
const MAX_HINTS = 3;
const HINT_COST = 3;
const FILLER_COUNT = 4;
const TR_ALPHABET = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("");
const DIFFICULTY_POINTS: Record<string, number> = { Kolay: 20, Orta: 30, Zor: 50 };
const CARD_BG = "#0d1e38";

const LEADERBOARD = [
  { rank: 6, name: "Ayşe K.", time: "0:29" },
  { rank: 7, name: "Mehmet Y.", time: "0:33" },
  { rank: 9, name: "Elif T.", time: "0:41" },
  { rank: 10, name: "Burak S.", time: "0:45" },
];

const STREAK_BADGES = [
  { days: 7, emoji: "🌱", earned: true },
  { days: 30, emoji: "🔵", earned: false },
  { days: 90, emoji: "🟣", earned: false },
  { days: 180, emoji: "🟠", earned: false },
  { days: 365, emoji: "👑", earned: false },
];

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface QuestionRow {
  id: string | number;
  soru: string;
  cevap: string;
  kategori: string;
  zorluk: string;
  puan: number | null;
  aciklama: string | null;
  aktif: boolean;
}

interface Tile {
  id: number;
  letter: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MAX_ANSWER_LENGTH = 15;

function normalizeAnswer(raw: string): string {
  const trimmed = raw.trim();
  const firstWord = trimmed.split(/\s+/)[0] ?? trimmed;
  return firstWord.length > MAX_ANSWER_LENGTH ? firstWord.slice(0, MAX_ANSWER_LENGTH) : firstWord;
}

function limitToTwoSentences(text: string | null): string {
  if (!text) return "";
  const sentences = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, 2).join(" ");
}

function buildFillers(answerLetters: string[], count: number): string[] {
  const answerSet = new Set(answerLetters);
  const pool = shuffle(TR_ALPHABET.filter((l) => !answerSet.has(l)));
  return pool.slice(0, count);
}

function splitIntoThreeRows(total: number): number[] {
  const base = Math.floor(total / 3);
  const rem = total % 3;
  const sizes = [base, base, base];
  const order = [1, 2, 0];
  for (let i = 0; i < rem; i++) sizes[order[i]] += 1;
  return sizes;
}

function hexPoints(cx: number, cy: number, r: number) {
  return [-90, -30, 30, 90, 150, 210]
    .map((a) => {
      const rad = (Math.PI / 180) * a;
      return `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`;
    })
    .join(" ");
}

const HEX_PTS = hexPoints(32, 32, 30);

export default function PlayPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);

  // Session timing (for the finished screen).
  const [startedAt] = useState(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Fetch 5 random active questions from Supabase.
  useEffect(() => {
    let cancelled = false;
    async function loadQuestions() {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from("questions")
        .select("*")
        .eq("aktif", true);
      if (cancelled) return;
      if (fetchError || !data || data.length === 0) {
        setError("Sorular yüklenemedi");
        setLoading(false);
        return;
      }
      setQuestions(shuffle(data as QuestionRow[]).slice(0, 5));
      setLoading(false);
    }
    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleHintUsed() {
    setScore((s) => Math.max(0, s - HINT_COST));
  }

  function handleRoundEnd(pointsEarned: number) {
    setScore((s) => s + pointsEarned);
  }

  function handleNextQuestion() {
    setCurrentIndex((i) => {
      const next = i + 1;
      if (next >= questions.length) setFinishedAt(Date.now());
      return next;
    });
  }

  const elapsedSeconds = finishedAt ? Math.round((finishedAt - startedAt) / 1000) : 0;

  function buildShareText() {
    return `Coach Hive #247\n🏆 ${score} Puan\n⏱️ Süre: ${formatTime(elapsedSeconds)}\n✅ ${questions.length}/${questions.length} Soru\n\ncoachhive.app`;
  }

  async function handleCopyScore() {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopyFeedback("Kopyalandı!");
    } catch {
      setCopyFeedback(null);
    }
    setTimeout(() => setCopyFeedback(null), 1500);
  }

  async function handleShare() {
    const text = buildShareText();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "Coach Hive", text });
      } catch {
        // user cancelled or share unsupported — ignore
      }
    } else {
      handleCopyScore();
    }
  }

  // --- Loading state ---
  if (loading) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-4"
        style={{ backgroundColor: "#0A1628" }}
      >
        <div
          className="h-14 w-14 animate-spin rounded-full border-4"
          style={{ borderColor: "rgba(212,175,55,0.25)", borderTopColor: "#D4AF37" }}
        />
        <p className="text-sm" style={{ color: "#8892A4" }}>
          Sorular yükleniyor...
        </p>
      </div>
    );
  }

  // --- Error state ---
  if (error) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ backgroundColor: "#0A1628" }}
      >
        <span className="text-4xl">⚠️</span>
        <p className="text-lg font-bold" style={{ color: "#E74C3C" }}>
          Sorular yüklenemedi
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="rounded-full px-6 py-3 text-sm font-bold"
          style={{
            backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
            color: "#0A1628",
          }}
        >
          Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  // --- Finished state ---
  if (currentIndex >= questions.length) {
    return (
      <div
        className="flex min-h-screen flex-col items-center px-5 py-10"
        style={{ backgroundColor: "#0A1628" }}
      >
        <div className="flex w-full max-w-md flex-col items-center text-center">
          {/* 1. Başlık */}
          <span className="mb-2 text-4xl">🏁</span>
          <h1 className="mb-6 text-2xl font-extrabold" style={{ color: "#D4AF37" }}>
            Günlük Tamamlandı!
          </h1>

          {/* 2. Oyun bilgisi */}
          <div className="mb-5 flex items-center gap-3 text-sm" style={{ color: "#8892A4" }}>
            <span className="font-semibold" style={{ color: "#F8F9FA" }}>
              Coach Hive #247
            </span>
            <span>•</span>
            <span>Süre: {formatTime(elapsedSeconds)}</span>
          </div>

          {/* 3. Skoru kopyala / paylaş */}
          <div className="mb-6 flex w-full items-center gap-3">
            <button
              type="button"
              onClick={handleCopyScore}
              className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
              style={{
                color: "#F8F9FA",
                backgroundColor: CARD_BG,
                border: "1px solid rgba(212,175,55,0.3)",
              }}
            >
              📋 {copyFeedback ?? "Skoru Kopyala"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-bold"
              style={{
                color: "#0A1628",
                backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
              }}
            >
              ↑ Paylaş
            </button>
          </div>

          {/* 4. Bugün oynayan / mock leaderboard */}
          <div
            className="mb-5 w-full rounded-2xl p-4 text-left"
            style={{ backgroundColor: CARD_BG, border: "1px solid rgba(212,175,55,0.15)" }}
          >
            <p className="mb-3 text-xs font-semibold" style={{ color: "#8892A4" }}>
              Bugün 347 koç oynadı
            </p>

            <div className="flex flex-col gap-1.5">
              {[
                LEADERBOARD[0],
                LEADERBOARD[1],
                { rank: 8, name: "Sen", time: formatTime(elapsedSeconds) },
                LEADERBOARD[2],
                LEADERBOARD[3],
              ].map((row) => {
                const isYou = row.name === "Sen";
                return (
                  <div
                    key={row.rank}
                    className="flex items-center justify-between rounded-lg px-3 py-2"
                    style={
                      isYou
                        ? {
                            backgroundColor: "rgba(212,175,55,0.1)",
                            border: "1px solid #D4AF37",
                          }
                        : { border: "1px solid transparent" }
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-5 text-xs font-bold"
                        style={{ color: isYou ? "#D4AF37" : "#8892A4" }}
                      >
                        #{row.rank}
                      </span>
                      <span
                        className="text-sm font-semibold"
                        style={{ color: isYou ? "#D4AF37" : "#F8F9FA" }}
                      >
                        {row.name}
                      </span>
                    </div>
                    <span className="text-xs" style={{ color: "#8892A4" }}>
                      {row.time}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="mt-3 w-full text-center text-xs font-semibold"
              style={{ color: "#D4AF37" }}
            >
              Panonun tamamını gör →
            </button>
          </div>

          {/* 5. Puan özeti */}
          <div className="mb-5 grid w-full grid-cols-4 gap-2">
            {[
              { label: "Toplam Puan", value: String(score) },
              { label: "Sıralama", value: "#8" },
              { label: "Sorular", value: `${questions.length}/${questions.length}` },
              { label: "En İyi Seri", value: "7🔥" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center rounded-xl py-3"
                style={{ backgroundColor: CARD_BG, border: "1px solid rgba(212,175,55,0.15)" }}
              >
                <span className="text-sm font-extrabold" style={{ color: "#D4AF37" }}>
                  {stat.value}
                </span>
                <span
                  className="mt-1 px-1 text-center text-[9px] leading-tight"
                  style={{ color: "#8892A4" }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* 6. Rozet kartı */}
          <div
            className="mb-6 w-full rounded-2xl p-4"
            style={{ backgroundColor: CARD_BG, border: "1px solid rgba(212,175,55,0.15)" }}
          >
            <p className="mb-3 text-left text-xs font-bold" style={{ color: "#F8F9FA" }}>
              🏅 Seri Rozetleri
            </p>
            <div className="mb-3 flex items-center justify-between">
              {STREAK_BADGES.map((badge) => (
                <div key={badge.days} className="flex flex-col items-center gap-1">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full text-lg"
                    style={{
                      backgroundColor: badge.earned ? "rgba(212,175,55,0.15)" : "rgba(136,146,164,0.08)",
                      border: badge.earned ? "2px solid #D4AF37" : "1px solid rgba(136,146,164,0.25)",
                      opacity: badge.earned ? 1 : 0.4,
                      boxShadow: badge.earned ? "0 0 12px rgba(212,175,55,0.35)" : "none",
                    }}
                  >
                    {badge.emoji}
                  </div>
                  <span
                    className="text-[9px] font-semibold"
                    style={{ color: badge.earned ? "#D4AF37" : "#8892A4" }}
                  >
                    {badge.days}gün
                  </span>
                </div>
              ))}
            </div>
            <p className="text-left text-xs" style={{ color: "#8892A4" }}>
              ❄️❄️ 2 seri dondurma hakkın var
            </p>
          </div>

          {/* 7. Ana sayfaya dön */}
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full rounded-full px-8 py-4 text-base font-bold shadow-lg"
            style={{
              backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
              color: "#0A1628",
              boxShadow: "0 8px 30px rgba(212,175,55,0.35)",
            }}
          >
            ↩ Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div
      className="flex min-h-screen flex-col items-center px-5 py-6"
      style={{ backgroundColor: "#0A1628" }}
    >
      <div className="flex w-full max-w-md flex-col">
        {/* 1. Üst bar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Çıkış"
            className="flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold transition-colors"
            style={{
              color: "#8892A4",
              backgroundColor: "rgba(136,146,164,0.12)",
              border: "1px solid rgba(136,146,164,0.3)",
            }}
          >
            ✕
          </button>

          <div className="flex items-center gap-2">
            {questions.map((_, i) => {
              const isActive = i === currentIndex;
              const isDone = i < currentIndex;
              return (
                <span
                  key={i}
                  className="rounded-full transition-all"
                  style={{
                    width: isActive ? 12 : 8,
                    height: isActive ? 12 : 8,
                    backgroundColor: isActive
                      ? "#D4AF37"
                      : isDone
                        ? "#D4AF37"
                        : "rgba(136,146,164,0.35)",
                    opacity: isDone && !isActive ? 0.55 : 1,
                    boxShadow: isActive ? "0 0 10px rgba(212,175,55,0.8)" : "none",
                    border: isActive ? "2px solid #F0D060" : "none",
                  }}
                />
              );
            })}
          </div>

          <span className="text-sm font-semibold" style={{ color: "#F8F9FA" }}>
            {currentIndex + 1}/{questions.length}
          </span>
        </div>

        <RoundPanel
          key={currentIndex}
          question={currentQuestion}
          score={score}
          onHintUsed={handleHintUsed}
          onRoundEnd={handleRoundEnd}
          onNext={handleNextQuestion}
        />
      </div>
    </div>
  );
}

interface RoundPanelProps {
  question: QuestionRow;
  score: number;
  onHintUsed: () => void;
  onRoundEnd: (pointsEarned: number) => void;
  onNext: () => void;
}

type Phase = "active" | "correct" | "wrong" | "timeout";

function RoundPanel({ question, score, onHintUsed, onRoundEnd, onNext }: RoundPanelProps) {
  const [round] = useState(() => {
    const letters = Array.from(normalizeAnswer(question.cevap).toLocaleUpperCase("tr-TR"));
    const fillers = buildFillers(letters, FILLER_COUNT);
    const tiles: Tile[] = [...letters, ...fillers].map((letter, id) => ({ id, letter }));
    return { answerLetters: letters, tiles, tileOrder: shuffle(tiles.map((t) => t.id)) };
  });
  const { answerLetters, tiles, tileOrder } = round;

  const [selected, setSelected] = useState<number[]>([]);
  const [hintTileId, setHintTileId] = useState<number | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [phase, setPhase] = useState<Phase>("active");

  // Countdown timer for the active round.
  useEffect(() => {
    if (phase !== "active") return;
    const id = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Time's up -> finalize the round as unanswered.
  useEffect(() => {
    if (phase === "active" && timeLeft === 0) {
      finalize("timeout");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const isFull = selected.length === answerLetters.length;

  function finalize(result: "correct" | "wrong" | "timeout") {
    const pointsEarned = result === "correct" ? question.puan ?? DIFFICULTY_POINTS[question.zorluk] ?? 0 : 0;
    setPhase(result);
    onRoundEnd(pointsEarned);
  }

  function tileState(id: number): "idle" | "active" | "hint" | "correct" {
    if (selected.includes(id)) return phase === "correct" ? "correct" : "active";
    if (id === hintTileId) return "hint";
    return "idle";
  }

  function handleTileClick(id: number) {
    if (phase !== "active" || isFull || selected.includes(id)) return;
    setSelected((prev) => [...prev, id]);
    if (id === hintTileId) setHintTileId(null);
  }

  function handleBack() {
    if (phase !== "active") return;
    setSelected((prev) => prev.slice(0, -1));
  }

  function handleClear() {
    if (phase !== "active") return;
    setSelected([]);
  }

  function handleHint() {
    if (phase !== "active" || hintsUsed >= MAX_HINTS || isFull) return;
    const neededLetter = answerLetters[selected.length];
    const target = tiles.find((t) => t.letter === neededLetter && !selected.includes(t.id));
    if (!target) return;
    setHintTileId(target.id);
    setHintsUsed((h) => h + 1);
    onHintUsed();
  }

  function handleConfirm() {
    if (phase !== "active" || !isFull) return;
    const word = selected.map((id) => tiles.find((t) => t.id === id)?.letter ?? "").join("");
    finalize(word === answerLetters.join("") ? "correct" : "wrong");
  }

  const timerUrgent = timeLeft <= 10;
  const circumference = 2 * Math.PI * 30;
  const dashOffset = circumference * (1 - timeLeft / TOTAL_TIME);
  const orderedTiles = tileOrder.map((id) => tiles[id]);
  const rowSizes = splitIntoThreeRows(orderedTiles.length);
  const rows: Tile[][] = [];
  let cursor = 0;
  for (const size of rowSizes) {
    rows.push(orderedTiles.slice(cursor, cursor + size));
    cursor += size;
  }
  const pointsLabel = question.puan ?? DIFFICULTY_POINTS[question.zorluk] ?? 0;

  if (phase !== "active") {
    return (
      <ResultCard
        phase={phase}
        answer={answerLetters.join("")}
        explanation={limitToTwoSentences(question.aciklama)}
        pointsEarned={pointsLabel}
        onNext={onNext}
      />
    );
  }

  return (
    <>
      {/* 2. Soru kartı */}
      <div
        className="mb-5 rounded-2xl p-4"
        style={{
          backgroundColor: "rgba(212,175,55,0.05)",
          border: "1px solid rgba(212,175,55,0.3)",
        }}
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <span
            className="text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{ color: "#D4AF37" }}
          >
            {question.kategori}
          </span>
          <span
            className="rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap"
            style={{
              color: "#F1C40F",
              backgroundColor: "rgba(241,196,15,0.12)",
              border: "1px solid rgba(241,196,15,0.4)",
            }}
          >
            {question.zorluk} · +{pointsLabel}p
          </span>
        </div>
        <p className="text-base font-semibold leading-relaxed" style={{ color: "#F8F9FA" }}>
          {question.soru}
        </p>
      </div>

      {/* 3. Orta alan: timer / cevap yuvaları / puan */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="30" fill="none" stroke="rgba(212,175,55,0.15)" strokeWidth="5" />
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="none"
              stroke={timerUrgent ? "#E74C3C" : "#D4AF37"}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 32 32)"
              style={{ transition: "stroke-dashoffset 1s linear" }}
            />
          </svg>
          <span
            className="absolute text-sm font-bold"
            style={{ color: timerUrgent ? "#E74C3C" : "#F8F9FA" }}
          >
            {timeLeft}
          </span>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
          {answerLetters.map((_, i) => {
            const tileId = selected[i];
            const letter = tileId !== undefined ? tiles.find((t) => t.id === tileId)?.letter ?? "" : "";
            return (
              <div
                key={i}
                className="flex h-11 w-8 items-center justify-center rounded-md text-lg font-extrabold transition-colors"
                style={{
                  color: "#F8F9FA",
                  borderWidth: 2,
                  borderStyle: "solid",
                  borderColor: "#D4AF37",
                  backgroundColor: letter ? "rgba(212,175,55,0.12)" : "transparent",
                }}
              >
                {letter}
              </div>
            );
          })}
        </div>

        <div className="flex shrink-0 flex-col items-center">
          <span className="text-xl font-extrabold" style={{ color: "#D4AF37" }}>
            {score}
          </span>
          <span className="text-[10px]" style={{ color: "#8892A4" }}>
            Puan
          </span>
        </div>
      </div>

      {/* 4. Hexagon grid */}
      <div className="mb-6 flex flex-col items-center">
        {rows.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="flex justify-center gap-2"
            style={{ marginTop: rowIdx === 0 ? 0 : -14 }}
          >
            {row.map((tile) => {
              const state = tileState(tile.id);
              const disabled = phase !== "active" || isFull || selected.includes(tile.id);

              const fill =
                state === "active"
                  ? "#D4AF37"
                  : state === "correct"
                    ? "#2ECC71"
                    : state === "hint"
                      ? "#3B82F6"
                      : "rgba(212,175,55,0.06)";
              const stroke =
                state === "active"
                  ? "#F0D060"
                  : state === "correct"
                    ? "#2ECC71"
                    : state === "hint"
                      ? "#60A5FA"
                      : "#3B82F6";
              const textColor = state === "active" || state === "correct" ? "#0A1628" : "#F8F9FA";

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => handleTileClick(tile.id)}
                  disabled={disabled}
                  className="flex h-16 w-16 items-center justify-center transition-transform"
                  style={{
                    cursor: disabled ? "default" : "pointer",
                    transform: state === "active" ? "scale(1.05)" : "scale(1)",
                  }}
                >
                  <svg width="64" height="64" viewBox="0 0 64 64">
                    <polygon points={HEX_PTS} fill={fill} stroke={stroke} strokeWidth="2.5" />
                    <text x="32" y="40" textAnchor="middle" fontSize="22" fontWeight="800" fill={textColor}>
                      {tile.letter}
                    </text>
                  </svg>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* 5. Alt butonlar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleHint}
          disabled={hintsUsed >= MAX_HINTS || phase !== "active" || isFull}
          className="flex flex-1 flex-col items-center justify-center rounded-xl py-3 text-xs font-semibold transition-opacity disabled:opacity-40"
          style={{
            color: "#3B82F6",
            backgroundColor: "rgba(59,130,246,0.1)",
            border: "1px solid rgba(59,130,246,0.35)",
          }}
        >
          <span>💡 İpucu (-{HINT_COST}p)</span>
          <span className="text-[10px]" style={{ color: "#8892A4" }}>
            {hintsUsed}/{MAX_HINTS}
          </span>
        </button>

        <button
          type="button"
          onClick={handleBack}
          disabled={selected.length === 0 || phase !== "active"}
          className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold transition-opacity disabled:opacity-40"
          style={{
            color: "#F8F9FA",
            backgroundColor: "rgba(136,146,164,0.12)",
            border: "1px solid rgba(136,146,164,0.35)",
          }}
        >
          ←
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={selected.length === 0 || phase !== "active"}
          className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold transition-opacity disabled:opacity-40"
          style={{
            color: "#E74C3C",
            backgroundColor: "rgba(231,76,60,0.1)",
            border: "1px solid rgba(231,76,60,0.35)",
          }}
        >
          ✕
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!isFull || phase !== "active"}
          className="flex flex-[1.4] items-center justify-center gap-1 rounded-xl py-3 text-sm font-extrabold transition-opacity"
          style={
            !isFull || phase !== "active"
              ? {
                  color: "#8892A4",
                  backgroundColor: "rgba(136,146,164,0.12)",
                  border: "1px solid rgba(136,146,164,0.3)",
                }
              : {
                  color: "#0A1628",
                  backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
                  boxShadow: "0 6px 20px rgba(212,175,55,0.35)",
                }
          }
        >
          ✓ Onayla
        </button>
      </div>
    </>
  );
}

interface ResultCardProps {
  phase: Exclude<Phase, "active">;
  answer: string;
  explanation: string;
  pointsEarned: number;
  onNext: () => void;
}

function ResultCard({ phase, answer, explanation, pointsEarned, onNext }: ResultCardProps) {
  const isCorrect = phase === "correct";
  const accent = isCorrect ? "#2ECC71" : "#E74C3C";
  const icon = isCorrect ? "✅" : phase === "timeout" ? "⏰" : "❌";

  return (
    <div
      className="flex flex-col items-center rounded-2xl px-6 py-10 text-center"
      style={{ backgroundColor: CARD_BG, border: `1px solid ${accent}55` }}
    >
      <div
        className="mb-5 flex h-20 w-20 items-center justify-center rounded-full text-5xl"
        style={{
          backgroundColor: `${accent}26`,
          border: `2px solid ${accent}`,
          boxShadow: `0 0 24px ${accent}55`,
        }}
      >
        {icon}
      </div>

      {isCorrect ? (
        <p className="mb-1 text-lg font-extrabold" style={{ color: accent }}>
          Doğru! +{pointsEarned} Puan
        </p>
      ) : (
        <p className="mb-1 text-sm font-bold" style={{ color: "#8892A4" }}>
          Doğru cevap:
        </p>
      )}

      <p
        className="mb-4 text-3xl font-bold tracking-wide"
        style={{ color: "#D4AF37", fontFamily: "var(--font-space-mono), monospace" }}
      >
        {answer}
      </p>

      {explanation && (
        <p className="mb-8 max-w-sm text-sm leading-relaxed" style={{ color: "#8892A4" }}>
          {explanation}
        </p>
      )}

      <button
        type="button"
        onClick={onNext}
        className="w-full max-w-xs rounded-full px-8 py-3 text-sm font-bold"
        style={{
          backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
          color: "#0A1628",
        }}
      >
        Sonraki Soru →
      </button>
    </div>
  );
}
