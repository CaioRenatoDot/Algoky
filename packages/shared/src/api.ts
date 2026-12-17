/**
 * Contratos HTTP entre API e frontend. A API produz e o frontend consome
 * estes tipos; mantê-los aqui evita que os dois lados divirjam.
 */
import type { LevelInfo, StreakInfo } from './gamification.ts';
import type { PatternProgress } from './roadmap.ts';
import type { PlanScope, StudyPlan } from './studyPlan.ts';
import type { WeakPattern } from './weakPatterns.ts';
import type {
  ActivityType,
  LocalDate,
  ProblemStatus,
  ReviewCard,
  TemplateLanguage,
} from './types.ts';

export interface User {
  id: number;
  username: string;
  displayName: string;
  timezone: string;
  dailyGoal: number;
  /** Máximo de revisões sugeridas por dia; null = sem limite. */
  reviewLimit: number | null;
  /** Data da entrevista; null = sem plano de estudo. */
  planDate: LocalDate | null;
  planScope: PlanScope;
  planDaysPerWeek: number;
  preferredLanguage: TemplateLanguage;
  leetcodeUsername: string | null;
  createdAt: string;
}

export interface ReviewCardDto extends ReviewCard {
  lastReviewedAt: string | null;
}

export interface ProblemState {
  slug: string;
  status: ProblemStatus;
  notes: string;
  confidence: number | null;
  starred: boolean;
  /** Rascunho de solução escrito na área de trabalho. */
  code: string;
  codeLanguage: TemplateLanguage | null;
  firstSolvedAt: string | null;
  updatedAt: string;
  review: ReviewCardDto | null;
}

export interface DueReview {
  slug: string;
  card: ReviewCardDto;
  notes: string;
  /** Dias de atraso (0 = vence hoje). */
  overdueDays: number;
}

export interface ReviewQueue {
  /** Revisões sugeridas para hoje, das mais urgentes para as menos. */
  reviews: DueReview[];
  /** Revisões vencidas que ficaram fora do limite de hoje. */
  backlog: number;
}

export interface FocusSession {
  minutes: number;
  slug: string | null;
  localDate: LocalDate;
}

export interface HeatmapDay {
  date: LocalDate;
  count: number;
  xp: number;
}

export interface ActivityEntry {
  type: ActivityType;
  slug: string | null;
  xp: number;
  minutes: number;
  detail: string | null;
  createdAt: string;
}

export interface AchievementProgress {
  code: string;
  unlockedAt: string | null;
  current: number;
  target: number;
}

export interface Totals {
  solved: number;
  attempted: number;
  easy: number;
  medium: number;
  hard: number;
  reviews: number;
  focusMinutes: number;
  totalProblems: number;
}

export interface Dashboard {
  today: LocalDate;
  level: LevelInfo;
  streak: StreakInfo;
  dailyGoal: { target: number; done: number; focusMinutes: number };
  totals: Totals;
  byPattern: PatternProgress[];
  /** Padrões mais esquecidos nas revisões recentes, do pior para o melhor. */
  weakPatterns: WeakPattern[];
  heatmap: HeatmapDay[];
  /** Plano de estudo de hoje, se houver data definida. */
  plan: StudyPlan | null;
  /** Revisões sugeridas para hoje, já com o limite diário aplicado. */
  reviewsDue: number;
  /** Revisões vencidas que ficaram fora do limite de hoje. */
  reviewsBacklog: number;
  suggestion: string | null;
  recent: ActivityEntry[];
  achievements: AchievementProgress[];
}

/** Envelope devolvido por toda mutação de estudo. */
export interface MutationResponse<T> {
  data: T;
  xpGained: number;
  newAchievements: string[];
  level: LevelInfo;
  streak: StreakInfo;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}

/** Resultado de marcar como resolvidos os problemas trazidos do LeetCode. */
export interface LeetCodeImportResult {
  /** Passaram a contar como resolvidos agora. */
  imported: string[];
  /** Já estavam resolvidos; nada mudou. */
  alreadySolved: string[];
  /** Não existem no catálogo. */
  unknown: string[];
  /** Revisões agendadas, espalhadas a partir de amanhã. */
  reviewsScheduled: number;
}

/** Soluções aceitas mais recentes do perfil público no LeetCode. */
export interface LeetCodeRecent {
  username: string;
  /** As que estão no catálogo, da mais recente para a mais antiga. */
  slugs: string[];
  /** Quantas eram de problemas fora do catálogo. */
  outsideCatalog: number;
}
