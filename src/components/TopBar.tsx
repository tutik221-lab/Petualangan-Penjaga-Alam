import React from 'react';
import { BookOpen, ClipboardList, HelpCircle, Volume2, VolumeX } from 'lucide-react';
import { KKM_THRESHOLD, STATIONS } from '../data/curriculumData';
import { MpiPhase, StationId } from '../types/mpi';

interface TopBarProps {
  phase: MpiPhase;
  studentName: string;
  completedStations: StationId[];
  totalMissionScore: number;
  evaluationScore: number | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenPocketBook: () => void;
  onOpenBlueprint: () => void;
  onOpenHelp: () => void;
  onStartEvaluation: () => void;
  onBackToExplore: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  phase,
  studentName,
  completedStations,
  totalMissionScore,
  evaluationScore,
  isMuted,
  onToggleMute,
  onOpenPocketBook,
  onOpenBlueprint,
  onOpenHelp,
  onStartEvaluation,
  onBackToExplore,
}) => {
  const allStationsDone = completedStations.length === STATIONS.length;

  return (
    <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-6 py-3 bg-slate-950/90 border-b border-slate-800/90 text-slate-100">
      {/* Zone 1: Single-line Brand Title + Clean unboxed metadata */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          Petualangan Penjaga Alam
        </span>
        {phase === 'explore' && (
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap tabular-nums">
            <span aria-hidden="true">·</span>
            <span className="text-slate-200 font-medium">{studentName || 'Penjaga Alam'}</span>
            <span aria-hidden="true">·</span>
            <span>Pos {completedStations.length}/{STATIONS.length}</span>
            <span aria-hidden="true">·</span>
            <span>Skor Misi {totalMissionScore}</span>
            <span aria-hidden="true">·</span>
            <span>KKM {KKM_THRESHOLD}</span>
          </div>
        )}
      </div>

      {/* Zone 2: Clean single-line utility links */}
      <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={onOpenPocketBook}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Buku Saku</span>
        </button>

        <button
          type="button"
          onClick={onOpenBlueprint}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <ClipboardList className="w-4 h-4 text-sky-400" />
          <span className="hidden md:inline">Rancangan MPI</span>
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-amber-400" />
          <span className="hidden lg:inline">Panduan</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Aktifkan suara' : 'Matikan suara'}
          className="inline-flex items-center justify-center p-2 text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors shrink-0"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
        </button>
      </nav>

      {/* Zone 3: 1 Primary Action */}
      <div className="shrink-0">
        {phase === 'explore' && (
          <button
            type="button"
            onClick={onStartEvaluation}
            className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              allStationsDone
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {evaluationScore !== null ? 'Rekap & Evaluasi' : allStationsDone ? 'Mulai Evaluasi' : 'Evaluasi Akhir'}
          </button>
        )}
        {(phase === 'evaluation' || phase === 'summary') && (
          <button
            type="button"
            onClick={onBackToExplore}
            className="px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            Kembali ke Dunia 3D
          </button>
        )}
      </div>
    </header>
  );
};
