import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Droplets,
  HelpCircle,
  Ruler,
  Scale,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { STATIONS } from '../data/curriculumData';
import { StationId } from '../types/mpi';
import { mpiAudio } from '../utils/audio';

interface MissionModalProps {
  stationId: StationId;
  isCompleted: boolean;
  onClose: () => void;
  onCompleteStation: (stationId: StationId, score: number, badgeName: string) => void;
  onBalanceTiltChange: (tiltRad: number) => void;
  onCylinderSubmergedChange: (submerged: boolean) => void;
  onStartEvaluation: () => void;
}

export const MissionModal: React.FC<MissionModalProps> = ({
  stationId,
  isCompleted,
  onClose,
  onCompleteStation,
  onBalanceTiltChange,
  onCylinderSubmergedChange,
  onStartEvaluation,
}) => {
  const meta = STATIONS.find((s) => s.id === stationId)!;

  // ==================== POS 1 STATE ====================
  const [p1Step, setP1Step] = useState<1 | 2>(1);
  const [p1ChoiceA, setP1ChoiceA] = useState<number | null>(null);
  const [rulerEndM, setRulerEndM] = useState<number>(2.0); // Gap is from 0.5 m to 2.9 m => 2.4 m
  const [p1LengthInput, setP1LengthInput] = useState<string>('');
  const [p1UnitChoice, setP1UnitChoice] = useState<string>('meter');
  const [p1Feedback, setP1Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // ==================== POS 2 STATE ====================
  const [p2Step, setP2Step] = useState<1 | 2>(1);
  const classifyItems = [
    { id: 'c1', label: 'Massa batu (245 g)', answer: 'pokok' },
    { id: 'c2', label: 'Suhu air sungai (298 K)', answer: 'pokok' },
    { id: 'c3', label: 'Kecepatan arus (2 m/s)', answer: 'turunan' },
    { id: 'c4', label: 'Keindahan lembah', answer: 'bukan' },
    { id: 'c5', label: 'Waktu aliran (15 s)', answer: 'pokok' },
    { id: 'c6', label: 'Luas kolam (12 m²)', answer: 'turunan' },
  ] as const;
  const [p2Class, setP2Class] = useState<Record<string, string>>({});
  const [p2ClassFeedback, setP2ClassFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [scaleMassG, setScaleMassG] = useState<number>(0); // Target = 245 g
  const [p2KgInput, setP2KgInput] = useState<string>('');
  const [p2Feedback, setP2Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Sync live 3D balance scale tilt whenever scaleMassG changes
  useEffect(() => {
    if (stationId !== 'pos2') return;
    const diff = 245 - scaleMassG; // positive => left pan heavier => positive Z rotation
    const tilt = Math.max(-0.26, Math.min(0.26, (diff / 245) * 0.25));
    onBalanceTiltChange(tilt);
  }, [stationId, scaleMassG, onBalanceTiltChange]);

  // ==================== POS 3 STATE ====================
  const [p3Submerged, setP3Submerged] = useState<boolean>(false);
  const [p3AreaInput, setP3AreaInput] = useState<string>('');
  const [p3VolInput, setP3VolInput] = useState<string>('');
  const [p3DensityInput, setP3DensityInput] = useState<string>('');
  const [p3SpeedInput, setP3SpeedInput] = useState<string>('');
  const [p3Feedback, setP3Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // ==================== POS 4 STATE ====================
  const p4Cases = [
    {
      title: 'Kasus 1 · Posisi Mata Saat Membaca Mistar',
      prompt:
        'Saat mengukur tinggi bibit meranti dengan mistar, posisi mata Raka agak miring dari sebelah kiri sehingga bacaan bergeser. Tindakan apa yang benar untuk mencegah kesalahan paralaks?',
      options: [
        'Memiringkan mistar mengikuti posisi kepala',
        'Memposisikan mata tegak lurus tepat di depan skala yang dibaca',
        'Mengganti mistar dengan jengkal tangan',
      ],
      correct: 1,
      explain:
        'Kesalahan paralaks dihindari dengan memposisikan mata tegak lurus terhadap garis skala alat ukur.',
    },
    {
      title: 'Kasus 2 · Memilih Alat Ukur Kawat Sensor',
      prompt:
        'Kabel sensor curah hujan putus dan harus diganti kawat berdiameter sekitar 1,25 mm. Alat ukur manakah yang paling teliti (0,01 mm) untuk memastikannya?',
      options: ['Meteran gulung 5 m', 'Mistar 30 cm', 'Mikrometer sekrup'],
      correct: 2,
      explain:
        'Mikrometer sekrup memiliki ketelitian 0,01 mm sehingga paling tepat untuk mengukur diameter kawat tipis.',
    },
    {
      title: 'Kasus 3 · Pelaporan Waktu Pengamatan ke SI',
      prompt:
        'Laporan pengamatan alat penyiram otomatis mencatat durasi kerja selama 2 menit. Bagaimana penulisan waktu yang benar dalam Satuan Internasional (SI)?',
      options: ['120 sekon (s)', '20 sekon (s)', '0,2 jam'],
      correct: 0,
      explain:
        'Satuan SI untuk waktu adalah sekon (s). Karena 1 menit = 60 s, maka 2 menit = 120 s.',
    },
  ];
  const [p4Answers, setP4Answers] = useState<Record<number, number>>({});
  const [p4Feedback, setP4Feedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Handlers
  const handlePos1Step1 = (idx: number) => {
    setP1ChoiceA(idx);
    if (idx === 1) {
      mpiAudio.playSuccess();
      setP1Feedback({
        ok: true,
        msg: 'Tepat! Jengkal termasuk satuan tidak baku karena panjang telapak tangan tiap orang berbeda. Kita butuh satuan baku (meter).',
      });
      setTimeout(() => {
        setP1Feedback(null);
        setP1Step(2);
      }, 1100);
    } else {
      mpiAudio.playError();
      setP1Feedback({
        ok: false,
        msg: 'Coba perhatikan: panjang tangan Budi dan Dika berbeda. Apakah jengkal diakui secara standar internasional?',
      });
    }
  };

  const handlePos1Verify = () => {
    const val = parseFloat(p1LengthInput.replace(',', '.'));
    if (isNaN(val)) {
      mpiAudio.playError();
      setP1Feedback({ ok: false, msg: 'Masukkan hasil pengukuran panjang celah jembatan dalam angka.' });
      return;
    }
    const isMeterValid = p1UnitChoice === 'meter' && Math.abs(val - 2.4) < 0.05;
    const isCmValid = p1UnitChoice === 'cm' && Math.abs(val - 240) < 1;

    if (isMeterValid || isCmValid) {
      mpiAudio.playSuccess();
      setP1Feedback({
        ok: true,
        msg: 'Luar biasa! Panjang celah = 2,9 m − 0,5 m = 2,4 m (240 cm). Papan jembatan 3D kini terpasang presisi!',
      });
      onCompleteStation('pos1', 25, meta.badgeName);
    } else if (Math.abs(val - 2.9) < 0.05) {
      mpiAudio.playError();
      setP1Feedback({
        ok: false,
        msg: 'Hati-hati! Pangkal celah dimulai pada angka 0,5 m, bukan 0 m. Kurangkan nilai akhir (2,9 m) dengan nilai awal (0,5 m)!',
      });
    } else {
      mpiAudio.playError();
      setP1Feedback({
        ok: false,
        msg: 'Hasil belum tepat. Geser penanda meteran ke ujung celah (2,9 m), lalu hitung selisihnya dari pangkal celah (0,5 m).',
      });
    }
  };

  const handlePos2ClassifyCheck = () => {
    const allAnswered = classifyItems.every((it) => p2Class[it.id]);
    if (!allAnswered) {
      mpiAudio.playError();
      setP2ClassFeedback({ ok: false, msg: 'Kelompokkan seluruh 6 temuan sebelum memeriksa.' });
      return;
    }
    const wrong = classifyItems.filter((it) => p2Class[it.id] !== it.answer);
    if (wrong.length === 0) {
      mpiAudio.playSuccess();
      setP2ClassFeedback({
        ok: true,
        msg: 'Sempurna! Semua Besaran Pokok, Turunan, dan Bukan Besaran terklasifikasi benar. Lanjut menimbang di Neraca 3D!',
      });
      setTimeout(() => {
        setP2ClassFeedback(null);
        setP2Step(2);
      }, 1000);
    } else {
      mpiAudio.playError();
      setP2ClassFeedback({
        ok: false,
        msg: `Masih ada ${wrong.length} item tertukar (${wrong.map((w) => w.label).join(', ')}). Ingat: keindahan tidak punya satuan ukur!`,
      });
    }
  };

  const handlePos2VerifyScale = () => {
    if (scaleMassG !== 245) {
      mpiAudio.playError();
      setP2Feedback({
        ok: false,
        msg:
          scaleMassG < 245
            ? `Neraca 3D masih miring ke kiri (${scaleMassG} g < massa batu). Tambahkan anak timbangan lagi!`
            : `Neraca 3D miring ke kanan (${scaleMassG} g terlalu berat). Kurangi atau reset anak timbangan.`,
      });
      return;
    }
    const kgVal = parseFloat(p2KgInput.replace(',', '.'));
    if (Math.abs(kgVal - 0.245) < 0.002) {
      mpiAudio.playSuccess();
      setP2Feedback({
        ok: true,
        msg: 'Seimbang sempurna! Massa batu 245 g = 0,245 kg (SI). Neraca Hidrologi telah terkalibrasi!',
      });
      onCompleteStation('pos2', 25, meta.badgeName);
    } else {
      mpiAudio.playError();
      setP2Feedback({
        ok: false,
        msg: 'Neraca sudah seimbang pada 245 g, tetapi konversi ke kg belum tepat. Ingat: 1 kg = 1.000 g (bagi 1.000).',
      });
    }
  };

  const handlePos3Verify = () => {
    const area = parseFloat(p3AreaInput.replace(',', '.'));
    const vol = parseFloat(p3VolInput.replace(',', '.'));
    const dens = parseFloat(p3DensityInput.replace(',', '.'));
    const spd = parseFloat(p3SpeedInput.replace(',', '.'));

    if (!p3Submerged && !isCompleted) {
      mpiAudio.playError();
      setP3Feedback({
        ok: false,
        msg: 'Tekan tombol "Celupkan Batu Uji ke Gelas Ukur 3D" terlebih dahulu untuk mengamati kenaikan air!',
      });
      return;
    }

    const errors: string[] = [];
    if (Math.abs(area - 24) > 0.1) errors.push('Luas lahan (6 m × 4 m = 24 m²)');
    if (Math.abs(vol - 25) > 0.5) errors.push('Volume batu (V₂ − V₁ = 65 − 40 = 25 mL)');
    if (Math.abs(dens - 3) > 0.1) errors.push('Massa jenis (m / V = 75 g / 25 cm³)');
    if (Math.abs(spd - 3) > 0.1) errors.push('Kelajuan angin (30 m / 10 s)');

    if (errors.length === 0) {
      mpiAudio.playSuccess();
      setP3Feedback({
        ok: true,
        msg: 'Analisis tepat! Luas 24 m², Volume 25 cm³, Massa Jenis 3 g/cm³, dan Kelajuan 3 m/s. Semua besaran turunan berhasil dihitung!',
      });
      onCompleteStation('pos3', 25, meta.badgeName);
    } else {
      mpiAudio.playError();
      setP3Feedback({
        ok: false,
        msg: `Periksa kembali perhitungan: ${errors.join(' · ')}.`,
      });
    }
  };

  const handlePos4Verify = () => {
    const allPicked = p4Cases.every((_, idx) => p4Answers[idx] !== undefined);
    if (!allPicked) {
      mpiAudio.playError();
      setP4Feedback({ ok: false, msg: 'Pilih keputusan terbaik untuk ketiga kasus Penjaga Alam.' });
      return;
    }
    const wrongIdx = p4Cases
      .map((c, i) => (p4Answers[i] !== c.correct ? i + 1 : null))
      .filter((x) => x !== null);
    if (wrongIdx.length === 0) {
      mpiAudio.playSuccess();
      setP4Feedback({
        ok: true,
        msg: 'Semua keputusan ilmiah benar! Kristal Energi Menara menyala dan Gerbang Evaluasi Akhir kini terbuka!',
      });
      onCompleteStation('pos4', 25, meta.badgeName);
    } else {
      mpiAudio.playError();
      setP4Feedback({
        ok: false,
        msg: `Keputusan pada Kasus ${wrongIdx.join(', ')} masih perlu diperbaiki. Perhatikan ketelitian alat dan satuan SI.`,
      });
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 top-14 z-30 flex items-end sm:items-center justify-end sm:p-6 pointer-events-none">
      {/* Side/Bottom Mission Panel — leaves left side of 3D station visible! */}
      <div className="pointer-events-auto w-full sm:w-[490px] max-h-[82vh] sm:max-h-[86vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-slate-950/96 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-slate-900/70">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400 mb-0.5">
              <span>{meta.topic}</span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-300">Misi Selesai</span>
                </>
              )}
            </div>
            <h2 className="font-display text-lg font-bold text-white leading-snug">{meta.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel pos"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto mpi-scroll space-y-4 text-sm text-slate-200">
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900 p-3.5 rounded-xl border border-slate-800">
            {meta.problemStory}
          </p>

          {/* ================= POS 1 UI ================= */}
          {stationId === 'pos1' && (
            <div className="space-y-4">
              {p1Step === 1 ? (
                <>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                    <div className="flex items-center gap-2 font-semibold text-white text-sm">
                      <HelpCircle className="w-4 h-4 text-amber-400" />
                      <span>Langkah 1: Identifikasi Masalah Pengukuran</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Budi mengukur lebar celah jembatan dan mendapat <strong className="text-white">12 jengkal</strong>.
                      Dika mengukur celah yang sama dan mendapat <strong className="text-white">10 jengkal</strong>.
                      Mengapa hal ini terjadi?
                    </p>
                    <div className="space-y-2">
                      {[
                        'Jembatan melebar dengan sendirinya saat diukur Dika',
                        'Jengkal adalah satuan tidak baku karena ukuran tangan setiap orang berbeda',
                        'Budi seharusnya mengukur memakai kilogram',
                      ].map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePos1Step1(idx)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                            p1ChoiceA === idx
                              ? idx === 1
                                ? 'bg-emerald-950 border-emerald-500 text-emerald-100'
                                : 'bg-rose-950 border-rose-500 text-rose-100'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-200'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3.5">
                  <div className="flex items-center gap-2 font-semibold text-white text-sm">
                    <Ruler className="w-4 h-4 text-amber-400" />
                    <span>Langkah 2: Simulasi Mistar/Meteran Jembatan</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Pangkal celah jembatan tepat di posisi <strong className="text-amber-300 font-mono">0,5 m</strong>.
                    Geser ujung meteran sampai ke ujung celah (<strong className="text-amber-300 font-mono">2,9 m</strong>),
                    lalu hitung panjang papan kayu yang dibutuhkan!
                  </p>

                  {/* Interactive Visual Ruler SVG */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                      <span>Pangkal: 0,5 m</span>
                      <span className="text-amber-300 font-bold">Ujung Meteran: {rulerEndM.toFixed(1)} m</span>
                    </div>
                    <div className="relative h-12 rounded bg-amber-500/15 border border-amber-500/40 overflow-hidden mb-2">
                      {/* Gap highlight from 0.5m to 2.9m on 0..3.5m scale */}
                      <div
                        className="absolute top-0 bottom-0 bg-sky-500/20 border-x border-sky-400"
                        style={{ left: `${(0.5 / 3.5) * 100}%`, width: `${(2.4 / 3.5) * 100}%` }}
                      />
                      {/* Active ruler bar */}
                      <div
                        className="absolute top-2 h-4 bg-amber-400 rounded-r transition-all"
                        style={{
                          left: `${(0.5 / 3.5) * 100}%`,
                          width: `${Math.max(0, ((rulerEndM - 0.5) / 3.5) * 100)}%`,
                        }}
                      />
                      <div className="absolute bottom-1 inset-x-2 flex justify-between text-[10px] font-mono text-slate-300">
                        <span>0m</span>
                        <span>0.5m</span>
                        <span>1.5m</span>
                        <span>2.5m</span>
                        <span>3.5m</span>
                      </div>
                    </div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Geser Ujung Meteran (target: tepi celah di 2,9 m)
                    </label>
                    <input
                      type="range"
                      min={0.5}
                      max={3.5}
                      step={0.1}
                      value={rulerEndM}
                      onChange={(e) => setRulerEndM(parseFloat(e.target.value))}
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Panjang Papan</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={p1LengthInput}
                        onChange={(e) => setP1LengthInput(e.target.value)}
                        placeholder="Misal: 2.4"
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Satuan Baku</label>
                      <select
                        value={p1UnitChoice}
                        onChange={(e) => setP1UnitChoice(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                      >
                        <option value="meter">meter (m) — SI</option>
                        <option value="cm">sentimeter (cm)</option>
                        <option value="jengkal">jengkal (tidak baku)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePos1Verify}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                  >
                    Pasang Papan Jembatan 3D
                  </button>
                </div>
              )}

              {p1Feedback && (
                <FeedbackBanner ok={p1Feedback.ok} msg={p1Feedback.msg} />
              )}
            </div>
          )}

          {/* ================= POS 2 UI ================= */}
          {stationId === 'pos2' && (
            <div className="space-y-4">
              {p2Step === 1 ? (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white text-sm">
                      Langkah 1: Klasifikasi Besaran Pokok &amp; Turunan
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Pilih kategori yang tepat untuk setiap catatan temuan di Pos Hidrologi:
                  </p>
                  <div className="space-y-2.5">
                    {classifyItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800"
                      >
                        <span className="text-xs font-medium text-white">{item.label}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {(
                            [
                              ['pokok', 'Pokok'],
                              ['turunan', 'Turunan'],
                              ['bukan', 'Bukan'],
                            ] as const
                          ).map(([val, label]) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setP2Class((prev) => ({ ...prev, [item.id]: val }))}
                              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                                p2Class[item.id] === val
                                  ? 'bg-sky-600 text-white'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handlePos2ClassifyCheck}
                    className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm transition-colors"
                  >
                    Periksa Klasifikasi
                  </button>
                  {p2ClassFeedback && (
                    <FeedbackBanner ok={p2ClassFeedback.ok} msg={p2ClassFeedback.msg} />
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3.5">
                  <div className="flex items-center gap-2 font-semibold text-white text-sm">
                    <Scale className="w-4 h-4 text-sky-400" />
                    <span>Langkah 2: Kalibrasi Neraca Lengan 3D</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Amati lengan Neraca 3D di meja riset! Tambahkan anak timbangan pada piringan kanan
                    hingga lengan neraca <strong className="text-white">horizontal seimbang</strong> (massa batu sungai = 245 g).
                  </p>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-slate-400">Anak Timbangan Terpasang:</span>
                      <span
                        className={`font-mono font-bold ${
                          scaleMassG === 245 ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {scaleMassG} gram ({scaleMassG === 245 ? 'SEIMBANG' : scaleMassG < 245 ? 'Kurang Berat' : 'Terlalu Berat'})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[100, 50, 20, 10, 5].map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setScaleMassG((m) => m + w)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-semibold transition-colors"
                        >
                          +{w} g
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setScaleMassG(0)}
                        className="px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-200 text-xs font-medium transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Konversikan massa batu (245 g) ke Satuan Internasional (kilogram / kg):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={p2KgInput}
                        onChange={(e) => setP2KgInput(e.target.value)}
                        placeholder="Misal: 0.245"
                        className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-xs font-mono text-slate-300">kg</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePos2VerifyScale}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                  >
                    Simpan Hasil Timbangan
                  </button>
                  {p2Feedback && <FeedbackBanner ok={p2Feedback.ok} msg={p2Feedback.msg} />}
                </div>
              )}
            </div>
          )}

          {/* ================= POS 3 UI ================= */}
          {stationId === 'pos3' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-white text-sm">
                    <Droplets className="w-4 h-4 text-emerald-400" />
                    <span>Simulasi Gelas Ukur 3D &amp; Besaran Turunan</span>
                  </div>
                </div>

                {/* 3D Cylinder Action Button */}
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-300">
                      Status Gelas Ukur 3D:{' '}
                      <strong className="font-mono text-sky-300">
                        {p3Submerged || isCompleted ? 'V₁ = 40 mL → V₂ = 65 mL' : 'Air Awal V₁ = 40 mL'}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !p3Submerged;
                      setP3Submerged(next);
                      onCylinderSubmergedChange(next);
                      mpiAudio.playClick();
                    }}
                    className="w-full py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                  >
                    {p3Submerged ? 'Angkat Batu Uji dari Gelas Ukur 3D' : 'Celupkan Batu Uji ke Gelas Ukur 3D'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      1. Luas petak kebun (p = 6 m, l = 4 m) dalam m²:
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={p3AreaInput}
                      onChange={(e) => setP3AreaInput(e.target.value)}
                      placeholder="m²"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      2. Volume batu (V₂ − V₁) dalam mL / cm³:
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={p3VolInput}
                      onChange={(e) => setP3VolInput(e.target.value)}
                      placeholder="mL atau cm³"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      3. Massa jenis batu (massa 75 g / V) dalam g/cm³:
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={p3DensityInput}
                      onChange={(e) => setP3DensityInput(e.target.value)}
                      placeholder="g/cm³"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      4. Kelajuan angin kincir (30 m dalam 10 s) dlm m/s:
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={p3SpeedInput}
                      onChange={(e) => setP3SpeedInput(e.target.value)}
                      placeholder="m/s"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono text-sm"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePos3Verify}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                >
                  Validasi Analisis Konservasi
                </button>
                {p3Feedback && <FeedbackBanner ok={p3Feedback.ok} msg={p3Feedback.msg} />}
              </div>
            </div>
          )}

          {/* ================= POS 4 UI ================= */}
          {stationId === 'pos4' && (
            <div className="space-y-3.5">
              {p4Cases.map((c, cIdx) => (
                <div key={cIdx} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-violet-300">{c.title}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.prompt}</p>
                  <div className="space-y-1.5">
                    {c.options.map((opt, oIdx) => {
                      const picked = p4Answers[cIdx] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            mpiAudio.playClick();
                            setP4Answers((prev) => ({ ...prev, [cIdx]: oIdx }));
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                            picked
                              ? 'bg-violet-950 border-violet-500 text-white'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handlePos4Verify}
                className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors"
              >
                Aktifkan Kristal Energi Menara
              </button>

              {p4Feedback && <FeedbackBanner ok={p4Feedback.ok} msg={p4Feedback.msg} />}

              {isCompleted && (
                <button
                  type="button"
                  onClick={onStartEvaluation}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Masuk ke Evaluasi Akhir (KKM 75)</span>
                </button>
              )}
            </div>
          )}

          {/* Badge Reward Notice */}
          {isCompleted && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-950/70 border border-emerald-700/60">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-xs">
                <div className="font-semibold text-emerald-200">Lencana Terbuka: {meta.badgeName}</div>
                <div className="text-emerald-300/80">{meta.badgeDesc}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FeedbackBanner: React.FC<{ ok: boolean; msg: string }> = ({ ok, msg }) => (
  <div
    className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed ${
      ok
        ? 'bg-emerald-950/90 border-emerald-600/60 text-emerald-100'
        : 'bg-amber-950/90 border-amber-600/60 text-amber-100'
    }`}
  >
    {ok ? (
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
    ) : (
      <XCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
    )}
    <span>{msg}</span>
  </div>
);
