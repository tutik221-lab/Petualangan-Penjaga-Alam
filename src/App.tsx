/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { EvaluationView } from './components/EvaluationView';
import { MissionModal } from './components/MissionModal';
import { OpeningAndBriefing } from './components/OpeningAndBriefing';
import { BlueprintModal, HelpModal, PocketBookModal } from './components/ReferenceModals';
import { TopBar } from './components/TopBar';
import { NatureWorldCanvas, WorldSyncState } from './three/NatureWorldCanvas';
import { CameraMode, MpiPhase, StationId, StudentProgress } from './types/mpi';
import { mpiAudio } from './utils/audio';

const STORAGE_KEY = 'penjaga_alam_mpi_progress_v1';

const INITIAL_PROGRESS: StudentProgress = {
  studentName: '',
  completedStations: [],
  stationScores: { pos1: 0, pos2: 0, pos3: 0, pos4: 0 },
  badges: [],
  evaluationAnswers: {},
  evaluationAttempts: {},
  evaluationScore: null,
  passedKKM: false,
  reflectionText: '',
  confidenceRating: 5,
};

export default function App() {
  const [phase, setPhase] = useState<MpiPhase>('opening');
  const [progress, setProgress] = useState<StudentProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_PROGRESS;
  });

  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [nearStation, setNearStation] = useState<StationId | null>(null);
  const [hoveredStation, setHoveredStation] = useState<StationId | null>(null);
  const [teleportTarget, setTeleportTarget] = useState<{ id: StationId; seq: number } | null>(null);
  const [joystickInput, setJoystickInput] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [balanceTilt, setBalanceTilt] = useState<number>(0.22);
  const [cylinderSubmerged, setCylinderSubmerged] = useState<boolean>(false);

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showPocketBook, setShowPocketBook] = useState<boolean>(false);
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    return () => {
      mpiAudio.dispose();
    };
  }, []);

  const handleSetPhase = useCallback((nextPhase: MpiPhase) => {
    mpiAudio.playClick();
    if (nextPhase === 'explore') {
      mpiAudio.startGentleNatureChime();
    }
    setActiveStation(null);
    setPhase(nextPhase);
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    mpiAudio.setMuted(next);
    if (!next) mpiAudio.playClick();
  }, [isMuted]);

  const handleTeleportStation = useCallback((id: StationId) => {
    mpiAudio.playClick();
    setTeleportTarget((prev) => ({ id, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleSelectStation = useCallback((id: StationId) => {
    setActiveStation(id);
  }, []);

  const handleCompleteStation = useCallback(
    (stationId: StationId, score: number, badgeName: string) => {
      setProgress((prev) => {
        const completed = prev.completedStations.includes(stationId)
          ? prev.completedStations
          : [...prev.completedStations, stationId];
        const badges = prev.badges.includes(badgeName)
          ? prev.badges
          : [...prev.badges, badgeName];
        return {
          ...prev,
          completedStations: completed,
          stationScores: { ...prev.stationScores, [stationId]: score },
          badges,
        };
      });
    },
    []
  );

  const totalMissionScore = useMemo(
    () =>
      progress.stationScores.pos1 +
      progress.stationScores.pos2 +
      progress.stationScores.pos3 +
      progress.stationScores.pos4,
    [progress.stationScores]
  );

  const syncState: WorldSyncState = useMemo(
    () => ({
      cameraMode,
      completedStations: progress.completedStations,
      activeStation,
      teleportTarget,
      joystickInput,
      balanceTilt,
      cylinderSubmerged,
      passedKKM: progress.passedKKM,
      isExplorationActive: phase === 'explore',
    }),
    [
      cameraMode,
      progress.completedStations,
      activeStation,
      teleportTarget,
      joystickInput,
      balanceTilt,
      cylinderSubmerged,
      progress.passedKKM,
      phase,
    ]
  );

  const handleStartEvaluation = useCallback(() => {
    mpiAudio.playClick();
    setActiveStation(null);
    if (progress.evaluationScore !== null) {
      setPhase('summary');
    } else {
      setPhase('evaluation');
    }
  }, [progress.evaluationScore]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950 select-none">
      {/* Persistent Full-Viewport 3D WebGL World */}
      <NatureWorldCanvas
        syncState={syncState}
        onNearStationChange={setNearStation}
        onSelectStation={handleSelectStation}
        onHoverStationChange={setHoveredStation}
      />

      {/* Minimal Top Bar */}
      <TopBar
        phase={phase}
        studentName={progress.studentName}
        completedStations={progress.completedStations}
        totalMissionScore={totalMissionScore}
        evaluationScore={progress.evaluationScore}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenPocketBook={() => {
          mpiAudio.playClick();
          setShowPocketBook(true);
        }}
        onOpenBlueprint={() => {
          mpiAudio.playClick();
          setShowBlueprint(true);
        }}
        onOpenHelp={() => {
          mpiAudio.playClick();
          setShowHelp(true);
        }}
        onStartEvaluation={handleStartEvaluation}
        onBackToExplore={() => handleSetPhase('explore')}
      />

      {/* Opening / Guide / Briefing Phases */}
      {(phase === 'opening' || phase === 'guide' || phase === 'briefing') && (
        <OpeningAndBriefing
          phase={phase}
          studentName={progress.studentName}
          onChangeName={(name) =>
            setProgress((prev) => ({ ...prev, studentName: name }))
          }
          onSetPhase={handleSetPhase}
          onOpenBlueprint={() => {
            mpiAudio.playClick();
            setShowBlueprint(true);
          }}
        />
      )}

      {/* 3D Exploration HUD (Collapsible Bottom Dock + Active Station Panel) */}
      {phase === 'explore' && !activeStation && (
        <BottomDock
          cameraMode={cameraMode}
          completedStations={progress.completedStations}
          nearStation={nearStation}
          hoveredStation={hoveredStation}
          onChangeCameraMode={(m) => {
            mpiAudio.playClick();
            setCameraMode(m);
          }}
          onTeleportStation={handleTeleportStation}
          onInspectStation={handleSelectStation}
          onJoystickMove={setJoystickInput}
        />
      )}

      {phase === 'explore' && activeStation && (
        <MissionModal
          stationId={activeStation}
          isCompleted={progress.completedStations.includes(activeStation)}
          onClose={() => {
            mpiAudio.playClick();
            setActiveStation(null);
          }}
          onCompleteStation={handleCompleteStation}
          onBalanceTiltChange={setBalanceTilt}
          onCylinderSubmergedChange={setCylinderSubmerged}
          onStartEvaluation={handleStartEvaluation}
        />
      )}

      {/* Evaluation & Summary Phases */}
      {(phase === 'evaluation' || phase === 'summary') && (
        <EvaluationView
          phase={phase}
          progress={progress}
          onUpdateProgress={setProgress}
          onSetPhase={handleSetPhase}
        />
      )}

      {/* Reference Modals (Buku Saku, Rancangan MPI, Panduan) */}
      {showPocketBook && <PocketBookModal onClose={() => setShowPocketBook(false)} />}
      {showBlueprint && <BlueprintModal onClose={() => setShowBlueprint(false)} />}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </div>
  );
}
