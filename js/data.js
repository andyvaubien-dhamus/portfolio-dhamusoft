/* Données portfolio Dhamusoft (projets.json + Web Studio) */
const ticRules = {
  webCyber: 0.80,
  materielLogiciel: 0.40,
  plafondSubvention: 10000
};

const projectsData = [
  {
    id: "themis",
    title: "THEMIS ERP",
    category: "Flet",
    badge: "Web App & Desktop / Gestion Commerciale & ERP",
    hospital: false,
    description: "Plateforme centralisée de gestion commerciale : création de devis en 5 minutes, suivi des acomptes et échéanciers 4X Stripe, Factur-X PDF/A-3 2026 et génération de contrats complets.",
    enjeu: "Regrouper devis, contrats, facturation conforme 2026, suivi Chèque TIC et suivi bancaire dans un seul outil, sans abonnement forcé.",
    tags: ["Python", "Flet", "SQLite", "CRM", "Factur-X 2026", "Stripe"],
    type: "web_standalone",
    download_url: "https://themis-flet-production.up.railway.app",
    moteur: "Python compilé avec Flet (moteur Flutter) et passerelle HTTP locale intégrée pour les signatures et webhooks.",
    donnees: "Base SQLite WAL locale en Guadeloupe avec chaînage cryptographique SHA-256 des factures (Art. 286 CGI).",
    algo: "Génération hybride PDF/A-3 Factur-X, moteur GPS par dossier et lettrage bancaire automatique.",
    features: [
      "Tableau de bord financier en direct : CA encaissé, URSSAF/IR, seuils TVA 8,5 % et solde bancaire réel",
      "Éditeur de devis multi-lignes avec cahier des charges en 3 axes et contrat complet prêt à signer",
      "Quai d'expédition FAC.03 avec échéanciers Stripe 4X, Factur-X PDF/A-3 et relances graduées",
      "Cockpit Chèque TIC Guadeloupe : Note d'Impact IA, inventaire 5 pièces Drive et liasse ASP"
    ],
    videos: [],
    screenshots: [
      {
        url: "assets/images/themis_dashboard.png",
        caption: "Tableau de bord de gestion commerciale et suivi du Chiffre d'Affaires"
      },
      {
        url: "assets/images/themis/themis_04_interface.png",
        caption: "Vue double panneau de THEMIS ERP"
      }
    ],
    roadmap: []
  },
  {
    id: "webstudio",
    title: "Dhamusoft Web & E-Commerce",
    category: "HTML",
    badge: "Web & E-Commerce / Sur-Mesure",
    hospital: false,
    description: "Sites internet vitrines légers (< 1 s), boutiques marchandes avec encaissement CB sécurisé et formulaires qualifiés adaptés au marché guadeloupéen.",
    enjeu: "Éliminer la perte de clientèle causée par des sites lents ou inadaptés aux smartphones en 4G.",
    tags: ["HTML5", "CSS3", "JavaScript", "Stripe", "Responsive"],
    type: "web_standalone",
    download_url: "https://www.dhamusoft.fr",
    moteur: "Front-end pur sans CMS lourd, score mobile optimisé.",
    donnees: "Intégration d'APIs souveraines et conformité RGPD stricte.",
    algo: "Optimisation des médias et pré-chargement asynchrone.",
    features: [
      "Chargement instantané pensé pour les réseaux mobiles en Guadeloupe",
      "Prise de rendez-vous et demandes de devis connectées à votre suivi",
      "Paiement en ligne sécurisé par Carte Bancaire via Stripe"
    ],
    videos: [],
    screenshots: [],
    roadmap: []
  },
  {
    id: "axios",
    title: "AXIOS Extracteur Hospitalier",
    category: "Tkinter",
    badge: "Desktop / Automatisation & Extraction SIH",
    hospital: "Déploiement en milieu hospitalier",
    description: "Robot d'extraction et SAS de contrôle qualité pour SIH hospitaliers (EASILY, TD WEB, CYBERLAB) et passerelle d'injection vers la suite PRAXIS.",
    enjeu: "Face à des méthodes de saisie manuelles très longues, automatiser la récupération des données directement dans les logiciels de l'hôpital apporte un gain de temps majeur.",
    tags: ["Python", "Tkinter", "Selenium", "RPA", "Santé", "Extraction PDF"],
    type: "desktop",
    download_url: "#",
    moteur: "Contrôleur headless multi-drivers avec gestion des jetons d'authentification.",
    donnees: "Tampon éphémère en mémoire vive sans persistance de données nominatives.",
    algo: "Parsing contextuel d'arbres DOM dynamiques et contrôle des bornes physiologiques.",
    features: [
      "Connecteur multi-sources SIH : extraction automatisée depuis EASILY, TD WEB et CYBERLAB",
      "SAS de validation qualité avec scoring de fiabilité (indices vert/orange/rouge)",
      "Contrôle des bornes physiologiques interdisant les aberrations lors des corrections manuelles",
      "Passerelle d'exportation JSON avec horodatage d'audit pour injection directe eCRF"
    ],
    videos: [
      {
        url: "assets/previews/axios.mp4",
        focus: "Remplissage automatique des grilles depuis un PDF médical et validation assistée anti-aberrations."
      }
    ],
    screenshots: [
      {
        url: "assets/images/axios_sas.png",
        caption: "SAS de contrôle qualité et indices de confiance de l'extraction"
      }
    ],
    roadmap: [
      {
        title: "Pont bidirectionnel PRAXIS-AXIOS",
        desc: "Lecture automatique du patient actif dans CLINIQUE.db pour pré-remplir le pivot d'identité.",
        status: "En cours"
      },
      {
        title: "Harmonisation des sql_tags",
        desc: "Alignement strict des clés extraites avec les schémas metadata.",
        status: "Planifié"
      }
    ]
  },
  {
    id: "iknos",
    title: "IKNOS v1.1",
    category: "PySide6",
    badge: "Desktop / Coordination Pré-Greffe Rénale",
    hospital: "Déploiement en milieu hospitalier",
    description: "Plateforme hospitalière de coordination pré-greffe rénale : pipeline Kanban d'inscription ABM, score psychosocial SMPG, contrôle des péremptions et conformité RGPD.",
    enjeu: "Éviter qu'un dossier d'inscription sur liste d'attente soit bloqué à cause d'un examen médical périmé.",
    tags: ["Python", "PySide6", "Qt6", "SQLite", "Santé", "RGPD"],
    type: "desktop",
    download_url: "#",
    moteur: "Framework Qt6 / C++ sous bindings PySide6 pour une réactivité immédiate.",
    donnees: "Schéma relationnel 3NF sous SQLite avec registre des accès RGPD.",
    algo: "Calcul matriciel des délais de caducité et alertes proactives colorimétriques.",
    features: [
      "Pipeline clinique Kanban en 5 stades avec transition automatisée selon l'avancement du dossier",
      "Contrôle dynamique des péremptions d'examens médicaux avec alertes visuelles",
      "Évaluation psychosociale avec calcul du score SMPG sur 100 points",
      "Studio de courriers médicaux et convocations avec export PDF"
    ],
    videos: [
      {
        url: "assets/previews/iknos.mp4",
        focus: "Progression automatisée sur le Kanban 5 stades, alertes de péremption et compilation PDF."
      }
    ],
    screenshots: [
      {
        url: "assets/images/iknos_kanban.png",
        caption: "Pipeline Kanban de coordination pré-greffe"
      },
      {
        url: "assets/images/iknos_smpg.png",
        caption: "Calculateur d'évaluation psychosociale SMPG"
      }
    ],
    roadmap: []
  },
  {
    id: "delphi",
    title: "DELPHI V5.6",
    category: "Tkinter",
    badge: "Desktop / Décisionnel & Épidémiologie Greffe",
    hospital: "Déploiement en milieu hospitalier",
    description: "Moteur de réconciliation et plateforme d'analyse épidémiologique pour les données du registre national CRISTAL avec reporting Excel/PDF automatisé.",
    enjeu: "Nettoyer automatiquement les erreurs d'identités dans les fichiers nationaux et transformer la donnée brute en graphiques exploitables.",
    tags: ["Python", "Tkinter", "Pandas", "OpenPyXL", "Matplotlib", "CRISTAL"],
    type: "desktop",
    download_url: "#",
    moteur: "Moteur vectoriel Python Pandas optimisé pour de grands volumes.",
    donnees: "Imports multi-sources (CSV, XLSX, SQL) avec isolation d'intégrité.",
    algo: "Réconciliation floue NEFG et dédoublonnage phonétique des noms et dates de naissance.",
    features: [
      "Moteur d'analyse bicéphale : réconciliation Liste d'attente et Cohorte des greffés",
      "Dédoublonnage phonétique multi-critères",
      "Analyses des délais d'attente, fardeau de la dialyse et survie",
      "Rapports multipages PDF et classeurs Excel avec graphiques natifs OpenPyXL"
    ],
    videos: [
      {
        url: "assets/previews/delphi.mp4",
        focus: "Rapprochement flou d'identités en temps réel et génération de classeurs Excel avec graphiques natifs."
      }
    ],
    screenshots: [
      {
        url: "assets/images/delphi_dashboard.png",
        caption: "Tableau de bord interactif Tkinter & Matplotlib"
      },
      {
        url: "assets/images/delphi_excel.png",
        caption: "Export Excel automatisé avec graphiques natifs OpenPyXL"
      }
    ],
    roadmap: []
  },
  {
    id: "coachmaster",
    title: "Coachmaster V6.0",
    category: "HTML",
    badge: "Web App PWA / Sport & Pédagogie",
    hospital: false,
    description: "Application web progressive pour éducateurs de football : générateur de séances 90 min, tableau tactique interactif, rotations et suivi d'assiduité hors-ligne.",
    enjeu: "Offrir aux éducateurs bénévoles un assistant utilisable directement sur le terrain sans connexion internet.",
    tags: ["HTML5", "JavaScript", "IndexedDB", "Dexie.js", "PWA", "Sport Tech"],
    type: "web_standalone",
    download_url: "apps/coachmaster/index.html",
    moteur: "Single Page Application JavaScript moderne avec Service Worker hors-ligne.",
    donnees: "Stockage client local IndexedDB via Dexie.js sans serveur requis.",
    algo: "Générateur de séances articulé sur les référentiels techniques et tableau tactique Canvas 2D.",
    features: [
      "Architecture PWA 100% hors-ligne avec base locale IndexedDB",
      "Générateur de séances structurées de 90 minutes",
      "Double tableau tactique Canvas interactif : création statique et tableau animé",
      "Chronomètre d'entraînement avec alerte haptique et sifflet multi-tons"
    ],
    videos: [
      {
        url: "assets/previews/coachmaster.mp4",
        focus: "Dessin vectoriel tactile en direct sur le terrain et chronomètre d'entraînement."
      }
    ],
    screenshots: [
      {
        url: "assets/images/coachmaster_cover.png",
        caption: "Interface d'entraînement et tableau tactique Canvas"
      }
    ],
    roadmap: []
  },
  {
    id: "optitime",
    title: "OptiTime V13.6",
    category: "Flet",
    badge: "Web App & UI / Flet & Gamification",
    hospital: false,
    description: "Assistant de gestion du temps gamifié intégrant un compagnon virtuel (Optigotchi), un suivi d'activité et des micro-pauses ergonomiques.",
    enjeu: "Transformer la prévention de la fatigue devant écran en habitude positive par le jeu.",
    tags: ["Python", "Flet", "Flutter Web", "Gamification", "SQLite"],
    type: "web_standalone",
    download_url: "https://optitime-production.up.railway.app",
    moteur: "Interface réactive Flet (Flutter Web) avec styles animés en CSS/SVG.",
    donnees: "Profils et historiques de sessions conservés sous SQLite.",
    algo: "Moteur Optigotchi avec gain d'XP, trophées et pauses ergonomiques récompensées.",
    features: [
      "Chronomètre de session dynamique avec interface sombre néomorphe",
      "Système Optigotchi : gain d'XP, niveaux et trophées",
      "Catalogue de pauses actives (cohérence cardiaque, ergonomie)",
      "Éditeur d'historique intégré avec graphiques de productivité"
    ],
    videos: [
      {
        url: "assets/previews/optitime.mp4",
        focus: "Onde ECG pulsante, prise de niveau Optigotchi et bascule de thème UI en direct."
      }
    ],
    screenshots: [
      {
        url: "assets/images/optitime_main.png",
        caption: "Chronomètre animé et tableau de bord Optigotchi"
      }
    ],
    roadmap: []
  },
  {
    id: "ephor",
    title: "EPHOR Superviseur",
    category: "CustomTkinter",
    badge: "Desktop / DevOps & Versioning",
    hospital: false,
    description: "Interface graphique de supervision Git et de sauvegarde de code automatisée avec mode fantôme (auto-commit) et rollbacks visuels.",
    enjeu: "Offrir un filet de sécurité automatique permettant de revenir à une version saine en un clic.",
    tags: ["Python", "CustomTkinter", "Git", "DevOps", "Threading"],
    type: "desktop",
    download_url: "#",
    moteur: "Enveloppe CustomTkinter avec threads de surveillance en arrière-plan.",
    donnees: "Historique Git local et dépôts distants chiffrés.",
    algo: "Mode fantôme (Watchdog) et visionneuse de Diff bicolore avant rollback.",
    features: [
      "Moteur Git intégré avec initialisation automatique et .gitignore",
      "Mode Fantôme : surveillance asynchrone des fichiers et snapshot automatique",
      "Visionneuse de Diff avec coloration syntaxique des ajouts et suppressions",
      "Rollback visuel sécurisé pour annuler des développements instables"
    ],
    videos: [
      {
        url: "assets/previews/ephor.mp4",
        focus: "Visionneuse de Diff bicolore, compte à rebours du Mode Fantôme et Rollback Git."
      }
    ],
    screenshots: [
      {
        url: "assets/images/ephor_dark.png",
        caption: "Console DevOps sombre avec visualiseur de Diff Git"
      }
    ],
    roadmap: []
  },
  {
    id: "praxis",
    title: "PRAXIS GOLD V108",
    category: "Tkinter",
    badge: "Desktop / Suite eCRF & Greffe Rénale",
    hospital: "Déploiement en milieu hospitalier",
    description: "Suite clinique bureautique et moteur universel de formulaires pour le suivi longitudinal des transplantés rénaux (eCRF, audit trail et matrice sur 30 ans).",
    enjeu: "Regrouper et harmoniser l'ensemble des données de greffe dans un carrefour clinique unique et traçable.",
    tags: ["Python", "Tkinter", "SQLite", "Santé", "Audit Trail", "eCRF"],
    type: "desktop",
    download_url: "#",
    moteur: "Moteur universel d'eCRF dynamique piloté par schémas JSON.",
    donnees: "Base SQLite locale avec audit trail horodaté et coffre-fort ZIP mensuel.",
    algo: "Contrôle des bornes physiologiques en direct et matrice des jalons sur 30 ans.",
    features: [
      "Moteur eCRF dynamique piloté par JSON (Socle J0 et suivis M3 à Y30)",
      "Contrôle des bornes physiologiques et calculs automatiques (clairance, ischémie)",
      "Console de Pilotage Global et Kanban de production",
      "Audit Trail médico-légal strict traçant chaque champ modifié"
    ],
    videos: [
      {
        url: "assets/previews/borne_bio_praxis.mp4",
        focus: "Contrôle automatique des bornes biologiques"
      },
      {
        url: "assets/previews/douanier_date_praxis.mp4",
        focus: "Contrôle chronologique strict des dates cliniques"
      }
    ],
    screenshots: [
      { url: "assets/images/Dashboard_PRAXIS.png", caption: "Tableau de bord général PRAXIS" },
      { url: "assets/images/Fiche patient_PRAXIS.png", caption: "Consultation du dossier clinique patient et historique des événements" },
      { url: "assets/images/Formulaire Socle_PRAXIS.png", caption: "Formulaire socle d'identification patient" },
      { url: "assets/images/rapport HTML_PRAXIS.png", caption: "Centre de génération des rapports HTML" },
      { url: "assets/images/Vue_Pilotage_PRAXIS.png", caption: "Vue de pilotage et suivi des dossiers" },
      { url: "assets/images/Pilotage global_PRAXIS.png", caption: "Statistiques et indicateurs globaux de conformité" },
      { url: "assets/images/import Backlog_PRAXIS.png", caption: "Importation et traitement par lot depuis Excel vers SQLite" },
      { url: "assets/images/requete_PRAXIS.png", caption: "Module d'extraction et requêtage clinique" },
      { url: "assets/images/Mode admin_PRAXIS.png", caption: "Console d'administration PRAXIS" },
      { url: "assets/images/stats_PRAXIS.png", caption: "Module de statistiques longitudinales" },
      { url: "assets/images/Jalons_PRAXIS.png", caption: "Matrice des jalons cliniques sur 30 ans" }
    ],
    roadmap: []
  },
  {
    id: "taxis",
    title: "TAXIS Studio Médias",
    category: "CustomTkinter",
    badge: "Desktop / Outil Interne & Sécurité",
    hospital: false,
    description: "Application Drag & Drop intégrant un bouclier RGPD (OCR Tesseract) et une analyse Gemini IA pour bloquer toute donnée sensible avant publication.",
    enjeu: "Empêcher toute fuite involontaire de données patient ou client lors de la préparation de captures d'écran.",
    tags: ["Python", "CustomTkinter", "Gemini IA", "OCR Tesseract", "RGPD", "JSON"],
    type: "desktop",
    download_url: "#",
    moteur: "Interface Drag & Drop CustomTkinter et TkinterDnD.",
    donnees: "Double barrière OCR locale + analyse sémantique Gemini IA.",
    algo: "Détection de NIR, IPP, noms, téléphones et IBAN avant export JSON.",
    features: [
      "Interface Drag & Drop rapide pour gérer les médias du portfolio",
      "Bouclier RGPD local par reconnaissance optique Tesseract OCR",
      "Analyse de sécurité sémantique via Gemini IA",
      "Exportation en temps réel de la base JSON du portfolio"
    ],
    videos: [],
    screenshots: [],
    roadmap: []
  }
];