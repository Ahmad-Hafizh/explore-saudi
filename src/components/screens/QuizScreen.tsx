import { useState } from 'preact/hooks';
import { buildRandomRound, QUIZ_ROUND_SIZE, type QuizQuestion } from '../../data/quiz';
import { t } from '../../i18n/ui';
import { goToMap, type Locale } from '../../stores/kioskStore';

interface Props {
  locale: Locale;
}

type QuizPhase = 'onboarding' | 'playing' | 'result';

function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

function getScoreMessage(score: number, total: number): { title: string; subtitle: string } {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.9) {
    return {
      title: 'مذهل! خبير في تاريخ يوم التأسيس',
      subtitle: 'معرفتك بجذور الدولة السعودية الأولى ورموز يوم التأسيس استثنائية!',
    };
  }
  if (ratio >= 0.7) {
    return {
      title: 'أداء رائع جداً!',
      subtitle: 'تملك معرفة مميزة بقصة التأسيس وتراث الدولة السعودية الأولى.',
    };
  }
  if (ratio >= 0.4) {
    return {
      title: 'نتيجة جميلة!',
      subtitle: 'جرّب جولة جديدة لتتعرف على المزيد من قصص ورموز يوم التأسيس.',
    };
  }
  return {
    title: 'بداية طيبة!',
    subtitle: 'جرّب جولة جديدة بأسئلة مختلفة عن يوم التأسيس أو استكشف خريطة المملكة.',
  };
}

