import { createElement, type ComponentType } from 'react';
import {
  Database,
  FileSpreadsheet,
  BarChart3,
  LineChart,
  Sparkles,
  Table2,
  Globe,
  Wrench,
  ServerCog,
  Headset,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';
import {
  SiPython,
  SiMysql,
  SiPostgresql,
  SiGithub,
  SiGoogle,
  SiGooglesheets,
  SiPandas,
  SiNumpy,
  SiScikitlearn,
  SiStreamlit,
  SiGooglecolab,
  SiClaude,
  SiGooglegemini,
  SiFastapi,
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiDocker,
  SiGithubactions,
  SiPytest,
  SiApacheparquet,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { TbBrandOffice } from 'react-icons/tb';
import type { Lang } from '../../lib/content';
import rawAnime from '../../content/anime.json';
import rawMusic from '../../content/music.json';
import rawMemories from '../../content/memories.json';

export type TechIcon = ComponentType<{ className?: string }>;

export type TechKey =
  | 'python'
  | 'sql'
  | 'mysql'
  | 'postgresql'
  | 'sqlalchemy'
  | 'bcrypt'
  | 'sqlite'
  | 'openpyxl'
  | 'pytest'
  | 'fastapi'
  | 'pyarrow'
  | 'nextjs'
  | 'react'
  | 'typescript'
  | 'tailwind'
  | 'sheetjs'
  | 'indexeddb'
  | 'docker'
  | 'githubactions'
  | 'excel'
  | 'pivottable'
  | 'xlookup'
  | 'datacleaning'
  | 'sheets'
  | 'pandas'
  | 'numpy'
  | 'sklearn'
  | 'matplotlib'
  | 'seaborn'
  | 'streamlit'
  | 'colab'
  | 'nlp'
  | 'cms';

export const iconMap: Record<TechKey, TechIcon> = {
  python: SiPython,
  sql: Database,
  mysql: SiMysql,
  postgresql: SiPostgresql,
  sqlalchemy: Database,
  bcrypt: ShieldCheck,
  sqlite: Database,
  openpyxl: FileSpreadsheet,
  pytest: SiPytest,
  fastapi: SiFastapi,
  pyarrow: SiApacheparquet,
  nextjs: SiNextdotjs,
  react: SiReact,
  typescript: SiTypescript,
  tailwind: SiTailwindcss,
  sheetjs: FileSpreadsheet,
  indexeddb: HardDrive,
  docker: SiDocker,
  githubactions: SiGithubactions,
  excel: FileSpreadsheet,
  pivottable: Table2,
  xlookup: BarChart3,
  datacleaning: Database,
  sheets: SiGooglesheets,
  pandas: SiPandas,
  numpy: SiNumpy,
  sklearn: SiScikitlearn,
  matplotlib: BarChart3,
  seaborn: LineChart,
  streamlit: SiStreamlit,
  colab: SiGooglecolab,
  nlp: Sparkles,
  cms: Globe,
};

export const techNames: Record<TechKey, string> = {
  python: 'Python',
  sql: 'SQL',
  mysql: 'MySQL',
  postgresql: 'PostgreSQL',
  sqlalchemy: 'SQLAlchemy',
  bcrypt: 'bcrypt',
  sqlite: 'SQLite',
  openpyxl: 'OpenPyXL',
  pytest: 'Pytest',
  fastapi: 'FastAPI',
  pyarrow: 'PyArrow',
  nextjs: 'Next.js',
  react: 'React',
  typescript: 'TypeScript',
  tailwind: 'Tailwind CSS',
  sheetjs: 'SheetJS',
  indexeddb: 'IndexedDB',
  docker: 'Docker',
  githubactions: 'GitHub Actions',
  excel: 'Microsoft Excel',
  pivottable: 'Pivot Table & Slicer',
  xlookup: 'XLOOKUP & SUMIFS',
  datacleaning: 'Data Cleaning & Audit',
  sheets: 'Google Sheets',
  pandas: 'Pandas',
  numpy: 'NumPy',
  sklearn: 'Scikit-Learn',
  matplotlib: 'Matplotlib',
  seaborn: 'Seaborn',
  streamlit: 'Streamlit',
  colab: 'Google Colab',
  nlp: 'TF-IDF & InSet Lexicon',
  cms: 'Web CMS',
};

export interface BlueprintExperience {
  id: string;
  title: { id: string; en: string } | string;
  role: { id: string; en: string };
  dates: { id: string; en: string };
  location: { id: string; en: string };
  src: string;
  srcDark?: string;
  type: { id: string; en: string };
  isCurrent?: boolean;
  imageFit?: 'contain' | 'cover';
  points: { id: string[]; en: string[] };
  tech: ({ id: string; en: string } | string)[];
  metrics?: { label: { id: string; en: string }; value: string }[];
  photos: { src: string; caption: { id: string; en: string } }[];
}

export const blueprintExperiences: BlueprintExperience[] = [
  {
    id: 'donshiro-it-support',
    title: {
      id: 'Donshiro (Servis Komputer dan Laptop)',
      en: 'Donshiro (Computer & Laptop Repair)',
    },
    role: {
      id: 'IT Support Assistant',
      en: 'IT Support Assistant',
    },
    dates: { id: 'Jan 2026 – Sekarang', en: 'Jan 2026 – Present' },
    location: { id: 'Tangerang, Indonesia', en: 'Tangerang, Indonesia' },
    src: 'images/donshiro-logo.webp',
    srcDark: 'images/donshiro-logo-dark.webp',
    type: { id: 'Aktif · Sekarang', en: 'Active · Present' },
    isCurrent: true,
    imageFit: 'contain',
    points: {
      id: [
        'Menangani penerimaan dan menggali detail keluhan perangkat komputer maupun laptop dari 20+ klien untuk menyusun ringkasan teknis yang akurat sebagai acuan perbaikan tim teknisi.',
        'Menjembatani komunikasi antara kebutuhan pengguna dan tim teknisi guna mempercepat proses troubleshooting serta meminimalkan miskomunikasi dalam penanganan masalah perangkat.',
        'Mengelola pencatatan administrasi servis secara terstruktur dan memberikan pembaruan status pengerjaan secara proaktif kepada pelanggan hingga perangkat selesai diperbaiki.',
      ],
      en: [
        'Handled intake and gathered detailed computer and laptop issue symptoms from 20+ clients to produce accurate technical summaries guiding the repair technicians.',
        'Translated user-reported issues into clear technical context for the repair team to speed up troubleshooting and minimize miscommunication.',
        'Managed structured service records and proactively updated customers on repair status until every device was resolved and returned.',
      ],
    },
    tech: [
      'IT Support',
      'Troubleshooting',
      { id: 'Administrasi Servis', en: 'Service Administration' },
      { id: 'Komunikasi Teknis', en: 'Technical Communication' },
      { id: 'Dokumentasi Klien', en: 'Client Documentation' },
    ],
    metrics: [
      { label: { id: 'Klien Ditangani', en: 'Clients Assisted' }, value: '20+' },
      { label: { id: 'Peran', en: 'Role' }, value: 'IT Support' },
      { label: { id: 'Status', en: 'Status' }, value: 'Sekarang' },
      { label: { id: 'Mulai', en: 'Started' }, value: 'Jan 2026' },
    ],
    photos: [],
  },
  {
    id: 'magang-paud',
    title: 'PAUD KB Flamboyan',
    role: {
      id: 'Junior Web Developer Intern',
      en: 'Junior Web Developer Intern',
    },
    dates: { id: 'Mar 2025 – Mei 2025', en: 'Mar 2025 – May 2025' },
    location: { id: 'Tangerang, Indonesia', en: 'Tangerang, Indonesia' },
    src: 'images/paud-flamboyan-logo.webp',
    srcDark: 'images/paud-flamboyan-logo-dark.webp',
    type: { id: 'Magang · On-site', en: 'Internship · On-site' },
    imageFit: 'contain',
    points: {
      id: [
        'Saya merancang dan membangun website profil resmi PAUD beserta CMS-nya, sehingga informasi akademik, direktori pengajar, dan silabus kurikulum dapat dikelola secara dinamis dari satu tempat.',
        'Saya menyusun skema database relasional MySQL untuk menggantikan pencatatan manual yang tersebar, dan waktu kerja administrasi sekolah berkurang hingga 50%.',
        'Saya membangun antarmuka yang mudah dibuka dari ponsel maupun desktop, supaya orang tua murid bisa melihat jadwal kelas, profil guru, dan informasi pendaftaran tanpa repot.',
      ],
      en: [
        "I designed and built the school's official website together with its CMS, so academic updates, the teacher directory, and class curricula can be managed dynamically from one place.",
        'I structured a relational MySQL schema to replace fragmented manual records, cutting administrative processing time by up to 50%.',
        'I built an interface that opens smoothly on phones and desktops, so parents can check class schedules, teacher profiles, and enrollment details without hassle.',
      ],
    },
    tech: ['MySQL', 'SQL', 'Web CMS', 'Relational Schema', 'HTML/CSS', 'Responsive UI'],
    metrics: [
      { label: { id: 'Efisiensi Admin', en: 'Admin Efficiency' }, value: '+50%' },
      { label: { id: 'Basis Data', en: 'Database' }, value: 'MySQL' },
      { label: { id: 'Modul Sistem', en: 'CMS Modules' }, value: '5 Modul' },
      { label: { id: 'Periode', en: 'Duration' }, value: 'Mar–Mei 2025' },
    ],
    photos: [
      {
        src: 'images/experience/paud-1.webp',
        caption: {
          id: 'Beranda Utama Website Resmi PAUD KB Flamboyan',
          en: 'PAUD KB Flamboyan Official Website Hero Section',
        },
      },
      {
        src: 'images/experience/paud-2.webp',
        caption: {
          id: 'Ringkasan Statistik Sekolah, Profil, Visi & Misi PAUD KB Flamboyan',
          en: 'School Key Statistics, Institutional Profile, Vision & Mission',
        },
      },
      {
        src: 'images/experience/paud-3.webp',
        caption: {
          id: 'Direktori Profil Tenaga Pendidik Terintegrasi Database MySQL',
          en: 'Structured Educator Directory Backed by MySQL Database',
        },
      },
      {
        src: 'images/experience/paud-4.webp',
        caption: {
          id: 'Manajemen Jadwal Harian & Kurikulum Kelas (Play Group, Kelas A, Kelas B)',
          en: 'Daily Class Schedule & Curriculum Module (Play Group, Class A, Class B)',
        },
      },
      {
        src: 'images/experience/paud-5.webp',
        caption: {
          id: 'Ulasan Orang Tua Murid & Integrasi Peta Lokasi Sekolah',
          en: 'Parent Testimonials & Interactive Location Map Integration',
        },
      },
    ],
  },
  {
    id: 'kkn-digimapan',
    title: 'KKN Digimapan · ITB Ahmad Dahlan Jakarta',
    role: {
      id: 'Divisi Acara · Pengabdian Masyarakat',
      en: 'Events Division · Community Engagement',
    },
    dates: { id: '2025', en: '2025' },
    location: {
      id: 'Desa Lebak Wangi, Kab. Tangerang',
      en: 'Lebak Wangi Village, Tangerang Regency',
    },
    src: 'images/digimapan-logo.webp',
    type: { id: 'Lapangan', en: 'Field Program' },
    imageFit: 'contain',
    points: {
      id: [
        'Saya menggagas dan memfasilitasi pengenalan komputer dasar bagi siswa Sekolah Dasar, memakai Typingcore untuk melatih ketepatan mengetik dan Microsoft Paint untuk melatih koordinasi kursor.',
        'Saya menyusun rundown dan jadwal lintas divisi, serta berkoordinasi dengan pemangku kepentingan desa agar seluruh program KKN Digimapan tepat sasaran.',
        'Dengan belajar kelompok kecil secara bergiliran, 100% siswa peserta mendapat pengalaman langsung mengoperasikan laptop.',
      ],
      en: [
        'I initiated and facilitated foundational computer workshops for elementary students, using Typingcore to build typing accuracy and Microsoft Paint to build cursor coordination.',
        'I drafted the rundown and cross-division schedule and coordinated with village stakeholders so every KKN Digimapan program landed as planned.',
        'With rotating small-group sessions, 100% of participating students got hands-on time operating a laptop.',
      ],
    },
    tech: [
      'Digital Literacy',
      'Typingcore',
      'Microsoft Paint',
      'Program Coordination',
      { id: 'Pemecahan Masalah', en: 'Problem Solving' },
    ],
    metrics: [
      { label: { id: 'Sasaran Utama', en: 'Target Group' }, value: 'Siswa SD' },
      { label: { id: 'Lokasi', en: 'Location' }, value: 'Lebak Wangi' },
      { label: { id: 'Program', en: 'Initiative' }, value: 'Digimapan' },
      { label: { id: 'Tahun', en: 'Year' }, value: '2025' },
    ],
    photos: [
      {
        src: 'images/gallery/kkn-1.webp',
        caption: {
          id: 'Tim Pelaksana KKN Digimapan ITB Ahmad Dahlan di Desa Lebak Wangi',
          en: 'ITB Ahmad Dahlan Digimapan KKN Team in Lebak Wangi Village',
        },
      },
      {
        src: 'images/gallery/kkn-2.webp',
        caption: {
          id: 'Pendampingan Langsung Siswa SD Berlatih Mengetik & Mengarahkan Kursor',
          en: 'Hands-on Mentoring for Elementary Students on Typing & Cursor Control',
        },
      },
      {
        src: 'images/gallery/kkn-3.webp',
        caption: {
          id: 'Sesi Praktik Komputer Dasar Berkelompok Menggunakan Typingcore & Paint',
          en: 'Small-Group Computer Lab Session Using Typingcore & Microsoft Paint',
        },
      },
      {
        src: 'images/gallery/kkn-4.webp',
        caption: {
          id: 'Antusiasme Siswa Sekolah Dasar dalam Kelas Literasi Digital',
          en: 'Student Participation During the Elementary Digital Literacy Workshop',
        },
      },
      {
        src: 'images/gallery/kkn-5.webp',
        caption: {
          id: 'Dokumentasi Kolaborasi Edukasi Tim KKN Bersama Siswa Desa Lebak Wangi',
          en: 'Educational Collaboration Between KKN Facilitators and Local Students',
        },
      },
      {
        src: 'images/gallery/kkn-6.webp',
        caption: {
          id: 'Penutupan Rangkaian Program Pengabdian KKN Digimapan 2025',
          en: 'Closing Ceremony of the 2025 KKN Digimapan Community Program',
        },
      },
    ],
  },
];

export type ProjectCategory = 'all' | 'machine-learning' | 'data-analytics' | 'full-stack';

export const projectCategories: {
  key: ProjectCategory;
  label: { id: string; en: string };
}[] = [
  { key: 'all', label: { id: 'All', en: 'All' } },
  { key: 'machine-learning', label: { id: 'Machine Learning', en: 'Machine Learning' } },
  { key: 'data-analytics', label: { id: 'Data & Analisis', en: 'Data & Analytics' } },
  { key: 'full-stack', label: { id: 'Full-Stack', en: 'Full-Stack' } },
];

export const projectCategoryLabels: Record<
  Exclude<ProjectCategory, 'all'>,
  { id: string; en: string }
> = {
  'machine-learning': { id: 'Machine Learning', en: 'Machine Learning' },
  'data-analytics': { id: 'Data & Analisis', en: 'Data & Analytics' },
  'full-stack': { id: 'Full-Stack', en: 'Full-Stack' },
};

export interface BlueprintProject {
  slug: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  title: { id: string; en: string };
  imageTitle: string;
  src: string;
  videoSrc?: string;
  videoCaption?: { id: string; en: string };
  gallery: { src: string; caption: { id: string; en: string } }[];
  description: { id: string; en: string };
  longDescription: { id: string[]; en: string[] };
  homeTech?: TechKey[];
  tech: TechKey[];
  live?: string;
  liveLabel?: { id: string; en: string };
  downloads?: { file: string; label: { id: string; en: string } }[];
  status: 'live' | 'building' | 'research' | 'coming-soon';
  hasPin: boolean;
  isComingSoon?: boolean;
  comingSoonNote?: { id: string; en: string };
  metrics?: { label: { id: string; en: string }; value: string }[];
}

export const blueprintProjects: BlueprintProject[] = [
  {
    slug: 'mobile-jkn',
    category: 'machine-learning',
    year: '2026',
    title: {
      id: 'Analisis Sentimen & Dashboard Interaktif Mobile JKN',
      en: 'Mobile JKN Sentiment Analysis & Interactive Dashboard',
    },
    imageTitle: 'Mobile JKN Streamlit Dashboard',
    src: 'images/projects/mobile-jkn-dashboard.webp',
    gallery: [
      {
        src: 'images/projects/mobile-jkn-dashboard.webp',
        caption: {
          id: 'Ringkasan Eksekutif: Dashboard Analisis Sentimen Mobile JKN (59.980 Ulasan Berlabel · Akurasi Uji 94,38%)',
          en: 'Executive Summary: Mobile JKN Sentiment Dashboard (59,980 Labeled Reviews · 94.38% Test Accuracy)',
        },
      },
      {
        src: 'images/projects/mobile-jkn-2.webp',
        caption: {
          id: 'Eksplorasi Dataset: Proporsi Sentimen Seimbang (31.470 Positif : 28.510 Negatif) & Distribusi Rating 1–5',
          en: 'Dataset Exploration: Balanced Sentiment Split (31,470 Positive : 28,510 Negative) & 1–5 Star Distribution',
        },
      },
      {
        src: 'images/projects/mobile-jkn-3.webp',
        caption: {
          id: 'Ekstraksi Fitur TF-IDF: 20 Bigram Dominan Pemeta Kendala Login/Verifikasi & Word Cloud Sentimen',
          en: 'TF-IDF Feature Extraction: Top 20 Bigrams Highlighting Login/Verification Pain Points & Word Clouds',
        },
      },
      {
        src: 'images/projects/mobile-jkn-4.webp',
        caption: {
          id: 'Evaluasi Model: Confusion Matrix (80:20), Presisi 91,15%, Recall 98,89%, F1 94,86% & ROC AUC 0,965',
          en: 'Model Evaluation: Confusion Matrix (80:20), 91.15% Precision, 98.89% Recall, 94.86% F1 & 0.965 ROC AUC',
        },
      },
      {
        src: 'images/projects/mobile-jkn-5.webp',
        caption: {
          id: 'Inferensi Batch Otomatis: Modul Unggah File Excel (.xlsx) untuk Klasifikasi Sentimen Ulasan Baru',
          en: 'Automated Batch Inference: Excel (.xlsx) Upload Module for Real-Time Sentiment Classification',
        },
      },
    ],
    description: {
      id: 'Apa kata 63.766 ulasan tentang Mobile JKN? Saya membangun pipeline NLP end-to-end untuk menjawabnya: ulasan Google Play Store (Jan 2025 – Jan 2026) dilabeli dengan Hybrid Labeling (InSet Lexicon), diubah menjadi 15.000 fitur TF-IDF bigram, lalu diklasifikasi dengan Multinomial Naive Bayes (akurasi 94,38%, F1-Score 94,86%, ROC AUC 0,965).',
      en: 'What do 63,766 Mobile JKN reviews really say? I built an end-to-end NLP pipeline to find out: Google Play Store reviews (Jan 2025 – Jan 2026) were labeled with Hybrid Labeling (InSet Lexicon), turned into 15,000 TF-IDF bigram features, and classified with Multinomial Naive Bayes (94.38% accuracy, 94.86% F1-Score, 0.965 ROC AUC).',
    },
    longDescription: {
      id: [
        'Saya mengumpulkan 63.766 ulasan mentah pengguna Mobile JKN dari Google Play Store (Januari 2025 – Januari 2026) dan mengolahnya dengan kerangka Knowledge Discovery in Databases (KDD). Lewat case folding, normalisasi kata tidak baku, penghapusan stopword, dan stemming selektif Sastrawi, tersisa 62.878 teks bersih yang siap dianalisis.',
        'Saya menggabungkan skor rating bintang dengan kamus sentimen bahasa Indonesia InSet Lexicon, menghasilkan 59.980 data berlabel yang seimbang (31.470 positif : 28.510 negatif). Pendekatan ini membuka dua temuan penting: 89% ulasan bintang 3 ternyata berisi keluhan fungsional yang nyata, dan 41% ulasan bintang 4 justru bernada negatif.',
        'Dari 15.000 fitur TF-IDF bigram, saya melatih Multinomial Naive Bayes dengan pembagian data 80:20 dan memperoleh akurasi uji 94,38%, presisi 91,15%, recall 98,89%, F1-Score 94,86%, serta ROC AUC 0,965. Hasilnya saya sajikan lewat dashboard Streamlit interaktif yang memetakan prioritas perbaikan aplikasi: kendala login, OTP, dan verifikasi akun.',
      ],
      en: [
        'I collected 63,766 raw Mobile JKN user reviews from the Google Play Store (January 2025 – January 2026) and processed them within the Knowledge Discovery in Databases (KDD) framework. Through case folding, slang normalization, stopword removal, and selective Sastrawi stemming, 62,878 clean texts were left ready for analysis.',
        'I combined star ratings with the Indonesian InSet Lexicon sentiment dictionary to build a balanced set of 59,980 labeled reviews (31,470 positive : 28,510 negative). This surfaced two key findings: 89% of 3-star reviews actually contain real functional complaints, and 41% of 4-star reviews are in fact negative in tone.',
        "From 15,000 TF-IDF bigram features, I trained a Multinomial Naive Bayes classifier with an 80:20 split and reached 94.38% test accuracy, 91.15% precision, 98.89% recall, 94.86% F1-Score, and 0.965 ROC AUC. I presented the results in an interactive Streamlit dashboard that maps the app's fix priorities: login, OTP, and account verification issues.",
      ],
    },
    tech: ['python', 'sklearn', 'pandas', 'numpy', 'streamlit', 'matplotlib', 'seaborn', 'nlp'],
    live: 'https://ravaelchessario24.github.io/mobile-jkn-landing-page/',
    downloads: [
      {
        file: 'files/mobile-jkn-hybrid-labeling.xlsx',
        label: {
          id: 'Unduh Hasil Hybrid Labeling (.xlsx)',
          en: 'Download Hybrid Labeling Data (.xlsx)',
        },
      },
    ],
    status: 'live',
    hasPin: true,
    metrics: [
      { label: { id: 'Ulasan Diolah', en: 'Reviews Analyzed' }, value: '63.766' },
      { label: { id: 'Akurasi Uji', en: 'Test Accuracy' }, value: '94,38%' },
      { label: { id: 'F1-Score', en: 'F1-Score' }, value: '94,86%' },
      { label: { id: 'ROC AUC', en: 'ROC AUC' }, value: '0,965' },
    ],
  },
  {
    slug: 'klinik-medinara',
    category: 'data-analytics',
    year: '2026',
    title: {
      id: 'Analisis Operasional, Finansial & Audit Data Klinik Medinara',
      en: 'Klinik Medinara Operations, Financial & Medical Data Quality Dashboard',
    },
    imageTitle: 'Klinik Medinara Excel Operations Dashboard',
    src: 'images/projects/klinik-medinara-dashboard.webp',
    gallery: [
      {
        src: 'images/projects/klinik-medinara-dashboard.webp',
        caption: {
          id: 'Ringkasan Operasi: Pusat Kendali Interaktif Berbasis Slicer & PivotTable (5.000 Janji Temu · Realisasi Rp 736,44 Jt)',
          en: 'Operations Overview: Interactive Slicer & PivotTable Control Center (5,000 Appointments · IDR 736.44M Realized Revenue)',
        },
      },
      {
        src: 'images/projects/klinik-medinara-2.webp',
        caption: {
          id: 'Beban Kerja & No-Show Dokter: Evaluasi Kapasitas 25 Dokter di 8 Poli (Poli Mata 70,7 & THT 65,7 Appt/Hari Jadwal)',
          en: 'Doctor Workload & No-Show Rate: Capacity Analysis Across 25 Doctors & 8 Clinics (Ophthalmology 70.7 & ENT 65.7 Appt/Day)',
        },
      },
      {
        src: 'images/projects/klinik-medinara-3.webp',
        caption: {
          id: 'Finansial & Asuransi: Kontribusi BPJS 61,1% (Rp 449,99 Jt), Poli Penyakit Dalam #1 & Kebocoran Batal/No-Show Rp 135,87 Jt',
          en: 'Financial & Insurance Mix: 61.1% BPJS Share (IDR 449.99M), Internal Medicine #1 Revenue & IDR 135.87M Cancellation Leakage',
        },
      },
      {
        src: 'images/projects/klinik-medinara-4.webp',
        caption: {
          id: 'Keluhan Klinis & Retensi Pasien: Top Diagnosis ICD-10 & 70,5% Retensi Aktif (Pasien Repeat Menyumbang 87,4% Kunjungan)',
          en: 'Clinical Complaints & Patient Retention: Top ICD-10 Diagnoses & 70.5% Active Retention (Repeat Patients Drive 87.4% Visits)',
        },
      },
      {
        src: 'images/projects/klinik-medinara-5.webp',
        caption: {
          id: 'Utilisasi Jam & Pola Musiman: Heatmap Jam × Hari, Blok Puncak 13:00–15:00 & Pertumbuhan Kunjungan +275,7% (2022–2024)',
          en: 'Hourly Utilization & Seasonality: Hour × Day Heatmap, 13:00–15:00 Peak Block & +275.7% Full-Year Growth (2022–2024)',
        },
      },
      {
        src: 'images/projects/klinik-medinara-6.webp',
        caption: {
          id: 'Audit Kualitas Data SIMRS: Standarisasi 100% 3 Format Tanggal (11.000 Baris) & Deteksi 12.753 Anomali Lintas 5 Tabel Medis',
          en: 'SIMRS Medical Data Quality Audit: 100% 3-Format Date Standardization (11,000 Rows) & 12,753 Anomalies Across 5 Tables',
        },
      },
    ],
    description: {
      id: 'Mengolah 16.905 record lintas 5 tabel rekam medis Klinik Medinara (Jun 2021 – Jan 2025) di Microsoft Excel menjadi 6 halaman dashboard operasional interaktif berbasis PivotTable dan Slicer: memetakan realisasi pendapatan Rp 736,44 Juta, beban 25 dokter di 8 poli, retensi 2.000 pasien, hingga audit 12.753 anomali kualitas data SIMRS.',
      en: 'Processed 16,905 clinical records across 5 relational tables for Klinik Medinara (Jun 2021 – Jan 2025) in Microsoft Excel into a 6-sheet interactive PivotTable & Slicer dashboard: mapping IDR 736.44M in realized revenue, workload across 25 doctors in 8 clinics, 2,000-patient retention, and 12,753 SIMRS data quality anomalies.',
    },
    longDescription: {
      id: [
        'Saya mengintegrasikan 16.905 record dari 5 tabel operasional (25 dokter, 2.000 pasien, 5.000 janji temu, 3.880 diagnosis ICD-10, dan 6.000 resep obat) menggunakan XLOOKUP, VLOOKUP, SUMIFS, dan COUNTIFS. Sebanyak 60% tanggal mentah berformat campuran (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY) pada 11.000 baris transaksi distandarisasi 100% ke format ISO murni lewat rumus dinamis IF, MID, DATE, dan VALUE.',
        'Dalam 2 tahun kalender penuh (2022–2024), volume kunjungan melonjak +275,7% (679 menjadi 2.551 kunjungan/tahun) dengan realisasi pendapatan Rp 736,44 Juta (80,0% dari potensi gross Rp 920,79 Juta) yang ditopang klaim BPJS (61,1%) dan Poli Penyakit Dalam (Rp 133,65 Juta). Analisis per hari praktik mengungkap ketimpangan kapasitas: poli paruh waktu 3 hari/minggu (Mata 70,7 dan THT 65,7 janji temu/hari jadwal) menanggung beban 2x lipat dibanding Poli Gigi (35,1), sementara pembatalan dan no-show (puncak pukul 14:00 sebesar 8,8%) menggerus potensi pendapatan Rp 135,87 Juta.',
        'Di luar metrik bisnis, saya menyusun modul audit otomatis 10 kategori (DQ-01 s/d DQ-10) yang mendeteksi 12.753 temuan anomali input hulu, termasuk 906 risiko overdosis penulisan satuan 500mg pada obat dosis kecil, 1.502 ketidakcocokan sediaan/rute obat, 1.832 booking di luar hari praktik dokter (termasuk 783 hari Minggu), serta 698 diagnosis tanpa kode ICD-10 yang berisiko menahan pencairan klaim asuransi.',
      ],
      en: [
        'I integrated 16,905 records across 5 operational tables (25 doctors, 2,000 patients, 5,000 appointments, 3,880 ICD-10 diagnoses, and 6,000 prescriptions) using XLOOKUP, VLOOKUP, SUMIFS, and COUNTIFS. Across 11,000 transaction rows where 60% of dates were stored in mixed formats (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY), a dynamic IF, MID, DATE, and VALUE formula pipeline achieved 100% ISO date standardization.',
        'Full-year appointment volume grew +275.7% between 2022 and 2024 (679 to 2,551 visits/year), generating IDR 736.44M in realized revenue (80.0% of IDR 920.79M gross scheduled potential), anchored by BPJS (61.1%) and Internal Medicine (IDR 133.65M). Normalizing by practice days exposed severe bottlenecks: part-time 3-day/week clinics (Ophthalmology at 70.7 and ENT at 65.7 appts/scheduled day) carried 2x the daily load of Dentistry (35.1), while cancellations and no-shows (peaking at 8.8% at 14:00) leaked IDR 135.87M.',
        'Beyond operational KPIs, I built an automated 10-rule audit sheet (DQ-01 to DQ-10) surfacing 12,753 upstream input anomalies, including 906 overdose-risk 500mg unit entries on low-dose medications, 1,502 dosage-form/route mismatches, 1,832 off-schedule bookings (including 783 Sundays), and 698 diagnoses missing mandatory ICD-10 codes, paired with concrete validation rules for the clinic information system (SIMRS).',
      ],
    },
    tech: ['excel', 'pivottable', 'xlookup', 'datacleaning', 'sheets'],
    downloads: [
      {
        file: 'files/Klinik_Medinara_Dashboard.xlsx',
        label: {
          id: 'Unduh Dashboard Interaktif (.xlsx)',
          en: 'Download Interactive Dashboard (.xlsx)',
        },
      },
    ],
    status: 'live',
    hasPin: true,
    metrics: [
      { label: { id: 'Total Janji Temu', en: 'Appointments Analyzed' }, value: '5.000' },
      { label: { id: 'Realisasi Revenue (Rp)', en: 'Realized Revenue (IDR)' }, value: '736,44 Jt' },
      { label: { id: 'Retensi Pasien Aktif', en: 'Active Retention Rate' }, value: '70,5%' },
      { label: { id: 'Anomali SIMRS Teraudit', en: 'SIMRS Anomalies Audited' }, value: '12.753' },
    ],
  },
  {
    slug: 'cleanflow',
    category: 'full-stack',
    year: '2026',
    title: {
      id: 'CleanFlow: Profiling, Pembersihan Data & Prapemrosesan NLP',
      en: 'CleanFlow: Data Profiling, Cleaning & NLP Preprocessing',
    },
    imageTitle: 'CleanFlow Interactive Demo',
    src: 'images/projects/cleanflow-poster.webp',
    videoSrc: 'videos/cleanflow-demo.mp4',
    videoCaption: {
      id: 'Demo Alur Kerja CleanFlow: Unggah CSV/Excel, Profiling Otomatis, 21 Operasi Pembersihan, Audit Kualitas & Ekspor Skrip Python',
      en: 'CleanFlow Workflow Demo: CSV/Excel Ingestion, Automatic Profiling, 21 Cleaning Operations, Quality Audit & Python Script Export',
    },
    gallery: [],
    description: {
      id: 'Aplikasi web hybrid untuk data profiling, pembersihan data tabular (21 operasi + 4 tahap NLP), dan kompilasi otomatis ke skrip Python (pandas>=3.0). Berjalan 100% langsung di browser dengan IndexedDB maupun full-stack bersama FastAPI, Pandas, dan PyArrow.',
      en: 'Hybrid web application for tabular data profiling, cleaning (21 operations + 4 NLP stages), and automatic compilation into runnable Python (pandas>=3.0) scripts. Runs 100% locally in-browser with IndexedDB or full-stack with FastAPI, Pandas, and PyArrow.',
    },
    longDescription: {
      id: [
        'Saya membangun CleanFlow, aplikasi web untuk data profiling, pembersihan data tabular, dan prapemrosesan teks NLP berbasis pipeline non-destruktif. Aplikasi ini mendukung unggahan file CSV hingga 50 MB (dengan deteksi otomatis delimiter serta encoding UTF-8 dan CP1252) maupun workbook Excel multi-sheet, serta menyediakan 21 operasi pembersihan mulai dari filter baris, penanganan nilai kosong dan outlier, fungsi harian ala Excel (TRIM, LEN, Split Column, Merge Columns), hingga 4 tahap prapemrosesan NLP yang setiap langkahnya tersusun berurutan dan otomatis dikompilasi menjadi skrip Python (pandas>=3.0) siap jalan.',
        'Modul profiling otomatis mendeteksi 8 tipe logis kolom (INT, FLT, STR, TEXT, URL, DATE, BOOL, MIXED), menghitung rasio missing value, skewness untuk merekomendasikan imputasi median atau mean, serta menandai anomali ekstrem menggunakan IQR (1,5x) dan Z-Score. Pada pengujian dataset demo e-commerce (1.240 baris x 7 kolom), penerapan 5 temuan otomatis meningkatkan skor kualitas data dari 88/100 menjadi 98/100 dengan menghapus 19 duplikat, menyeragamkan format tanggal campuran ke ISO YYYY-MM-DD, merapikan 219 spasi berlebih dan 672 perbedaan kapitalisasi, serta mengonversi string mata uang Rp ke tipe numerik. Engine teksnya juga diuji pada dataset katalog e-commerce nyata berukuran 12.615 baris x 15 kolom untuk menangani karakter rusak (mojibake), pembersihan simbol/HTML, dan penghapusan stopword Bahasa Indonesia serta Inggris.',
        'Dari sisi arsitektur, CleanFlow dirancang hybrid agar dapat dijalankan 100% langsung di browser pada GitHub Pages (dengan penyimpanan riwayat di IndexedDB sehingga dataset sensitif pengguna tidak pernah meninggalkan perangkat), sekaligus tetap menyediakan backend FastAPI, Pandas, dan PyArrow untuk kebutuhan lokal atau self-host dengan ekspor format Parquet. Sebelum mengunduh hasil ke CSV, Excel, Parquet, resep JSON, atau skrip Python, pengguna dapat meninjau perbandingan metrik awal dan akhir lewat panel Audit Kualitas, sementara konsistensi eksekusi pipeline dan skrip hasil generate diverifikasi melalui 8 skenario pengujian otomatis (pytest).',
      ],
      en: [
        'I built CleanFlow, a web application for data profiling, tabular data cleaning, and NLP text preprocessing built around a non-destructive pipeline. It supports CSV uploads up to 50 MB (with automatic delimiter detection and UTF-8 / CP1252 encoding support) as well as multi-sheet Excel workbooks, offering 21 cleaning operations ranging from row filtering, missing-value and outlier handling, and daily Excel-style functions (TRIM, LEN, Split Column, Merge Columns) to 4 NLP preprocessing stages where every ordered step compiles automatically into a ready-to-run Python (pandas>=3.0) script.',
        'Its automatic profiling module detects 8 logical column types (INT, FLT, STR, TEXT, URL, DATE, BOOL, MIXED), computes missing-value ratios and skewness to recommend median or mean imputation, and flags extreme anomalies with IQR (1.5x) and Z-Score checks. On the e-commerce demo dataset (1,240 rows x 7 columns), applying 5 automated findings lifted the data quality score from 88/100 to 98/100 by removing 19 duplicates, standardizing mixed date formats to ISO YYYY-MM-DD, cleaning 219 extra spaces and 672 casing inconsistencies, and parsing Rp currency strings into numeric values. The text engine was also stress-tested on a real 12,615-row x 15-column e-commerce catalog dataset to fix mojibake encoding glitches, strip symbols/HTML, and remove Indonesian and English stopwords.',
        'Architecturally, CleanFlow uses a hybrid design that runs 100% directly in the browser on GitHub Pages (persisting history in IndexedDB so sensitive datasets never leave the user device), while also providing a FastAPI, Pandas, and PyArrow backend for local or self-hosted deployments with Apache Parquet export. Before exporting results to CSV, Excel, Parquet, JSON recipes, or Python scripts, users can compare before-and-after metrics in the Quality Audit panel, while pipeline consistency and generated scripts are verified through 8 automated pytest scenarios.',
      ],
    },
    homeTech: [
      'python',
      'pandas',
      'fastapi',
      'nextjs',
      'typescript',
      'tailwind',
      'docker',
      'githubactions',
    ],
    tech: [
      'python',
      'pandas',
      'numpy',
      'fastapi',
      'pyarrow',
      'openpyxl',
      'pytest',
      'nextjs',
      'react',
      'typescript',
      'tailwind',
      'sheetjs',
      'indexeddb',
      'docker',
      'githubactions',
    ],
    live: 'https://ravaelchessario24.github.io/cleanflow/',
    liveLabel: { id: 'Buka CleanFlow', en: 'Open CleanFlow' },
    status: 'live',
    hasPin: true,
  },
];

export const blueprintCoursework: { id: string; en: string }[] = [
  { id: 'Basis Data', en: 'Database Systems' },
  { id: 'Data Mining dan Kecerdasan Bisnis', en: 'Data Mining & Business Intelligence' },
  { id: 'Big Data dan Analitik', en: 'Big Data & Analytics' },
  { id: 'Algoritma dan Struktur Data', en: 'Algorithms & Data Structures' },
  { id: 'Konsep Teknologi', en: 'Technology Concepts' },
  { id: 'Manajemen Proyek TI', en: 'IT Project Management' },
  { id: 'Organisasi dan Manajemen Perusahaan', en: 'Corporate Organization & Management' },
  { id: 'Organisasi dan Arsitektur Komputer', en: 'Computer Organization & Architecture' },
  { id: 'Etika Profesi TI dan Komunikasi', en: 'IT Professional Ethics & Communication' },
];

export const blueprintSkillGroups = [
  {
    group: { id: 'Bahasa', en: 'Languages' },
    skills: [
      { name: 'Python', icon: SiPython },
      { name: 'SQL', icon: Database },
      { name: 'Pandas', icon: SiPandas },
      { name: 'NumPy', icon: SiNumpy },
      { name: 'Scikit-Learn', icon: SiScikitlearn },
      { name: 'Matplotlib', icon: BarChart3 },
      { name: 'Seaborn', icon: LineChart },
    ],
  },
  {
    group: { id: 'Tools', en: 'Tools' },
    skills: [
      { name: 'Visual Studio Code', icon: VscVscode },
      { name: 'Google Colab', icon: SiGooglecolab },
      { name: 'MySQL', icon: SiMysql },
      { name: 'PostgreSQL', icon: SiPostgresql },
      { name: 'GitHub', icon: SiGithub },
      { name: 'Microsoft Office', icon: TbBrandOffice },
      { name: 'Google Workspace', icon: SiGoogle },
      {
        name: 'Canva',
        icon: ({ className }: { className?: string }) =>
          createElement(
            'svg',
            {
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 2,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              className,
              'aria-hidden': 'true',
            },
            createElement('circle', { cx: 12, cy: 12, r: 9.25 }),
            createElement('path', {
              d: 'M14.8 9.2a3.8 3.8 0 1 0 0 5.6',
            }),
          ),
      },
    ],
  },
  {
    group: { id: 'IT Support', en: 'IT Support' },
    skills: [
      { name: 'Troubleshooting', icon: Wrench },
      { name: 'Hardware & OS Support', icon: HardDrive },
      { name: 'System Administration', icon: ServerCog },
      { name: 'Networking Basics', icon: Globe },
      { name: 'IT Security Basics', icon: ShieldCheck },
      { name: 'Helpdesk & Client Support', icon: Headset },
    ],
  },
  {
    group: { id: 'Workflow & AI', en: 'Workflow & AI' },
    skills: [
      {
        name: 'Antigravity',
        icon: ({ className }: { className?: string }) =>
          createElement(
            'svg',
            {
              viewBox: '0 0 24 24',
              fill: 'currentColor',
              className,
              'aria-hidden': 'true',
            },
            createElement('path', {
              d: 'M12 2.75L3.6 20.1a.95.95 0 0 0 1.28 1.26L12 17.85l7.12 3.51a.95.95 0 0 0 1.28-1.26L12 2.75zm0 4.65l4.35 9.15L12 14.42l-4.35 2.13L12 7.4z',
            }),
          ),
      },
      { name: 'Claude', icon: SiClaude },
      { name: 'Gemini', icon: SiGooglegemini },
    ],
  },
];

export interface BlueprintCertification {
  id: string;
  title: string;
  issuer: string;
  period: { id: string; en: string };
  detail: { id: string; en: string };
  credentialId?: string;
  badge: string;
  image: string;
}

// Strictly the 2 completed professional training certifications
export const blueprintCertifications: BlueprintCertification[] = [
  {
    id: 'cert-dsarea-grade-a',
    title: 'Data Analyst Bootcamp · DSAREA',
    issuer: 'DSAREA',
    period: { id: 'Okt – Nov 2025', en: 'Oct – Nov 2025' },
    detail: {
      id: 'Predikat A (Grade A · Skor 85–100)',
      en: 'Grade A Distinction (Score 85–100)',
    },
    credentialId: '043/DSAREA/XI/2025',
    badge: 'DSAREA · Grade A',
    image: 'images/certs/cert-dsarea.webp',
  },
  {
    id: 'cert-google-coursera',
    title: 'Google IT Support Professional Certificate',
    issuer: 'Coursera · Google',
    period: { id: 'Jan – Mar 2025', en: 'Jan – Mar 2025' },
    detail: {
      id: '5 Kursus Spesialisasi Google',
      en: '5-Course Google Career Specialization',
    },
    badge: 'Coursera · Google',
    image: 'images/certs/cert-coursera.webp',
  },
];

export interface BlueprintHighlight {
  id: string;
  title: { id: string; en: string };
  badge: string;
  image: string;
  imageFit: 'cover' | 'contain';
  cardWidth?: number;
}

export const blueprintHighlights: BlueprintHighlight[] = [
  {
    id: 'cert-dsarea-grade-a',
    title: {
      id: 'Data Analyst Bootcamp · DSAREA (Okt–Nov 2025 · Predikat A / Grade A · Skor 85–100 · ID: 043/DSAREA/XI/2025)',
      en: 'Data Analyst Bootcamp · DSAREA (Oct–Nov 2025 · Grade A · Score 85–100 · ID: 043/DSAREA/XI/2025)',
    },
    badge: 'DSAREA · Grade A',
    image: 'images/certs/cert-dsarea.webp',
    imageFit: 'contain',
    cardWidth: 340,
  },
  {
    id: 'cert-google-coursera',
    title: {
      id: 'Google IT Support Professional Certificate · Coursera (Jan–Mar 2025 · 5 Kursus Spesialisasi Google)',
      en: 'Google IT Support Professional Certificate · Coursera (Jan–Mar 2025 · 5-Course Google Specialization)',
    },
    badge: 'Coursera · Google',
    image: 'images/certs/cert-coursera.webp',
    imageFit: 'contain',
    cardWidth: 340,
  },
];

// Movies & Music data helpers
export type AnimeStatus = 'Watching' | 'Completed' | 'On hold' | 'Dropped';
export type AnimeSectionId = 'watching' | 'favorites' | 'recent' | 'classics' | 'movies' | 'more';

export interface AnimeItem {
  title: string;
  section?: AnimeSectionId;
  status: AnimeStatus;
  episodes: number | null;
  year: number | null;
  note?: string;
  cover?: string;
  url?: string;
  synopsis?: string;
  genres?: string[];
  score?: number;
  studio?: string;
  runtime?: number;
}

export const animeSectionDefs: { id: AnimeSectionId; title: { id: string; en: string } }[] = [
  { id: 'favorites', title: { id: 'Film & Serial Favorit', en: 'Favorite Films & Series' } },
  { id: 'movies', title: { id: 'Animasi Pilihan', en: 'Animated Favorites' } },
  { id: 'classics', title: { id: 'Aksi, Drama & Klasik Hangat', en: 'Action, Heartfelt & Classics' } },
  { id: 'watching', title: { id: 'Sedang Ditonton', en: 'Currently Watching' } },
  { id: 'recent', title: { id: 'Baru Ditonton', en: 'Recently Watched' } },
  { id: 'more', title: { id: 'Tontonan Lainnya', en: 'More Watchlist' } },
];

const allAnime = rawAnime as AnimeItem[];
const knownSectionIds = new Set(animeSectionDefs.map((s) => s.id));
const getSectionOf = (a: AnimeItem): AnimeSectionId =>
  a.section && knownSectionIds.has(a.section) ? a.section : 'more';

export const animeSections = animeSectionDefs
  .map((def) => ({
    ...def,
    items: allAnime.filter((a) => getSectionOf(a) === def.id),
  }))
  .filter((s) => s.items.length > 0);

export const animeList = animeSections.flatMap((s) => s.items);
export const animeWithCovers = animeList.filter((a) => a.cover);

const totalRuntimeMinutes = animeList.reduce((sum, a) => sum + (a.runtime ?? 0), 0);

export const animeStats = {
  total: animeList.length,
  minutes: totalRuntimeMinutes,
  hours: Math.max(1, Math.round(totalRuntimeMinutes / 60)),
};

export const musicScenes = rawMusic.scenes as { scene: string; artists: string[] }[];
export const allArtists = musicScenes.flatMap((s) => s.artists);
export const featuredArtists = musicScenes.flatMap((s) => s.artists.slice(0, 4));
export const nowPlaying = rawMusic.nowPlaying as {
  title: string;
  artist: string;
  appleMusicUrl: string;
  embedUrl: string;
};
export const aboutNowPlaying = rawMusic.aboutNowPlaying as {
  title: string;
  artist: string;
  appleMusicUrl: string;
  embedUrl: string;
};
export const albums = (
  rawMusic.albums as {
    id: string;
    artist: string;
    year: number;
    scene: string;
    title: string;
    cover: string;
    appleMusicUrl?: string;
  }[]
).filter((a) => a.cover);

export const blueprintProfileMeta = {
  shortName: 'Ravael',
  openFields: {
    id: 'Data Analyst, Data Science, Administrasi & Operasional, IT Support',
    en: 'Data Analyst, Data Science, Administration & Operations, IT Support',
  },
  openTypes: {
    id: 'Full-Time, Internship',
    en: 'Full-Time, Internship',
  },
};

export const closingQueryI18n = {
  id: {
    heading: 'Satu query sebelum kamu pergi.',
    fileName: 'kontak.sql',
    engine: 'MySQL',
    statusIdle: 'siap dijalankan',
    statusRunning: 'menjalankan…',
    statusDone: '1 baris · 0,01 dtk',
    btnIdle: 'Jalankan query',
    btnRunning: 'Menjalankan…',
    btnDone: 'Jalankan ulang',
  },
  en: {
    heading: 'One last query before you go.',
    fileName: 'kontak.sql',
    engine: 'MySQL',
    statusIdle: 'ready to run',
    statusRunning: 'running…',
    statusDone: '1 row · 0.01 s',
    btnIdle: 'Run query',
    btnRunning: 'Running…',
    btnDone: 'Run again',
  },
} as const;

export interface MemoryLayout {
  fx: number;
  fy: number;
  w: number;
  hw: number;
  rot: number;
}

export interface MemoryMood {
  bpm: number;
  prog: number[][];
}

export interface MemoryItem {
  id: string;
  caption: { id: string; en: string };
  image: string;
  audio: string;
  synthOnly?: boolean;
  song: { title: string; artist: string };
  layout: MemoryLayout;
  mood: MemoryMood;
}

export const memoriesList = rawMemories.memories as MemoryItem[];
export const memoryEdges = rawMemories.edges as [string, string][];

export const memoriesI18n = {
  folderAria: { id: 'Buka papan kenangan', en: 'Open memories board' },
  tooltip: { id: 'klik untuk lihat kenangan', en: 'click to view memories' },
  boardTitle: { id: 'papan kenangan', en: 'the board' },
  boardSub: { id: 'kenangan, di seutas benang', en: 'memories, on a string' },
  closeAria: { id: 'Tutup papan kenangan', en: 'Close memories board' },
  slotLine1: { id: 'taruh kenangan di sini', en: 'drop a memory here' },
  slotLine2: { id: 'dengarkan bunyinya', en: 'see what it sounds like' },
  playTitle: { id: 'putar lagunya', en: 'play song' },
  editTitle: { id: 'ubah keterangan', en: 'edit caption' },
  hideTitle: { id: 'sembunyikan dari papan', en: 'hide from board' },
  ejectTitle: { id: 'keluarkan dari pemutar', en: 'eject memory' },
} as const;

export type { Lang };
export function pickText(val: { id: string; en: string } | string, lang: Lang): string {
  if (typeof val === 'string') return val;
  return val[lang] || val.id;
}
export const pick = pickText;
