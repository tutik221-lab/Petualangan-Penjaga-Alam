import React from 'react';
import {
  ArrowRight,
  Compass,
  Gamepad2,
  MousePointerClick,
  Ruler,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { KKM_THRESHOLD, LEARNING_OBJECTIVES, STATIONS } from '../data/curriculumData';
import { MpiPhase } from '../types/mpi';

interface OpeningAndBriefingProps {
  phase: Extract<MpiPhase, 'opening' | 'guide' | 'briefing'>;
  studentName: string;
  onChangeName: (name: string) => void;
  onSetPhase: (phase: MpiPhase) => void;
  onOpenBlueprint: () => void;
}

export const OpeningAndBriefing: React.FC<OpeningAndBriefingProps> = ({
  phase,
  studentName,
  onChangeName,
  onSetPhase,
  onOpenBlueprint,
}) => {
  if (phase === 'opening') {
    return (
      <div className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6 bg-slate-950/65">
        <div className="w-full max-w-2xl rounded-2xl bg-slate-950/95 border border-slate-800 p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium mb-3">
            <span>IPA SMP Kelas VII</span>
            <span aria-hidden="true">·</span>
            <span>Materi Besaran &amp; Satuan</span>
            <span aria-hidden="true">·</span>
            <span>KKM {KKM_THRESHOLD}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Petualangan Penjaga Alam
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
            Jelajahi dunia virtual 3D <strong className="text-white">Lembah Lestari</strong>, temukan
            permasalahan ekosistem di empat pos penelitian, dan gunakan konsep{' '}
            <strong className="text-emerald-300">Besaran, Satuan Baku SI, dan Alat Ukur</strong> untuk
            memulihkan keseimbangan alam.
          </p>

          <div className="mb-6">
            <label htmlFor="student-name-input" className="block text-xs font-semibold text-slate-300 mb-2">
              Nama Penjaga Alam (Siswa)
            </label>
            <input
              id="student-name-input"
              type="text"
              value={studentName}
              onChange={(e) => onChangeName(e.target.value)}
              placeholder="Contoh: Raka Pratama — VII A"
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSetPhase('guide')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm sm:text-base transition-colors"
            >
              <span>Mulai Petualangan</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onSetPhase('explore')}
              className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-sm transition-colors"
            >
              Langsung ke Dunia 3D
            </button>

            <button
              type="button"
              onClick={onOpenBlueprint}
              className="px-4 py-3 rounded-xl text-sky-300 hover:text-sky-200 hover:bg-slate-900 font-medium text-sm transition-colors"
            >
              Dokumen Rancangan MPI
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'guide') {
    return (
      <div className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 overflow-y-auto">
        <div className="w-full max-w-3xl rounded-2xl bg-slate-950/95 border border-slate-800 p-6 sm:p-8 shadow-2xl my-auto">
          <div className="text-xs font-medium text-sky-300 mb-2">
            Identitas Media · Petunjuk Penggunaan
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
            Cara Menjelajahi Dunia Virtual 3D
          </h2>
          <p className="text-sm text-slate-300 mb-6">
            Media Pembelajaran Interaktif (MPI) ini dapat dijalankan di laptop, tablet, maupun smartphone.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-2.5 mb-2">
                <Gamepad2 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-white text-sm">1. Menggerakkan Karakter</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Di laptop: tekan tombol <strong className="text-white">W, A, S, D</strong> atau{' '}
                <strong className="text-white">Panah</strong>. Di HP/tablet: aktifkan tombol{' '}
                <strong className="text-white">Joystick</strong> di panel bawah atau klik langsung pos misi.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-2.5 mb-2">
                <Compass className="w-5 h-5 text-sky-400" />
                <h3 className="font-semibold text-white text-sm">2. Memutar Kamera 360°</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Seret layar dengan mouse atau jari untuk memutar sudut pandang, serta scroll/cubit untuk
                memperbesar (zoom) objek 3D.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-2.5 mb-2">
                <MousePointerClick className="w-5 h-5 text-amber-400" />
                <h3 className="font-semibold text-white text-sm">3. Interaksi Objek &amp; Pos Misi</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Dekati pos bercahaya lalu tekan <strong className="text-white">E</strong>, atau klik
                langsung stasiun 3D / tombol <strong className="text-white">Pos 1–4</strong> di dock bawah.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-2.5 mb-2">
                <ShieldCheck className="w-5 h-5 text-violet-400" />
                <h3 className="font-semibold text-white text-sm">4. Ketuntasan &amp; KKM 75</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Selesaikan aktivitas di Pos 1–4 untuk mengumpulkan lencana, lalu kerjakan 10 soal
                Evaluasi Akhir hingga mencapai skor minimal <strong className="text-emerald-300">75</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onSetPhase('opening')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm font-medium transition-colors"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => onSetPhase('briefing')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
            >
              <span>Lanjut ke Misi &amp; Tujuan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // phase === 'briefing'
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-slate-950/95 border border-slate-800 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto mpi-scroll">
        <div className="text-xs font-medium text-emerald-300 mb-1">
          Pengenalan Karakter &amp; Tujuan Pembelajaran
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
          Selamat Datang, {studentName || 'Penjaga Alam'}!
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          Stasiun riset alam di <strong className="text-white">Lembah Lestari</strong> mengalami gangguan
          data pengukuran: jembatan desa salah ukuran karena memakai jengkal, neraca laboratorium belum
          seimbang, dan kebun bibit perlu perhitungan luas serta volume. Tugasmu adalah menuntaskan
          4 Pos Misi secara berurutan.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Tujuan Pembelajaran yang Akan Dicapai</span>
            </h3>
            <div className="space-y-2.5">
              {LEARNING_OBJECTIVES.map((tp) => (
                <div key={tp.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-emerald-400">{tp.code} · {tp.title}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{tp.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
              <Ruler className="w-4 h-4 text-sky-400" />
              <span>Peta 4 Pos Petualangan 3D</span>
            </h3>
            <div className="space-y-2.5">
              {STATIONS.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs font-bold text-white mb-0.5">{s.title}</div>
                  <div className="text-xs text-sky-300 mb-1">{s.subtitle}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{s.problemStory}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => onSetPhase('guide')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm font-medium transition-colors"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={() => onSetPhase('explore')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
          >
            <span>Masuk ke Dunia Virtual 3D</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
