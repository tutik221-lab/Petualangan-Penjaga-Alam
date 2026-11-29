import {
  LearningObjective,
  MaterialCard,
  QuizQuestion,
  StationMeta,
  StoryboardScene,
} from '../types/mpi';

export const KKM_THRESHOLD = 75;

export const LEARNING_OBJECTIVES: LearningObjective[] = [
  {
    id: 'tp1',
    code: 'TP-1',
    title: 'Konsep Pengukuran, Besaran, dan Satuan',
    description:
      'Menjelaskan pengertian pengukuran, membedakan besaran dan bukan besaran, serta membandingkan satuan baku dan satuan tidak baku.',
    linkedStation: 'Pos 1 · Jembatan Kayu',
  },
  {
    id: 'tp2',
    code: 'TP-2',
    title: '7 Besaran Pokok & Satuan Internasional (SI)',
    description:
      'Mengidentifikasi tujuh besaran pokok beserta satuan SI dan alat ukur bakunya secara tepat.',
    linkedStation: 'Pos 2 · Stasiun Hidrologi',
  },
  {
    id: 'tp3',
    code: 'TP-3',
    title: 'Penggunaan Alat Ukur & Ketelitian Skala',
    description:
      'Membaca skala mistar, neraca lengan, termometer, stopwatch, dan gelas ukur secara teliti serta mengonversi satuan.',
    linkedStation: 'Pos 1, Pos 2, Pos 3',
  },
  {
    id: 'tp4',
    code: 'TP-4',
    title: 'Besaran Turunan & Penurunannya',
    description:
      'Menganalisis besaran turunan (luas, volume, kecepatan, massa jenis) yang diturunkan dari besaran pokok.',
    linkedStation: 'Pos 3 · Kebun Konservasi',
  },
  {
    id: 'tp5',
    code: 'TP-5',
    title: 'Penerapan & Keputusan Ilmiah Harian',
    description:
      'Memilih alat ukur, satuan, dan tindakan pelestarian alam yang tepat berdasarkan hasil pengukuran nyata.',
    linkedStation: 'Pos 4 · Menara Penjaga Alam',
  },
];

export const STATIONS: StationMeta[] = [
  {
    id: 'pos1',
    order: 1,
    title: 'Pos 1: Jembatan Kayu Lembah',
    subtitle: 'Satuan Baku vs Tidak Baku & Besaran Panjang',
    topic: 'Pengukuran Panjang & Satuan SI',
    position: [-10, 0, 6],
    cameraOffset: [-10, 5.5, 13.5],
    badgeName: 'Pengukur Presisi',
    badgeDesc: 'Menyelesaikan perbaikan Jembatan Kayu dengan satuan baku meter.',
    problemStory:
      'Jembatan penghubung Lembah Lestari putus! Dua warga mengukur celah jembatan menggunakan jengkal dan langkah, tetapi papan kayu yang dipotong selalu meleset. Bantu mereka mengukur ulang dengan satuan baku!',
    objectiveIds: ['tp1', 'tp3'],
  },
  {
    id: 'pos2',
    order: 2,
    title: 'Pos 2: Stasiun Hidrologi Sungai',
    subtitle: 'Besaran Pokok: Massa, Suhu, Waktu',
    topic: 'Klasifikasi Besaran Pokok & Neraca 3D',
    position: [11, 0, 5],
    cameraOffset: [11, 5.5, 12.5],
    badgeName: 'Ahli Besaran Pokok',
    badgeDesc: 'Menyeimbangkan Neraca Hidrologi dan memetakan 7 Besaran Pokok SI.',
    problemStory:
      'Di tepi sungai jernih, Penjaga Alam harus memeriksa sampel batu mineral, suhu air, dan waktu aliran. Namun data catatan di meja penelitian tercampur antara besaran pokok, turunan, dan sifat yang tidak dapat diukur.',
    objectiveIds: ['tp2', 'tp3'],
  },
  {
    id: 'pos3',
    order: 3,
    title: 'Pos 3: Kebun Konservasi & Kincir Angin',
    subtitle: 'Besaran Turunan: Luas, Volume, Kecepatan, Massa Jenis',
    topic: 'Simulasi Gelas Ukur 3D & Besaran Turunan',
    position: [10, 0, -10],
    cameraOffset: [10, 5.5, -2.5],
    badgeName: 'Analis Konservasi',
    badgeDesc: 'Menghitung luas lahan, volume benda tak beraturan, dan massa jenis sampel.',
    problemStory:
      'Bibit pohon endemik perlu ditanam di petak konservasi. Kamu harus menghitung luas lahan tanam, mengukur volume batu berongga memakai gelas ukur air, serta membaca kecepatan angin pada kincir pengukur.',
    objectiveIds: ['tp3', 'tp4'],
  },
  {
    id: 'pos4',
    order: 4,
    title: 'Pos 4: Menara Penjaga Alam',
    subtitle: 'Penerapan Kontekstual & Gerbang Evaluasi Akhir',
    topic: 'Studi Kasus Nyata & Uji Ketuntasan (KKM 75)',
    position: [-9, 0, -11],
    cameraOffset: [-9, 6.5, -3.0],
    badgeName: 'Penjaga Alam Lestari',
    badgeDesc: 'Mengambil keputusan ilmiah yang tepat dan menuntaskan Evaluasi KKM ≥ 75.',
    problemStory:
      'Menara Pengawas adalah pusat kendali Lembah Lestari. Selesaikan 3 kasus penerapan besaran dan satuan di kehidupan sehari-hari untuk mengaktifkan Kristal Energi dan membuka Evaluasi Penjaga Alam!',
    objectiveIds: ['tp5'],
  },
];

