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
  SiJavascript,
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

export const techBrandColors: Record<TechKey, { light: string; dark?: string }> = {
  python: { light: '#3776AB', dark: '#5FA3DC' },
  sql: { light: '#336791', dark: '#6BA4D4' },
  mysql: { light: '#4479A1', dark: '#6FA8D6' },
  postgresql: { light: '#336791', dark: '#6BA4D4' },
  sqlalchemy: { light: '#D71F00', dark: '#F26B52' },
  bcrypt: { light: '#16A34A', dark: '#4ADE80' },
  sqlite: { light: '#003B57', dark: '#56A5CC' },
  openpyxl: { light: '#1D6F42', dark: '#4ADE80' },
  pytest: { light: '#0A9EDC', dark: '#38BDF8' },
  fastapi: { light: '#009688', dark: '#2DD4BF' },
  pyarrow: { light: '#D97706', dark: '#FBBF24' },
  nextjs: { light: '#171717', dark: '#F4F4F5' },
  react: { light: '#0EA5E9', dark: '#61DAFB' },
  typescript: { light: '#3178C6', dark: '#5BA3EC' },
  tailwind: { light: '#06B6D4', dark: '#22D3EE' },
  sheetjs: { light: '#15803D', dark: '#4ADE80' },
  indexeddb: { light: '#4F46E5', dark: '#818CF8' },
  docker: { light: '#2496ED', dark: '#38BDF8' },
  githubactions: { light: '#2088FF', dark: '#60A5FA' },
  excel: { light: '#1D6F42', dark: '#34D399' },
  pivottable: { light: '#217346', dark: '#4ADE80' },
  xlookup: { light: '#0F766E', dark: '#2DD4BF' },
  datacleaning: { light: '#0284C7', dark: '#38BDF8' },
  sheets: { light: '#0F9D58', dark: '#34D399' },
  pandas: { light: '#150458', dark: '#A5B4FC' },
  numpy: { light: '#4DABCF', dark: '#7DD3FC' },
  sklearn: { light: '#F7931E', dark: '#FBBF24' },
  matplotlib: { light: '#11557C', dark: '#60A5FA' },
  seaborn: { light: '#4C72B0', dark: '#93C5FD' },
  streamlit: { light: '#FF4B4B', dark: '#FF6B6B' },
  colab: { light: '#F9AB00', dark: '#FBBF24' },
  nlp: { light: '#7C3AED', dark: '#A78BFA' },
  cms: { light: '#2563EB', dark: '#60A5FA' },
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
    type: { id: 'Working', en: 'Working' },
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
  featuredLead?: boolean;
  shortName: { id: string; en: string };
  subtitle: { id: string; en: string };
  title: { id: string; en: string };
  imageTitle: string;
  src: string;
  previewFit?: 'cover' | 'contain';
  previewBg?: string;
  videoSrc?: string;
  videoCaption?: { id: string; en: string };
  gallery: { src: string; caption: { id: string; en: string } }[];
  cardSummary: { id: string; en: string };
  modalParagraphs: { id: string[]; en: string[] };
  description: { id: string; en: string };
  longDescription: { id: string[]; en: string[] };
  homeTech?: TechKey[];
  tech: TechKey[];
  live?: string;
  liveLabel?: { id: string; en: string };
  github?: string;
  downloads?: { file: string; label: { id: string; en: string } }[];
  status: 'live' | 'building' | 'research' | 'coming-soon';
  statusLabel: { id: string; en: string };
  statusTone: 'live' | 'workbook';
  hasPin: boolean;
  isComingSoon?: boolean;
  comingSoonNote?: { id: string; en: string };
  metrics?: { label: { id: string; en: string }; value: string }[];
}

