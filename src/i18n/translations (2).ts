import { LanguageCode } from '../types/portfolio';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'EN', nativeName: 'English', dir: 'ltr' },
  { code: 'id', label: 'ID', nativeName: 'Indonesia', dir: 'ltr' },
  { code: 'ja', label: 'JA', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', label: 'KO', nativeName: '한국어', dir: 'ltr' },
  { code: 'zh', label: 'ZH', nativeName: '中文', dir: 'ltr' },
  { code: 'ar', label: 'AR', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ru', label: 'RU', nativeName: 'Русский', dir: 'ltr' },
];

export interface TranslationStrings {
  nav: {
    about: string;
    experience: string;
    projects: string;
    skills: string;
    contact: string;
    ownerLogin: string;
    editPortfolio: string;
  };
  controls: {
    language: string;
    dayMode: string;
    nightMode: string;
    printCv: string;
    viewWorkspace: string;
    viewArchitecture: string;
  };
  hero: {
    kicker: string;
    primaryCta: string;
    secondaryCta: string;
    kpiYears: string;
    kpiSystems: string;
    kpiUptime: string;
    kpiLanguages: string;
    marquee: string;
    archTitle: string;
    archSubtitle: string;
    archSimulate: string;
  };
  sections: {
    aboutTitle: string;
    experienceHeading: string;
    experienceSubtitle: string;
    educationTitle: string;
    projectsHeading: string;
    projectsSubtitle: string;
    skillsHeading: string;
    skillsSubtitle: string;
    contactHeading: string;
    contactSubtitle: string;
  };
  filters: {
    all: string;
    distributed: string;
    fullstack: string;
    devtools: string;
    allSkills: string;
    languages: string;
    frontend: string;
    backend: string;
    cloud: string;
  };
  actions: {
    inspectArchitecture: string;
    liveDemo: string;
    sourceCode: string;
    close: string;
    copyEmail: string;
    emailCopied: string;
    sendMessage: string;
    sending: string;
    messageSent: string;
    addItem: string;
    edit: string;
    delete: string;
    save: string;
    cancel: string;
    signOut: string;
    signIn: string;
  };
  contactForm: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    directReach: string;
  };
  admin: {
    title: string;
    subtitleSupabase: string;
    subtitlePreview: string;
    emailLabel: string;
    passwordLabel: string;
    claimTitle: string;
    claimDesc: string;
    tabProfile: string;
    tabExperience: string;
    tabProjects: string;
    tabSkills: string;
    tabMessages: string;
    tabSetup: string;
    seedSupabase: string;
    resetDemo: string;
    copySql: string;
    sqlCopied: string;
    noMessages: string;
  };
  footer: {
    builtWith: string;
    readyForRecruiters: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: {
    nav: {
      about: 'About',
      experience: 'Experience',
      projects: 'Projects',
      skills: 'Skills',
      contact: 'Contact',
      ownerLogin: 'Owner Sign In',
      editPortfolio: 'Edit Portfolio',
    },
    controls: {
      language: 'Language',
      dayMode: 'Day Mode',
      nightMode: 'Night Mode',
      printCv: 'Export CV',
      viewWorkspace: 'Studio Setup',
      viewArchitecture: 'Live System Flow',
    },
    hero: {
      kicker: 'Software Engineer · Full-Stack & Distributed Systems',
      primaryCta: 'Explore Selected Projects',
      secondaryCta: 'Contact for Hiring',
      kpiYears: 'Production Experience',
      kpiSystems: 'Systems Delivered',
      kpiUptime: 'Service Reliability',
      kpiLanguages: 'Working Languages',
      marquee:
        'Distributed Systems · Full-Stack TypeScript · Go Microservices · PostgreSQL & Supabase · Cloud Infrastructure · Zero-Downtime CI/CD · ',
      archTitle: 'Interactive Request Pipeline',
      archSubtitle: 'Click any node to inspect latency & architecture behavior',
      archSimulate: 'Simulate Traffic Pulse',
    },
    sections: {
      aboutTitle: 'Profile & Credentials',
      experienceHeading: '01. Career Experience & Engineering Background',
      experienceSubtitle:
        'Production track record building scalable backend architectures, responsive interfaces, and developer platforms.',
      educationTitle: 'Education & Certifications',
      projectsHeading: '02. Selected Engineering Projects',
      projectsSubtitle:
        'Click any project tile to inspect system architecture notes, real-world metrics, and source links.',
      skillsHeading: '03. Technical Capabilities Matrix',
      skillsSubtitle:
        'Core languages, frameworks, data layers, and cloud tooling used in daily production environments.',
      contactHeading: '04. Recruiter & Hiring Inquiry',
      contactSubtitle:
        'Available for technical interviews, architecture reviews, and full-time engineering roles.',
    },
    filters: {
      all: 'All Projects',
      distributed: 'Distributed Systems',
      fullstack: 'Full-Stack',
      devtools: 'Developer Tools',
      allSkills: 'All Stack',
      languages: 'Languages',
      frontend: 'Frontend & UI',
      backend: 'Backend & Data',
      cloud: 'Cloud & DevOps',
    },
    actions: {
      inspectArchitecture: 'Inspect Details',
      liveDemo: 'Live Preview',
      sourceCode: 'GitHub Repo',
      close: 'Close',
      copyEmail: 'Copy Email',
      emailCopied: 'Email Copied',
      sendMessage: 'Send Inquiry',
      sending: 'Sending...',
      messageSent: 'Message delivered successfully.',
      addItem: 'Add Entry',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save Changes',
      cancel: 'Cancel',
      signOut: 'Sign Out',
      signIn: 'Sign In',
    },
    contactForm: {
      nameLabel: 'Your Name',
      namePlaceholder: 'Alex Rivera',
      emailLabel: 'Work Email',
      emailPlaceholder: 'alex@company.com',
      companyLabel: 'Company / Team',
      companyPlaceholder: 'Engineering Recruiting Team',
      messageLabel: 'Role or Project Details',
      messagePlaceholder: 'Share role details, team stack, or interview availability...',
      directReach: 'Direct Channels',
    },
    admin: {
      title: 'Portfolio Owner Workspace',
      subtitleSupabase: 'Connected to Supabase Auth & PostgreSQL database.',
      subtitlePreview: 'Local preview mode active. Configure .env for live Supabase cloud sync.',
      emailLabel: 'Owner Email',
      passwordLabel: 'Password',
      claimTitle: 'Set Local Preview Passcode',
      claimDesc: 'First-time setup for local preview editing. Create a passcode stored only in memory for this session.',
      tabProfile: 'Profile',
      tabExperience: 'Experience',
      tabProjects: 'Projects',
      tabSkills: 'Skills',
      tabMessages: 'Inbox',
      tabSetup: 'Supabase & GitHub',
      seedSupabase: 'Sync Default Data to Supabase',
      resetDemo: 'Reset Local Demo',
      copySql: 'Copy SQL Schema',
      sqlCopied: 'SQL Copied',
      noMessages: 'No recruiter messages received yet.',
    },
    footer: {
      builtWith: 'Software Engineer Portfolio · React, TypeScript & Supabase',
      readyForRecruiters: 'Available for technical interviews',
    },
  },
  id: {
    nav: {
      about: 'Tentang',
      experience: 'Pengalaman',
      projects: 'Proyek',
      skills: 'Keahlian',
      contact: 'Kontak',
      ownerLogin: 'Login Pemilik',
      editPortfolio: 'Kelola Data',
    },
    controls: {
      language: 'Bahasa',
      dayMode: 'Mode Terang',
      nightMode: 'Mode Malam',
      printCv: 'Unduh CV',
      viewWorkspace: 'Meja Kerja',
      viewArchitecture: 'Simulasi Sistem',
    },
    hero: {
      kicker: 'Software Engineer · Full-Stack & Sistem Terdistribusi',
      primaryCta: 'Lihat Proyek Pilihan',
      secondaryCta: 'Hubungi untuk Rekrutmen',
      kpiYears: 'Pengalaman Produksi',
      kpiSystems: 'Sistem Dirilis',
      kpiUptime: 'Keandalan Layanan',
      kpiLanguages: 'Bahasa Aktif',
      marquee:
        'Sistem Terdistribusi · Full-Stack TypeScript · Microservices Go · PostgreSQL & Supabase · Infrastruktur Cloud · CI/CD Tanpa Downtime · ',
      archTitle: 'Alur Request Sistem Interaktif',
      archSubtitle: 'Klik node arsitektur untuk melihat latensi & perilaku sistem',
      archSimulate: 'Simulasi Trafik Data',
    },
    sections: {
      aboutTitle: 'Profil & Kredensial',
      experienceHeading: '01. Pengalaman Karier & Latar Belakang',
      experienceSubtitle:
        'Rekam jejak membangun arsitektur backend berskala besar, antarmuka modern, dan platform developer.',
      educationTitle: 'Pendidikan & Sertifikasi',
      projectsHeading: '02. Proyek Rekayasa Pilihan',
      projectsSubtitle:
        'Klik kartu proyek untuk melihat catatan arsitektur, metrik dampak, dan tautan repositori.',
      skillsHeading: '03. Matriks Kemampuan Teknis',
      skillsSubtitle:
        'Bahasa pemrograman, framework, basis data, dan perangkat cloud yang digunakan di lingkungan produksi.',
      contactHeading: '04. Kontak Rekruter & Perekrutan',
      contactSubtitle:
        'Terbuka untuk wawancara teknis, diskusi arsitektur, dan peluang kerja Software Engineer.',
    },
    filters: {
      all: 'Semua Proyek',
      distributed: 'Sistem Terdistribusi',
      fullstack: 'Full-Stack',
      devtools: 'Alat Developer',
      allSkills: 'Semua Stack',
      languages: 'Bahasa',
      frontend: 'Frontend & UI',
      backend: 'Backend & Data',
      cloud: 'Cloud & DevOps',
    },
    actions: {
      inspectArchitecture: 'Lihat Detail',
      liveDemo: 'Pratinjau Langsung',
      sourceCode: 'Kode GitHub',
      close: 'Tutup',
      copyEmail: 'Salin Email',
      emailCopied: 'Email Disalin',
      sendMessage: 'Kirim Pesan',
      sending: 'Mengirim...',
      messageSent: 'Pesan berhasil dikirim.',
      addItem: 'Tambah Data',
      edit: 'Ubah',
      delete: 'Hapus',
      save: 'Simpan',
      cancel: 'Batal',
      signOut: 'Keluar',
      signIn: 'Masuk',
    },
    contactForm: {
      nameLabel: 'Nama Anda',
      namePlaceholder: 'Budi Santoso',
      emailLabel: 'Email Kerja',
      emailPlaceholder: 'budi@perusahaan.com',
      companyLabel: 'Perusahaan / Tim',
      companyPlaceholder: 'Tim Rekrutmen Teknik',
      messageLabel: 'Detail Posisi atau Proyek',
      messagePlaceholder: 'Ceritakan posisi yang dibuka, stack tim, atau jadwal wawancara...',
      directReach: 'Kontak Langsung',
    },
    admin: {
      title: 'Panel Pemilik Portofolio',
      subtitleSupabase: 'Terhubung langsung ke Supabase Auth & database PostgreSQL.',
      subtitlePreview: 'Mode preview lokal aktif. Isi file .env di VS Code untuk sinkronisasi Supabase.',
      emailLabel: 'Email Pemilik',
      passwordLabel: 'Kata Sandi',
      claimTitle: 'Buat Sandi Preview Lokal',
      claimDesc: 'Pengaturan awal untuk mengedit data di mode preview lokal tanpa backend Supabase.',
      tabProfile: 'Profil',
      tabExperience: 'Pengalaman',
      tabProjects: 'Proyek',
      tabSkills: 'Keahlian',
      tabMessages: 'Pesan Masuk',
      tabSetup: 'Panduan Supabase & GitHub',
      seedSupabase: 'Kirim Data Awal ke Supabase',
      resetDemo: 'Reset Data Lokal',
      copySql: 'Salin Skema SQL',
      sqlCopied: 'SQL Disalin',
      noMessages: 'Belum ada pesan dari rekruter.',
    },
    footer: {
      builtWith: 'Portofolio Software Engineer · React, TypeScript & Supabase',
      readyForRecruiters: 'Siap untuk sesi wawancara teknis',
    },
  },
  ja: {
    nav: {
      about: '概要',
      experience: '経歴',
      projects: '実績',
      skills: '技術',
      contact: '連絡先',
      ownerLogin: '管理者ログイン',
      editPortfolio: 'データ編集',
    },
    controls: {
      language: '言語',
      dayMode: 'ライト',
      nightMode: 'ナイト',
      printCv: '職務経歴書',
      viewWorkspace: '開発環境',
      viewArchitecture: 'システム構成',
    },
    hero: {
      kicker: 'ソフトウェアエンジニア · フルスタック & 分散システム',
      primaryCta: '主要プロジェクトを見る',
      secondaryCta: '採用について問い合わせる',
      kpiYears: '実務経験',
      kpiSystems: '開発システム数',
      kpiUptime: '稼働率 SLA',
      kpiLanguages: '対応言語',
      marquee:
        '分散システム · フルスタック TypeScript · Go マイクロサービス · PostgreSQL & Supabase · クラウド基盤 · ゼロダウンタイム CI/CD · ',
      archTitle: 'インタラクティブ処理パイプライン',
      archSubtitle: '各ノードをクリックしてレイテンシと設計を確認',
      archSimulate: 'トラフィック送信',
    },
    sections: {
      aboutTitle: 'プロフィール & 資格',
      experienceHeading: '01. 職務経歴・エンジニアリング実績',
      experienceSubtitle:
        '高負荷バックエンド設計、洗練されたUI開発、クラウド基盤構築の実務経験。',
      educationTitle: '学歴・認定資格',
      projectsHeading: '02. 主な開発プロジェクト',
      projectsSubtitle:
        '各カードをクリックするとアーキテクチャ詳細、導入効果、GitHubリンクを確認できます。',
      skillsHeading: '03. 技術スタック一覧',
      skillsSubtitle: '本番環境で日々運用している言語、フレームワーク、データベース技術。',
      contactHeading: '04. 採用担当者様・お問い合わせ',
      contactSubtitle: '技術面接、設計レビュー、正社員・業務委託のご相談を受け付けております。',
    },
    filters: {
      all: 'すべて',
      distributed: '分散システム',
      fullstack: 'フルスタック',
      devtools: '開発ツール',
      allSkills: '全スタック',
      languages: '言語',
      frontend: 'フロントエンド',
      backend: 'バックエンド',
      cloud: 'クラウド・インフラ',
    },
    actions: {
      inspectArchitecture: '詳細を見る',
      liveDemo: 'ライブデモ',
      sourceCode: 'GitHub',
      close: '閉じる',
      copyEmail: 'メールをコピー',
      emailCopied: 'コピー完了',
      sendMessage: '送信する',
      sending: '送信中...',
      messageSent: 'メッセージが送信されました。',
      addItem: '新規追加',
      edit: '編集',
      delete: '削除',
      save: '保存',
      cancel: 'キャンセル',
      signOut: 'ログアウト',
      signIn: 'ログイン',
    },
    contactForm: {
      nameLabel: 'お名前',
      namePlaceholder: '佐藤 健太',
      emailLabel: 'メールアドレス',
      emailPlaceholder: 'kenta@company.jp',
      companyLabel: '会社名・部署',
      companyPlaceholder: 'エンジニア採用チーム',
      messageLabel: '募集要項・ご相談内容',
      messagePlaceholder: 'ポジション詳細や技術面接の希望日程をご記入ください...',
      directReach: '直接の連絡先',
    },
    admin: {
      title: 'ポートフォリオ管理コンソール',
      subtitleSupabase: 'Supabase Auth および PostgreSQL に接続されています。',
      subtitlePreview: 'ローカルプレビュー中。.env に Supabase キーを設定するとクラウド同期されます。',
      emailLabel: 'メールアドレス',
      passwordLabel: 'パスワード',
      claimTitle: 'ローカル編集用パスコード設定',
      claimDesc: 'プレビュー環境でデータを編集するためのセッション専用パスコードを設定します。',
      tabProfile: 'プロフィール',
      tabExperience: '職務経歴',
      tabProjects: 'プロジェクト',
      tabSkills: 'スキル',
      tabMessages: '受信箱',
      tabSetup: 'Supabase & GitHub',
      seedSupabase: '初期データを Supabase に同期',
      resetDemo: 'デモデータを初期化',
      copySql: 'SQL スキーマをコピー',
      sqlCopied: 'コピーしました',
      noMessages: '採用担当者からのメッセージはまだありません。',
    },
    footer: {
      builtWith: 'Software Engineer Portfolio · React, TypeScript & Supabase',
      readyForRecruiters: '技術面接の調整が可能です',
    },
  },
  ko: {
    nav: {
      about: '소개',
      experience: '경력',
      projects: '프로젝트',
      skills: '기술',
      contact: '연락처',
      ownerLogin: '관리자 로그인',
      editPortfolio: '데이터 수정',
    },
    controls: {
      language: '언어',
      dayMode: '라이트',
      nightMode: '다크 모드',
      printCv: '이력서 출력',
      viewWorkspace: '작업 환경',
      viewArchitecture: '아키텍처 흐름',
    },
    hero: {
      kicker: '소프트웨어 엔지니어 · 풀스택 & 분산 시스템',
      primaryCta: '주요 프로젝트 보기',
      secondaryCta: '채용 문의하기',
      kpiYears: '실무 경력',
      kpiSystems: '구축 시스템',
      kpiUptime: '서비스 가용성',
      kpiLanguages: '사용 언어',
      marquee:
        '분산 시스템 · 풀스택 TypeScript · Go 마이크로서비스 · PostgreSQL & Supabase · 클라우드 인프라 · 무중단 CI/CD · ',
      archTitle: '실시간 요청 처리 파이프라인',
      archSubtitle: '노드를 클릭하여 지연 시간과 아키텍처 동작을 확인하세요',
      archSimulate: '트래픽 시뮬레이션',
    },
    sections: {
      aboutTitle: '프로필 및 자격',
      experienceHeading: '01. 경력 및 엔지니어링 배경',
      experienceSubtitle:
        '대규모 백엔드 아키텍처, 고성능 웹 인터페이스 및 개발자 플랫폼 구축 실무 경력.',
      educationTitle: '학력 및 자격증',
      projectsHeading: '02. 주요 엔지니어링 프로젝트',
      projectsSubtitle:
        '프로젝트 카드를 클릭하면 시스템 설계 노트, 성과 지표 및 GitHub 저장소를 확인할 수 있습니다.',
      skillsHeading: '03. 기술 역량 매트릭스',
      skillsSubtitle: '실제 프로덕션 환경에서 매일 활용하는 언어, 프레임워크, 데이터베이스 및 클라우드 스택.',
      contactHeading: '04. 채용 및 협업 문의',
      contactSubtitle: '기술 면접, 시스템 설계 리뷰 및 정규직 엔지니어 포지션 제안을 환영합니다.',
    },
    filters: {
      all: '전체 보기',
      distributed: '분산 시스템',
      fullstack: '풀스택',
      devtools: '개발자 도구',
      allSkills: '전체 스택',
      languages: '프로그래밍 언어',
      frontend: '프론트엔드',
      backend: '백엔드 & 데이터',
      cloud: '클라우드 & DevOps',
    },
    actions: {
      inspectArchitecture: '자세히 보기',
      liveDemo: '라이브 데모',
      sourceCode: 'GitHub 코드',
      close: '닫기',
      copyEmail: '이메일 복사',
      emailCopied: '복사됨',
      sendMessage: '메시지 보내기',
      sending: '전송 중...',
      messageSent: '메시지가 성공적으로 전송되었습니다.',
      addItem: '항목 추가',
      edit: '수정',
      delete: '삭제',
      save: '저장',
      cancel: '취소',
      signOut: '로그아웃',
      signIn: '로그인',
    },
    contactForm: {
      nameLabel: '성함',
      namePlaceholder: '김지훈',
      emailLabel: '업무용 이메일',
      emailPlaceholder: 'jihun@company.kr',
      companyLabel: '회사 / 팀',
      companyPlaceholder: '엔지니어링 채용팀',
      messageLabel: '포지션 및 문의 내용',
      messagePlaceholder: '채용 포지션, 팀 기술 스택 또는 면접 일정을 공유해 주세요...',
      directReach: '직접 연락 채널',
    },
    admin: {
      title: '포트폴리오 관리자 워크스페이스',
      subtitleSupabase: 'Supabase Auth 및 PostgreSQL 데이터베이스에 연결되었습니다.',
      subtitlePreview: '로컬 미리보기 모드입니다. .env에 Supabase 키를 설정하면 클라우드와 동기화됩니다.',
      emailLabel: '관리자 이메일',
      passwordLabel: '비밀번호',
      claimTitle: '로컬 미리보기 암호 설정',
      claimDesc: '로컬 미리보기에서 데이터를 수정하기 위한 세션 암호를 설정하세요.',
      tabProfile: '프로필',
      tabExperience: '경력',
      tabProjects: '프로젝트',
      tabSkills: '기술',
      tabMessages: '수신함',
      tabSetup: 'Supabase & GitHub',
      seedSupabase: '기본 데이터 Supabase 동기화',
      resetDemo: '로컬 데모 초기화',
      copySql: 'SQL 스키마 복사',
      sqlCopied: 'SQL 복사됨',
      noMessages: '아직 수신된 채용 문의가 없습니다.',
    },
    footer: {
      builtWith: 'Software Engineer Portfolio · React, TypeScript & Supabase',
      readyForRecruiters: '기술 면접 진행 가능',
    },
  },
  zh: {
    nav: {
      about: '关于',
      experience: '经历',
      projects: '项目',
      skills: '技术栈',
      contact: '联系',
      ownerLogin: '管理员登录',
      editPortfolio: '管理内容',
    },
    controls: {
      language: '语言',
      dayMode: '日间模式',
      nightMode: '夜间模式',
      printCv: '导出简历',
      viewWorkspace: '工作环境',
      viewArchitecture: '系统架构流',
    },
    hero: {
      kicker: '软件工程师 · 全栈开发与分布式系统',
      primaryCta: '浏览精选项目',
      secondaryCta: '招聘与合作联系',
      kpiYears: '生产环境经验',
      kpiSystems: '交付系统数量',
      kpiUptime: '服务可用性 SLA',
      kpiLanguages: '工作语言',
      marquee:
        '分布式系统 · 全栈 TypeScript · Go 微服务 · PostgreSQL 与 Supabase · 云原生架构 · 零停机 CI/CD · ',
      archTitle: '交互式请求处理链路',
      archSubtitle: '点击任意架构节点以查看延迟指标与系统行为',
      archSimulate: '模拟流量脉冲',
    },
    sections: {
      aboutTitle: '个人档案与认证',
      experienceHeading: '01. 工作经历与工程背景',
      experienceSubtitle: '拥有高并发后端架构、现代 Web 应用及开发者平台研发的实战经验。',
      educationTitle: '教育背景与专业认证',
      projectsHeading: '02. 精选工程项目',
      projectsSubtitle: '点击任意项目卡片即可查看系统架构说明、业务指标与源码链接。',
      skillsHeading: '03. 技术能力矩阵',
      skillsSubtitle: '日常生产环境中深入使用的编程语言、框架、数据库与云原生工具。',
      contactHeading: '04. 招聘联系与面试沟通',
      contactSubtitle: '欢迎技术面试邀约、架构交流以及全职软件工程师职位机会。',
    },
    filters: {
      all: '全部项目',
      distributed: '分布式系统',
      fullstack: '全栈应用',
      devtools: '开发者工具',
      allSkills: '全部技术',
      languages: '编程语言',
      frontend: '前端界面',
      backend: '后端与数据',
      cloud: '云原生与运维',
    },
    actions: {
      inspectArchitecture: '查看详情',
      liveDemo: '在线演示',
      sourceCode: 'GitHub 源码',
      close: '关闭',
      copyEmail: '复制邮箱',
      emailCopied: '已复制邮箱',
      sendMessage: '发送消息',
      sending: '发送中...',
      messageSent: '消息已成功发送。',
      addItem: '新增条目',
      edit: '编辑',
      delete: '删除',
      save: '保存更改',
      cancel: '取消',
      signOut: '退出登录',
      signIn: '登录',
    },
    contactForm: {
      nameLabel: '您的姓名',
      namePlaceholder: '张伟',
      emailLabel: '工作邮箱',
      emailPlaceholder: 'wei@company.com',
      companyLabel: '公司 / 团队',
      companyPlaceholder: '研发招聘团队',
      messageLabel: '职位或项目详情',
      messagePlaceholder: '请分享职位描述、团队技术栈或面试时间安排...',
      directReach: '直连方式',
    },
    admin: {
      title: '作品集后台管理',
      subtitleSupabase: '已连接 Supabase Auth 与 PostgreSQL 数据库。',
      subtitlePreview: '当前为本地预览模式。在 .env 中配置 Supabase 密钥即可同步云端数据。',
      emailLabel: '管理员邮箱',
      passwordLabel: '密码',
      claimTitle: '设置本地预览口令',
      claimDesc: '首次在本地预览模式下编辑数据，请设置仅保存在当前会话内存中的口令。',
      tabProfile: '个人资料',
      tabExperience: '工作经历',
      tabProjects: '项目经历',
      tabSkills: '技能栈',
      tabMessages: '收件箱',
      tabSetup: 'Supabase 与 GitHub',
      seedSupabase: '同步默认数据至 Supabase',
      resetDemo: '重置本地示例',
      copySql: '复制 SQL 脚本',
      sqlCopied: '已复制 SQL',
      noMessages: '暂未收到招聘方留言。',
    },
    footer: {
      builtWith: '软件工程师个人作品集 · React, TypeScript 与 Supabase',
      readyForRecruiters: '随时欢迎技术面试交流',
    },
  },
  ar: {
    nav: {
      about: 'نبذة',
      experience: 'الخبرة',
      projects: 'المشاريع',
      skills: 'المهارات',
      contact: 'تواصل',
      ownerLogin: 'دخول المالك',
      editPortfolio: 'تعديل البيانات',
    },
    controls: {
      language: 'اللغة',
      dayMode: 'الوضع النهاري',
      nightMode: 'الوضع الليلي',
      printCv: 'تصدير السيرة',
      viewWorkspace: 'بيئة العمل',
      viewArchitecture: 'تدفق النظام',
    },
    hero: {
      kicker: 'مهندس برمجيات · تطوير متكامل وأنظمة موزعة',
      primaryCta: 'استعراض المشاريع المختارة',
      secondaryCta: 'التواصل للتوظيف',
      kpiYears: 'سنوات الخبرة العملية',
      kpiSystems: 'أنظمة تم إطلاقها',
      kpiUptime: 'اعتمادية الخدمة',
      kpiLanguages: 'لغات العمل',
      marquee:
        'الأنظمة الموزعة · TypeScript المتكامل · خدمات Go المصغرة · PostgreSQL و Supabase · البنية السحابية · النشر المستمر بدون توقف · ',
      archTitle: 'مخطط معالجة الطلبات التفاعلي',
      archSubtitle: 'انقر على أي عقدة لفحص زمن الاستجابة وسلوك النظام',
      archSimulate: 'محاكاة تدفق البيانات',
    },
    sections: {
      aboutTitle: 'الملف الشخصي والاعتمادات',
      experienceHeading: '01. الخبرة المهنية والخلفية الهندسية',
      experienceSubtitle:
        'سجل حافل في بناء البنى الخلفية عالية الأداء، وواجهات الويب الحديثة، ومنصات المطورين.',
      educationTitle: 'التعليم والشهادات المهنية',
      projectsHeading: '02. مشاريع هندسية مختارة',
      projectsSubtitle:
        'انقر على أي مشروع لعرض تفاصيل البنية البرمجية ومؤشرات الأداء وروابط الكود المصدري.',
      skillsHeading: '03. مصفوفة المهارات التقنية',
      skillsSubtitle: 'لغات البرمجة وأطر العمل وقواعد البيانات وأدوات السحابة المستخدمة يومياً.',
      contactHeading: '04. تواصل مسؤولي التوظيف',
      contactSubtitle: 'متاح للمقابلات التقنية ومراجعات الأنظمة والفرص الوظيفية بدوام كامل.',
    },
    filters: {
      all: 'جميع المشاريع',
      distributed: 'الأنظمة الموزعة',
      fullstack: 'تطوير متكامل',
      devtools: 'أدوات المطورين',
      allSkills: 'كل المهارات',
      languages: 'اللغات',
      frontend: 'الواجهات الأمامية',
      backend: 'الخلفية والبيانات',
      cloud: 'السحابة و DevOps',
    },
    actions: {
      inspectArchitecture: 'عرض التفاصيل',
      liveDemo: 'معاينة حية',
      sourceCode: 'مستودع GitHub',
      close: 'إغلاق',
      copyEmail: 'نسخ البريد',
      emailCopied: 'تم النسخ',
      sendMessage: 'إرسال الرسالة',
      sending: 'جاري الإرسال...',
      messageSent: 'تم إرسال رسالتك بنجاح.',
      addItem: 'إضافة عنصر',
      edit: 'تعديل',
      delete: 'حذف',
      save: 'حفظ التغييرات',
      cancel: 'إلغاء',
      signOut: 'تسجيل الخروج',
      signIn: 'تسجيل الدخول',
    },
    contactForm: {
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'أحمد المنصور',
      emailLabel: 'البريد المهني',
      emailPlaceholder: 'ahmad@company.com',
      companyLabel: 'الشركة / الفريق',
      companyPlaceholder: 'فريق استقطاب المواهب التقنية',
      messageLabel: 'تفاصيل الوظيفة أو المشروع',
      messagePlaceholder: 'شارك تفاصيل الدور الوظيفي أو المهارات المطلوبة أو موعد المقابلة...',
      directReach: 'قنوات التواصل المباشر',
    },
    admin: {
      title: 'لوحة تحكم مالك المعرض',
      subtitleSupabase: 'متصل بمصادقة Supabase وقاعدة بيانات PostgreSQL.',
      subtitlePreview: 'وضع المعاينة المحلية نشط. أضف مفاتيح Supabase في .env للمزامنة السحابية.',
      emailLabel: 'بريد المالك',
      passwordLabel: 'كلمة المرور',
      claimTitle: 'تعيين رمز المعاينة المحلية',
      claimDesc: 'إعداد أولي لتحرير البيانات في وضع المعاينة المحلية دون الاتصال بـ Supabase.',
      tabProfile: 'الملف',
      tabExperience: 'الخبرة',
      tabProjects: 'المشاريع',
      tabSkills: 'المهارات',
      tabMessages: 'الرسائل',
      tabSetup: 'دليل Supabase و GitHub',
      seedSupabase: 'مزامنة البيانات الافتراضية إلى Supabase',
      resetDemo: 'إعادة ضبط البيانات المحلية',
      copySql: 'نسخ مخطط SQL',
      sqlCopied: 'تم نسخ SQL',
      noMessages: 'لا توجد رسائل من مسؤولي التوظيف حتى الآن.',
    },
    footer: {
      builtWith: 'معرض أعمال مهندس برمجيات · React و TypeScript و Supabase',
      readyForRecruiters: 'جاهز للمقابلات التقنية',
    },
  },
  ru: {
    nav: {
      about: 'Обо мне',
      experience: 'Опыт',
      projects: 'Проекты',
      skills: 'Навыки',
      contact: 'Контакты',
      ownerLogin: 'Вход владельца',
      editPortfolio: 'Редактировать',
    },
    controls: {
      language: 'Язык',
      dayMode: 'Светлая тема',
      nightMode: 'Ночной режим',
      printCv: 'Экспорт CV',
      viewWorkspace: 'Рабочее место',
      viewArchitecture: 'Схема системы',
    },
    hero: {
      kicker: 'Инженер-программист · Full-Stack и распределённые системы',
      primaryCta: 'Смотреть проекты',
      secondaryCta: 'Связаться по найму',
      kpiYears: 'Опыт в продакшене',
      kpiSystems: 'Запущено систем',
      kpiUptime: 'Надёжность SLA',
      kpiLanguages: 'Рабочие языки',
      marquee:
        'Распределённые системы · Full-Stack TypeScript · Микросервисы на Go · PostgreSQL и Supabase · Облачная инфраструктура · CI/CD без простоя · ',
      archTitle: 'Интерактивный конвейер запросов',
      archSubtitle: 'Нажмите на любой узел, чтобы проверить задержку и поведение архитектуры',
      archSimulate: 'Симулировать трафик',
    },
    sections: {
      aboutTitle: 'Профиль и сертификаты',
      experienceHeading: '01. Опыт работы и инженерный бэкграунд',
      experienceSubtitle:
        'Практический опыт проектирования высоконагруженных бэкенд-систем, интерфейсов и платформ для разработчиков.',
      educationTitle: 'Образование и сертификации',
      projectsHeading: '02. Избранные инженерные проекты',
      projectsSubtitle:
        'Нажмите на карточку проекта, чтобы изучить архитектуру, метрики и ссылки на код.',
      skillsHeading: '03. Матрица технических навыков',
      skillsSubtitle:
        'Языки программирования, фреймворки, базы данных и облачные инструменты в ежедневной работе.',
      contactHeading: '04. Контакты для рекрутеров',
      contactSubtitle:
        'Открыт к техническим собеседованиям, архитектурным ревью и предложениям о работе.',
    },
    filters: {
      all: 'Все проекты',
      distributed: 'Распределённые системы',
      fullstack: 'Full-Stack',
      devtools: 'Инструменты',
      allSkills: 'Весь стек',
      languages: 'Языки',
      frontend: 'Frontend и UI',
      backend: 'Backend и данные',
      cloud: 'Cloud и DevOps',
    },
    actions: {
      inspectArchitecture: 'Подробнее',
      liveDemo: 'Демо',
      sourceCode: 'GitHub код',
      close: 'Закрыть',
      copyEmail: 'Копировать email',
      emailCopied: 'Скопировано',
      sendMessage: 'Отправить',
      sending: 'Отправка...',
      messageSent: 'Сообщение успешно отправлено.',
      addItem: 'Добавить',
      edit: 'Изменить',
      delete: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      signOut: 'Выйти',
      signIn: 'Войти',
    },
    contactForm: {
      nameLabel: 'Ваше имя',
      namePlaceholder: 'Дмитрий Волков',
      emailLabel: 'Рабочий email',
      emailPlaceholder: 'dmitry@company.com',
      companyLabel: 'Компания / команда',
      companyPlaceholder: 'Команда технического найма',
      messageLabel: 'Детали вакансии или проекта',
      messagePlaceholder: 'Расскажите о роли, стеке команды или удобном времени для интервью...',
      directReach: 'Прямые контакты',
    },
    admin: {
      title: 'Панель управления портфолио',
      subtitleSupabase: 'Подключено к Supabase Auth и базе данных PostgreSQL.',
      subtitlePreview: 'Локальный режим предпросмотра. Настройте .env для синхронизации с Supabase.',
      emailLabel: 'Email владельца',
      passwordLabel: 'Пароль',
      claimTitle: 'Задать код локального предпросмотра',
      claimDesc: 'Первичная настройка для редактирования данных в локальной сессии предпросмотра.',
      tabProfile: 'Профиль',
      tabExperience: 'Опыт',
      tabProjects: 'Проекты',
      tabSkills: 'Навыки',
      tabMessages: 'Входящие',
      tabSetup: 'Supabase и GitHub',
      seedSupabase: 'Загрузить данные в Supabase',
      resetDemo: 'Сбросить локальные данные',
      copySql: 'Копировать SQL-схему',
      sqlCopied: 'SQL скопирован',
      noMessages: 'Сообщений от рекрутеров пока нет.',
    },
    footer: {
      builtWith: 'Портфолио инженера-программиста · React, TypeScript и Supabase',
      readyForRecruiters: 'Готов к техническим интервью',
    },
  },
};