export const MATERIAL_CARDS: MaterialCard[] = [
  {
    id: 'm1',
    title: '1. Pengukuran, Besaran, dan Satuan',
    category: 'konsep',
    summary:
      'Mengukur adalah membandingkan suatu besaran yang diukur dengan besaran sejenis yang ditetapkan sebagai satuan.',
    details: [
      'Besaran adalah segala sesuatu yang dapat diukur, memiliki nilai angka, dan memiliki satuan (contoh: panjang 2 m, massa 5 kg).',
      'Bukan Besaran adalah sifat yang tidak dapat dinyatakan dengan nilai ukur pasti/angka objektif (contoh: keindahan hutan, rasa manis buah, warna daun).',
      'Satuan Tidak Baku (jengkal, depa, langkah, hasta) menghasilkan ukuran berbeda pada setiap orang dan tidak diakui secara internasional.',
      'Satuan Baku (meter, kilogram, sekon) bersifat tetap, mudah ditiru, dan diakui secara internasional melalui Sistem Internasional (SI).',
    ],
  },
  {
    id: 'm2',
    title: '2. Tujuh Besaran Pokok (Sistem Internasional)',
    category: 'pokok',
    summary:
      'Besaran pokok adalah besaran yang satuannya telah ditetapkan terlebih dahulu dan tidak diturunkan dari besaran lain.',
    details: [
      'Di seluruh dunia, ilmuwan menyepakati 7 Besaran Pokok dalam Sistem Internasional (SI):',
    ],
    tableRows: [
      { col1: 'Panjang', col2: 'meter (m)', col3: 'Mistar, Meteran, Jangka Sorong' },
      { col1: 'Massa', col2: 'kilogram (kg)', col3: 'Neraca Ohaus / Neraca Lengan' },
      { col1: 'Waktu', col2: 'sekon (s)', col3: 'Stopwatch, Jam' },
      { col1: 'Suhu', col2: 'kelvin (K)', col3: 'Termometer' },
      { col1: 'Kuat Arus Listrik', col2: 'ampere (A)', col3: 'Amperemeter' },
      { col1: 'Intensitas Cahaya', col2: 'kandela (cd)', col3: 'Lux Meter' },
      { col1: 'Jumlah Zat', col2: 'mol (mol)', col3: 'Pengukuran Massa Molar' },
    ],
  },
  {
    id: 'm3',
    title: '3. Besaran Turunan',
    category: 'turunan',
    summary:
      'Besaran turunan adalah besaran yang satuannya diturunkan dari satu atau lebih besaran pokok.',
    details: [
      'Contoh besaran turunan yang sering ditemui di alam dan kehidupan sehari-hari:',
    ],
    tableRows: [
      { col1: 'Luas (A)', col2: 'm²', col3: 'Panjang × Lebar (m × m)' },
      { col1: 'Volume (V)', col2: 'm³ (atau liter)', col3: 'Panjang × Lebar × Tinggi' },
      { col1: 'Kecepatan (v)', col2: 'm/s', col3: 'Jarak / Waktu (m / s)' },
      { col1: 'Massa Jenis (ρ)', col2: 'kg/m³', col3: 'Massa / Volume (kg / m³)' },
      { col1: 'Gaya (F)', col2: 'newton (kg·m/s²)', col3: 'Massa × Percepatan' },
    ],
  },
  {
    id: 'm4',
    title: '4. Konversi Satuan & Ketelitian Alat Ukur',
    category: 'alat',
    summary:
      'Agar pengukuran akurat, posisikan mata tegak lurus terhadap skala (menghindari kesalahan paralaks) dan gunakan konversi yang tepat.',
    details: [
      'Panjang: 1 km = 1.000 m · 1 m = 100 cm · 1 cm = 10 mm.',
      'Massa: 1 ton = 1.000 kg · 1 kg = 1.000 gram (g) · 1 g = 1.000 mg.',
      'Waktu: 1 jam = 60 menit = 3.600 sekon (s).',
      'Volume benda tak beraturan diukur memakai Gelas Ukur: V benda = V akhir − V awal (1 mL = 1 cm³).',
      'Mistar memiliki ketelitian 1 mm (0,1 cm). Jika benda dimulai dari angka bukan nol (misal dari 2,0 cm sampai 7,4 cm), panjang benda = 7,4 − 2,0 = 5,4 cm.',
    ],
  },
];

