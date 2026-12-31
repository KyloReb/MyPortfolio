export const projectFilters = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web & API', categories: ['web', 'api'] },
  { id: 'desktop', label: 'Desktop', categories: ['desktop'] },
  { id: 'mobile', label: 'Mobile & Games', categories: ['mobile', 'game', 'ar'] },
];

export const projects = [
  {
    id: 'finance-mgmt',
    title: 'Finance Management Console',
    description: 'A lightning-fast, highly secure .NET 10 financial tracker combining a beautiful MudBlazor UI with enterprise-level Google Cloud data integration and automated reporting.',
    image: 'FinanceManagement.png',
    screenshots: ['FinanceManagement.png'],
    github: 'https://github.com/KyloReb/FinanceManagementConsole',
    categories: ['web'],
    featured: true,
    caseStudy: {
      role: 'Developer',
      context: 'Financial tracking needed a fast, secure desktop-style workflow with cloud-backed data and automated reporting.',
      built: 'Built a .NET 10 financial tracker with a MudBlazor UI, enterprise Google Cloud data integration, and automated reporting.',
      outcome: 'A lightning-fast, secure financial management console with cloud-backed reporting.',
    },
    tags: ['C#', '.NET 10', 'MudBlazor', 'Google Cloud', 'Blazor']
  },
  {
    id: 'nlk-ftp-reports',
    title: 'NLK FTP Reports',
    description: 'A Blazor Interactive Server application for browsing, searching, and previewing .txt report files inside password-protected .rar archives. Designed for daily report workflows where archives arrive via FTP/SFTP and are organized by month.',
    image: 'NlkFtpReports.png',
    screenshots: ['NlkFtpReports.png'],
    github: 'https://github.com/KyloReb/NlkFtpReports',
    categories: ['web'],
    featured: true,
    caseStudy: {
      role: 'Developer',
      context: 'Daily report archives arrive via FTP/SFTP as password-protected .rar files organized by month, with hundreds of report entries to browse and search.',
      built: 'Built a Blazor Interactive Server app with a three-panel dashboard, UnRAR archive listing and text preview, tabs and split view, regex find with row highlighting, a file watcher, BIN lookup, and ticket verification workflows backed by SQLite.',
      outcome: 'Lists 900+ archive entries in about 0.14s, keeps previews cached, renders the viewer with a virtualized 160-line window, and supports LAN ticket verification and complaint-sheet export.',
    },
    tags: ['C#', 'Blazor', 'SQLite', 'UnRAR', 'JavaScript']
  },
  {
    id: 'inventory-mgmt',
    title: 'Inventory Management System',
    description: 'A comprehensive Windows Forms application for managing supplies and assets inventory. Provides a complete interface for viewing, editing, searching, and exporting inventory data with user roles, activity logging, and SQL Server connectivity.',
    image: 'inventory-mgmt.webp',
    screenshots: ['inventory-mgmt.webp'],
    github: 'https://github.com/KyloReb/InventorySystem',
    categories: ['desktop'],
    featured: true,
    caseStudy: {
      role: 'Developer',
      context: 'Needed a complete way to manage supplies and assets inventory in one application.',
      built: 'Built a Windows Forms application for viewing, editing, searching, and exporting inventory data with user roles, activity logging, and SQL Server connectivity.',
      outcome: 'Centralized inventory management with role-based access, activity logging, and exportable data.',
    },
    tags: ['C#', '.NET Framework', 'Windows Forms', 'SQL Server', 'Entity Framework']
  },
  {
    id: 'report-generator',
    title: 'Report Generator System',
    description: 'A Windows Forms application for generating and viewing transactional reports. Integrates Crystal Reports for rendering and supports multiple report types such as QR, POS, and ATM with dynamic zoom controls and user session management.',
    image: 'report-generator.webp',
    screenshots: ['report-generator.webp'],
    github: 'https://github.com/KyloReb/ReportGen',
    categories: ['desktop'],
    featured: true,
    caseStudy: {
      role: 'Developer',
      context: 'Transactional reports needed a dedicated way to generate and view multiple report types with controlled access and flexible viewing.',
      built: 'Built a Windows Forms application that integrates Crystal Reports for rendering, supports QR, POS, and ATM report types, and includes dynamic zoom controls and user session management.',
      outcome: 'Generates and displays transactional reports across QR, POS, and ATM report types from one desktop tool.',
    },
    tags: ['C#', '.NET Framework', 'Windows Forms', 'MSSQL', 'Crystal Report']
  },
  {
    id: 'sla-api',
    title: 'SLA Management API',
    description: 'A web API built with ASP.NET Framework 4.7.2 for managing Service Level Agreements. Features user authentication, complete CRUD operations, graphical transaction displays, and customizable SLA parameters.',
    image: 'sla-api.webp',
    screenshots: ['sla-api.webp'],
    categories: ['web', 'api'],
    tags: ['ASP.NET', 'Web API', 'C#', 'MSSQL', 'Entity Framework', 'Chart.js']
  },
  {
    id: 'sla-mgmt',
    title: 'SLA Management System',
    description: 'A web application for managing Service Level Agreements with user authentication, complete CRUD operations, graphical transaction displays, and customizable SLA parameters for comprehensive service agreement management.',
    image: 'sla-mgmt.webp',
    screenshots: ['sla-mgmt.webp'],
    categories: ['web'],
    tags: ['ASP.NET', 'C#', 'MSSQL', 'Entity Framework', 'JavaScript', 'Bootstrap']
  },
  {
    id: 'ictowers',
    title: 'ICTowers',
    description: 'A mobile running-based platform arcade game that merges entertainment with specialized learning in computer technology. The core objective is to boost the player\'s knowledge through an engaging typing experience.',
    image: 'ictowers-trailer-poster.webp',
    screenshots: ['ictowers-gameplay.webp'],
    trailer: {
      label: 'Official gameplay trailer',
      duration: '1:01',
      hasAudio: true,
      poster: 'ictowers-trailer-poster.webp',
      posterFallback: 'ictowers-trailer-poster.jpg',
      sources: {
        desktop: {
          webm: 'ictowers/ictowers-trailer-1080.webm',
          mp4: 'ictowers/ictowers-trailer-1080.mp4',
        },
        mobile: {
          webm: 'ictowers/ictowers-trailer-720.webm',
          mp4: 'ictowers/ictowers-trailer-720.mp4',
        },
      },
      preview: {
        webm: 'ictowers/ictowers-preview-720.webm',
        mp4: 'ictowers/ictowers-preview-720.mp4',
        duration: '0:08',
      },
      backgroundAnimation: {
        webp: 'ictowers-title-loop.webp',
        gif: 'ictowers-title-loop.gif',
      },
      description: 'Gameplay trailer with music and game sound effects.',
    },
    categories: ['mobile', 'game'],
    tags: ['C#', 'Unity', 'Adobe Photoshop']
  },
  {
    id: 'visitor-tracker',
    title: 'UDM Visitor Tracker & Feedback System',
    description: 'A desktop application tailored for Universidad De Manila. Records essential visitor data like name, role, date/time, address, and concerns in a centralized database, with a feedback feature for continuous improvement.',
    image: 'visitor-tracker.webp',
    screenshots: ['visitor-tracker.webp'],
    categories: ['desktop'],
    tags: ['C#', 'Adobe Photoshop', 'Unity']
  },
  {
    id: 'e-pocket',
    title: 'E-Pocket',
    description: 'A secure desktop application for managing online wallets, simplifying financial management with a user-friendly interface and robust features for both individuals and businesses.',
    image: 'e-pocket.webp',
    screenshots: ['e-pocket.webp'],
    categories: ['desktop'],
    tags: ['C#', 'Visual Studio', 'Windows Form', 'MSSQL']
  },
  {
    id: 'space-attack',
    title: 'Space Attack',
    description: 'An Android mobile game featuring a spaceship navigating through meteor storms, integrating a health system and strategic shooting mechanics for an engaging gameplay experience.',
    image: 'space-attack.webp',
    screenshots: ['space-attack.webp'],
    categories: ['mobile', 'game'],
    tags: ['C#', 'Unity', 'Adobe Photoshop']
  },
  {
    id: 'pos-udm',
    title: 'POS for UDM Canteen',
    description: 'A desktop point-of-sale system tailored for the Universidad De Manila Canteen. Organizes sales and payment transactions, rings up items by department, tracks sales, adds taxes, and creates receipts for a hassle-free transaction experience.',
    image: 'pos-udm.webp',
    screenshots: ['pos-udm.webp'],
    categories: ['desktop'],
    tags: ['C#', 'Adobe Photoshop', 'Unity']
  }
];
