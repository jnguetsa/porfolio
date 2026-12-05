/* Plain data for the 3D section: kept apart from the scene so three.js can be lazy-loaded. */
import type { Language } from '../../context/PreferencesContext';

export type ArchitectureNodeId =
  | 'api-gateway'
  | 'rag-engine'
  | 'postgres-pgvector'
  | 'frontend-clients'
  | 'devops-cicd';

export type CameraPresetId = 'global' | 'backend-rag' | 'microservices';

export interface ArchitectureNodeInfo {
  id: ArchitectureNodeId;
  index: string;
  title: string;
  subtitle: string;
  stack: string[];
  description: string;
  accentHex: string;
}

export const ARCHITECTURE_NODES: ArchitectureNodeInfo[] = [
  {
    id: 'api-gateway',
    index: '01',
    title: 'Core API & Microservices',
    subtitle: 'NestJS · Spring Boot · RBAC',
    stack: ['NestJS', 'Spring Boot', 'APIs REST', 'Clean Architecture', 'RBAC'],
    description:
      'Point d’entrée central orchestrant les microservices découplés, la validation des contrats REST et le contrôle d’accès basé sur les rôles.',
    accentHex: '#3B82F6',
  },
  {
    id: 'rag-engine',
    index: '02',
    title: 'Moteur RAG & Embeddings',
    subtitle: 'Ingestion documentaire & Contexte IA',
    stack: ['Pipelines RAG', 'Python', 'NestJS', 'Modélisation UML'],
    description:
      'Découpage sémantique des documents, génération de vecteurs d’embeddings et orchestration des requêtes augmentées par récupération.',
    accentHex: '#60A5FA',
  },
  {
    id: 'postgres-pgvector',
    index: '03',
    title: 'PostgreSQL & pgvector',
    subtitle: 'Stockage relationnel & Index vectoriel',
    stack: ['PostgreSQL', 'pgvector', 'MySQL', 'MongoDB'],
    description:
      'Persistance transactionnelle couplée à la recherche par similarité cosinus sur vecteurs haute dimension directement en base.',
    accentHex: '#38BDF8',
  },
  {
    id: 'frontend-clients',
    index: '04',
    title: 'Clients Web, PWA & Mobile',
    subtitle: 'Angular · React Native · Offline',
    stack: ['Angular', 'React & Next.js', 'React Native', 'Tailwind CSS', 'PWA Hors-ligne'],
    description:
      'Dashboards d’administration Angular, émargement PWA résilient hors-ligne et applications mobiles cross-platform React Native.',
    accentHex: '#818CF8',
  },
  {
    id: 'devops-cicd',
    index: '05',
    title: 'Docker & Pipelines CI/CD',
    subtitle: 'Conteneurisation & Déploiement continu',
    stack: ['Docker', 'GitLab CI', 'GitHub Actions', 'Git Flow', 'Linux (CLI)'],
    description:
      'Isolation des services en conteneurs Docker, automatisation des tests et déploiements continus via GitLab CI et GitHub Actions.',
    accentHex: '#34D399',
  },
];

const ARCHITECTURE_NODES_EN: ArchitectureNodeInfo[] = [
  {
    id: 'api-gateway',
    index: '01',
    title: 'Core API & Microservices',
    subtitle: 'NestJS · Spring Boot · RBAC',
    stack: ['NestJS', 'Spring Boot', 'REST APIs', 'Clean Architecture', 'RBAC'],
    description:
      'Central entry point orchestrating decoupled microservices, REST contract validation, and role-based access control.',
    accentHex: '#3B82F6',
  },
  {
    id: 'rag-engine',
    index: '02',
    title: 'RAG Engine & Embeddings',
    subtitle: 'Document Ingestion & AI Context',
    stack: ['RAG Pipelines', 'Python', 'NestJS', 'UML Modeling'],
    description:
      'Semantic document chunking, vector embedding generation, and retrieval-augmented query orchestration.',
    accentHex: '#60A5FA',
  },
  {
    id: 'postgres-pgvector',
    index: '03',
    title: 'PostgreSQL & pgvector',
    subtitle: 'Relational Store & Vector Index',
    stack: ['PostgreSQL', 'pgvector', 'MySQL', 'MongoDB'],
    description:
      'Transactional persistence paired with high-dimensional cosine similarity vector search directly inside PostgreSQL.',
    accentHex: '#38BDF8',
  },
  {
    id: 'frontend-clients',
    index: '04',
    title: 'Web, PWA & Mobile Clients',
    subtitle: 'Angular · React Native · Offline',
    stack: ['Angular', 'React & Next.js', 'React Native', 'Tailwind CSS', 'Offline PWA'],
    description:
      'Angular admin dashboards, offline-resilient PWA attendance sign-in, and React Native cross-platform mobile apps.',
    accentHex: '#818CF8',
  },
  {
    id: 'devops-cicd',
    index: '05',
    title: 'Docker & CI/CD Pipelines',
    subtitle: 'Containerization & Continuous Delivery',
    stack: ['Docker', 'GitLab CI', 'GitHub Actions', 'Git Flow', 'Linux (CLI)'],
    description:
      'Isolated containerized services with automated test suites and continuous delivery via GitLab CI and GitHub Actions.',
    accentHex: '#34D399',
  },
];

export function getArchitectureNodes(lang: Language): ArchitectureNodeInfo[] {
  return lang === 'en' ? ARCHITECTURE_NODES_EN : ARCHITECTURE_NODES;
}