export const EVALUATION_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    indicator: 'TP-1 · Konsep Pengukuran & Besaran',
    category: 'Konsep Dasar',
    question:
      'Saat menjelajahi hutan, Raka mencatat beberapa temuan di bawah ini. Manakah pernyataan yang mengandung BESARAN beserta NILAI dan SATUANNYA secara tepat?',
    options: [
      'Bunga anggrek di tebing lembah terlihat sangat indah',
      'Tinggi pohon meranti yang diukur mencapai 18 meter',
      'Air sungai di pos hidrologi terasa sangat sejuk',
      'Suara kicauan burung terdengar merdu di pagi hari',
    ],
    correctIndex: 1,
    correctFeedback:
      'Tepat! "Tinggi pohon meranti 18 meter" adalah besaran panjang dengan nilai angka 18 dan satuan baku meter (m).',
    wrongHint:
      'Ingat syarat besaran: sesuatu yang dapat diukur, dinyatakan dengan ANGKA, dan memiliki SATUAN.',
    conceptCorrection:
      'Indah, sejuk, dan merdu adalah penilaian kualitatif yang tidak memiliki alat ukur dan satuan baku, sehingga bukan besaran.',
  },
  {
    id: 'q2',
    indicator: 'TP-1 · Satuan Baku vs Tidak Baku',
    category: 'Analisis Kasus',
    question:
      'Dua siswa mengukur lebar meja pengamatan yang sama. Andi memperoleh 6 jengkal, sedangkan Sari memperoleh 7 jengkal. Mengapa hasil pengukuran tersebut berbeda?',
    options: [
      'Meja pengamatan menyusut saat diukur oleh Sari',
      'Jengkal termasuk satuan baku sehingga hasilnya bergantung pada suhu',
      'Jengkal termasuk satuan tidak baku karena ukuran tangan setiap orang berbeda',
      'Andi dan Sari tidak menggunakan stopwatch saat mengukur',
    ],
    correctIndex: 2,
    correctFeedback:
      'Benar! Jengkal, depa, dan langkah adalah satuan tidak baku karena ukurannya berbeda pada setiap orang.',
    wrongHint:
      'Perhatikan alat ukur yang dipakai (jengkal tangan). Apakah ukuran jari tangan Andi dan Sari sama panjang?',
    conceptCorrection:
      'Satuan tidak baku menghasilkan nilai pengukuran yang tidak seragam antar pengukur. Oleh karena itu diperlukan satuan baku seperti meter atau sentimeter.',
  },
  {
    id: 'q3',
    indicator: 'TP-2 · 7 Besaran Pokok & Satuan SI',
    category: 'Konsep Dasar',
    question:
      'Dalam Sistem Internasional (SI), pasangan Besaran Pokok dan satuannya yang BENAR adalah...',
    options: [
      'Massa — gram (g) dan Suhu — celcius (°C)',
      'Panjang — kilometer (km) dan Waktu — menit',
      'Massa — kilogram (kg) dan Suhu — kelvin (K)',
      'Volume — meter kubik (m³) dan Kecepatan — m/s',
    ],
    correctIndex: 2,
    correctFeedback:
      'Tepat sekali! Dalam SI, satuan baku massa adalah kilogram (kg) dan satuan baku suhu adalah kelvin (K).',
    wrongHint:
      'Hati-hati membedakan satuan harian (gram, celcius, km) dengan satuan resmi Sistem Internasional (SI) serta membedakan besaran pokok dan turunan.',
    conceptCorrection:
      '7 Besaran Pokok SI: Panjang (m), Massa (kg), Waktu (s), Suhu (K), Kuat Arus (A), Intensitas Cahaya (cd), dan Jumlah Zat (mol). Volume dan kecepatan adalah besaran turunan.',
  },
  {
    id: 'q4',
    indicator: 'TP-2 · Identifikasi Contoh & Noncontoh',
    category: 'Contoh & Noncontoh',
    question:
      'Perhatikan daftar besaran berikut: (1) Massa batu, (2) Luas lahan, (3) Suhu air, (4) Kecepatan angin, (5) Waktu tempuh. Manakah kelompok yang seluruhnya merupakan BESARAN POKOK?',
    options: [
      '(1), (2), dan (3)',
      '(1), (3), dan (5)',
      '(2), (4), dan (5)',
      '(3), (4), dan (5)',
    ],
    correctIndex: 1,
    correctFeedback:
      'Benar! Massa (1), Suhu (3), dan Waktu (5) adalah bagian dari 7 Besaran Pokok.',
    wrongHint:
      'Cek satu per satu: Luas (panjang × lebar) dan Kecepatan (jarak / waktu) diturunkan dari besaran lain.',
    conceptCorrection:
      'Massa, Suhu, dan Waktu berdiri sendiri sebagai besaran pokok, sedangkan Luas dan Kecepatan merupakan besaran turunan.',
  },
  {
    id: 'q5',
    indicator: 'TP-3 · Pembacaan Alat Ukur Panjang',
    category: 'Pembacaan Alat Ukur',
    question:
      'Sebuah ranting kayu diukur menggunakan mistar yang patah ujungnya. Pangkal ranting diletakkan tepat di angka 2,5 cm dan ujungnya berada di angka 8,2 cm. Berapakah panjang ranting sebenarnya?',
    visualAid: {
      type: 'ruler',
      valueLabel: 'Pangkal: 2,5 cm  →  Ujung: 8,2 cm',
      detail: 'Skala mistar ketelitian 0,1 cm (1 mm)',
    },
    options: ['8,2 cm', '10,7 cm', '5,7 cm', '6,3 cm'],
    correctIndex: 2,
    correctFeedback:
      'Hebat! Panjang benda = skala akhir − skala awal = 8,2 cm − 2,5 cm = 5,7 cm.',
    wrongHint:
      'Karena pangkal ranting tidak dimulai dari angka 0 cm, kamu harus mengurangkan angka akhir dengan angka awal.',
    conceptCorrection:
      'Cara membaca mistar yang tidak dimulai dari nol adalah: Panjang = Nilai Akhir − Nilai Awal = 8,2 − 2,5 = 5,7 cm.',
  },
  {
    id: 'q6',
    indicator: 'TP-3 · Pembacaan Neraca & Konversi Massa',
    category: 'Pembacaan Alat Ukur',
    question:
      'Saat menimbang sampel mineral sungai dengan neraca lengan, diperoleh beban pada lengan ratusan = 200 g, lengan puluhan = 40 g, dan lengan satuan = 5 g. Berapakah massa sampel tersebut dalam satuan SI (kilogram)?',
    visualAid: {
      type: 'scale',
      valueLabel: '200 g + 40 g + 5 g',
      detail: 'Konversi dari gram (g) ke kilogram (kg): dibagi 1.000',
    },
    options: ['245 kg', '24,5 kg', '2,45 kg', '0,245 kg'],
    correctIndex: 3,
    correctFeedback:
      'Sempurna! Total massa = 200 + 40 + 5 = 245 gram. Karena 1 kg = 1.000 g, maka 245 / 1.000 = 0,245 kg.',
    wrongHint:
      'Jumlahkan dulu seluruh anak timbangan dalam gram, lalu ubah ke kilogram dengan membagi 1.000.',
    conceptCorrection:
      'Massa total = 245 g. Dalam tangga konversi massa, naik 3 tingkat dari gram ke kg berarti dibagi 1.000 → 0,245 kg.',
  },
  {
    id: 'q7',
    indicator: 'TP-4 · Besaran Turunan Volume Benda Tak Beraturan',
    category: 'Pembacaan Alat Ukur',
    question:
      'Gelas ukur mula-mula diisi air sebanyak 40 mL. Ketika sebuah batu kecil dimasukkan seluruhnya ke dalam air, permukaan air naik menjadi 65 mL. Berapakah volume batu tersebut?',
    visualAid: {
      type: 'cylinder',
      valueLabel: 'V₁ = 40 mL  →  V₂ = 65 mL',
      detail: 'Gunakan rumus perpindahan air: V batu = V₂ − V₁',
    },
    options: ['105 mL', '25 mL', '40 mL', '65 mL'],
    correctIndex: 1,
    correctFeedback:
      'Tepat! Volume batu = V₂ − V₁ = 65 mL − 40 mL = 25 mL (atau 25 cm³).',
    wrongHint:
      'Volume batu menyebabkan air naik sebesar selisih volume akhir dan volume awal.',
    conceptCorrection:
      'Untuk benda berbentuk tidak teratur (seperti batu), volumenya sama dengan selisih kenaikan air pada gelas ukur: 65 − 40 = 25 mL.',
  },
  {
    id: 'q8',
    indicator: 'TP-4 · Analisis Besaran Turunan Luas & Massa Jenis',
    category: 'Analisis Kasus',
    question:
      'Sebuah petak kebun konservasi berbentuk persegi panjang berukuran panjang 8 m dan lebar 5 m. Besaran turunan luas petak tersebut dan besaran pokok penyusunnya adalah...',
    options: [
      '40 m², diturunkan dari besaran pokok panjang',
      '13 m², diturunkan dari besaran pokok panjang dan waktu',
      '40 m, diturunkan dari besaran pokok massa',
      '26 m², diturunkan dari besaran pokok panjang dan luas',
    ],
    correctIndex: 0,
    correctFeedback:
      'Benar! Luas = panjang × lebar = 8 m × 5 m = 40 m². Baik panjang maupun lebar berasal dari besaran pokok panjang.',
    wrongHint:
      'Hitung luas persegi panjang (p × l) dan perhatikan satuannya (m × m = m²).',
    conceptCorrection:
      'Luas (40 m²) adalah besaran turunan yang tersusun dari perkalian dua dimensi besaran pokok panjang.',
  },
  {
    id: 'q9',
    indicator: 'TP-3 · Konversi Satuan Waktu & Kecepatan',
    category: 'Penerapan Harian',
    question:
      'Aliran air sungai membawa pelampung uji menempuh jarak 120 meter dalam waktu 1 menit. Berapakah kelajuan aliran air dalam satuan SI (m/s)?',
    visualAid: {
      type: 'conversion',
      valueLabel: 's = 120 m  ·  t = 1 menit = ... s',
      detail: 'Kelajuan (v) = jarak (s) / waktu (t)',
    },
    options: ['120 m/s', '20 m/s', '2 m/s', '0,5 m/s'],
    correctIndex: 2,
    correctFeedback:
      'Luar biasa! 1 menit = 60 sekon. Maka v = 120 m / 60 s = 2 m/s.',
    wrongHint:
      'Ubah terlebih dahulu waktu dari menit ke sekon (1 menit = 60 sekon), lalu bagi jarak dengan waktu.',
    conceptCorrection:
      'Karena satuan SI waktu adalah sekon, konversikan 1 menit = 60 s. Kecepatan = 120 m : 60 s = 2 m/s.',
  },
  {
    id: 'q10',
    indicator: 'TP-5 · Pengambilan Keputusan Alat Ukur Tepat',
    category: 'Penerapan Harian',
    question:
      'Penjaga Alam ingin mengukur diameter sebatang kawat tipis untuk memperbaiki sensor stasiun cuaca agar hasilnya sangat teliti hingga ketelitian 0,01 mm. Alat ukur manakah yang paling tepat dipilih?',
    options: [
      'Meteran gulung tukang bangunan',
      'Mistar plastik 30 cm',
      'Mikrometer sekrup',
      'Gelas ukur 100 mL',
    ],
    correctIndex: 2,
    correctFeedback:
      'Benar sekali! Mikrometer sekrup memiliki ketelitian 0,01 mm sehingga sangat tepat untuk mengukur diameter kawat atau ketebalan benda tipis.',
    wrongHint:
      'Mistar hanya teliti hingga 1 mm (0,1 cm), sedangkan kawat tipis butuh alat ukur berketelitian 0,01 mm.',
    conceptCorrection:
      'Pemilihan alat ukur harus sesuai objek: meteran untuk jarak panjang, mistar (1 mm), jangka sorong (0,1 mm), dan mikrometer sekrup (0,01 mm) untuk benda sangat tipis.',
  },
];

