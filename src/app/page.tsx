"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Screen = "home" | "mode";

type Mode = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  color: string;
};

const MODES: Mode[] = [
  {
    id: "discover",
    emoji: "🟢",
    title: "Discover",
    description: "Koçlukla yeni tanışanlar için",
    color: "#2ECC71",
  },
  {
    id: "practice",
    emoji: "🔵",
    title: "Practice",
    description: "Gelişmek isteyen profesyoneller için",
    color: "#3B82F6",
  },
  {
    id: "professional",
    emoji: "🟣",
    title: "Professional",
    description: "Profesyonel koç ve mentorlar için",
    color: "#9B59B6",
  },
  {
    id: "challenge",
    emoji: "🟡",
    title: "Challenge",
    description: "Karışık ve zorlayıcı sorular",
    color: "#F1C40F",
  },
];

export default function Home() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedMode, setSelectedMode] = useState<Mode | null>(null);

  function handleSelectMode(mode: Mode) {
    setSelectedMode(mode);
    router.push("/play");
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-6 py-12"
      style={{ backgroundColor: "#0A1628" }}
    >
      {screen === "home" ? (
        <div className="flex w-full max-w-md flex-col items-center text-center">
          {/* 1. Küçük üst başlık */}
          <p
            className="mb-8 text-xs font-semibold uppercase tracking-[0.3em]"
            style={{ color: "#D4AF37" }}
          >
            Coach Magazine
          </p>

          {/* 2. Altıgen SVG logo */}
          <svg
            width="120"
            height="120"
            viewBox="0 0 120 120"
            className="mb-6 drop-shadow-[0_0_25px_rgba(212,175,55,0.35)]"
          >
            <defs>
              <linearGradient id="hexGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F0D060" />
                <stop offset="100%" stopColor="#D4AF37" />
              </linearGradient>
            </defs>
            <polygon
              points="60,5 105,32.5 105,87.5 60,115 15,87.5 15,32.5"
              fill="rgba(212,175,55,0.08)"
              stroke="url(#hexGold)"
              strokeWidth="3"
            />
            <text
              x="60"
              y="76"
              textAnchor="middle"
              fontSize="52"
              fontWeight="800"
              fill="url(#hexGold)"
              fontFamily="var(--font-geist-sans), sans-serif"
            >
              H
            </text>
          </svg>

          {/* 3. Başlık */}
          <h1
            className="mb-2 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent"
            style={{
              backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 60%, #b8892a 100%)",
            }}
          >
            Coach Hive
          </h1>

          {/* 4. Slogan */}
          <p className="mb-10 text-sm tracking-wide" style={{ color: "#8892A4" }}>
            Think Like a Coach
          </p>

          {/* 5. İstatistik kutuları */}
          <div className="mb-6 grid w-full grid-cols-3 gap-3">
            <div
              className="flex flex-col items-center justify-center rounded-xl py-4"
              style={{
                backgroundColor: "rgba(212,175,55,0.06)",
                border: "1px solid rgba(212,175,55,0.25)",
              }}
            >
              <span className="text-xl">🔥</span>
              <span className="mt-1 text-sm font-bold" style={{ color: "#F8F9FA" }}>
                7 Gün
              </span>
              <span className="text-[11px]" style={{ color: "#8892A4" }}>
                Seri
              </span>
            </div>

            <div
              className="flex flex-col items-center justify-center rounded-xl py-4"
              style={{
                backgroundColor: "rgba(212,175,55,0.06)",
                border: "1px solid rgba(212,175,55,0.25)",
              }}
            >
              <span className="text-xl">⭐</span>
              <span className="mt-1 text-sm font-bold" style={{ color: "#F8F9FA" }}>
                0 Puan
              </span>
              <span className="text-[11px]" style={{ color: "#8892A4" }}>
                &nbsp;
              </span>
            </div>

            <div
              className="flex flex-col items-center justify-center rounded-xl py-4"
              style={{
                backgroundColor: "rgba(212,175,55,0.06)",
                border: "1px solid rgba(212,175,55,0.25)",
              }}
            >
              <span className="text-xl">✅</span>
              <span className="mt-1 text-sm font-bold" style={{ color: "#F8F9FA" }}>
                0/5
              </span>
              <span className="text-[11px]" style={{ color: "#8892A4" }}>
                Soru
              </span>
            </div>
          </div>

          {/* Seçilen mod rozeti */}
          {selectedMode && (
            <div
              className="mb-6 flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold"
              style={{
                backgroundColor: `${selectedMode.color}1A`,
                border: `1px solid ${selectedMode.color}66`,
                color: selectedMode.color,
              }}
            >
              <span>{selectedMode.emoji}</span>
              <span>{selectedMode.title} modu seçildi</span>
            </div>
          )}

          {/* 6. CTA butonu */}
          <button
            type="button"
            onClick={() => setScreen("mode")}
            className="mb-8 w-full rounded-full px-8 py-4 text-base font-bold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            style={{
              backgroundImage: "linear-gradient(135deg, #F0D060 0%, #D4AF37 100%)",
              color: "#0A1628",
              boxShadow: "0 8px 30px rgba(212,175,55,0.35)",
            }}
          >
            🎯 Bugünkü Görevleri Başlat
          </button>

          {/* 7. Alt bilgi */}
          <p className="text-xs" style={{ color: "#8892A4" }}>
            Bugün 247 koç oynadı
          </p>
        </div>
      ) : (
        <div className="flex w-full max-w-md flex-col items-center text-center">
          <h2 className="mb-2 text-2xl font-extrabold" style={{ color: "#F8F9FA" }}>
            Bugün nasıl oynamak istersin?
          </h2>
          <p className="mb-8 text-sm" style={{ color: "#8892A4" }}>
            Sana uygun modu seç ve öğrenmeye başla
          </p>

          <div className="mb-6 flex w-full flex-col gap-3">
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleSelectMode(mode)}
                className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left transition-transform hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  backgroundColor: `${mode.color}14`,
                  border: `1px solid ${mode.color}55`,
                }}
              >
                <span className="text-3xl leading-none">{mode.emoji}</span>
                <span className="flex flex-col">
                  <span className="text-base font-bold" style={{ color: mode.color }}>
                    {mode.title}
                  </span>
                  <span className="text-xs" style={{ color: "#8892A4" }}>
                    {mode.description}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setScreen("home")}
            className="w-full rounded-full px-6 py-3 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: "rgba(136,146,164,0.12)",
              border: "1px solid rgba(136,146,164,0.35)",
              color: "#8892A4",
            }}
          >
            👤 Kayıt olmadan misafir olarak oyna
          </button>
        </div>
      )}
    </div>
  );
}
