/* generated from index.html by tools/build-kb.py — the assistant knows only this */
window.MR_KB={
 "person": {
  "name": "Moaz Ragab Kamel",
  "short": "Moaz",
  "role": "Android & AI Engineer",
  "tagline": "Mobile engineering, with AI underneath.",
  "location": "Beni Suef, Egypt",
  "timezone": "EET (GMT+2)",
  "email": "moazragab652@gmail.com",
  "phone": "+20 102 558 6813",
  "whatsapp": "https://wa.me/201025586813",
  "cv": "assets/Moaz-Ragab-CV.pdf",
  "availability": "Open to Android work, AI features inside mobile products, and the messy middle where both meet. Answers within a day.",
  "languages": "Works in Arabic and English (Egyptian Arabic is his first language).",
  "university": "Beni-Suef National University",
  "degree": "B.Sc. Computer Science — AI track, 2024–2028",
  "social": [
   {
    "label": "GitHub",
    "href": "https://github.com/Moaz221"
   },
   {
    "label": "LinkedIn",
    "href": "https://www.linkedin.com/in/moaz-ragab-kamel"
   },
   {
    "label": "Mostaql",
    "href": "https://mostaql.com/u/MoaRagab"
   },
   {
    "label": "Khamsat",
    "href": "https://khamsat.com/user/moaragab"
   }
  ]
 },
 "about": {
  "lead": "02 — About",
  "body": [
   "Moaz Ragab Kamel is an Android developer and AI engineer based in Beni Suef, Egypt. He builds native Android apps in Kotlin and Jetpack Compose, with machine learning on the device (TensorFlow Lite, YOLO, ResNet50, Grad-CAM) and Python services behind them (FastAPI, PyTorch, AWS Lambda).",
   "I'm Moaz, a computer science and artificial intelligence student at Beni-Suef National University, and an Android developer. I like the moment a model stops being a notebook and becomes something a person can hold.",
   "Most of what I ship is Kotlin and Jetpack Compose on the front, with Python behind it: FastAPI, PyTorch, TensorFlow Lite, and serverless on AWS when the running cost has to stay near zero. My graduation project runs a chest X-ray model and a retrieval-based assistant behind a single Android app.",
   "I care about the unglamorous parts too: Arabic and English layouts, empty states, error messages a person can act on, and docs so the next developer is not guessing."
  ]
 },
 "projects": [
  {
   "id": "stellaris",
   "name": "Stellaris",
   "sub": "LungCare AI — chest X-ray analysis",
   "meta": "2026 · Android · AI · graduation project",
   "cat": [
    "android",
    "ai"
   ],
   "desc": "An Android lung-health companion that reads chest X-rays and keeps a patient's respiratory story in one place: symptom tracking, a multi-step risk assessment, an assistant that answers from curated medical sources, and a Vision Lab that scores an uploaded scan.",
   "points": [
    "Vision Lab — capture with explicit consent, a ResNet-based model scores the scan, Grad-CAM explains it in plain language.",
    "Assistant — retrieval over a curated knowledge base with sources you can open, rate-limited and keyed on a serverless endpoint.",
    "Care hub — medications, appointments, reminders, side effects, doctor questions and records in one timeline.",
    "Bilingual — Arabic and English with full RTL, dark and light themes, home-screen widgets."
   ],
   "chips": [
    "Kotlin",
    "Jetpack Compose",
    "Firebase Auth",
    "FastAPI",
    "RAG",
    "ResNet50",
    "Grad-CAM",
    "AWS Lambda"
   ],
   "links": [
    {
     "label": "Read the docs",
     "href": "https://moaz221.github.io/stellaris-docs/"
    },
    {
     "label": "Source",
     "href": "https://github.com/Moaz221/STELLARIS"
    }
   ],
   "note": "Graduation project — the one he leads with.",
   "video": null,
   "img": "assets/img/stellaris/vision.webp",
   "featured": true,
   "aliases": [
    "ستيلاريس",
    "ستلاريس",
    "مشروع التخرج",
    "التخرج",
    "lungcare",
    "x-ray",
    "اشعة",
    "أشعة",
    "الصدر"
   ]
  },
  {
   "id": "mn-manager",
   "name": "MN Manager",
   "sub": "",
   "meta": "2026 · Kotlin Multiplatform",
   "cat": [
    "android"
   ],
   "desc": "A pharmacy and medical-warehouse system built for the counter: fast POS sales, invoice printing with QR receipts, low-stock and near-expiry alerts, supplier dues, profit reports and offline-first sync across devices.",
   "points": [],
   "chips": [
    "KMP",
    "Compose Multiplatform",
    "Firestore",
    "Offline-first"
   ],
   "links": [],
   "note": "",
   "video": {
    "id": "_yb3U57rSRw",
    "title": "MN Manager — product demo"
   },
   "img": "assets/img/projects/mn.webp",
   "featured": false,
   "aliases": [
    "ام ان مانجر",
    "إم إن مانجر",
    "مانجر",
    "الصيدلية",
    "صيدلية",
    "المخزن",
    "pharmacy",
    "pos"
   ]
  },
  {
   "id": "usage-guard",
   "name": "Usage Guard",
   "sub": "",
   "meta": "2026 · Android",
   "cat": [
    "android"
   ],
   "desc": "A data-usage firewall. A custom Canvas gauge for live usage, a VpnService that intercepts DNS to block apps and domains, family mode with a PIN, per-app limits, and an insights engine that suggests what to cut.",
   "points": [],
   "chips": [
    "Kotlin",
    "Compose",
    "MVVM",
    "VpnService",
    "DataStore"
   ],
   "links": [
    {
     "label": "Source",
     "href": "https://github.com/Moaz221/UsageGuard"
    }
   ],
   "note": "",
   "video": {
    "id": "6qTuutyU8cI",
    "title": "Usage Guard — product demo"
   },
   "img": "assets/img/projects/usageguard.webp",
   "featured": false,
   "aliases": [
    "يوسيج جارد",
    "يوسيدج",
    "الاستخدام",
    "فايروول",
    "firewall",
    "باقة",
    "النت",
    "data usage"
   ]
  },
  {
   "id": "vision-hud",
   "name": "Vision HUD",
   "sub": "",
   "meta": "2026 · Computer vision",
   "cat": [
    "ai",
    "android"
   ],
   "desc": "Two models running at once on the phone: a classifier for the scene and a YOLO detector for face masks. The Canny pipeline is written from scratch in Kotlin — blur, Sobel, non-maximum suppression, hysteresis — and every pixel stays on the device.",
   "points": [],
   "chips": [
    "TensorFlow Lite",
    "YOLO",
    "Compose",
    "Colab"
   ],
   "links": [
    {
     "label": "Source",
     "href": "https://github.com/Moaz221/amt-computer-vision-android"
    }
   ],
   "note": "",
   "video": null,
   "img": "assets/img/vision/prediction.webp",
   "featured": false,
   "aliases": [
    "فيجن هاد",
    "فيجن",
    "الرؤية",
    "كاميرا",
    "كمامة",
    "ماسك",
    "mask",
    "yolo",
    "hud"
   ]
  },
  {
   "id": "university-management-system",
   "name": "University Management System",
   "sub": "",
   "meta": "2025 · Android",
   "cat": [
    "android"
   ],
   "desc": "A faculty tree that actually behaves like a university: faculties, departments, subjects and doctors to browse and search, email-verified accounts, profile and notification settings, and four levels of access from guest to super admin.",
   "points": [],
   "chips": [
    "Kotlin",
    "Compose",
    "Firebase",
    "Auth"
   ],
   "links": [],
   "note": "",
   "video": null,
   "img": "",
   "featured": false,
   "aliases": [
    "الجامعة",
    "يونيفرسيتي",
    "الكلية",
    "فاكولتي",
    "university",
    "faculty"
   ]
  },
  {
   "id": "medjourney",
   "name": "MedJourney",
   "sub": "",
   "meta": "2026 · Android · EdTech",
   "cat": [
    "android",
    "ai"
   ],
   "desc": "A medical learning platform built as a game: modules to chapters to lessons, flashcards for active recall, XP and a global ranking, a companion character whose health mirrors your streak, and certificates generated as PDFs when you finish a path.",
   "points": [],
   "chips": [
    "Compose",
    "Gamification",
    "PDF",
    "Admin panel"
   ],
   "links": [],
   "note": "",
   "video": null,
   "img": "assets/img/projects/medjourney.webp",
   "featured": false,
   "aliases": [
    "ميد جورني",
    "ميدجورني",
    "التعليم",
    "المذاكرة",
    "فلاش كارد",
    "flashcards",
    "edtech"
   ]
  },
  {
   "id": "egypt-explorer-auth",
   "name": "Egypt Explorer — auth",
   "sub": "",
   "meta": "2025 · Team project · DEPI",
   "cat": [
    "android"
   ],
   "desc": "My module in a team graduation build: the whole authentication surface, from sign-up and login screens to Firebase wiring, session state and the edge cases around a half-finished registration.",
   "points": [],
   "chips": [
    "Kotlin",
    "Java",
    "Firebase Auth",
    "UI/UX"
   ],
   "links": [
    {
     "label": "Source",
     "href": "https://github.com/DEPI-Android/DEPI-Android-Project-Graduation"
    }
   ],
   "note": "",
   "video": null,
   "img": "assets/img/projects/egypt.webp",
   "featured": false,
   "aliases": [
    "ايجيبت اكسبلورر",
    "إيجيبت",
    "مصر",
    "auth",
    "تسجيل الدخول",
    "login"
   ]
  },
  {
   "id": "hotel-cancellations",
   "name": "Hotel cancellations",
   "sub": "",
   "meta": "2026 · Data mining · 3D web",
   "cat": [
    "data",
    "web"
   ],
   "desc": "A scroll-driven report on 80,101 hotel bookings: cleaning audit, exploratory analysis, encoding and scaling, feature selection, PCA, and four model setups compared. Built as a 3D page so the charts move with the argument.",
   "points": [],
   "chips": [],
   "links": [
    {
     "label": "Source",
     "href": "https://moaz221.github.io/dm-hotel-cancellations-3d/"
    }
   ],
   "note": "",
   "video": null,
   "img": "assets/img/projects/hotel.webp",
   "featured": false,
   "aliases": [
    "الفنادق",
    "فندق",
    "الحجوزات",
    "الالغاء",
    "الإلغاء",
    "hotel",
    "cancellation",
    "data analysis"
   ]
  },
  {
   "id": "os-algorithms",
   "name": "OS // Algorithms",
   "sub": "",
   "meta": "2025 · Web · Simulation",
   "cat": [
    "data",
    "web"
   ],
   "desc": "An operating-systems lab you can play with: CPU scheduling on a steppable Gantt timeline, Banker's safety and deadlock detection, first/best/worst fit, address translation and page replacement with Belady's anomaly. No framework, no build step.",
   "points": [],
   "chips": [
    "JavaScript",
    "Canvas",
    "CSS"
   ],
   "links": [
    {
     "label": "Source",
     "href": "https://moaz221.github.io/os-algorithms/"
    }
   ],
   "note": "",
   "video": null,
   "img": "assets/img/projects/os.webp",
   "featured": false,
   "aliases": [
    "نظام التشغيل",
    "الخوارزميات",
    "خوارزميات",
    "os",
    "algorithms",
    "scheduler"
   ]
  },
  {
   "id": "gobike-api",
   "name": "GoBike API",
   "sub": "",
   "meta": "2026 · Backend · Python",
   "cat": [
    "data"
   ],
   "desc": "A Flask service over 183,416 bike-share trips. It parses uploaded CSV and JSON, caches the heavy aggregates, compresses responses, rate-limits clients and returns clean stats endpoints a dashboard can consume.",
   "points": [],
   "chips": [
    "Flask",
    "Pandas",
    "Caching",
    "REST"
   ],
   "links": [
    {
     "label": "Source",
     "href": "https://github.com/Moaz221/gobike-api"
    }
   ],
   "note": "",
   "video": null,
   "img": "",
   "featured": false,
   "aliases": [
    "جوبايك",
    "جو بايك",
    "الدراجات",
    "بايك",
    "bike",
    "api",
    "results.json"
   ]
  },
  {
   "id": "churn-prediction",
   "name": "Churn prediction",
   "sub": "",
   "meta": "2026 · Big data · Spark ML",
   "cat": [
    "data",
    "ai"
   ],
   "desc": "My part of a team big-data project: a churn pipeline over the Online Retail dataset in Spark ML. Features and label built from the cleaned table, five models trained and compared, logistic regression chosen at AUC 0.73.",
   "points": [],
   "chips": [
    "PySpark",
    "Spark ML",
    "Colab"
   ],
   "links": [],
   "note": "",
   "video": null,
   "img": "",
   "featured": false,
   "aliases": [
    "توقع العملاء",
    "الشرن",
    "شرن",
    "churn",
    "العملاء",
    "retention"
   ]
  },
  {
   "id": "rock-paper-scissors",
   "name": "Rock–Paper–Scissors",
   "sub": "",
   "meta": "2025 · C++ · Console",
   "cat": [
    "web"
   ],
   "desc": "A console game in modern C++: clean input handling that survives a typo, a scoring loop, and a replay path that resets state instead of restarting the binary.",
   "points": [],
   "chips": [
    "C++",
    "OOP"
   ],
   "links": [],
   "note": "",
   "video": null,
   "img": "",
   "featured": false,
   "aliases": [
    "حجرة ورقة مقص",
    "اللعبة",
    "لعبة",
    "game",
    "rps"
   ]
  },
  {
   "id": "todo",
   "name": "TODO",
   "sub": "",
   "meta": "2025 · Java",
   "cat": [
    "android"
   ],
   "desc": "A small productivity tool in Java with persistent storage: tasks survive the process, the file format stays readable, and completion is one tap.",
   "points": [],
   "chips": [
    "Java",
    "File I/O"
   ],
   "links": [],
   "note": "",
   "video": null,
   "img": "",
   "featured": false,
   "aliases": [
    "تودو",
    "المهام",
    "مهام",
    "todo",
    "task",
    "tasks"
   ]
  }
 ],
 "stacks": [
  {
   "group": "Mobile",
   "items": [
    {
     "name": "Kotlin",
     "level": "daily"
    },
    {
     "name": "Jetpack Compose",
     "level": "daily"
    },
    {
     "name": "Kotlin Multiplatform",
     "level": "shipped"
    },
    {
     "name": "Material 3, Room, DataStore",
     "level": "shipped"
    },
    {
     "name": "Widgets, notifications",
     "level": "shipped"
    }
   ]
  },
  {
   "group": "AI & data",
   "items": [
    {
     "name": "PyTorch, TensorFlow Lite",
     "level": "models"
    },
    {
     "name": "YOLO, OpenCV",
     "level": "vision"
    },
    {
     "name": "scikit-learn, Spark ML",
     "level": "data"
    },
    {
     "name": "Pandas, NumPy",
     "level": "daily"
    },
    {
     "name": "RAG, embeddings",
     "level": "assistants"
    }
   ]
  },
  {
   "group": "Backend & cloud",
   "items": [
    {
     "name": "Python, FastAPI, Flask",
     "level": "APIs"
    },
    {
     "name": "AWS Lambda",
     "level": "deployed"
    },
    {
     "name": "Firebase Auth, Firestore",
     "level": "shipped"
    },
    {
     "name": "REST, rate limiting",
     "level": "shipped"
    }
   ]
  },
  {
   "group": "Foundations",
   "items": [
    {
     "name": "Git, Gradle",
     "level": "daily"
    },
    {
     "name": "Java, C++",
     "level": "coursework"
    },
    {
     "name": "SQL, Linux",
     "level": "working"
    },
    {
     "name": "Algorithms & data structures",
     "level": "coursework"
    }
   ]
  }
 ],
 "models": [
  {
   "models": "MobileNetV2 · InceptionV3 · ResNet50 · EfficientNet",
   "used_for": "Image classification on-device, plus an ensemble of all four — the model picker in the computer-vision app."
  },
  {
   "models": "YOLO, custom-trained (TensorFlow Lite)",
   "used_for": "Mask / no-mask detection trained on Colab and running offline inside the same Android app."
  },
  {
   "models": "ResNet50 + Grad-CAM",
   "used_for": "Scores a chest X-ray and explains the score in plain language — STELLARIS Vision Lab."
  },
  {
   "models": "VGG-19 · InceptionV3 · AlexNet · custom CNN",
   "used_for": "Ensemble behind the real-time vision HUD, with Canny edges alongside."
  },
  {
   "models": "Logistic Regression · Random Forest · Gradient-Boosted Trees · KNN · Decision Tree",
   "used_for": "Five churn models compared on 80,101 hotel bookings; the best landed at 0.73 AUC."
  }
 ],
 "path": {
  "experience": [
   {
    "when": "2025",
    "title": "Android Development Trainee — DEPI",
    "desc": "Digital Egypt Pioneers Initiative, 07/2025 – 12/2025. Android track: core components, Compose UI, architecture and release work, ending in a team graduation project shipped as a real app."
   },
   {
    "when": "2026",
    "title": "Freelance builds",
    "desc": "Android apps and small services for small businesses: offline-first data, Firebase, printing, QR invoices and Arabic-first interfaces."
   }
  ],
  "education": [
   {
    "when": "2024 — 2028",
    "title": "B.Sc. Computer Science — AI track",
    "desc": "Beni-Suef National University. Algorithms, operating systems, data mining, big data, cloud computing and computer vision."
   },
   {
    "when": "Ongoing",
    "title": "Self-directed",
    "desc": "Model training on Colab, TensorFlow Lite on device, serverless deploys on AWS, and a growing pile of small tools that solve my own problems."
   }
  ]
 },
 "contact": {
  "heading": "Let's buildsomething.",
  "sub": "Open to Android work, AI features inside mobile products, and the messy middle where both meet. I answer within a day.",
  "links": [
   {
    "href": "mailto:moazragab652@gmail.com",
    "label": "moazragab652@gmail.com"
   },
   {
    "href": "https://wa.me/201025586813",
    "label": "WhatsApp+20 102 558 6813 ↗"
   },
   {
    "href": "mailto:moazragab652@gmail.com",
    "label": "Emailmoazragab652@gmail.com ↗"
   },
   {
    "href": "https://www.linkedin.com/in/moaz-ragab-kamel",
    "label": "LinkedIn/in/moaz-ragab-kamel ↗"
   },
   {
    "href": "https://github.com/Moaz221",
    "label": "GitHubgithub.com/Moaz221 ↗"
   },
   {
    "href": "https://mostaql.com/u/MoaRagab",
    "label": "Mostaqlmostaql.com/u/MoaRagab ↗"
   },
   {
    "href": "https://khamsat.com/user/moaragab",
    "label": "Khamsatkhamsat.com/user/moaragab ↗"
   },
   {
    "href": "assets/Moaz-Ragab-CV.pdf",
    "label": "Download CV"
   },
   {
    "href": "https://wa.me/201025586813",
    "label": "Message on WhatsApp"
   }
  ]
 },
 "counts": {
  "projects": 13
 }
};
