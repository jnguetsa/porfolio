import { jsPDF } from 'jspdf';
import type { Language } from '../context/PreferencesContext';
import { PROFILE_STATIC } from '../data/portfolio';

/**
 * Normalize Unicode punctuation/ligatures not supported by jsPDF's built-in
 * Helvetica (WinAnsi) font so French and English text render cleanly.
 */
function clean(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00B7/g, '·')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE');
}

/**
 * Render the portrait image onto a high-DPI offscreen canvas with rounded
 * corners, top-weighted face framing, and a crisp teal border matching the CV.
 */
async function buildRoundedPortraitDataUrl(src: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 320;
        const radius = 34;
        const border = 9;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        // Dark navy canvas background matching the PDF header behind corners
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, size, size);

        // Teal rounded border frame
        const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        };

        drawRoundedRect(0, 0, size, size, radius);
        ctx.fillStyle = '#14B8A6';
        ctx.fill();

        // Inner clipped portrait (object-cover with ~12% vertical bias for clean headroom)
        ctx.save();
        drawRoundedRect(border, border, size - border * 2, size - border * 2, radius - 5);
        ctx.clip();

        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const inner = size - border * 2;
        const scale = Math.max(inner / iw, inner / ih);
        const drawW = iw * scale;
        const drawH = ih * scale;
        const dx = border + (inner - drawW) / 2;
        const dy = border + (inner - drawH) * 0.12;

        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.restore();

        resolve(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

type CvHeaderIcon = 'location' | 'phone' | 'mail' | 'globe' | 'github' | 'gitlab' | 'linkedin';

/**
 * Rasterize crisp Lucide contact icons and brand social logos onto a transparent
 * high-DPI canvas for clean embedding in the PDF header band.
 */
function renderHeaderIconDataUrl(icon: CvHeaderIcon): string | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') {
    return null;
  }

  try {
    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.scale(size / 24, size / 24);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2;

    if (icon === 'location') {
      ctx.strokeStyle = '#2DD4BF';
      ctx.stroke(new Path2D('M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z'));
      ctx.beginPath();
      ctx.arc(12, 10, 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (icon === 'phone') {
      ctx.strokeStyle = '#2DD4BF';
      ctx.stroke(
        new Path2D(
          'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'
        )
      );
    } else if (icon === 'mail') {
      ctx.strokeStyle = '#2DD4BF';
      ctx.beginPath();
      ctx.roundRect(2, 4, 20, 16, 2);
      ctx.stroke();
      ctx.stroke(new Path2D('m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'));
    } else if (icon === 'globe') {
      ctx.strokeStyle = '#2DD4BF';
      ctx.beginPath();
      ctx.arc(12, 12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.stroke(new Path2D('M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20'));
      ctx.stroke(new Path2D('M2 12h20'));
    } else if (icon === 'github') {
      ctx.fillStyle = '#F1F5F9';
      ctx.fill(
        new Path2D(
          'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z'
        ),
        'evenodd'
      );
    } else if (icon === 'gitlab') {
      ctx.fillStyle = '#E24329';
      ctx.fill(
        new Path2D(
          'm21.4 13.5-1.1-3.3-2.1-6.5a.4.4 0 0 0-.8 0l-2.1 6.5H8.7L6.6 3.7a.4.4 0 0 0-.8 0l-2.1 6.5-1.1 3.3a.8.8 0 0 0 .3.9L12 21l9.1-6.6a.8.8 0 0 0 .3-.9Z'
        )
      );
      ctx.fillStyle = '#FC6D26';
      ctx.fill(new Path2D('M12 21 15.3 10.2H8.7L12 21Z'));
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#FCA326';
      ctx.fill(new Path2D('M12 21 8.7 10.2H3.7L12 21Z'));
      ctx.fill(new Path2D('M12 21l3.3-10.8h5L12 21Z'));
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#38BDF8';
      ctx.fill(
        new Path2D(
          'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75ZM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68Zm1.39 9.94v-8.37H5.5v8.37h2.77Z'
        )
      );
    }

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

interface CvCopy {
  subtitle: string;
  location: string;
  availability: string;
  sections: {
    profile: string;
    experience: string;
    projects: string;
    education: string;
    skills: string;
    events: string;
    languages: string;
  };
  profileText: string;
  experiences: {
    role: string;
    period: string;
    org: string;
    bullets: { lead?: string; text: string }[];
  }[];
  projects: {
    title: string;
    subtitle: string;
    status: string;
    summary: string;
    tags: string[];
  }[];
  educations: {
    degree: string;
    period: string;
    institution: string;
  }[];
  skillGroups: {
    label: string;
    items: string[];
  }[];
  skillFootnote: string;
  events: {
    title: string;
    meta: string;
    description: string;
    linkText?: string;
    linkUrl?: string;
  }[];
  languages: { name: string; level: string }[];
  fileName: string;
}

function getCvCopy(lang: Language): CvCopy {
  if (lang === 'en') {
    return {
      subtitle: 'Full-Stack Developer · CS & Information Systems Engineering Student (ING4)',
      location: 'Yaoundé, Cameroon',
      availability: 'Technical internship: Early May – Late August (3 to 4 months)',
      sections: {
        profile: 'PROFILE',
        experience: 'EXPERIENCE',
        projects: 'SELECTED PROJECTS',
        education: 'EDUCATION',
        skills: 'SKILLS',
        events: 'EVENTS',
        languages: 'LANGUAGES',
      },
      profileText:
        'Computer Science & Information Systems engineering student (ING4) holding a Bachelor’s degree in Software Engineering. Full-Stack developer focused on Backend, databases, API design (Swagger/OpenAPI), and AI architectures (NestJS, Angular, PostgreSQL/pgvector), with strong interest in DevOps (Docker, CI/CD, Git). Seeking a 3-to-4-month technical internship from early May to late August.',
      experiences: [
        {
          role: 'Technical Coordinator & Mentor (Intern)',
          period: 'May – Aug. 2025',
          org: "Fondation Jean Félicien Gacha – Think Tank Foud'jem · Bangangté",
          bullets: [
            {
              lead: 'Technical leadership:',
              text: 'coordinated a multidisciplinary mechatronics team, managed Git code versioning, and optimized embedded algorithms for robotic devices.',
            },
            {
              lead: 'Training & pedagogy:',
              text: 'designed and led introductory workshops on algorithms and programming (Scratch) for over 250 participants.',
            },
          ],
        },
        {
          role: 'Post-Construction Cleaning & Hygiene Technician',
          period: 'Jul. 2024 – Apr. 2025',
          org: 'Professional Cleaning & Sanitation Companies (3D) · Douala',
          bullets: [
            {
              lead: 'Field operations:',
              text: 'post-construction cleaning, site handover preparation, leather and fabric furniture care, disinfection, and pest control alongside internship search and technical self-study.',
            },
          ],
        },
      ],
      projects: [
        {
          title: 'CarnetRouge',
          subtitle: 'multi-campus academic management',
          status: 'Deployment upcoming',
          summary:
            'Attendance tracking platform featuring role-based access control (RBAC), an offline-first PWA sign-in module, and brute-force protection.',
          tags: ['Spring Boot', 'Thymeleaf', 'Tailwind CSS', 'PWA', 'RBAC'],
        },
        {
          title: 'RAG & AI Chatbot App',
          subtitle: 'enterprise documents',
          status: 'Deployment upcoming',
          summary:
            'NestJS backend with semantic vector search (pgvector) and Swagger/OpenAPI docs, Angular admin dashboard, and React Native mobile app.',
          tags: ['NestJS', 'Swagger / OpenAPI', 'pgvector', 'Angular', 'React Native'],
        },
        {
          title: 'PuoLo',
          subtitle: 'solo project · on hold',
          status: 'Paused',
          summary:
            'Complete UML modeling and relational database architecture for a services and real estate intermediation platform (design phase completed).',
          tags: ['UML', 'Database Design', 'PostgreSQL', 'Clean Architecture'],
        },
      ],
      educations: [
        {
          degree: 'Engineering Degree in Computer Science & IS (ING4)',
          period: 'Sept. 2025 – Present',
          institution: 'Institut Saint Jean Ingénieur, Yaoundé',
        },
        {
          degree: 'Bachelor’s Degree in Software Engineering & IS',
          period: 'Oct. 2021 – Jul. 2024',
          institution: 'Université Adventiste Cosendai, Nanga-Eboko',
        },
      ],
      skillGroups: [
        {
          label: 'BACKEND & API',
          items: ['NestJS', 'Node.js', 'Swagger / OpenAPI', 'Python', 'Django', 'Spring Boot*'],
        },
        {
          label: 'FRONTEND & MOBILE',
          items: ['Angular', 'Tailwind CSS', 'Thymeleaf', 'PWA', 'React', 'Next.js', 'React Native'],
        },
        {
          label: 'DATABASES & AI',
          items: ['PostgreSQL', 'pgvector', 'RAG', 'MySQL', 'MongoDB', 'UML'],
        },
        {
          label: 'DEVOPS & VERSIONING',
          items: ['Git / Git Flow', 'GitHub', 'GitLab', 'Docker', 'GitLab CI', 'GitHub Actions', 'Linux (CLI)'],
        },
        {
          label: 'ARCHITECTURE & SECURITY',
          items: ['REST APIs', 'Clean Architecture', 'Algorithms', 'RBAC'],
        },
      ],
      skillFootnote: '* advancing mastery',
      events: [
        {
          title: 'NASA Space Apps Hackathon',
          meta: 'November 14–15, 2026',
          description: 'Team-built web application deployed live:',
          linkText: 'the-last-light-web.vercel.app',
          linkUrl: 'https://the-last-light-web.vercel.app',
        },
        {
          title: 'COM.S.A.S Hackathon',
          meta: 'June 2025 · ENSPY, Yaoundé',
          description: 'Project pitch during the inter-school COMSAS competition.',
        },
      ],
      languages: [
        { name: 'French', level: 'Fluent' },
        { name: 'English', level: 'A1 (Beginner)' },
      ],
      fileName: 'CV_Junior_Noumedem_Nguetsa_EN.pdf',
    };
  }

  return {
    subtitle: 'Développeur Full-Stack · Élève ingénieur Informatique & SI (ING4)',
    location: 'Yaoundé, Cameroun',
    availability: 'Stage technique : Début mai – Fin août (3 à 4 mois)',
    sections: {
      profile: 'PROFIL',
      experience: 'EXPÉRIENCE',
      projects: 'PROJETS REPRÉSENTATIFS',
      education: 'FORMATION',
      skills: 'COMPÉTENCES',
      events: 'ÉVÉNEMENTS',
      languages: 'LANGUES',
    },
    profileText:
      "Élève ingénieur en Informatique & Systèmes d'Information (ING4) et titulaire d'une Licence en Génie Logiciel. Développeur Full-Stack axé Backend, bases de données, APIs Swagger/OpenAPI et architectures IA (NestJS, Angular, PostgreSQL/pgvector), avec une appétence marquée pour le DevOps (Docker, CI/CD, Git). À la recherche d'un stage technique de 3 à 4 mois (début mai – fin août).",
    experiences: [
      {
        role: 'Coordinateur Technique & Encadrant (Stagiaire)',
        period: 'Mai – Août 2025',
        org: "Fondation Jean Félicien Gacha – Think Tank Foud'jem · Bangangté",
        bullets: [
          {
            lead: 'Encadrement technique :',
            text: "coordination d'une équipe pluridisciplinaire (mécatronique), gestion du versioning du code avec Git et optimisation des algorithmes embarqués pour dispositifs robotiques.",
          },
          {
            lead: 'Formation & pédagogie :',
            text: "conception et animation d'ateliers d'initiation à l'algorithmique et à la programmation (Scratch) pour plus de 250 participants.",
          },
        ],
      },
      {
        role: 'Agent polyvalent — Fin de chantier & Hygiène',
        period: 'Juil. 2024 – Avr. 2025',
        org: 'Entreprises de nettoyage professionnel & hygiène (3D) · Douala',
        bullets: [
          {
            lead: 'Interventions terrain :',
            text: "nettoyage de fin de chantier, entretien de mobilier en cuir et tissus, désinfection et dératisation, menés en parallèle de ma recherche de stage et de ma veille technique.",
          },
        ],
      },
    ],
    projects: [
      {
        title: 'CarnetRouge',
        subtitle: 'gestion académique multi-établissements',
        status: 'Déploiement prévu',
        summary:
          "Plateforme de suivi d'assiduité intégrant la gestion des rôles (RBAC), un module d'émargement PWA hors-ligne et la protection contre le brute-force.",
        tags: ['Spring Boot', 'Thymeleaf', 'Tailwind CSS', 'PWA', 'RBAC'],
      },
      {
        title: 'Application RAG & Chatbot IA',
        subtitle: 'sur documents',
        status: 'Déploiement prévu',
        summary:
          "Backend NestJS avec recherche vectorielle (pgvector) et spécification Swagger/OpenAPI, dashboard d'administration Angular et application mobile React Native.",
        tags: ['NestJS', 'Swagger / OpenAPI', 'pgvector', 'Angular', 'React Native'],
      },
      {
        title: 'PuoLo',
        subtitle: 'projet solo · en pause',
        status: 'En pause',
        summary:
          "Modélisation UML et architecture de base de données d'une plateforme d'intermédiation de services et d'immobilier (phase de conception posée).",
        tags: ['UML', 'Architecture BDD', 'PostgreSQL', 'Clean Architecture'],
      },
    ],
    educations: [
      {
        degree: "Diplôme d'Ingénieur en Informatique et SI (ING4)",
        period: 'Sept. 2025 – En cours',
        institution: 'Institut Saint Jean Ingénieur, Yaoundé',
      },
      {
        degree: "Licence en Génie Logiciel et Systèmes d'Information",
        period: 'Oct. 2021 – Juil. 2024',
        institution: 'Université Adventiste Cosendai, Nanga-Eboko',
      },
    ],
    skillGroups: [
      {
        label: 'BACKEND & API',
        items: ['NestJS', 'Node.js', 'Swagger / OpenAPI', 'Python', 'Django', 'Spring Boot*'],
      },
      {
        label: 'FRONTEND & MOBILE',
        items: ['Angular', 'Tailwind CSS', 'Thymeleaf', 'PWA', 'React', 'Next.js', 'React Native'],
      },
      {
        label: 'BASES DE DONNÉES & IA',
        items: ['PostgreSQL', 'pgvector', 'RAG', 'MySQL', 'MongoDB', 'UML'],
      },
      {
        label: 'DEVOPS & VERSIONING',
        items: ['Git / Git Flow', 'GitHub', 'GitLab', 'Docker', 'GitLab CI', 'GitHub Actions', 'Linux (CLI)'],
      },
      {
        label: 'ARCHITECTURE & SÉCURITÉ',
        items: ['APIs REST', 'Clean Architecture', 'Algorithmique', 'RBAC'],
      },
    ],
    skillFootnote: '* en perfectionnement',
    events: [
      {
        title: 'Hackathon NASA Space Apps',
        meta: '14–15 novembre 2026',
        description: 'Application web déployée en équipe :',
        linkText: 'the-last-light-web.vercel.app',
        linkUrl: 'https://the-last-light-web.vercel.app',
      },
      {
        title: 'Hackathon COM.S.A.S',
        meta: 'Juin 2025 · ENSPY, Yaoundé',
        description: 'Pitch de projet lors de la compétition inter-écoles du COMSAS.',
      },
    ],
    languages: [
      { name: 'Français', level: 'Courant' },
      { name: 'Anglais', level: 'A1 (Débutant)' },
    ],
    fileName: 'CV_Junior_Noumedem_Nguetsa_FR.pdf',
  };
}

export async function downloadPortfolioCvPdf(lang: Language): Promise<void> {
  const copy = getCvCopy(lang);
  const portraitDataUrl = await buildRoundedPortraitDataUrl(PROFILE_STATIC.heroImage);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const W = 210;
  const H = 297;

  // Palette directly matching the original CV design
  const navy = [15, 23, 42] as const; // #0F172A
  const teal = [13, 148, 136] as const; // #0D9488
  const tealBright = [45, 212, 191] as const; // #2DD4BF
  const tealPillBg = [230, 247, 245] as const; // soft mint-teal tag fill
  const tealPillText = [15, 118, 110] as const; // #0F766E
  const sidebarBg = [244, 246, 249] as const; // #F4F6F9
  const textDark = [24, 24, 27] as const; // #18181B
  const textBody = [51, 65, 85] as const; // #334155
  const textMuted = [100, 116, 139] as const; // #64748B
  const borderLight = [226, 232, 240] as const; // #E2E8F0

  // =========================================================================
  // 1. HEADER BAND (y = 0 .. 45mm)
  // =========================================================================
  const headerH = 44.5;
  doc.setFillColor(...navy);
  doc.rect(0, 0, W, headerH, 'F');

  // Teal accent rule below header
  doc.setFillColor(...tealBright);
  doc.rect(0, headerH, W, 1.3, 'F');

  // Sidebar background (right column from x = 139mm to 210mm)
  const sidebarX = 139;
  doc.setFillColor(...sidebarBg);
  doc.rect(sidebarX, headerH + 1.3, W - sidebarX, H - (headerH + 1.3), 'F');
  doc.setDrawColor(...borderLight);
  doc.setLineWidth(0.25);
  doc.line(sidebarX, headerH + 1.3, sidebarX, H);

  // Portrait on top-left
  const photoX = 10.5;
  const photoY = 7;
  const photoSize = 30.5;
  if (portraitDataUrl) {
    doc.addImage(portraitDataUrl, 'JPEG', photoX, photoY, photoSize, photoSize);
  } else {
    doc.setDrawColor(...tealBright);
    doc.setLineWidth(0.8);
    doc.roundedRect(photoX, photoY, photoSize, photoSize, 3.5, 3.5, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('JN', photoX + 10.5, photoY + 17);
  }

  // Name, subtitle & availability
  const infoX = 47;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17.5);
  doc.setTextColor(255, 255, 255);
  doc.text('JUNIOR NOUMEDEM NGUETSA', infoX, 13.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.4);
  doc.setTextColor(...tealBright);
  doc.text(clean(copy.subtitle), infoX, 19);

  // Availability highlight badge inside header
  const availText = clean(copy.availability);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  const availW = doc.getTextWidth(availText) + 5;
  doc.setFillColor(20, 44, 66);
  doc.setDrawColor(...teal);
  doc.setLineWidth(0.3);
  doc.roundedRect(infoX, 21.2, availW, 5.2, 1.4, 1.4, 'FD');
  doc.setTextColor(204, 251, 241);
  doc.text(availText, infoX + 2.5, 24.7);

  // Contact grid (3 rows x 2 columns) with crisp aligned vector icons
  const col1X = infoX;
  const col2X = 123;
  const headerIconSize = 3.1;

  const drawHeaderDot = (x: number, y: number, color: readonly [number, number, number] = tealBright) => {
    doc.setFillColor(...color);
    doc.circle(x + 1.5, y - 1, 0.9, 'F');
  };

  const drawHeaderItem = (
    icon: CvHeaderIcon,
    x: number,
    y: number,
    label: string,
    options?: {
      url?: string;
      textColor?: readonly [number, number, number];
      fallbackColor?: readonly [number, number, number];
    }
  ): number => {
    const iconData = renderHeaderIconDataUrl(icon);
    const iconY = y - 2.55;
    if (iconData) {
      doc.addImage(iconData, 'PNG', x, iconY, headerIconSize, headerIconSize);
      if (options?.url) {
        doc.link(x, iconY, headerIconSize, headerIconSize, { url: options.url });
      }
    } else {
      drawHeaderDot(x, y, options?.fallbackColor ?? tealBright);
    }

    const textX = x + headerIconSize + 1.1;
    const textColor = options?.textColor ?? ([226, 232, 240] as const);
    doc.setTextColor(...textColor);
    const textClean = clean(label);
    if (options?.url) {
      doc.textWithLink(textClean, textX, y, { url: options.url });
    } else {
      doc.text(textClean, textX, y);
    }
    return textX + doc.getTextWidth(textClean);
  };

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);

  // Row 1: Location | Phones
  drawHeaderItem('location', col1X, 31, copy.location);
  drawHeaderItem('phone', col2X, 31, '(+237) 680 738 475 / 657 152 687', {
    url: `tel:${PROFILE_STATIC.phones[0].replace(/[^+\d]/g, '')}`,
  });

  // Row 2: Email | Portfolio URL (clickable)
  drawHeaderItem('mail', col1X, 35.8, PROFILE_STATIC.email, {
    url: `mailto:${PROFILE_STATIC.email}`,
  });
  const portfolioUrl = PROFILE_STATIC.socials.portfolio.replace(/\/$/, '');
  drawHeaderItem('globe', col2X, 35.8, portfolioUrl, {
    url: PROFILE_STATIC.socials.portfolio,
    textColor: [94, 234, 212],
  });

  // Row 3: GitHub & GitLab | LinkedIn (brand icons + clickable links)
  const ghEnd = drawHeaderItem('github', col1X, 40.6, 'github.com/jnguetsa', {
    url: PROFILE_STATIC.socials.github,
    fallbackColor: [241, 245, 249],
  });
  drawHeaderItem('gitlab', ghEnd + 3.6, 40.6, 'gitlab.com/jnior', {
    url: PROFILE_STATIC.socials.gitlab,
    fallbackColor: [252, 109, 38],
  });
  drawHeaderItem('linkedin', col2X, 40.6, 'linkedin.com/in/junior-noumedem-nguetsa-13a339262', {
    url: PROFILE_STATIC.socials.linkedin,
    fallbackColor: [56, 189, 248],
  });

  // =========================================================================
  // HELPER: Section Heading with Navy Circle Badge & Hairline
  // =========================================================================
  const drawSectionHeader = (x: number, yPos: number, width: number, title: string, symbol: string): number => {
    doc.setFillColor(...navy);
    doc.circle(x + 2.6, yPos - 1.2, 2.6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(255, 255, 255);
    const symW = doc.getTextWidth(symbol);
    doc.text(symbol, x + 2.6 - symW / 2, yPos - 0.4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...navy);
    doc.text(clean(title), x + 7.2, yPos);

    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.35);
    doc.line(x, yPos + 2.1, x + width, yPos + 2.1);

    return yPos + 6.4;
  };

  // =========================================================================
  // 2. LEFT MAIN COLUMN (x = 10.5mm, width = 121.5mm)
  // =========================================================================
  const leftX = 10.5;
  const leftW = 121.5;
  let ly = 53;

  // --- PROFIL ---
  ly = drawSectionHeader(leftX, ly, leftW, copy.sections.profile, 'P');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...textBody);
  const profileLines = doc.splitTextToSize(clean(copy.profileText), leftW) as string[];
  for (const line of profileLines) {
    doc.text(line, leftX, ly);
    ly += 3.85;
  }
  ly += 4.5;

  // --- EXPÉRIENCE ---
  ly = drawSectionHeader(leftX, ly, leftW, copy.sections.experience, 'E');
  const expTimelineX = leftX + 1.4;
  const expContentX = leftX + 6;
  const expContentW = leftW - 6;

  const expStartY = ly;
  const expDotYs: number[] = [];

  for (let i = 0; i < copy.experiences.length; i += 1) {
    const exp = copy.experiences[i];
    expDotYs.push(ly - 1.1);

    // Role + period
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...textDark);
    doc.text(clean(exp.role), expContentX, ly);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...textMuted);
    const periodClean = clean(exp.period);
    doc.text(periodClean, leftX + leftW - doc.getTextWidth(periodClean), ly);
    ly += 3.9;

    // Organization in teal
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...teal);
    doc.text(clean(exp.org), expContentX, ly);
    ly += 4.1;

    // Bullets with bold lead-in
    for (const b of exp.bullets) {
      const fullLine = b.lead ? `${b.lead} ${b.text}` : b.text;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      const wrapped = doc.splitTextToSize(clean(fullLine), expContentW) as string[];
      for (let lineIdx = 0; lineIdx < wrapped.length; lineIdx += 1) {
        const line = wrapped[lineIdx];
        if (lineIdx === 0 && b.lead) {
          const leadClean = clean(b.lead);
          const rest = line.startsWith(leadClean) ? line.slice(leadClean.length) : '';
          if (rest) {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(...textDark);
            doc.text(leadClean, expContentX, ly);
            const lw = doc.getTextWidth(leadClean);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(...textBody);
            doc.text(rest, expContentX + lw, ly);
          } else {
            doc.setTextColor(...textBody);
            doc.text(line, expContentX, ly);
          }
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(...textBody);
          doc.text(line, expContentX, ly);
        }
        ly += 3.65;
      }
      ly += 0.8;
    }

    if (i < copy.experiences.length - 1) {
      ly += 2.2;
    }
  }

  // Draw experience timeline rail & teal square markers
  if (expDotYs.length > 0) {
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.45);
    doc.line(expTimelineX, expStartY - 1, expTimelineX, ly - 2.5);
    doc.setFillColor(...teal);
    for (const dy of expDotYs) {
      doc.roundedRect(expTimelineX - 1.15, dy - 1.15, 2.3, 2.3, 0.4, 0.4, 'F');
    }
  }

  ly += 4.5;

  // --- PROJETS REPRÉSENTATIFS ---
  ly = drawSectionHeader(leftX, ly, leftW, copy.sections.projects, '</>');

  for (const project of copy.projects) {
    const cardPadX = 3.2;
    const cardPadTop = 3.4;
    const innerW = leftW - cardPadX * 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const summaryLines = doc.splitTextToSize(clean(project.summary), innerW) as string[];

    // Compute card height dynamically so tags never clip
    const cardHeight = cardPadTop + 4.3 + summaryLines.length * 3.55 + 6.6;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.3);
    doc.roundedRect(leftX, ly - 1.2, leftW, cardHeight, 2, 2, 'FD');

    let cy = ly + cardPadTop - 0.2;

    // Title + muted subtitle + right-aligned status
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.7);
    doc.setTextColor(...textDark);
    const titleClean = clean(project.title);
    doc.text(titleClean, leftX + cardPadX, cy);
    const titleW = doc.getTextWidth(titleClean);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...textMuted);
    doc.text(clean(` · ${project.subtitle}`), leftX + cardPadX + titleW, cy);

    doc.setFontSize(7);
    doc.setTextColor(...teal);
    const statusClean = clean(project.status);
    doc.text(statusClean, leftX + leftW - cardPadX - doc.getTextWidth(statusClean), cy);

    cy += 4.1;

    // Summary
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...textBody);
    for (const sLine of summaryLines) {
      doc.text(sLine, leftX + cardPadX, cy);
      cy += 3.55;
    }

    // Soft teal tech pills
    cy += 0.7;
    let tx = leftX + cardPadX;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    for (const tag of project.tags) {
      const tagClean = clean(tag);
      const pillW = doc.getTextWidth(tagClean) + 3.8;
      if (tx + pillW > leftX + leftW - cardPadX) {
        break;
      }
      doc.setFillColor(...tealPillBg);
      doc.roundedRect(tx, cy - 3.1, pillW, 4.3, 1.2, 1.2, 'F');
      doc.setTextColor(...tealPillText);
      doc.text(tagClean, tx + 1.9, cy);
      tx += pillW + 1.6;
    }

    ly += cardHeight + 2.4;
  }

  ly += 3.5;

  // --- FORMATION ---
  ly = drawSectionHeader(leftX, ly, leftW, copy.sections.education, 'F');
  const eduTimelineX = leftX + 1.4;
  const eduContentX = leftX + 6;
  const eduStartY = ly;
  const eduDotYs: number[] = [];

  for (let i = 0; i < copy.educations.length; i += 1) {
    const edu = copy.educations[i];
    eduDotYs.push(ly - 1.1);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(...textDark);
    doc.text(clean(edu.degree), eduContentX, ly);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...textMuted);
    const periodClean = clean(edu.period);
    doc.text(periodClean, leftX + leftW - doc.getTextWidth(periodClean), ly);
    ly += 3.9;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...teal);
    doc.text(clean(edu.institution), eduContentX, ly);
    ly += i < copy.educations.length - 1 ? 5.6 : 3;
  }

  if (eduDotYs.length > 0) {
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.45);
    doc.line(eduTimelineX, eduStartY - 1, eduTimelineX, ly - 1.5);
    doc.setFillColor(...teal);
    for (const dy of eduDotYs) {
      doc.roundedRect(eduTimelineX - 1.15, dy - 1.15, 2.3, 2.3, 0.4, 0.4, 'F');
    }
  }

  // =========================================================================
  // 3. RIGHT SIDEBAR (x = 144.5mm, width = 55.5mm)
  // =========================================================================
  const rightX = 144.5;
  const rightW = 55.5;
  let ry = 53;

  // --- COMPÉTENCES ---
  ry = drawSectionHeader(rightX, ry, rightW, copy.sections.skills, 'C');

  for (const group of copy.skillGroups) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...textMuted);
    doc.text(clean(group.label), rightX, ry);
    ry += 4.3;

    let px = rightX;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    for (const item of group.items) {
      const itemClean = clean(item);
      const pillW = doc.getTextWidth(itemClean) + 4.2;
      if (px + pillW > rightX + rightW && px > rightX) {
        px = rightX;
        ry += 5.4;
      }
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.25);
      doc.roundedRect(px, ry - 3.3, pillW, 4.5, 1.3, 1.3, 'FD');
      doc.setTextColor(...textDark);
      doc.text(itemClean, px + 2.1, ry);
      px += pillW + 1.5;
    }
    ry += 6.2;
  }

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7);
  doc.setTextColor(...textMuted);
  doc.text(clean(copy.skillFootnote), rightX, ry - 1.5);
  ry += 5.5;

  // --- ÉVÉNEMENTS ---
  ry = drawSectionHeader(rightX, ry, rightW, copy.sections.events, 'H');

  for (const ev of copy.events) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...textDark);
    doc.text(clean(ev.title), rightX, ry);
    ry += 3.6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...textMuted);
    doc.text(clean(ev.meta), rightX, ry);
    ry += 3.6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...textBody);
    const descLines = doc.splitTextToSize(clean(ev.description), rightW) as string[];
    for (const dLine of descLines) {
      doc.text(dLine, rightX, ry);
      ry += 3.5;
    }

    if (ev.linkText && ev.linkUrl) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(...teal);
      doc.textWithLink(clean(ev.linkText), rightX, ry, { url: ev.linkUrl });
      const lw = doc.getTextWidth(clean(ev.linkText));
      doc.setDrawColor(...teal);
      doc.setLineWidth(0.2);
      doc.line(rightX, ry + 0.5, rightX + lw, ry + 0.5);
      ry += 4.2;
    }

    ry += 2.6;
  }

  ry += 3;

  // --- LANGUES ---
  ry = drawSectionHeader(rightX, ry, rightW, copy.sections.languages, 'L');

  for (const spoken of copy.languages) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...textDark);
    doc.text(clean(spoken.name), rightX, ry);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...textMuted);
    const levelClean = clean(spoken.level);
    doc.text(levelClean, rightX + rightW - doc.getTextWidth(levelClean), ry);
    ry += 4.8;
  }

  doc.save(copy.fileName);
}