export const STORYBOARD_SCENES: StoryboardScene[] = [
  {
    sceneNo: 1,
    name: 'Halaman Pembuka (Opening Scene)',
    objective: 'Membangun imersi dunia 3D Lembah Lestari dan kesiapan belajar.',
    visualDesc: 'Layar penuh diorama 3D Lembah Lestari dengan kartu judul transparan elegan.',
    objects3D: 'Sungai animasi, jembatan, pepohonan pinus instanced, menara pengawas.',
    characterAnim: 'Kamera mengorbit lembut mengelilingi Lembah Lestari.',
    material: 'Pengenalan tema STEM: Besaran & Satuan Kelas VII.',
    studentActivity: 'Mengisi nama Penjaga Alam dan menekan tombol Mulai Petualangan.',
    interactionResponse: 'Audio klik lembut + transisi mulus ke identitas media.',
    navigation: 'Mulai Petualangan, Identitas & Panduan, Rancangan MPI (Guru).',
    feedback: 'Menyapa siswa sesuai nama yang dimasukkan.',
  },
  {
    sceneNo: 2,
    name: 'Identitas Media & Petunjuk Penggunaan',
    objective: 'Memastikan siswa memahami navigasi 3D (laptop & HP) serta KKM 75.',
    visualDesc: 'Panel instruksi visual ikon tombol WASD/Joystick, Orbit, Klik Objek 3D, dan target KKM 75.',
    objects3D: 'Latar 3D tetap aktif dengan kontras terjaga.',
    characterAnim: 'Karakter Penjaga Alam berdiri siaga di titik awal.',
    material: 'Struktur MPI, 4 Pos Misi, dan kriteria ketuntasan minimal 75.',
    studentActivity: 'Membaca panduan navigasi desktop & layar sentuh.',
    interactionResponse: 'Tombol interaktif untuk lanjut atau kembali.',
    navigation: 'Lanjut ke Pengenalan Misi, Kembali.',
    feedback: 'Konfirmasi kesiapan kontrol sebelum masuk cerita.',
  },
  {
    sceneNo: 3,
    name: 'Pengenalan Karakter, Cerita & Tujuan Pembelajaran',
    objective: 'Menyampaikan narasi Penjaga Alam dan 5 tujuan pembelajaran terukur.',
    visualDesc: 'Kartu narasi lembah dan daftar TP-1 hingga TP-5 beserta pemetaan pos.',
    objects3D: 'Avatar Penjaga Alam dengan topi rimba dan tas alat ukur.',
    characterAnim: 'Idle breathing & gerakan mengayun ringan.',
    material: 'Peta kompetensi Besaran Pokok, Turunan, Satuan SI, dan Alat Ukur.',
    studentActivity: 'Memahami peran sebagai Penjaga Alam dan target 4 pos.',
    interactionResponse: 'Masuk ke mode eksplorasi 3D penuh.',
    navigation: 'Mulai Jelajah Dunia 3D.',
    feedback: 'Membuka HUD eksplorasi dan penanda misi pertama.',
  },
  {
    sceneNo: 4,
    name: 'Eksplorasi Bebas Lingkungan Virtual 3D',
    objective: 'Menjelajahi Lembah Lestari dan menemukan 4 Pos Misi interaktif.',
    visualDesc: 'Viewport 3D 100% tanpa halangan, HUD minimal di atas, Dock kontrol lipat di bawah.',
    objects3D: 'Medan lembah berbukit, sungai, pepohonan InstancedMesh, 4 stasiun 3D bersinar.',
    characterAnim: 'Animasi berjalan (ayunan kaki & tangan) mengikuti arah WASD/Joystick.',
    material: 'Konteks nyata penerapan pengukuran di ekosistem alam.',
    studentActivity: 'Menggerakkan avatar, memutar kamera 360°, atau teleport ke pos.',
    interactionResponse: 'Hover tooltip saat menunjuk objek 3D; prompt [E]/Klik saat mendekati pos.',
    navigation: 'Dock bawah: Pos 1–4, Mode Kamera (Ikuti/Bebas/Lembah), Buku Saku.',
    feedback: 'Indikator jarak & penanda visual pada pos yang belum/sudah selesai.',
  },
  {
    sceneNo: 5,
    name: 'Pos 1 — Jembatan Kayu (Satuan Baku & Panjang)',
    objective: 'Membedakan satuan baku vs tidak baku serta mengukur panjang secara teliti (TP-1, TP-3).',
    visualDesc: 'Jembatan kayu terputus di atas sungai + simulasi Mistar/Meteran interaktif.',
    objects3D: 'Jembatan 3D multi-bagian, papan terputus, patok ukur, mistar skala cm.',
    characterAnim: 'Papan kayu 3D meluncur menyambung jembatan saat jawaban benar.',
    material: 'Definisi pengukuran, jengkal vs meter, dan pembacaan skala mistar.',
    studentActivity: 'Membandingkan hasil jengkal dua pemandu, lalu menggeser meteran untuk memasang papan 2,4 m.',
    interactionResponse: 'Validasi langsung pada skala mistar & pilihan satuan SI.',
    navigation: 'Kirim Pengukuran, Lihat Buku Saku, Kembali ke Lembah.',
    feedback: 'Umpan balik korektif jika salah membaca skala atau memilih satuan tidak baku.',
  },
  {
    sceneNo: 6,
    name: 'Pos 2 — Stasiun Hidrologi (Besaran Pokok & Neraca)',
    objective: 'Mengelompokkan 7 Besaran Pokok SI dan menyeimbangkan Neraca 3D (TP-2, TP-3).',
    visualDesc: 'Meja riset tepi sungai dengan Neraca Lengan 3D, Termometer, dan Stopwatch.',
    objects3D: 'Neraca Ohaus/lengan 3D yang miring dinamis, batu sampel, termometer.',
    characterAnim: 'Lengan neraca 3D berayun dan menjadi horizontal saat massa seimbang (245 g).',
    material: '7 Besaran Pokok SI, pembedaan dengan bukan besaran, dan konversi g → kg.',
    studentActivity: 'Mengklasifikasikan kartu besaran dan mengatur anak timbangan hingga neraca seimbang.',
    interactionResponse: 'Kemiringan lengan neraca 3D berubah real-time mengikuti massa yang dipasang.',
    navigation: 'Cek Klasifikasi, Atur Anak Timbangan, Selesai Pos 2.',
    feedback: 'Penjelasan mengapa neraca miring ke kiri/kanan dan konversi ke 0,245 kg.',
  },
  {
    sceneNo: 7,
    name: 'Pos 3 — Kebun Konservasi (Besaran Turunan & Gelas Ukur 3D)',
    objective: 'Menghitung luas, mengukur volume batu dengan gelas ukur 3D, dan massa jenis (TP-4).',
    visualDesc: 'Petak kebun berpatok, Gelas Ukur 3D transparan, dan Kincir Angin berputar.',
    objects3D: 'Gelas ukur 3D dengan permukaan air naik (V₁ → V₂), batu uji, kincir angin.',
    characterAnim: 'Batu turun ke gelas ukur 3D dan permukaan air naik dari 40 mL ke 65 mL.',
    material: 'Penurunan satuan Luas (m²), Volume (m³/mL), Kecepatan (m/s), Massa Jenis.',
    studentActivity: 'Menekan tombol Celupkan Batu, membaca V₂ − V₁, menghitung luas lahan & kelajuan.',
    interactionResponse: 'Animasi air 3D naik secara halus dan validasi perhitungan otomatis.',
    navigation: 'Celupkan / Angkat Batu, Validasi Jawaban, Kembali ke Lembah.',
    feedback: 'Apresiasi dan penegasan rumus turunan dari besaran pokok.',
  },
  {
    sceneNo: 8,
    name: 'Pos 4 — Menara Penjaga Alam (Penerapan Harian)',
    objective: 'Mengambil keputusan ilmiah tepat dalam situasi sehari-hari (TP-5).',
    visualDesc: 'Menara Pengawas 3D dengan panel surya dan Kristal Energi di puncak.',
    objects3D: 'Menara kayu-baja multi-bagian, panel surya, antena cuaca, kristal energi.',
    characterAnim: 'Kristal Energi menyala hijau terang dan berotasi saat 3 kasus terselesaikan.',
    material: 'Pemilihan alat ukur (mikrometer, jangka sorong, mistar), paralaks, dan konversi.',
    studentActivity: 'Menyelesaikan 3 studi kasus keputusan Penjaga Alam.',
    interactionResponse: 'Setiap keputusan benar mengisi 1 bar energi Menara (1/3 → 3/3).',
    navigation: 'Pilih Keputusan, Buka Gerbang Evaluasi Akhir.',
    feedback: 'Penjelasan alasan ilmiah di balik setiap alat ukur atau tindakan.',
  },
  {
    sceneNo: 9,
    name: 'Evaluasi Sumatif Otomatis (10 Soal Terintegrasi)',
    objective: 'Mengukur ketuntasan belajar siswa terhadap seluruh tujuan pembelajaran (KKM 75).',
    visualDesc: 'Antarmuka ujian fokus dengan alat bantu visual skala mistar, neraca, dan gelas ukur.',
    objects3D: 'Canvas 3D tetap berjalan lembut di latar sebagai konteks dunia.',
    characterAnim: 'Transisi progres soal 1–10.',
    material: 'Konsep, contoh/noncontoh, analisis kasus, pembacaan alat ukur, penerapan.',
    studentActivity: 'Menjawab 10 soal secara mandiri dengan kesempatan memperbaiki miskonsepsi.',
    interactionResponse: 'Skor otomatis: benar pertama (+10), benar setelah petunjuk (+5), salah ulang.',
    navigation: 'Periksa Jawaban, Coba Lagi (jika salah), Soal Berikutnya.',
    feedback: 'Umpan balik edukatif spesifik untuk jawaban benar maupun salah.',
  },
  {
    sceneNo: 10,
    name: 'Refleksi, Rekap Hasil Belajar & Lencana Ketuntasan',
    objective: 'Merefleksikan capaian belajar dan menentukan status Tuntas (KKM ≥ 75) atau Penguatan.',
    visualDesc: 'Kartu Sertifikat/Rekap Penjaga Alam dengan rincian capaian per TP dan lencana.',
    objects3D: 'Lembah Lestari dalam kondisi pulih (jembatan tersambung & menara bercahaya).',
    characterAnim: 'Kristal energi menyala penuh saat Tuntas.',
    material: 'Ringkasan penguasaan TP-1 sampai TP-5 dan refleksi diri siswa.',
    studentActivity: 'Mengisi refleksi singkat, meninjau rekap skor, dan mencetak/mengulang jika < 75.',
    interactionResponse: 'Status otomatis: TUNTAS (≥ 75) atau PERLU PENGUATAN (< 75) + tombol Ulangi Evaluasi.',
    navigation: 'Kembali Jelajahi 3D, Ulangi Evaluasi (Remedial), Cetak Rekap.',
    feedback: 'Pesan motivasi edukatif dan rekomendasi topik yang perlu dipelajari ulang.',
  },
];
