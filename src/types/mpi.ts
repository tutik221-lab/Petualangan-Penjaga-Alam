export type MpiPhase = 'opening' | 'guide' | 'briefing' | 'explore' | 'evaluation' | 'summary';

export type StationId = 'pos1' | 'pos2' | 'pos3' | 'pos4';

export type CameraMode = 'follow' | 'orbit' | 'overview';

export interface LearningObjective {
  id: string;
  code: string;
  title: string;
  description: string;
  linkedStation: string;
}

export interface StationMeta {
  id: StationId;
  order: number;
  title: string;
  subtitle: string;
  topic: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  badgeName: string;
  badgeDesc: string;
  problemStory: string;
  objectiveIds: string[];
}

export interface MaterialCard {
  id: string;
  title: string;
  category: 'konsep' | 'pokok' | 'turunan' | 'alat';
  summary: string;
  details: string[];
  tableRows?: { col1: string; col2: string; col3: string; col4?: string }[];
}

export interface QuizQuestion {
  id: string;
  indicator: string;
  category: 'Konsep Dasar' | 'Contoh & Noncontoh' | 'Analisis Kasus' | 'Pembacaan Alat Ukur' | 'Penerapan Harian';
  question: string;
  visualAid?: {
    type: 'ruler' | 'scale' | 'cylinder' | 'thermometer' | 'conversion';
    valueLabel: string;
    detail: string;
  };
  options: string[];
  correctIndex: number;
  correctFeedback: string;
  wrongHint: string;
  conceptCorrection: string;
}

export interface StoryboardScene {
  sceneNo: number;
  name: string;
  objective: string;
  visualDesc: string;
  objects3D: string;
  characterAnim: string;
  material: string;
  studentActivity: string;
  interactionResponse: string;
  navigation: string;
  feedback: string;
}

export interface StudentProgress {
  studentName: string;
  completedStations: StationId[];
  stationScores: Record<StationId, number>;
  badges: string[];
  evaluationAnswers: Record<string, number>;
  evaluationAttempts: Record<string, number>;
  evaluationScore: number | null;
  passedKKM: boolean;
  reflectionText: string;
  confidenceRating: number;
}
