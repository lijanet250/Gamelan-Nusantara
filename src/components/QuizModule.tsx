import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { gamelanSynth, getScaleDegrees } from '../audio/gamelanSynth';
import { QUIZ_QUESTIONS, QuizQuestion } from '../data/gamelanData';

const STORAGE_KEY_BEST = 'gamelan_nusantara_quiz_best_v1';

export const QuizModule: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);
  const [bestScore, setBestScore] = useState<number>(0);
  const [isPlayingCue, setIsPlayingCue] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_BEST);
      if (saved) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed)) setBestScore(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const question: QuizQuestion = QUIZ_QUESTIONS[currentIdx];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;

  const handleSelectOption = (idx: number) => {
    if (hasAnswered) return;
    setSelectedOption(idx);
    if (idx === question.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
      const finalScore = score;
      if (finalScore > bestScore) {
        setBestScore(finalScore);
        try {
          window.localStorage.setItem(STORAGE_KEY_BEST, String(finalScore));
        } catch {
          // ignore
        }
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const playQuestionAudio = () => {
    if (!question.audioTrigger || isPlayingCue) return;
    setIsPlayingCue(true);

    if (question.audioTrigger.kind === 'voice') {
      const v = question.audioTrigger.voice;
      if (v === 'kendang') {
        gamelanSynth.strikeKendang('dhung');
        setTimeout(() => gamelanSynth.strikeKendang('tak'), 210);
        setTimeout(() => gamelanSynth.strikeKendang('tak'), 380);
        setTimeout(() => setIsPlayingCue(false), 650);
      } else if (v) {
        gamelanSynth.strikeBronze(v, question.audioTrigger.freq ?? 58, {
          keyId: 'quiz-audio',
        });
        setTimeout(() => setIsPlayingCue(false), 1200);
      }
    } else if (question.audioTrigger.kind === 'scale') {
      const scale = getScaleDegrees(question.audioTrigger.laras ?? 'pelog');
      scale.forEach((deg, idx) => {
        setTimeout(() => {
          gamelanSynth.strikeBronze('bonang', deg.freq, { keyId: `quiz-scale-${idx}` });
          if (idx === scale.length - 1) {
            setTimeout(() => setIsPlayingCue(false), 450);
          }
        }, idx * 290);
      });
    }
  };

  return (
    <section
      id="quiz"
      aria-label="Interactive Gamelan Quiz"
      className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="pb-6 border-b border-[#E5DEC9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#9A6B16]">
            Knowledge &amp; Ear-Training Challenge
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1C1917]">
            Gamelan Nusantara Quiz
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#57534E] font-mono-tabular">
          <span>
            Score: <strong className="text-[#1C1917]">{score}/{QUIZ_QUESTIONS.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Best: <strong className="text-[#9A6B16]">{bestScore}/{QUIZ_QUESTIONS.length}</strong>
          </span>
        </div>
      </div>

      {!finished ? (
        <div className="mt-8 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-6 sm:p-8 space-y-6">
          {/* Progress header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#57534E]">
              <span className="font-medium text-[#9A6B16]">{question.category}</span>
              <span className="font-mono-tabular">
                Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E5DEC9] overflow-hidden">
              <div
                className="h-full bg-[#9A6B16] transition-all duration-200"
                style={{
                  width: `${((currentIdx + (hasAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Question Prompt */}
          <h3 className="text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug text-balance">
            {question.prompt}
          </h3>

          {/* Audio Cue Box if ear-training question */}
          {question.audioTrigger && (
            <div className="rounded-xl bg-[#FAF8F4] border border-[#D6CEBE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#1C1917]">
                  Listening Prompt
                </p>
                {question.audioHint && (
                  <p className="text-xs text-[#57534E] mt-0.5">{question.audioHint}</p>
                )}
              </div>
              <button
                type="button"
                onClick={playQuestionAudio}
                disabled={isPlayingCue}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E3A5F] hover:bg-[#172B47] disabled:opacity-65 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                {isPlayingCue ? 'Sounding...' : 'Play Mystery Sound'}
              </button>
            </div>
          )}

          {/* Answer Options */}
          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const isOptionSelected = selectedOption === idx;
              const isOptionCorrect = idx === question.correctIndex;

              let buttonStyle =
                'bg-[#FAF8F4] hover:bg-[#EAE2D3] border-[#D6CEBE] text-[#1C1917]';
              if (hasAnswered) {
                if (isOptionCorrect) {
                  buttonStyle = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                } else if (isOptionSelected) {
                  buttonStyle = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  buttonStyle = 'bg-[#FAF8F4]/60 border-[#E5DEC9] text-[#78716C]';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left text-sm font-medium transition-colors ${
                    hasAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${buttonStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#EFEAE0] text-[#57534E] font-mono-tabular text-xs flex items-center justify-center shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {hasAnswered && isOptionCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Correct
                    </span>
                  )}
                  {hasAnswered && isOptionSelected && !isOptionCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] shrink-0">
                      <XCircle className="w-4 h-4" />
                      Incorrect
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback & Next */}
          {hasAnswered && (
            <div className="pt-4 border-t border-[#E5DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p
                  className={`text-xs font-semibold ${
                    isCorrect ? 'text-[#059669]' : 'text-[#DC2626]'
                  }`}
                >
                  {isCorrect ? 'Well heard!' : 'Good attempt — here is the context:'}
                </p>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  {question.explanation}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {currentIdx + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'View Summary'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl bg-[#F2EDE4] border border-[#E5DEC9] p-8 text-center space-y-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#9A6B16]">
            Quiz Complete
          </p>
          <h3 className="text-3xl font-semibold text-[#1C1917] font-mono-tabular">
            {score} / {QUIZ_QUESTIONS.length}
          </h3>
          <p className="text-sm sm:text-base text-[#57534E] max-w-lg mx-auto leading-relaxed">
            {score >= 8
              ? 'Remarkable mastery! You recognize both the cultural heritage of Indonesian gamelan and the subtle acoustic signatures of its bronze scales.'
              : score >= 5
                ? 'Solid foundation! Explore the Virtual Simulator and Scales Lab to sharpen your ear for Sléndro, Pélog, and Gong resonance.'
                : 'A great beginning on your journey into karawitan. Try listening to each instrument in the Archive and replaying the quiz.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#9A6B16] hover:bg-[#7D5510] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
