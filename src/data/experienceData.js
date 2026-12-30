const BASE_URL = process.env.PUBLIC_URL;

export const experienceData = [
    {
        id: 1,
        company: "Infoserve Inc. (Nationlink)",
        role: "Digital Network Associate",
        date: "Jul 2024 – Present",
        description: "Developing and maintaining business intelligence and CRM web applications using ASP.NET MVC/Core and Web API, integrating interactive dashboards and automated email notifications. Performing NOC duties ensuring 24/7 system uptime for ATM, POS, and EMV networks, and generating daily performance reports for internal analytics.",
        responsibilities: [
            "Developed and maintained BI and CRM web applications using ASP.NET MVC/Core and Web API, with interactive dashboards and automated email notifications.",
            "Performed NOC duties ensuring 24/7 uptime for ATM, POS, and EMV networks, and generated and published daily performance reports for internal analytics."
        ],
        projectHighlights: [
            {
                project: "NLK FTP Reports",
                tech: "Blazor Server · C# · SQLite",
                text: "Searches 19,000+ line financial transaction reports inside encrypted archives with UI virtualization, caching, IMAP email intake, and Google Sheets export."
            },
            {
                project: "Finance Management Console (FMC)",
                tech: "Blazor · .NET · REST API",
                text: "Centralizes multi-branch financial operations with e-money accounts, payroll processing, wallet management, role-based dashboards, and API-driven email notifications."
            },
            {
                project: "Report Generator (ReportGen)",
                tech: "WinForms · SQL Server · Crystal Reports",
                text: "Three-layer QR, POS, and ATM transaction reporting app with a Push Model pipeline, BCrypt auth with legacy migration, RBAC, structured logging, and NUnit/Moq tests."
            }
        ],
        technologies: ["ASP.NET MVC", ".NET Core", "Web API", "Business Intelligence", "CRM", "NOC"],
        logo: `${BASE_URL}/assets/images/nlkLogo.png`
    },
    {
        id: 2,
        company: "Infoserve Inc. (Nationlink)",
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