export function QuizScreen({ locale }: Props) {
  const ui = t(locale);
  const [phase, setPhase] = useState<QuizPhase>('onboarding');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showGiveUpAlert, setShowGiveUpAlert] = useState(false);

  const total = questions.length || QUIZ_ROUND_SIZE;
  const currentQ = questions[currentIdx];
  const pickedForCurrent = answers[currentIdx] ?? null;

  function startNewRound() {
    setQuestions(buildRandomRound(QUIZ_ROUND_SIZE));
    setCurrentIdx(0);
    setAnswers({});
    setShowGiveUpAlert(false);
    setPhase('playing');
  }

  function handlePickOption(optionIdx: number) {
    setAnswers((prev) => ({ ...prev, [currentIdx]: optionIdx }));
  }

  function handleNext() {
    if (pickedForCurrent === null) return;
    if (currentIdx + 1 >= total) {
      setPhase('result');
    } else {
      setCurrentIdx((i) => i + 1);
    }
  }

  const finalScore = questions.reduce((acc, q, idx) => {
    return acc + (answers[idx] === q.correctIndex ? 1 : 0);
  }, 0);
  const scoreCopy = getScoreMessage(finalScore, total);

  return (
    <section class="kiosk-enter relative w-full h-full bg-canvas flex flex-col items-center justify-center p-6 md:p-8 xl:p-14 overflow-y-auto">
      {/* Subtle Founding Day Decorative Strips */}
      <img
        src="/images/ui/icon-strip-top-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute top-2 inset-x-0 w-full h-[64px] xl:h-[90px] object-cover object-center opacity-55"
      />
      <img
        src="/images/ui/icon-strip-bottom-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute bottom-1 inset-x-0 w-full h-[72px] xl:h-[100px] object-cover object-center opacity-55"
      />

      {/* ══════════════ PHASE 1: ONBOARDING ══════════════ */}
      {phase === 'onboarding' && (
        <div class="relative z-10 w-full max-w-[740px] flex flex-col items-center text-center gap-4 xl:gap-6 my-auto">
          {/* Playful Header with 4-point Gold Star */}
          <div class="flex items-center justify-center gap-3">
            <h1
              class="text-burgundy font-bold leading-none"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, min(4.6vw, 7vh), 5rem)' }}
            >
              {ui.quizTitle}
            </h1>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="text-gold shrink-0">
              <path d="M12 1.5l2.7 7.8L22.5 12l-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7L12 1.5z" />
            </svg>
          </div>

          {/* Warm Framed Diriyah Founding Day Visual (height-capped for MacBook/iPad landscape) */}
          <div class="relative w-full max-w-[520px] max-h-[34vh] aspect-[16/10] rounded-3xl overflow-hidden border-2 border-burgundy/20 shadow-[0_18px_46px_rgba(91,53,8,0.16)] bg-burgundy-deep">
            <img
              src="/images/regions/riyadh/city_diriyah_turaif.webp"
              alt="حي الطريف في الدرعية التاريخية، مهد يوم التأسيس"
              decoding="async"
              class="w-full h-full object-cover block"
            />
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B0414]/80 via-[#2B0414]/25 to-transparent h-20" />
          </div>

          {/* Tagline + Description */}
          <div class="flex flex-col gap-1.5 xl:gap-2.5 max-w-[540px]">
            <h2 class="text-xl md:text-2xl xl:text-3xl font-bold text-ink leading-snug">
              خمّن الإجابة.. واختبر معرفتك بيوم التأسيس
            </h2>
            <p class="text-base md:text-lg xl:text-xl text-ink-muted leading-relaxed">
              {toArabicDigits(QUIZ_ROUND_SIZE)} أسئلة خفيفة وعشوائية عن قصة التأسيس والدولة السعودية الأولى ورموزها، وتُعرض نتيجتك النهائية في ختام الجولة.
            </p>
          </div>

          {/* Start CTA + Subtle Return to Map */}
          <div class="flex flex-col items-center gap-2.5 xl:gap-4 pt-1">
            <button
              type="button"
              onClick={startNewRound}
              class="kiosk-press min-h-[60px] xl:min-h-[72px] min-w-[240px] xl:min-w-[280px] rounded-full bg-burgundy text-ink-inverse font-bold text-xl xl:text-2xl px-10 xl:px-12 cursor-pointer shadow-[0_10px_28px_rgba(120,13,57,0.26)]"
            >
              ابدأ اللعب
            </button>
            <button
              type="button"
              onClick={goToMap}
              class="kiosk-press py-1.5 px-5 text-dark/75 hover:text-burgundy font-bold text-base xl:text-lg cursor-pointer"
            >
              العودة إلى {ui.backToMap}
            </button>
          </div>
        </div>
      )}

      {/* ══════════════ PHASE 2: PLAYING (BLIND SCORING + GIVE UP BUTTON) ══════════════ */}
      {phase === 'playing' && currentQ && (
        <div class="relative z-10 w-full max-w-[1120px] flex flex-col gap-5 my-auto">
          <div class="w-full bg-elevated border-2 border-burgundy/25 rounded-3xl p-6 md:p-8 xl:p-12 flex flex-col gap-5 xl:gap-8 shadow-[0_14px_40px_rgba(91,53,8,0.12)]">
            {/* Top Bar: Quiz Title + Question Counter + Give Up Button */}
            <div class="flex items-center justify-between gap-4">
              <div class="flex items-center gap-3 xl:gap-4 flex-wrap">
                <span class="text-burgundy font-bold text-lg md:text-xl xl:text-2xl">{ui.quizTitle}</span>
                <span class="text-ink-muted font-bold text-base md:text-lg xl:text-xl">
                  السؤال {toArabicDigits(currentIdx + 1)} من {toArabicDigits(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowGiveUpAlert(true)}
                class="kiosk-press min-h-[44px] xl:min-h-[50px] rounded-full bg-canvas text-burgundy border-2 border-burgundy/35 font-bold text-base xl:text-lg px-5 xl:px-6 cursor-pointer shrink-0"
              >
                انسحاب
              </button>
            </div>

            {/* Smooth Progress Track */}
            <div class="w-full h-2.5 xl:h-3 rounded-full bg-tinted overflow-hidden">
              <div
                class="h-full bg-burgundy rounded-full"
                style={{
                  width: `${((currentIdx + 1) / total) * 100}%`,
                  transition: 'width 280ms ease-in-out',
                }}
              />
            </div>

            {/* Question Text */}
            <h1
              class="text-ink leading-snug font-bold"
              style={{ fontSize: 'clamp(1.5rem, min(2.8vw, 4.2vh), 2.9rem)' }}
            >
              {currentQ.question}
            </h1>

            {/* 4 Answer Choices (Neutral selection, no right/wrong reveal until the end) */}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 xl:gap-5">
              {currentQ.options.map((optText, idx) => {
                const isPicked = pickedForCurrent === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickOption(idx)}
                    class={`kiosk-press min-h-[68px] xl:min-h-[86px] rounded-2xl border-2 px-6 xl:px-8 text-lg md:text-xl xl:text-2xl font-bold text-start cursor-pointer transition-colors duration-200 ${
                      isPicked
                        ? 'bg-burgundy text-ink-inverse border-burgundy shadow-[0_8px_22px_rgba(120,13,57,0.22)]'
                        : 'bg-canvas text-ink border-tinted hover:border-burgundy/40'
                    }`}
                  >
                    {optText}
                  </button>
                );
              })}
            </div>

            {/* Next / Finish Action */}
            <div class="flex justify-end min-h-[56px] xl:min-h-[64px]">
              <button
                type="button"
                disabled={pickedForCurrent === null}
                onClick={handleNext}
                class="kiosk-press min-h-[56px] xl:min-h-[64px] rounded-full bg-burgundy text-ink-inverse font-bold text-lg xl:text-xl px-8 xl:px-10 cursor-pointer shadow-[0_6px_18px_rgba(120,13,57,0.22)] disabled:opacity-30 disabled:cursor-default"
              >
                {currentIdx + 1 >= total ? ui.quizFinish : ui.quizNext}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ PHASE 3: FINAL SCORE RESULT ══════════════ */}
      {phase === 'result' && (
        <div class="relative z-10 w-full max-w-[820px] bg-elevated border-2 border-burgundy/25 rounded-3xl p-8 md:p-10 xl:p-14 flex flex-col items-center text-center gap-5 xl:gap-6 shadow-[0_16px_44px_rgba(91,53,8,0.14)] my-auto">
          <div class="flex flex-col items-center gap-1">
            <span class="text-lg lg:text-xl text-dark/70 font-bold">نتيجتك النهائية</span>
            <div
              class="text-burgundy font-bold leading-none"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(4.5rem, 8vw, 7.5rem)' }}
            >
              {toArabicDigits(finalScore)}
              <span class="text-gold/80 mx-2">/</span>
              <span class="text-burgundy/55">{toArabicDigits(total)}</span>
            </div>
          </div>

          <h1
            class="text-burgundy font-bold leading-tight"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 3.6vw, 3.6rem)' }}
          >
            {scoreCopy.title}
          </h1>
          <p class="text-xl text-ink-muted leading-relaxed max-w-[46ch]">
            {scoreCopy.subtitle}
          </p>

          <div class="flex items-center gap-5 mt-4">
            <button
              type="button"
              onClick={startNewRound}
              class="kiosk-press min-h-[68px] rounded-full bg-canvas text-ink border-2 border-dark font-bold text-xl px-10 cursor-pointer"
            >
              جولة جديدة
            </button>
            <button
              type="button"
              onClick={goToMap}
              class="kiosk-press min-h-[68px] rounded-full bg-burgundy text-ink-inverse font-bold text-xl px-10 cursor-pointer shadow-[0_6px_18px_rgba(120,13,57,0.22)]"
            >
              {ui.quizExploreMap}
            </button>
          </div>
        </div>
      )}

      {/* ══════════════ GIVE UP CONFIRMATION ALERT MODAL ══════════════ */}
      {showGiveUpAlert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="give-up-title"
          class="fixed inset-0 z-50 bg-[#2B0414]/65 flex items-center justify-center p-6"
        >
          <div class="kiosk-enter w-full max-w-[540px] bg-canvas border-2 border-burgundy/30 rounded-3xl p-9 lg:p-10 text-center flex flex-col items-center gap-5 shadow-[0_24px_60px_rgba(35,3,16,0.45)]">
            <h2 id="give-up-title" class="text-3xl font-bold text-burgundy leading-snug">
              هل تريد الانسحاب من الكويز؟
            </h2>
            <p class="text-xl text-ink-muted leading-relaxed">
              سيتم إنهاء الجولة الحالية وعدم احتساب النتيجة، والعودة إلى خريطة المملكة.
            </p>
            <div class="flex items-center justify-center gap-4 pt-3 w-full">
              <button
                type="button"
                onClick={() => setShowGiveUpAlert(false)}
                class="kiosk-press flex-1 min-h-[60px] rounded-full bg-burgundy text-ink-inverse font-bold text-xl px-6 cursor-pointer shadow-[0_6px_18px_rgba(120,13,57,0.22)]"
              >
                متابعة الكويز
              </button>
              <button
                type="button"
                onClick={goToMap}
                class="kiosk-press flex-1 min-h-[60px] rounded-full bg-elevated text-burgundy border-2 border-burgundy/40 font-bold text-xl px-6 cursor-pointer"
              >
                نعم، انسحاب
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
