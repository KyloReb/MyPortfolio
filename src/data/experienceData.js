const BASE_URL = process.env.PUBLIC_URL;

export const experienceData = [
    {
        id: 1,
        company: "Nationlink",
        role: "Digital Network Associate",
        date: "Jul 2024 – Present",
        description: "Builds and maintains production BI and CRM web applications with ASP.NET MVC/Core and Web API, delivers interactive dashboards and automated notifications, and supports 24/7 ATM, POS, and EMV network operations with daily performance reporting.",
        responsibilities: [
            "Build and maintain BI/CRM web applications with ASP.NET MVC/Core and Web API — role-based workflows, interactive dashboards, and automated email notifications for daily operations.",
            "Support 24/7 NOC monitoring for ATM, POS, and EMV networks and publish daily performance reports that keep internal teams aligned on uptime and transaction health."
        ],
        projectHighlights: [
            {
                project: "NLK FTP Reports",
                projectId: "nlk-ftp-reports",
                tech: "Blazor Server · C# · SQLite",
                text: "Indexes 19K+ line financial reports and lists 900+ encrypted archive entries in ~0.14s with cached previews, a virtualized 160-line viewer, IMAP intake, and Google Sheets export."
            },
            {
                project: "Finance Management Console (FMC)",
                projectId: "finance-mgmt",
                tech: "Blazor · .NET · REST API",
                text: "Centralizes multi-branch financial operations with e-money accounts, payroll processing, wallet management, role-based dashboards, and API-driven email notifications."
            },
            {
                project: "Report Generator (ReportGen)",
                projectId: "report-generator",
                tech: "WinForms · SQL Server · Crystal Reports",
                text: "Powers QR, POS, and ATM reporting through a three-layer Push Model pipeline with RBAC, BCrypt auth migration, structured logging, and NUnit/Moq-tested components."
            }
        ],
        technologies: ["ASP.NET MVC", ".NET Core", "Web API", "Business Intelligence", "CRM", "NOC"],
        logo: `${BASE_URL}/assets/images/nlkLogo.png`
    },
    {
        id: 2,
        company: "Nationlink",
        role: "IT Intern",
        date: "Feb 2024 – Jun 2024",
        description: "Developed a prototype for the company's POS device, crafted 3D models, and designed ATM cards.",
        technologies: ["POS Development", "3D Modeling", "Hardware Prototyping"],
        logo: `${BASE_URL}/assets/images/nlkLogo.png`
    },
    {
        id: 3,
        company: "Manila City Hall - Public Employment Service Office",
        role: "Local Government Unit Representative",
        date: "Aug 2023 – Sept 2023",
        description: "Distributed SAP benefits to senior citizens in the designated Barangay, maintained order during distribution, and audited documentation to ensure accurate allowance distribution.",
        technologies: ["Public Administration", "Auditing", "Community Service"],
        logo: `${BASE_URL}/assets/images/CityManilaLogo.png`
    },
    {
        id: 4,
        company: "Manila City Hall - City Council",
        role: "City Hall Staff",
        date: "Jun 2022 – Jul 2022",
        description: "Assisted individuals in acquiring medication and cash assistance, compiled visitor information, and guided them through completing forms and securing notary services.",
        technologies: ["Public Assistance", "Client Relations", "Documentation"],
        logo: `${BASE_URL}/assets/images/CityManilaLogo.png`
    },
    {
        id: 5,
        company: "Manila City Hall - Office of the Mayor",
        role: "City Hall Staff",
        date: "Nov 2021 – Dec 2021",
        description: "Coordinated giveaway logistics, distributed Social Amelioration Program (SAP) benefits, and assisted senior citizens with document organization for SAP eligibility.",
        technologies: ["Logistics", "Event Coordination", "Public Service"],
        logo: `${BASE_URL}/assets/images/CityManilaLogo.png`
    },
    {
        id: 6,
        company: "Universidad De Manila - Guidance Counselor’s Office",
        role: "Work Immersion",
        date: "Nov 2019 – Feb 2020",
        description: "Resolved technical issues, upgraded systems, installed software, and designed promotional materials to support the Guidance Counselor’s Office.",
        technologies: ["Technical Support", "System Upgrade", "Graphic Design"],
        logo: `${BASE_URL}/assets/images/udmLogo.png`
    },
    {
        id: 7,
        company: "Manila City Hall - Urban Settlements Office",
        role: "Administrative Assistant (GOV)",
        date: "Mar 2019 – Apr 2019",
        description: "Encoded and organized housing-related data systematically for efficient retrieval and management at the Urban Settlements Office.",
        technologies: ["Data Entry", "Data Management", "Clerical Work"],
        logo: `${BASE_URL}/assets/images/CityManilaLogo.png`
    }
];
