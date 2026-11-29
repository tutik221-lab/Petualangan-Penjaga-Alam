import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ClipboardList, HelpCircle, X } from 'lucide-react';
import {
  KKM_THRESHOLD,
  LEARNING_OBJECTIVES,
  MATERIAL_CARDS,
  STATIONS,
  STORYBOARD_SCENES,
} from '../data/curriculumData';

interface ModalWrapperProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  title,
  subtitle,
  icon,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80">
    <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          {icon}
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-white truncate">{title}</h2>
            <p className="text-xs text-slate-400 truncate">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-5 sm:p-6 overflow-y-auto mpi-scroll space-y-5">{children}</div>
    </div>
  </div>
);

export const PocketBookModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [filter, setFilter] = useState<'all' | 'konsep' | 'pokok' | 'turunan' | 'alat'>('all');

  const visible = MATERIAL_CARDS.filter((m) => filter === 'all' || m.category === filter);

  return (
    <ModalWrapper
      title="Buku Saku Penjaga Alam"
      subtitle="Ringkasan Materi IPA SMP Kelas VII · Besaran dan Satuan (SI)"
      icon={<BookOpen className="w-5 h-5 text-emerald-400 shrink-0" />}
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 w-fit">
        {(
          [
            ['all', 'Semua Materi'],
            ['konsep', 'Konsep Dasar'],
            ['pokok', '7 Besaran Pokok'],
            ['turunan', 'Besaran Turunan'],
            ['alat', 'Alat Ukur & Konversi'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === key ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((card) => (
          <section key={card.id} className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800">
            <h3 className="font-display text-base font-bold text-white mb-2">{card.title}</h3>
            <p className="text-sm text-emerald-200 mb-3 leading-relaxed">{card.summary}</p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 mb-3 list-disc list-inside">
              {card.details.map((d, i) => (
                <li key={i} className="leading-relaxed">
                  {d}
                </li>
              ))}
            </ul>
            {card.tableRows && (
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-950 text-slate-300">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Besaran</th>
                      <th className="px-3 py-2 font-semibold">Satuan SI</th>
                      <th className="px-3 py-2 font-semibold">Alat Ukur / Penurunan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-200">
                    {card.tableRows.map((row, idx) => (
                      <tr key={idx} className="bg-slate-900/60">
                        <td className="px-3 py-2 font-medium text-white">{row.col1}</td>
                        <td className="px-3 py-2 font-mono text-emerald-300">{row.col2}</td>
                        <td className="px-3 py-2 text-slate-300">{row.col3}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>
    </ModalWrapper>
  );
};

export const HelpModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalWrapper
    title="Panduan Navigasi & Kontrol 3D"
    subtitle="Petunjuk eksplorasi di laptop, tablet, dan smartphone"
    icon={<HelpCircle className="w-5 h-5 text-amber-400 shrink-0" />}
    onClose={onClose}
  >
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-300">
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <h3 className="font-semibold text-white">Kontrol Laptop / Desktop</h3>
        <p className="text-xs leading-relaxed">
          • <strong className="text-white">W / A / S / D</strong> atau{' '}
          <strong className="text-white">Panah</strong>: Gerakkan Penjaga Alam.
        </p>
        <p className="text-xs leading-relaxed">
          • <strong className="text-white">Seret Mouse</strong>: Putar kamera 360°.
        </p>
        <p className="text-xs leading-relaxed">
          • <strong className="text-white">Scroll Mouse</strong>: Perbesar / perkecil kamera.
        </p>
        <p className="text-xs leading-relaxed">
          • <strong className="text-white">Klik Pos 3D</strong> atau tekan{' '}
          <strong className="text-white">E</strong> di dekat pos: Buka simulasi &amp; misi.
        </p>
      </div>
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
        <h3 className="font-semibold text-white">Kontrol Smartphone / Tablet</h3>
        <p className="text-xs leading-relaxed">
          • Sentuh &amp; geser layar untuk memutar sudut kamera 3D.
        </p>
        <p className="text-xs leading-relaxed">
          • Tekan tombol <strong className="text-white">Joystick</strong> di dock bawah untuk
          memunculkan tombol arah sentuh.
        </p>
        <p className="text-xs leading-relaxed">
          • Ketuk tombol <strong className="text-white">Pos 1–4</strong> di dock bawah untuk berpindah
          cepat ke lokasi misi mana pun.
        </p>
      </div>
    </div>
  </ModalWrapper>
);

export const BlueprintModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [tab, setTab] = useState<'analisis' | 'narasi' | 'storyboard' | 'validasi'>('analisis');

  return (
    <ModalWrapper
      title="Dokumen Rancangan MPI (Panduan Guru)"
      subtitle="Analisis Materi, Narasi Petualangan, Alur, Storyboard, Desain 3D, dan Validasi"
      icon={<ClipboardList className="w-5 h-5 text-sky-400 shrink-0" />}
      onClose={onClose}
    >
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 w-fit">
        {(
          [
            ['analisis', '1. Analisis & Pemetaan'],
            ['narasi', '2. Narasi & Desain 3D'],
            ['storyboard', '3. Storyboard Scene'],
            ['validasi', '4. Uji & Validasi'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === k ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'analisis' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <strong className="text-white">Catatan Acuan Konten:</strong> Karena dokumen materi
            eksternal belum dilampirkan pada prompt, substansi materi disusun selaras dengan Kurikulum
            IPA SMP Kelas VII topik <em>Besaran, Satuan, dan Pengukuran</em> dengan Kriteria
            Ketuntasan Minimal (KKM) <strong className="text-emerald-300">{KKM_THRESHOLD}</strong>.
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Kode</th>
                  <th className="px-3 py-2.5">Tujuan Pembelajaran</th>
                  <th className="px-3 py-2.5">Aktivitas 3D</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {LEARNING_OBJECTIVES.map((tp) => (
                  <tr key={tp.id}>
                    <td className="px-3 py-2.5 font-mono font-bold text-emerald-400 whitespace-nowrap">
                      {tp.code}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-white">{tp.title}</div>
                      <div>{tp.description}</div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-sky-300">{tp.linkedStation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'narasi' && (
        <div className="space-y-4 text-xs sm:text-sm text-slate-300">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-semibold text-white">Konsep Narasi &amp; Dunia Virtual 3D</h3>
            <p className="leading-relaxed">
              Siswa berperan sebagai <strong className="text-white">Penjaga Alam</strong> di Cagar
              Alam Lembah Lestari. Lingkungan 3D nyata dibangun dengan Three.js/WebGL: medan lembah
              berbukit, aliran sungai beranimasi, 80+ pohon dan batuan dengan <em>InstancedMesh</em>,
              pencahayaan 3-titik PBR (<em>RoomEnvironment</em>), dan 4 stasiun objek 3D yang merespons
              hasil pengukuran siswa secara real-time.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STATIONS.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="font-semibold text-white mb-1">{s.title}</div>
                <div className="text-emerald-300 text-xs mb-1">Lencana: {s.badgeName}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{s.problemStory}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'storyboard' && (
        <div className="space-y-3">
          {STORYBOARD_SCENES.map((sc) => (
            <div key={sc.sceneNo} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
              <div className="font-bold text-white mb-1">
                Scene {sc.sceneNo}: {sc.name}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-300">
                <p><strong className="text-slate-200">Tujuan:</strong> {sc.objective}</p>
                <p><strong className="text-slate-200">Objek 3D:</strong> {sc.objects3D}</p>
                <p><strong className="text-slate-200">Aktivitas:</strong> {sc.studentActivity}</p>
                <p><strong className="text-slate-200">Umpan Balik:</strong> {sc.feedback}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'validasi' && (
        <div className="space-y-3 text-xs sm:text-sm text-slate-300">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <h3 className="font-semibold text-white mb-2">Daftar Periksa Validasi Fungsional &amp; Pedagogis</h3>
            {[
              'Lingkungan 3D nyata menggunakan Three.js/WebGL dengan kontrol karakter WASD/Joystick & Orbit 360°.',
              'Raycasting & deteksi jarak berfungsi untuk membuka 4 Pos Misi interaktif.',
              'Setiap Pos memiliki simulasi aktif: Mistar Jembatan (Pos 1), Neraca Lengan 3D dinamis (Pos 2), Gelas Ukur 3D perpindahan air (Pos 3), dan Studi Kasus Menara (Pos 4).',
              'Evaluasi Sumatif 10 soal menilai otomatis, memberi petunjuk korektif saat salah, dan menghitung status Tuntas KKM ≥ 75.',
              'Responsif pada layar laptop, tablet, dan smartphone tanpa elemen dekoratif palsu.',
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};
