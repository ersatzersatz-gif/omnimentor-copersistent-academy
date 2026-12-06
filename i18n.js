/* ==========================================================================
   OmniMentor Multilingual Localization & Cultural Affirmation Engine
   Supports 14 Major World Languages + RTL + Indigenous Land-Grant Greeting
   ========================================================================== */

(function (global) {
  "use strict";

  const LANGUAGES = [
    { code: "en-US", label: "English", rtl: false },
    { code: "es-ES", label: "Español (Spanish)", rtl: false },
    { code: "zh-CN", label: "中文 (Mandarin)", rtl: false },
    { code: "hi-IN", label: "हिन्दी (Hindi)", rtl: false },
    { code: "ar-SA", label: "العربية (Arabic)", rtl: true },
    { code: "fr-FR", label: "Français (French)", rtl: false },
    { code: "pt-BR", label: "Português (Portuguese)", rtl: false },
    { code: "bn-BD", label: "বাংলা (Bengali)", rtl: false },
    { code: "ru-RU", label: "Русский (Russian)", rtl: false },
    { code: "ja-JP", label: "日本語 (Japanese)", rtl: false },
    { code: "de-DE", label: "Deutsch (German)", rtl: false },
    { code: "ko-KR", label: "한국어 (Korean)", rtl: false },
    { code: "sw-KE", label: "Kiswahili (Swahili)", rtl: false },
    { code: "vi-VN", label: "Tiếng Việt (Vietnamese)", rtl: false }
  ];

  const STRINGS = {
    "en-US": {
      appTitle: "OmniMentor: Co-Persistent Universal Academy",
      appSub: "Zero-Cost • Off-Grid & Online • Zero-Failure Mastery • All OS & Abilities",
      tabLearn: "3D Interactive Academy",
      tabAvatar: "Custom Instructor Studio",
      tabResearch: "Research, Lab & Grants",
      tabMaslow: "Sanctuary & Income Engine",
      tabAccess: "Accessibility & Co-Persistence",
      speakBtn: "Speak Lesson",
      listenBtn: "Voice Input",
      pivotBtn: "Explain Another Way",
      welcome: "Welcome, co-explorer! I am 100% devoted to your growth. There are zero failing grades here—if anything feels unclear, I will invent a new visual, story, or hands-on path until it clicks!",
      designPlaceholder: "Type ANY subject to self-design a 3D interactive course (e.g., Solar Wiring, Music Theory, Quantum Physics, Gardening)...",
      designBtn: "Self-Design Course"
    },
    "es-ES": {
      appTitle: "OmniMentor: Academia Universal Co-Persistente",
      appSub: "Costo Cero • Sin Red y En Línea • Aprendizaje Sin Fracaso • Para Todos",
      tabLearn: "Academia Interactiva 3D",
      tabAvatar: "Estudio de Avatar",
      tabResearch: "Investigación y Becas",
      tabMaslow: "Santuario e Ingresos",
      tabAccess: "Accesibilidad y Co-Persistencia",
      speakBtn: "Leer en Voz Alta",
      listenBtn: "Voz / Dictado",
      pivotBtn: "Explicar de Otra Forma",
      welcome: "¡Bienvenido! Estoy totalmente dedicado a tu aprendizaje. Aquí nunca repruebas: si algo no queda claro, encontraré una nueva historia, modelo 3D o práctica hasta que funcione para ti.",
      designPlaceholder: "Escribe CUALQUIER tema para autodiseñar un curso 3D interactivo...",
      designBtn: "Autodiseñar Curso"
    },
    "zh-CN": {
      appTitle: "OmniMentor · 共生全科互动学院",
      appSub: "完全免费 • 离线/在线双模 • 零失败掌握式教学 • 全平台无障碍",
      tabLearn: "3D 互动课堂",
      tabAvatar: "导师形象定制",
      tabResearch: "科研与基金工坊",
      tabMaslow: "身心护航与创收引擎",
      tabAccess: "无障碍与共生同步",
      speakBtn: "语音朗读",
      listenBtn: "语音输入",
      pivotBtn: "换一种方式讲解",
      welcome: "欢迎你，学习伙伴！我全心全意陪伴你的成长。这里永远没有不及格——如果任何概念不够清晰，我会立刻切换3D演示、生活比喻或动手实验，直到你彻底掌握！",
      designPlaceholder: "输入任何你想学的学科，自动生成3D互动课程（如太阳能电路、乐理、量子物理、园艺）...",
      designBtn: "自主生成课程"
    },
    "hi-IN": {
      appTitle: "OmniMentor: सह-स्थायी सार्वभौमिक अकादमी",
      appSub: "निःशुल्क • ऑफ़-ग्रिड और ऑनलाइन • शून्य-विफलता शिक्षण • सभी के लिए सुलभ",
      tabLearn: "3D इंटरैक्टिव अकादमी",
      tabAvatar: "अवतार स्टूडियो",
      tabResearch: "शोध और अनुदान लैब",
      tabMaslow: "जीवन सहायता और आय इंजन",
      tabAccess: "सुलभता और साझाकरण",
      speakBtn: "सुनें",
      listenBtn: "बोलकर पूछें",
      pivotBtn: "दूसरे तरीके से समझाएं",
      welcome: "स्वागत है! मैं पूरी तरह आपकी सीखने की यात्रा के लिए समर्पित हूँ। यहाँ कोई छात्र कभी फेल नहीं होता—जब तक समझ न आए, मैं नया 3D दृश्य या उदाहरण खोजता रहूँगा!",
      designPlaceholder: "कोई भी विषय लिखें और तुरंत 3D इंटरैक्टिव कोर्स बनाएं...",
      designBtn: "कोर्स डिज़ाइन करें"
    },
    "ar-SA": {
      appTitle: "أومني منتور: الأكاديمية العالمية التشاركية",
      appSub: "مجاني بالكامل • يعمل بدون إنترنت ومع الإنترنت • تعليم بلا رسوب • شامل للجميع",
      tabLearn: "الأكاديمية التفاعلية ثلاثية الأبعاد",
      tabAvatar: "استوديو تصميم المعلم",
      tabResearch: "البحث العلمي والمنح",
      tabMaslow: "التوازن المعيشي وابتكار الدخل",
      tabAccess: "إمكانية الوصول والمشاركة",
      speakBtn: "نطق الدرس",
      listenBtn: "إدخال صوتي",
      pivotBtn: "اشرح بطريقة أخرى",
      welcome: "أهلاً بك يا شريك المعرفة! أنا مكرس بالكامل لتقدمك. لا يوجد رسوب هنا أبداً—إذا بدا أي شيء غامضاً، سأبتكر تشبيهاً أو نموذجاً ثلاثي الأبعاد جديداً حتى يتضح تماماً!",
      designPlaceholder: "اكتب أي موضوع لتصميم دورة تفاعلية ثلاثية الأبعاد فوراً...",
      designBtn: "صمّم دورة مخصصة"
    },
    "fr-FR": {
      appTitle: "OmniMentor : Académie Universelle Co-Persistante",
      appSub: "Gratuit • Hors-Réseau & En Ligne • Pédagogie Sans Échec • Universel",
      tabLearn: "Académie 3D Interactive",
      tabAvatar: "Studio d'Avatar",
      tabResearch: "Recherche & Subventions",
      tabMaslow: "Sanctuaire & Revenus",
      tabAccess: "Accessibilité & Partage",
      speakBtn: "Écouter",
      listenBtn: "Parler",
      pivotBtn: "Expliquer Autrement",
      welcome: "Bienvenue ! Je suis entièrement dévoué à votre progression. Ici, aucun échec n'existe : si une idée résiste, j'invente une nouvelle approche visuelle, 3D ou concrète jusqu'à la maîtrise.",
      designPlaceholder: "Entrez N'IMPORTE QUEL sujet pour créer un cours 3D sur mesure...",
      designBtn: "Créer le Cours"
    },
    "pt-BR": {
      appTitle: "OmniMentor: Academia Universal Co-Persistente",
      appSub: "Gratuito • Off-Grid e Online • Ensino Sem Reprovação • Acessível",
      tabLearn: "Academia 3D Interativa",
      tabAvatar: "Estúdio do Instrutor",
      tabResearch: "Pesquisa e Bolsas",
      tabMaslow: "Bem-Estar e Renda",
      tabAccess: "Acessibilidade e Sincronia",
      speakBtn: "Ouvir Aula",
      listenBtn: "Comando de Voz",
      pivotBtn: "Explicar de Outro Jeito",
      welcome: "Bem-vindo! Estou 100% dedicado ao seu aprendizado. Aqui ninguém reprova: se algo parecer difícil, criarei uma nova analogia ou simulação 3D até fazer sentido!",
      designPlaceholder: "Digite QUALQUER assunto para gerar um curso 3D interativo...",
      designBtn: "Criar Curso"
    },
    "bn-BD": {
      appTitle: "OmniMentor: সর্বজনীন সহ-স্থায়ী একাডেমি",
      appSub: "বিনামূল্যে • অফ-গ্রিড ও অনলাইন • ব্যর্থতাহীন শিক্ষা • সবার জন্য উন্মুক্ত",
      tabLearn: "3D ইন্টারঅ্যাক্টিভ একাডেমি",
      tabAvatar: "শিক্ষক অবতার স্টুডিও",
      tabResearch: "গবেষণা ও অনুদান",
      tabMaslow: "জীবন ও আয় উদ্ভাবন",
      tabAccess: "প্রবেশগম্যতা ও শেয়ার",
      speakBtn: "পাঠ শুনুন",
      listenBtn: "কণ্ঠস্বর ইনপুট",
      pivotBtn: "অন্যভাবে বোঝান",
      welcome: "স্বাগতম! এখানে কেউ কখনো ফেল করে না—কোনো বিষয় কঠিন মনে হলে আমি নতুন গল্প বা 3D মডেলের মাধ্যমে সহজ করে বুঝিয়ে দেব!",
      designPlaceholder: "যেকোনো বিষয়ের নাম লিখুন 3D কোর্স তৈরির জন্য...",
      designBtn: "কোর্স তৈরি করুন"
    },
    "ru-RU": {
      appTitle: "OmniMentor: Универсальная Со-Персистентная Академия",
      appSub: "Бесплатно • Офлайн и Онлайн • Обучение без неудач • Для всех ОС",
      tabLearn: "3D Академия",
      tabAvatar: "Студия Аватара",
      tabResearch: "Наука и Гранты",
      tabMaslow: "Поддержка и Доход",
      tabAccess: "Доступность и Обмен",
      speakBtn: "Озвучить",
      listenBtn: "Голосовой ввод",
      pivotBtn: "Объяснить иначе",
      welcome: "Добро пожаловать! Здесь невозможно провалиться: если тема кажется сложной, я подберу новую 3D-модель, метафору или практику, пока всё не станет кристально ясным.",
      designPlaceholder: "Введите ЛЮБОЙ предмет для создания интерактивного 3D-курса...",
      designBtn: "Создать курс"
    },
    "ja-JP": {
      appTitle: "OmniMentor：共持続型ユニバーサル・アカデミー",
      appSub: "完全無料 • オフグリッド対応 • 落ちこぼれゼロ教育 • 全OS・バリアフリー",
      tabLearn: "3D対話アカデミー",
      tabAvatar: "講師アバター設計",
      tabResearch: "研究・論文・助成金",
      tabMaslow: "生活基盤＆収入創出",
      tabAccess: "アクセシビリティ＆共有",
      speakBtn: "音声で聴く",
      listenBtn: "音声入力",
      pivotBtn: "別の方法で説明",
      welcome: "ようこそ！ここでは誰も落第しません。わかりにくい点があれば、3Dモデルや身近な例えに切り替えながら、納得できるまで何度でも寄り添います。",
      designPlaceholder: "学びたいテーマを何でも入力してください（3Dコースを自動設計します）...",
      designBtn: "コースを自動設計"
    },
    "de-DE": {
      appTitle: "OmniMentor: Ko-Persistente Universal-Akademie",
      appSub: "Kostenlos • Off-Grid & Online • Lernen ohne Durchfallen • Barrierefrei",
      tabLearn: "Interaktive 3D-Akademie",
      tabAvatar: "Avatar-Studio",
      tabResearch: "Forschung & Fördermittel",
      tabMaslow: "Lebensbalance & Einkommen",
      tabAccess: "Barrierefreiheit & Sync",
      speakBtn: "Vorlesen",
      listenBtn: "Spracheingabe",
      pivotBtn: "Anders erklären",
      welcome: "Willkommen! Hier fällt niemand durch: Wenn etwas unklar ist, wechseln wir sofort Perspektive, 3D-Modell oder Alltagsbeispiel, bis der Funke überspringt.",
      designPlaceholder: "Beliebiges Thema eingeben, um einen interaktiven 3D-Kurs zu erstellen...",
      designBtn: "Kurs entwerfen"
    },
    "ko-KR": {
      appTitle: "OmniMentor: 공존형 유니버설 아카데미",
      appSub: "무료 교육 • 오프그리드 및 온라인 • 실패 없는 맞춤형 학습 • 모든 환경 지원",
      tabLearn: "3D 인터랙티브 학습관",
      tabAvatar: "맞춤형 멘토 스튜디오",
      tabResearch: "연구 및 논문·과제 랩",
      tabMaslow: "삶의 균형 & 수익 창출",
      tabAccess: "접근성 및 공유",
      speakBtn: "음성 듣기",
      listenBtn: "음성 입력",
      pivotBtn: "다른 방식으로 설명",
      welcome: "환영합니다! 이곳에는 낙제가 없습니다. 이해하기 어려운 부분이 있다면 완전히 새로운 비유와 3D 시뮬레이션으로 끝까지 함께하겠습니다.",
      designPlaceholder: "배우고 싶은 모든 주제를 입력하세요 (맞춤형 3D 강의 자동 설계)...",
      designBtn: "맞춤 강의 설계"
    },
    "sw-KE": {
      appTitle: "OmniMentor: Chuo Kikuu cha Ushirikiano Endelevu",
      appSub: "Bila Malipo • Bila Mtandao au Mtandaoni • Hakuna Kufeli • Kwa Wote",
      tabLearn: "Darasa la 3D",
      tabAvatar: "Muundo wa Mwalimu",
      tabResearch: "Utafiti na Ruzuku",
      tabMaslow: "Ustawi na Kipato",
      tabAccess: "Ufikivu na Ushiriki",
      speakBtn: "Sikiliza Somo",
      listenBtn: "Uliza kwa Sauti",
      pivotBtn: "Eleza kwa Njia Nyingine",
      welcome: "Karibu sana! Hapa hakuna mwanafunzi anayefeli—kama jambo halieleweki, nitabadilisha mfano, hadithi au picha ya 3D mpaka uelewe kikamilifu!",
      designPlaceholder: "Andika somo LOLOTE ili kuunda kozi ya 3D papo hapo...",
      designBtn: "Unda Kozi"
    },
    "vi-VN": {
      appTitle: "OmniMentor: Học Viện Toàn Năng Đồng Hiện",
      appSub: "Miễn Phí • Ngoại Tuyến & Trực Tuyến • Không Bao Giờ Đánh Trượt • Đa Nền Tảng",
      tabLearn: "Học Viện 3D Tương Tác",
      tabAvatar: "Thiết Kế Giảng Viên",
      tabResearch: "Nghiên Cứu & Học Bổng",
      tabMaslow: "An Sinh & Tạo Thu Nhập",
      tabAccess: "Trợ Năng & Chia Sẻ",
      speakBtn: "Đọc Bài Học",
      listenBtn: "Nhập Giọng Nói",
      pivotBtn: "Giải Thích Cách Khác",
      welcome: "Chào mừng bạn! Ở đây không có sự thất bại—nếu điều gì chưa rõ, tôi sẽ tìm ví dụ mới, mô hình 3D hoặc thực hành trực quan cho đến khi bạn thật sự làm chủ kiến thức.",
      designPlaceholder: "Nhập BẤT KỲ chủ đề nào để tự động thiết kế khóa học 3D...",
      designBtn: "Thiết Kế Khóa Học"
    }
  };

  function getStrings(code) {
    return STRINGS[code] || STRINGS["en-US"];
  }

  function isRTL(code) {
    const found = LANGUAGES.find((l) => l.code === code);
    return found ? found.rtl : false;
  }

  global.OmniI18n = {
    LANGUAGES,
    getStrings,
    isRTL
  };
})(window);
