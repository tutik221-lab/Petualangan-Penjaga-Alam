import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Gamepad2,
  MapPin,
} from 'lucide-react';
import { STATIONS } from '../data/curriculumData';
import { CameraMode, StationId } from '../types/mpi';

interface BottomDockProps {
  cameraMode: CameraMode;
  completedStations: StationId[];
  nearStation: StationId | null;
  hoveredStation: StationId | null;
  onChangeCameraMode: (mode: CameraMode) => void;
  onTeleportStation: (id: StationId) => void;
  onInspectStation: (id: StationId) => void;
  onJoystickMove: (vec: { x: number; y: number }) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  cameraMode,
  completedStations,
  nearStation,
  hoveredStation,
  onChangeCameraMode,
  onTeleportStation,
  onInspectStation,
  onJoystickMove,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(false);

  const activePromptStation = nearStation || hoveredStation;
  const promptMeta = activePromptStation
    ? STATIONS.find((s) => s.id === activePromptStation)
    : null;

  const setDir = (x: number, y: number) => {
    onJoystickMove({ x, y });
  };

  return (
    <>
      {/* Proximity or Hover Action Bar (clean, never blocks center 3D model) */}
      {promptMeta && (
        <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-950/95 border border-emerald-500/50 shadow-lg max-w-[92vw]">
          <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {promptMeta.title}
            </p>
            <p className="text-[11px] text-slate-400 truncate">{promptMeta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onInspectStation(promptMeta.id)}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Periksa [E]
          </button>
        </div>
      )}

      {/* Optional On-Screen Touch D-Pad (Bottom-Left) for Smartphone / Tablet */}
      {showTouchPad && !collapsed && (
        <div
          className="fixed bottom-24 left-4 z-20 grid grid-cols-3 gap-1.5 p-2 rounded-xl bg-slate-950/90 border border-slate-800 select-none touch-none"
          aria-label="Kontrol Arah Karakter"
        >
          <div />
          <button
            type="button"
            onPointerDown={() => setDir(0, -1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-800 active:bg-emerald-600 text-white"
            aria-label="Maju"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => setDir(-1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-800 active:bg-emerald-600 text-white"
            aria-label="Kiri"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDir(0, 1)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-800 active:bg-emerald-600 text-white"
            aria-label="Mundur"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onPointerDown={() => setDir(1, 0)}
            onPointerUp={() => setDir(0, 0)}
            onPointerLeave={() => setDir(0, 0)}
            className="w-11 h-11 flex items-center justify-center rounded-lg bg-slate-800 active:bg-emerald-600 text-white"
            aria-label="Kanan"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-20 transition-transform duration-200 w-[min(940px,95vw)] ${
          collapsed ? 'bottom-0 translate-y-[calc(100%-34px)]' : 'bottom-4 translate-y-0'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-slate-950/95 border border-b-0 border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
          >
            {collapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tampilkan Kontrol</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sembunyikan Kontrol</span>
              </>
            )}
          </button>
        </div>

        <div className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-slate-950/95 border border-slate-800 shadow-2xl flex flex-wrap items-center justify-between gap-2.5">
          {/* Pos Misi Quick-Travel & Inspect */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
            <span className="hidden lg:inline text-[11px] font-medium text-slate-400 mr-1 whitespace-nowrap">
              Pos Misi:
            </span>
            {STATIONS.map((s) => {
              const done = completedStations.includes(s.id);
              const isNear = nearStation === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onTeleportStation(s.id);
                    onInspectStation(s.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    done
                      ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-900/90'
                      : isNear
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-900 text-slate-200 border border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>Pos {s.order}</span>
                </button>
              );
            })}
          </div>

          {/* Camera Mode + Touch D-Pad Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
              <button
                type="button"
                onClick={() => onChangeCameraMode('follow')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  cameraMode === 'follow'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ikuti</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeCameraMode('orbit')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  cameraMode === 'orbit'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Bebas 360°</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeCameraMode('overview')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  cameraMode === 'overview'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lembah</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowTouchPad((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                showTouchPad
                  ? 'bg-sky-600 text-white border-sky-500'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
              }`}
              title="Tampilkan tombol arah layar sentuh"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Joystick</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