export const blueprintProjects: BlueprintProject[] = [
  {
    slug: 'cleanflow',
    category: 'full-stack',
    year: '2026',
    featuredLead: true,
    shortName: { id: 'CleanFlow', en: 'CleanFlow' },
    subtitle: {
      id: 'Pembersih data & ekspor kode Python',
      en: 'Data cleaner & Python code exporter',
    },
    title: {
      id: 'CleanFlow: Profiling, Pembersihan Data & Prapemrosesan NLP',
      en: 'CleanFlow: Data Profiling, Cleaning & NLP Preprocessing',
    },
    imageTitle: 'CleanFlow Interface',
    src: 'images/projects/cleanflow-ui.webp',
    previewFit: 'contain',
    previewBg: '#f5f4f0',
    gallery: [
      {
        src: 'images/projects/cleanflow-ui.webp',
        caption: {
          id: 'Antarmuka CleanFlow: Unggah CSV/Excel, Walkthrough Interaktif Pembersihan Data & Ekspor Skrip Pandas Python',
          en: 'CleanFlow Interface: CSV/Excel Ingestion, Interactive Tabular Cleaning Walkthrough & Reproducible Pandas Script Export',
        },
      },
    ],
    cardSummary: {
      id: 'Rapikan file CSV atau Excel langkah demi langkah, lalu ekspor skrip pandas siap jalan langsung dari browser.',
      en: 'Clean messy CSV or Excel sheets step by step, then export ready-to-run pandas code straight from your browser.',
    },
    modalParagraphs: {
      id: [
        'CleanFlow saya bangun supaya merapikan dataset berantakan tidak lagi terasa seperti menulis ulang skrip Python yang sama setiap minggu. Anda bisa memprofilkan kolom, menjalankan 21 operasi pembersihan tabel atau 4 tahap NLP, dan melihat hasilnya langsung di layar.',
        'Begitu data sudah rapi, CleanFlow mengubah seluruh alur tadi menjadi skrip Python pandas 3.0 yang bisa langsung dijalankan ulang. Aplikasinya berjalan lokal di browser lewat IndexedDB, dan bisa disambungkan ke backend FastAPI dan PyArrow untuk file yang lebih besar.',
      ],
      en: [
        'I built CleanFlow so cleaning messy spreadsheets does not turn into rewriting the same Python boilerplate every week. You can profile columns, apply 21 tabular cleaning operations or 4 NLP preprocessing steps, and preview each change right away.',
        'When the dataset looks right, CleanFlow turns your pipeline into a clean pandas 3.0 script you can run anywhere. It works locally in the browser using IndexedDB and connects to a FastAPI and PyArrow backend for heavier files.',
      ],
    },
    description: {
      id: 'Aplikasi web hybrid untuk data profiling, 21 operasi pembersihan tabular + 4 tahap NLP, dan kompilasi otomatis ke skrip Python (pandas>=3.0). Berjalan 100% di browser (IndexedDB) maupun full-stack bersama FastAPI & PyArrow.',
      en: 'Hybrid web app for automated data profiling, 21 tabular cleaning operations + 4 NLP stages, and automatic Python (pandas>=3.0) script export. Runs 100% locally in-browser (IndexedDB) or full-stack with FastAPI & PyArrow.',
    },
    longDescription: {
      id: [
        'CleanFlow adalah aplikasi web pipeline non-destruktif untuk profiling data, pembersihan tabel, dan prapemrosesan teks NLP. Mendukung CSV hingga 50 MB dan Excel multi-sheet dengan 21 operasi (filter, outlier, fungsi ala Excel, hingga 4 tahap NLP) yang otomatis dikompilasi menjadi skrip Python (pandas>=3.0) siap pakai.',
        'Modul profiling mendeteksi 8 tipe kolom, skewness, serta outlier IQR/Z-Score. Pada dataset e-commerce (1.240 baris), 5 perbaikan otomatis mengangkat skor kualitas dari 88/100 menjadi 98/100, sementara engine NLP-nya teruji pada 12.615 baris katalog untuk membersihkan mojibake, HTML, dan stopword ID/EN.',
        'Dirancang hybrid agar berjalan 100% privat di browser lewat IndexedDB (GitHub Pages) tanpa mengunggah data sensitif, sekaligus menyediakan backend FastAPI + PyArrow untuk ekspor Parquet, panel Audit Kualitas sebelum-sesudah, dan 8 skenario uji otomatis pytest.',
      ],
      en: [
        'CleanFlow is a non-destructive pipeline web app for tabular data profiling, cleaning, and NLP preprocessing. It handles CSVs up to 50 MB and multi-sheet Excel workbooks across 21 operations (filtering, outliers, Excel-style transforms, plus 4 NLP stages) that automatically compile into runnable Python (pandas>=3.0) scripts.',
        'Its profiling engine detects 8 logical column types, skewness, and IQR/Z-Score anomalies. On a 1,240-row e-commerce dataset, 5 automated fixes lifted data quality from 88/100 to 98/100, while the NLP engine was stress-tested on 12,615 real catalog rows for mojibake, HTML stripping, and ID/EN stopwords.',
        'Built with a hybrid architecture, it runs 100% privately in-browser via IndexedDB on GitHub Pages so sensitive files never leave the device, while offering a FastAPI + PyArrow backend for Parquet export, before/after Quality Audits, and 8 automated pytest checks.',
      ],
    },
    homeTech: ['nextjs', 'typescript', 'python', 'fastapi', 'pandas', 'tailwind'],
    tech: [
      'nextjs',
      'react',
      'typescript',
      'tailwind',
      'python',
      'fastapi',
      'pandas',
      'numpy',
      'pyarrow',
      'docker',
      'githubactions',
      'pytest',
    ],
    live: 'https://ravaelchessario24.github.io/cleanflow/',
    liveLabel: { id: 'Buka CleanFlow', en: 'Open CleanFlow' },
    github: 'https://github.com/ravaelchessario24/cleanflow',
    status: 'live',
    statusLabel: { id: 'Live', en: 'Live' },
    statusTone: 'live',
    hasPin: true,
  },
  {
    slug: 'mobile-jkn',
    category: 'machine-learning',
    year: '2026',
    shortName: { id: 'Mobile JKN', en: 'Mobile JKN' },
    subtitle: {
      id: 'Dashboard sentimen ulasan Play Store',
      en: 'Play Store sentiment dashboard',
    },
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
    cardSummary: {
      id: 'Memetakan 63.766 ulasan pengguna untuk mengungkap kendala login dan OTP lengkap dengan klasifikasi batch.',
      en: 'Analyzes 63,766 user reviews to surface login and OTP complaints with live batch scoring.',
    },
    modalParagraphs: {
      id: [
        'Rating bintang saja jarang menjelaskan keluhan asli pengguna, jadi saya mengumpulkan 63.766 ulasan Mobile JKN dari Google Play periode Januari 2025 hingga Januari 2026. Menggabungkan skor rating dengan InSet Lexicon membuktikan bahwa sebagian besar ulasan bintang 3 dan hampir separuh bintang 4 ternyata masih berisi kendala login, OTP, dan verifikasi akun.',
        'Saya melatih model Multinomial Naive Bayes pada 15.000 fitur TF-IDF bigram hingga mencapai akurasi uji 94,38%, lalu menyajikannya di dashboard Streamlit agar siapa pun bisa memantau tren sentimen atau mengunggah file Excel ulasan baru untuk klasifikasi otomatis.',
      ],
      en: [
        'Star ratings rarely explain why users leave frustrated reviews, so I gathered 63,766 Mobile JKN reviews from Google Play between January 2025 and January 2026. Pairing star scores with the Indonesian InSet Lexicon showed that most 3-star reviews and nearly half of 4-star reviews still raised real login, OTP, and verification issues.',
        'I trained a Multinomial Naive Bayes classifier on 15,000 TF-IDF bigrams, reaching 94.38% test accuracy, and published it in a Streamlit dashboard where you can inspect trends or upload new Excel review files for batch classification.',
      ],
    },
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
    homeTech: ['python', 'streamlit', 'sklearn', 'pandas', 'numpy'],
    tech: ['python', 'streamlit', 'sklearn', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'nlp'],
    live: 'https://dashboard-mobilejkn.streamlit.app/',
    liveLabel: { id: 'Buka Aplikasi', en: 'Open Live App' },
    github: 'https://github.com/ravaelchessario24/skripsi-dashboard-sentimen',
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
    statusLabel: { id: 'Live', en: 'Live' },
    statusTone: 'live',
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
    shortName: { id: 'Klinik Medinara', en: 'Klinik Medinara' },
    subtitle: {
      id: 'Workbook analitik operasional klinik',
      en: 'Clinic analytics workbook',
    },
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
    cardSummary: {
      id: 'Menghubungkan 16.905 data medis ke enam lembar Excel untuk memantau pendapatan, retensi, dan anomali input.',
      en: 'Connects 16,905 clinic records across six Excel sheets to track revenue, retention, and input errors.',
    },
    modalParagraphs: {
      id: [
        'Saya menyusun workbook Excel interaktif enam halaman dari 16.905 data Klinik Medinara yang mencakup dokter, pasien, janji temu, diagnosis ICD-10, dan resep obat. Seluruh lembar terhubung lewat XLOOKUP, SUMIFS, PivotTable, dan slicer sehingga tim klinik bisa menyaring performa dalam hitungan detik.',
        'Selain memetakan realisasi pendapatan Rp 736,44 Juta dan retensi pasien 70,5%, saya menambahkan lembar audit sepuluh aturan yang menangkap 12.753 anomali input hulu, mulai dari salah ketik dosis hingga diagnosis tanpa kode ICD-10.',
      ],
      en: [
        'I assembled a six-sheet Excel dashboard from 16,905 Klinik Medinara records covering doctors, patients, appointments, ICD-10 diagnoses, and prescriptions. Every sheet connects through XLOOKUP, SUMIFS, PivotTables, and slicers so the team can slice performance without touching raw formulas.',
        'Alongside tracking IDR 736.44M in realized revenue and 70.5% patient retention, I added a ten-rule quality audit sheet that caught 12,753 upstream input anomalies, from dosage typos to missing diagnosis codes.',
      ],
    },
    description: {
      id: 'Dashboard Excel interaktif 6 halaman dari 16.905 record rekam medis Klinik Medinara (5 tabel): memetakan realisasi pendapatan Rp 736,44 Jt, beban 25 dokter, retensi pasien 70,5%, serta audit 12.753 anomali data SIMRS.',
      en: '6-sheet interactive Excel dashboard built from 16,905 Klinik Medinara records across 5 tables: mapping IDR 736.44M in realized revenue, 25-doctor workload, 70.5% patient retention, and 12,753 SIMRS data anomalies.',
    },
    longDescription: {
      id: [
        'Saya menyatukan 16.905 record lintas 5 tabel medis (dokter, pasien, 5.000 janji temu, diagnosis ICD-10, dan resep obat) di Excel lewat XLOOKUP, SUMIFS, dan PivotTable, sekaligus menstandarkan 100% format tanggal campuran di 11.000 baris transaksi ke format ISO murni.',
        'Hasil analisis menunjukkan kunjungan tumbuh +275,7% (2022–2024) dengan realisasi pendapatan Rp 736,44 Juta yang ditopang BPJS (61,1%) dan retensi pasien 70,5%. Di sisi operasional, poli paruh waktu (Mata & THT) menanggung beban 2× lipat dibanding Poli Gigi, sementara batal/no-show menggerus potensi Rp 135,87 Juta.',
        'Sebagai pelengkap, modul audit 10 aturan (DQ-01–DQ-10) mendeteksi 12.753 anomali input hulu, mulai dari 906 risiko kesalahan dosis 500mg, 1.832 jadwal di luar hari praktik, hingga 698 diagnosis tanpa kode ICD-10 yang siap dijadikan aturan validasi SIMRS.',
      ],
      en: [
        'I unified 16,905 records across 5 medical tables (doctors, patients, 5,000 appointments, ICD-10 diagnoses, and prescriptions) in Excel using XLOOKUP, SUMIFS, and PivotTables, while standardizing 100% of mixed date formats across 11,000 transaction rows into clean ISO dates.',
        'Visits surged +275.7% (2022–2024), reaching IDR 736.44M in realized revenue backed by BPJS (61.1%) and 70.5% patient retention. Operationally, part-time clinics (Ophthalmology & ENT) carried 2× the daily load of Dentistry, while cancellations and no-shows leaked IDR 135.87M.',
        'To prevent recurring issues, a 10-rule automated audit sheet (DQ-01–DQ-10) uncovered 12,753 upstream anomalies, including 906 500mg dosage risks, 1,832 off-schedule bookings, and 698 diagnoses missing ICD-10 codes, translated directly into actionable SIMRS validation rules.',
      ],
    },
    homeTech: ['excel', 'pivottable', 'xlookup', 'datacleaning', 'sheets'],
    tech: ['excel', 'pivottable', 'xlookup', 'datacleaning', 'sheets'],
    downloads: [
      {
        file: 'files/Klinik_Medinara_Dashboard.xlsx',
        label: {
          id: 'Unduh Workbook (.xlsx)',
          en: 'Download Workbook',
        },
      },
    ],
    status: 'live',
    statusLabel: { id: 'Workbook', en: 'Workbook' },
    statusTone: 'workbook',
    hasPin: true,
    metrics: [
      { label: { id: 'Total Janji Temu', en: 'Appointments Analyzed' }, value: '5.000' },
      { label: { id: 'Realisasi Revenue (Rp)', en: 'Realized Revenue (IDR)' }, value: '736,44 Jt' },
      { label: { id: 'Retensi Pasien Aktif', en: 'Active Retention Rate' }, value: '70,5%' },
      { label: { id: 'Anomali SIMRS Teraudit', en: 'SIMRS Anomalies Audited' }, value: '12.753' },
    ],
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
      { name: 'JavaScript', icon: SiJavascript },
      { name: 'TypeScript', icon: SiTypescript },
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
  {
    id: 'kkn-mi-program-completion',
    title: {
      id: 'Penyerahan Kenang-Kenangan & Keberhasilan Program Kerja kepada Kepala Sekolah MI (Nov 2025)',
      en: 'Program Completion & Plaque Presentation to Madrasah Ibtidaiyah (MI) School Principal (Nov 2025)',
    },
    badge: 'MI · Community Program',
    image: 'images/highlight-mi-program.webp',
    imageFit: 'cover',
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
  cover: string;
  appleMusicUrl: string;
  embedUrl: string;
  previewUrl: string;
};
export const aboutNowPlaying = rawMusic.aboutNowPlaying as {
  title: string;
  artist: string;
  cover: string;
  appleMusicUrl: string;
  embedUrl: string;
  previewUrl: string;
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
