import { useEffect, useRef, useState } from "react";
import type { PronunciationPracticePair } from "@/lib/learning-content";
import { playExclusive, releaseAudio } from "@/lib/audio-playback";
import { resolvePlayableAudioUrl } from "@/lib/protected-audio";

type PronunciationPracticeProps = {
  pairs: PronunciationPracticePair[];
  selectedWord?: string | null;
  onSelectWord?: (word: string) => void;
};

export function PronunciationPractice({ pairs, selectedWord, onSelectWord }: PronunciationPracticeProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);

  useEffect(() => () => {
    audioRef.current?.pause();
    releaseAudio(audioRef.current);
    audioRef.current = null;
  }, []);

  const selectWord = (word: { text: string; audioUrl?: string }) => {
    onSelectWord?.(word.text);
    if (!word.audioUrl) return;

    audioRef.current?.pause();
    const audio = new Audio();
    audioRef.current = audio;
    setPlayingAudio(word.text);
    audio.addEventListener("ended", () => setPlayingAudio(null), { once: true });
    audio.addEventListener("pause", () => setPlayingAudio(null), { once: true });
    audio.addEventListener("error", () => setPlayingAudio(null), { once: true });
    void resolvePlayableAudioUrl(word.audioUrl)
      .then((playableUrl) => {
        audio.src = playableUrl;
        return playExclusive(audio);
      })
      .catch(() => setPlayingAudio(null));
  };

  return (
    <section className="pronunciation-practice" aria-labelledby="pronunciation-practice-title">
      <div className="pronunciation-practice-heading">
        <h2 id="pronunciation-practice-title">Talaffuzni taqqoslash</h2>
        <p>Quyidagi so‘zlarni diqqat bilan o‘qing va talaffuzidagi farqni solishtiring.</p>
      </div>
      <div className="pronunciation-practice-list">
        {pairs.map((pair, index) => (
          <div className="pronunciation-practice-row" key={`${pair.first.text}-${pair.second.text}-${index}`}>
            <PracticeWordCard word={pair.first} tone="first" selected={selectedWord === pair.first.text} playing={playingAudio === pair.first.text} onSelect={selectWord} />
            <span className="pronunciation-practice-versus" aria-hidden="true">VS</span>
            <PracticeWordCard word={pair.second} tone="second" selected={selectedWord === pair.second.text} playing={playingAudio === pair.second.text} onSelect={selectWord} />
          </div>
        ))}
      </div>
    </section>
  );
}

function PracticeWordCard({ word, tone, selected, playing, onSelect }: {
  word: { text: string; audioUrl?: string };
  tone: "first" | "second";
  selected: boolean;
  playing: boolean;
  onSelect: (word: { text: string; audioUrl?: string }) => void;
}) {
  return (
    <button type="button" className={`pronunciation-word-card pronunciation-word-card--${tone}${selected ? " is-selected" : ""}`} dir="rtl" lang="ar" aria-pressed={selected} aria-label={`${word.text}${word.audioUrl ? ", audiolarni ijro etish" : ""}`} onClick={() => onSelect(word)}>
      <span>{word.text}</span>
      {playing && <span className="sr-only">Audio ijro etilmoqda</span>}
    </button>
  );
}
