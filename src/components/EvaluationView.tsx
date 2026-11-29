import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  EVALUATION_QUESTIONS,
  KKM_THRESHOLD,
  LEARNING_OBJECTIVES,
  STATIONS,
} from '../data/curriculumData';
import { MpiPhase, StudentProgress } from '../types/mpi';
import { mpiAudio } from '../utils/audio';

interface EvaluationViewProps {
  phase: Extract<MpiPhase, 'evaluation' | 'summary'>;
  progress: StudentProgress;
  onUpdateProgress: (updater: (prev: StudentProgress) => StudentProgress) => void;
  onSetPhase: (phase: MpiPhase) => void;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  phase,
  progress,
  onUpdateProgress,
  onSetPhase,
}) => {
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [questionState, setQuestionState] = useState<'answering' | 'retry_hint' | 'resolved'>('answering');

  const currentQ = EVALUATION_QUESTIONS[qIndex];

  const handleCheckAnswer = () => {
    if (selectedOpt === null) return;
    const prevAttempts = progress.evaluationAttempts[currentQ.id] || 0;
    const isCorrect = selectedOpt === currentQ.correctIndex;

    if (isCorrect) {
      mpiAudio.playSuccess();
      onUpdateProgress((prev) => ({
        ...prev,
        evaluationAnswers: { ...prev.evaluationAnswers, [currentQ.id]: selectedOpt },
        evaluationAttempts: { ...prev.evaluationAttempts, [currentQ.id]: prevAttempts + 1 },
      }));
      setQuestionState('resolved');
    } else {
      mpiAudio.playError();
      if (prevAttempts === 0) {
        // First wrong attempt: give constructive hint + 1 retry opportunity
        onUpdateProgress((prev) => ({
          ...prev,
          evaluationAttempts: { ...prev.evaluationAttempts, [currentQ.id]: 1 },
        }));
        setQuestionState('retry_hint');
      } else {
        // Second wrong attempt: record final answer and show full concept correction
        onUpdateProgress((prev) => ({
          ...prev,
          evaluationAnswers: { ...prev.evaluationAnswers, [currentQ.id]: selectedOpt },
          evaluationAttempts: { ...prev.evaluationAttempts, [currentQ.id]: prevAttempts + 1 },
        }));
        setQuestionState('resolved');
      }
    }
  };

  const handleNextQuestion = () => {
    if (qIndex < EVALUATION_QUESTIONS.length - 1) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
      setQuestionState('answering');
    } else {
      // Compute final evaluation score (0..100):
      // Correct on 1st try = 10 pts, correct after hint = 7 pts, wrong after 2 tries = 0 pts
      let total = 0;
      EVALUATION_QUESTIONS.forEach((q) => {
        const ans =
          q.id === currentQ.id && selectedOpt !== null ? selectedOpt : progress.evaluationAnswers[q.id];
        const attempts = progress.evaluationAttempts[q.id] || 1;
        if (ans === q.correctIndex) {
          total += attempts <= 1 ? 10 : 7;
        }
      });
      const finalScore = Math.min(100, total);
      const passed = finalScore >= KKM_THRESHOLD;
      if (passed) mpiAudio.playSuccess();

      onUpdateProgress((prev) => ({
        ...prev,
        evaluationScore: finalScore,
        passedKKM: passed,
      }));
      onSetPhase('summary');
    }
  };

  const handleRetryEvaluation = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setQuestionState('answering');
    onUpdateProgress((prev) => ({
      ...prev,
      evaluationAnswers: {},
      evaluationAttempts: {},
      evaluationScore: null,
      passedKKM: false,
    }));
    onSetPhase('evaluation');
  };

  if (phase === 'evaluation') {
    const attempts = progress.evaluationAttempts[currentQ.id] || 0;
    const isResolvedCorrect = questionState === 'resolved' && selectedOpt === currentQ.correctIndex;

    return (
      <div className="fixed inset-0 z-20 pt-16 pb-6 px-4 sm:px-6 flex items-center justify-center bg-slate-950/80 overflow-y-auto">
        <div className="w-full max-w-3xl rounded-2xl bg-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl my-auto">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3 tabular-nums">
            <span>
              Soal {qIndex + 1} dari {EVALUATION_QUESTIONS.length} · {currentQ.category}
            </span>
            <span className="text-sky-300 font-medium">{currentQ.indicator}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden mb-5">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${((qIndex + 1) / EVALUATION_QUESTIONS.length) * 100}%` }}
            />
          </div>

          {/* Question Prompt */}
          <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug mb-4">
            {currentQ.question}
          </h2>

          {/* Optional Measurement Visual Aid */}
          {currentQ.visualAid && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="font-mono text-sm font-bold text-amber-300">
                {currentQ.visualAid.valueLabel}
              </div>
              <div className="text-xs text-slate-400">{currentQ.visualAid.detail}</div>
            </div>
          )}

          {/* Options */}
          <div className="space-y-2.5 mb-5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              let style = 'bg-slate-900 border-slate-800 hover:border-slate-600 text-slate-200';
              if (questionState === 'resolved') {
                if (idx === currentQ.correctIndex) {
                  style = 'bg-emerald-950 border-emerald-500 text-emerald-100';
                } else if (isSelected) {
                  style = 'bg-rose-950 border-rose-500 text-rose-100';
                }
              } else if (isSelected) {
                style = 'bg-sky-950 border-sky-500 text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={questionState === 'resolved'}
                  onClick={() => {
                    mpiAudio.playClick();
                    setSelectedOpt(idx);
                    if (questionState === 'retry_hint') setQuestionState('answering');
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-3 ${style}`}
                >
                  <span className="font-mono text-xs font-bold mt-0.5 text-slate-400">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback Area */}
          {questionState === 'retry_hint' && (
            <div className="p-3.5 rounded-xl bg-amber-950/90 border border-amber-600/60 text-amber-100 text-xs sm:text-sm mb-4 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold mb-0.5">Petunjuk Konsep (Kesempatan Memperbaiki):</div>
                <p>{currentQ.wrongHint}</p>
              </div>
            </div>
          )}

          {questionState === 'resolved' && (
            <div
              className={`p-4 rounded-xl border text-xs sm:text-sm mb-4 flex items-start gap-2.5 ${
                isResolvedCorrect
                  ? 'bg-emerald-950/90 border-emerald-600/60 text-emerald-100'
                  : 'bg-rose-950/90 border-rose-600/60 text-rose-100'
              }`}
            >
              {isResolvedCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-semibold">
                  {isResolvedCorrect
                    ? attempts <= 1
                      ? 'Benar (+10 poin)!'
                      : 'Benar setelah perbaikan (+7 poin)!'
                    : 'Jawaban Belum Tepat (0 poin)'}
                </div>
                <p>{isResolvedCorrect ? currentQ.correctFeedback : currentQ.conceptCorrection}</p>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onSetPhase('explore')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs sm:text-sm font-medium transition-colors"
            >
              Kembali ke Dunia 3D
            </button>

            {questionState !== 'resolved' ? (
              <button
                type="button"
                disabled={selectedOpt === null}
                onClick={handleCheckAnswer}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-sm font-semibold transition-colors"
              >
                Periksa Jawaban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
              >
                <span>{qIndex < EVALUATION_QUESTIONS.length - 1 ? 'Soal Berikutnya' : 'Lihat Rekap Hasil'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== SUMMARY / REFLECTION / REPORT VIEW ====================
  const evalScore = progress.evaluationScore ?? 0;
  const passed = evalScore >= KKM_THRESHOLD;
  const correctCount = EVALUATION_QUESTIONS.filter(
    (q) => progress.evaluationAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="fixed inset-0 z-20 pt-16 pb-6 px-4 sm:px-6 flex items-center justify-center bg-slate-950/85 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl max-h-[88vh] overflow-y-auto mpi-scroll">
        {/* Top Outcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-1">
              Rekap Hasil Belajar · {progress.studentName || 'Penjaga Alam'} · KKM {KKM_THRESHOLD}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {passed ? 'Selamat! Kompetensi Tuntas' : 'Perlu Penguatan Konsep'}
            </h2>
          </div>

          <div
            className={`px-5 py-3 rounded-xl border flex items-center gap-3 shrink-0 ${
              passed
                ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-100'
                : 'bg-amber-950/90 border-amber-500/60 text-amber-100'
            }`}
          >
            {passed ? (
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-7 h-7 text-amber-400" />
            )}
            <div className="tabular-nums">
              <div className="text-2xl font-display font-extrabold leading-none">{evalScore}/100</div>
              <div className="text-xs font-semibold mt-1">
                Status: {passed ? 'TUNTAS (KKM ≥ 75)' : 'BELUM TUNTAS (< 75)'}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6 tabular-nums">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Nilai Evaluasi</div>
            <div className="text-xl font-bold text-white mt-0.5">{evalScore}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Soal Benar</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">
              {correctCount}/{EVALUATION_QUESTIONS.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Pos 3D Selesai</div>
            <div className="text-xl font-bold text-sky-400 mt-0.5">
              {progress.completedStations.length}/{STATIONS.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Lencana Diraih</div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">{progress.badges.length}</div>
          </div>
        </div>

        {/* Mastery Breakdown per Learning Objective + Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h3 className="font-semibold text-white text-sm mb-3">
              Ketercapaian Tujuan Pembelajaran
            </h3>
            <div className="space-y-2.5">
              {LEARNING_OBJECTIVES.map((tp) => {
                const relatedQs = EVALUATION_QUESTIONS.filter((q) => q.indicator.startsWith(tp.code));
                const mastered = relatedQs.every(
                  (q) => progress.evaluationAnswers[q.id] === q.correctIndex
                );
                return (
                  <div key={tp.id} className="flex items-start justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-200">{tp.code}</span>{' '}
                      <span className="text-slate-400">· {tp.title}</span>
                    </div>
                    <span
                      className={`font-semibold whitespace-nowrap ${
                        mastered ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {mastered ? 'Tercapai' : 'Perlu Latihan'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <h3 className="font-semibold text-white text-sm mb-3">Lencana Penjaga Alam</h3>
            {progress.badges.length === 0 ? (
              <p className="text-xs text-slate-400">
                Jelajahi Pos 1–4 di dunia 3D untuk membuka seluruh lencana Penjaga Alam.
              </p>
            ) : (
              <div className="space-y-2">
                {progress.badges.map((b) => (
                  <div key={b} className="flex items-center gap-2.5 text-xs text-amber-200">
                    <Award className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="font-medium">{b}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Student Reflection */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 mb-6 space-y-3">
          <h3 className="font-semibold text-white text-sm">Refleksi Diri Siswa</h3>
          <p className="text-xs text-slate-400">
            Tuliskan satu hal paling penting yang kamu pelajari tentang Besaran &amp; Satuan dalam
            menjaga alam:
          </p>
          <textarea
            rows={2}
            value={progress.reflectionText}
            onChange={(e) =>
              onUpdateProgress((prev) => ({ ...prev, reflectionText: e.target.value }))
            }
            placeholder="Contoh: Saya belajar bahwa satuan baku seperti meter dan kilogram membuat pengukuran seragam..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRetryEvaluation}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{passed ? 'Kerjakan Ulang Evaluasi' : 'Ulangi Evaluasi (Remedial)'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-medium transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Rekap</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSetPhase('explore')}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
          >
            Kembali ke Lembah 3D
          </button>
        </div>
      </div>
    </div>
  );
};
