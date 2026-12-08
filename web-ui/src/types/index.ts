// --- Topics ---
export interface Topic {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  createdAt: string;
  childCount: number;
  cardCount: number;
  newCount?: number;
  dueCount?: number;
  changeRate?: number | null;
  effectiveChangeRate?: number;
  rateSource?: 'card' | 'topic' | 'default';
  inheritedChangeRate?: number;
  inheritedFrom?: string | null;
}

export interface TopicWithChildren extends Topic {
  children: Topic[];
}

export interface TopicTreeNode {
  id: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  card_count: number;
  children: TopicTreeNode[];
}

export interface CreateTopicInput {
  name: string;
  description?: string;
  parentId?: string;
}

export interface UpdateTopicInput {
  name?: string;
  description?: string;
  parentId?: string;
  changeRate?: number | null;
}

// --- Cards ---
export interface Card {
  id: string;
  topicId: string;
  concept: string;
  frontHtml: string;
  backHtml: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NoteFieldDef { key: string; name: string; ord: number }
export interface NoteSibling { id: string; templateName: string | null; clozeNumber: number; suspended: boolean }
export interface CardNoteInfo {
  id: string;
  noteTypeId: string;
  noteTypeName: string;
  noteTypeKind: 'standard' | 'cloze';
  /** The built-in type's key ("occlusion", …); null for the user's own types. */
  noteTypeKey: string | null;
  fields: Record<string, string>;
  fieldDefs: NoteFieldDef[];
  siblings: NoteSibling[];
}

export interface Note {
  id: string;
  noteTypeId: string;
  noteTypeName: string;
  noteTypeKind: 'standard' | 'cloze';
  topicId: string;
  fields: Record<string, string>;
  tags: string[];
  cards: Array<{ id: string; templateName: string | null; clozeNumber: number; suspended: boolean; concept: string }>;
}

export interface NoteType {
  id: string;
  builtinKey: string | null;
  customized: boolean;
  name: string;
  kind: 'standard' | 'cloze';
  css: string;
  fields: NoteFieldDef[];
  templates: Array<{ id: string; ord: number; name: string; frontTemplate: string; backTemplate: string }>;
  noteCount?: number;
}

export interface UpdateNoteInput {
  fields?: Record<string, string>;
  tags?: string[];
  topic_id?: string;
  concept?: string;
}

export interface CardWithState extends Card {
  bloomState: BloomState;
  fsrsState: FsrsState;
  reviews: Review[];
  noteId?: string | null;
  templateId?: string | null;
  clozeNumber?: number;
  suspended?: boolean;
  /** gap | user | anki | unsupported */
  suspendedBy?: string | null;
  note?: CardNoteInfo | null;
  changeRate?: number | null;
  effectiveChangeRate?: number;
  rateSource?: 'card' | 'topic' | 'default';
  inheritedChangeRate?: number;
  inheritedFrom?: string | null;
}

export interface CreateCardInput {
  topic_id: string;
  concept?: string;
  front_html: string;
  back_html: string;
  tags?: string[];
}

export interface UpdateCardInput {
  concept?: string;
  front_html?: string;
  back_html?: string;
  tags?: string[];
  topic_id?: string;
  change_rate?: number | null;
}

// --- Bloom State ---
export interface BloomState {
  cardId: string;
  currentLevel: number;
  highestReached: number;
  progress?: number;
  updatedAt: string;
}

export const BLOOM_LEVELS = [
  'bloom.remember', 'bloom.understand', 'bloom.apply',
  'bloom.analyze', 'bloom.evaluate', 'bloom.create',
] as const;

export const BLOOM_COLORS: Record<number, { bg: string; text: string; labelKey: string }> = {
  0: { bg: '#0d2818', text: '#56d364', labelKey: 'bloom.remember' },
  1: { bg: '#0c2d3e', text: '#58c4dc', labelKey: 'bloom.understand' },
  2: { bg: '#1c1e3a', text: '#8b9cf0', labelKey: 'bloom.apply' },
  3: { bg: '#272450', text: '#b0a4e0', labelKey: 'bloom.analyze' },
  4: { bg: '#3b1a60', text: '#c8b8f0', labelKey: 'bloom.evaluate' },
  5: { bg: '#461860', text: '#d4b8f0', labelKey: 'bloom.create' },
};

// --- FSRS State ---
export interface FsrsState {
  cardId: string;
  stability: number;
  difficulty: number;
  due: string;
  lastReview: string | null;
  reps: number;
  lapses: number;
  state: 0 | 1 | 2 | 3;
}

export const FSRS_STATE_LABELS = ['fsrs.new', 'fsrs.learning', 'fsrs.review', 'fsrs.relearning'] as const;

// --- Reviews ---
export interface Review {
  id: string;
  cardId: string;
  bloomLevel: number;
  rating: number;
  questionText: string;
  answerExpected: string | null;
  userAnswer: string | null;
  modality: "chat" | "web" | "mcq";
  reviewedAt: string;
}

export interface SubmitReviewInput {
  card_id: string;
  bloom_level: number;
  rating: number;
  question_text: string;
  answer_expected?: string;
  user_answer?: string;
  skip_bloom?: boolean;
  modality?: "chat" | "web" | "mcq";
}

export interface ReviewResponse {
  review: Review;
  fsrsState: FsrsState;
  bloomState: BloomState;
}

// --- Study ---
export interface StudySummary {
  totalCards: number;
  dueCount: number;
  newCount: number;
  bloomLevels: Record<string, number>;
  bloomStateMatrix: Record<string, Record<string, number>>;
  accuracy7d: number | null;
}

export interface StudyStats {
  streak: number;
  creationStreak: number;
  reviewsToday: number;
  cardsCreatedToday: number;
  averagePerDay: number;
  averagePerMonth: number;
  averagePerYear: number;
  dueCount: number;
  cardStates: {
    new: number;
    learning: number;
    relearning: number;
    shortTerm: number;
    midTerm: number;
    longTerm: number;
  };
}

// --- Due Forecast ---
export interface DueForecastBucket {
  label: string;
  date: string;
  count: number;
}

export interface DueForecast {
  range: 'month' | 'year';
  buckets: DueForecastBucket[];
  overdue: number;
}

export * from './cardHistory';

// --- Due Card (flat shape from /study/due) ---
export interface DueCard {
  id: string;
  concept: string;
  frontHtml: string;
  backHtml: string;
  topicId: string;
  tags: string[];
  bloomState: { currentLevel: number; highestReached: number };
  fsrsState: { due: string; stability: number; difficulty: number; reps: number; lapses: number; state: number };
  reviews: { bloomLevel: number; rating: number; questionText: string; answerExpected: string | null; userAnswer: string | null; reviewedAt: string }[];
}

// --- Images ---
export interface ImageRecord {
  id: string;
  url: string;
  cardId: string | null;
  filename: string;
  mimeType: string;
  createdAt: string;
}

// --- User ---
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
  emailVerified: boolean;
  locale: string;
  trialEndsAt: string;
  subscriptionStatus: string | null;
  hasActiveSubscription: boolean;
  hasActiveTrial: boolean;
  isFree: boolean;
  isActive: boolean;
  hasStripeCustomer: boolean;
}

// --- Admin ---
export interface AdminStats {
  totalUsers: number;
  statusBreakdown: { status: string; count: number }[];
  billable: {
    active: number;
    trialing: number;
    pastDue: number;
    freeAdmin: number;
    totalBillable: number;
  };
  freeTrial: {
    trialActive: number;
    trialExpired: number;
    totalFree: number;
  };
  activity: {
    usersWithCards: number;
    usersWithReviews: number;
  };
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  subscriptionStatus: string | null;
  subscriptionCurrentPeriodEnd: string | null;
  trialEndsAt: string;
  createdAt: string;
  hasStripeCustomer: boolean;
  cardCount: number;
  reviewCount: number;
}

export interface AdminUsersResponse {
  total: number;
  limit: number;
  offset: number;
  users: AdminUser[];
}

// --- MCP Key ---
export interface McpKeyStatus {
  hasKey: boolean;
  createdAt: string | null;
}

export interface ConnectedApp {
  id: string;
  app: string;
  device: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string;
}

export interface AppPairing {
  app: string;
  device: string;
  expiresAt: string;
  claimed: boolean;
}

// --- Focus Topics ---
export interface FocusTopic {
  id: string;
  topic_id: string;
  topic_name: string;
  priority: number;
  expires_at: string | null;
  created_at: string;
  /** Absent on an entry added locally until the server answers */
  card_count?: number;
  new_count?: number;
  due_count?: number;
}

export interface FocusTopicInput {
  topic_id: string;
  expires_at?: string | null;
}

export interface ExpandedFocusEntry {
  topic_id: string;
  root_topic_id: string;
  priority: number;
  expires_at: string | null;
  inherited: boolean;
}

// --- Anki import ---
export type AnkiImportStatus = 'analyzing' | 'staged' | 'queued' | 'running' | 'done' | 'failed';

export interface AnkiPreview {
  version: 'legacy1' | 'legacy2' | 'latest';
  schema: number;
  counts: { notes: number; cards: number; reviewLogEntries: number; media: number; mediaBytes: number; new: number; learning: number; review: number; suspended: number };
  decks: Array<{ path: string; cards: number }>;
  noteTypes: Array<{ name: string; kind: 'standard' | 'cloze'; notes: number; supported: boolean; known: boolean }>;
  duplicates: { total: number; newer: number };
}

export interface AnkiImportStats {
  noteTypes: { created: number; reused: number; updated: number; unsupported: number };
  topics: { created: number; reused: number };
  notes: { created: number; updated: number; unchanged: number; failed: number };
  cards: { created: number; suspended: number; unsupported: number; notRendered: number };
  schedule: Record<'new' | 'anki-fsrs' | 'replay' | 'sm2', number>;
  media: { stored: number; reused: number; failed: number; overQuota: number };
  reviewLogEntries: number;
  errors: Array<{ guid: string; message: string }>;
}

export interface AnkiImport {
  id: string;
  filename: string;
  status: AnkiImportStatus;
  packageVersion: string | null;
  options: { schedule: 'keep' | 'fresh' } | null;
  preview: AnkiPreview | null;
  stats: AnkiImportStats | null;
  error: string | null;
  progress: { done: number; total: number };
  createdAt: string;
  finishedAt: string | null;
}

// --- Tutor in the web app (stored questions for the study view, admin only) ---
export type AnswerMode = 'tap' | 'type' | 'dictate';
export type TutorPause = 'credits' | 'auth' | 'refused' | 'error';

export interface QuestionTerm { term: string; definition: string }
export interface ChoicePayload {
  stem: string;
  options: { text: string; correct: boolean; why: string }[];
  explanation: string;
  terms: QuestionTerm[];
}
export interface GapPayload {
  stem: string;
  answer: string;
  accept: string[];
  explanation: string;
  terms: QuestionTerm[];
}

export interface OpenPayload {
  stem: string;
  /** A model answer, shown on request after the learner's own. */
  answer: string;
  keyPoints: string[];
  explanation: string;
  terms: QuestionTerm[];
}
/** The server's grading of an open answer; the review is written later, with the rating. */
export interface OpenGrade {
  correctness: number;
  feedback: string;
  points: { text: string; met: boolean }[];
  modelAnswer: string;
}

interface TutorQuestionBase {
  type: 'question';
  /** The study ticket this question was served with. */
  questionId: string;
  cardId: string;
  topicId: string;
  concept: string;
  bloomLevel: number;
  /** The card behind the question, for the card menu. */
  frontHtml: string;
  backHtml: string;
  /** The card's full figure (HTML), shown once the learner has answered. */
  figure: string | null;
  /** The figure with the asked parts hidden, shown with the stem. */
  frontFigure: string | null;
}
export type TutorQuestion =
  | (TutorQuestionBase & { form: 'choice'; payload: ChoicePayload })
  | (TutorQuestionBase & { form: 'gap'; payload: GapPayload })
  | (TutorQuestionBase & { form: 'open'; payload: OpenPayload });
/** A card without a stored question: shown as it is and rated by the learner. */
export interface TutorPlainCard { type: 'card'; card: DueCard }
export type TutorItem = TutorQuestion | TutorPlainCard;

export interface TutorStatus { available: boolean; writing: number; paused: TutorPause | null }
export interface TutorPrepared { ready: number; waiting: number; writing: number; paused: TutorPause | null }
export interface TutorBatch {
  sessionId: string;
  items: TutorItem[];
  /** Cards still waiting for the writer. */
  pending: number;
  /** Due and new cards left, including the ones served here. */
  remaining: number;
  paused: TutorPause | null;
}
export interface TutorAnswerResult extends ReviewResponse {
  correctness: number;
  suggestedRating: number;
}

// --- Help while answering: definitions, tutorials, feedback that rewrites a question ---
export type FeedbackLabel = 'unclear' | 'not_my_way' | 'too_easy' | 'too_detailed' | 'wrong_answer' | 'gives_away';
/** What the learner opened before answering; it caps the suggested rating. */
export type HelpUsed = 'none' | 'term' | 'chat' | 'tutorial';
/** One turn of the chat with the tutor about a question. */
export interface ChatMessage { role: 'user' | 'assistant'; text: string }
/** What the learner answered, told to the tutor in the chat once they have. */
export interface ChatAnswered { selected?: string[]; text?: string; dontKnow?: boolean; feedback?: string }

export type TutorialVisual =
  | { kind: 'flow'; caption: string; items: { label: string; change: 'up' | 'down' | 'none' }[] }
  | { kind: 'bars'; caption: string; unit: string; bars: { label: string; value: number }[] }
  | { kind: 'curve'; caption: string; xLabel: string; yLabel: string; points: { x: number; y: number }[]; markerX: number };
export interface Tutorial {
  title: string;
  concepts: { id: string; label: string }[];
  links: { from: string; to: string; effect: 'leads' | 'raises' | 'lowers' }[];
  steps: { concept: string; title: string; text: string; visual: TutorialVisual | null }[];
}
/** A rewritten question: the new ticket and question for the same card. */
export interface TutorRewrite {
  feedbackId: string;
  questionId: string;
  form: TutorQuestion['form'];
  payload: TutorQuestion['payload'];
}
/** The account's own tutor setup. The key itself never comes back, only its last four characters. */
export interface TutorSettings {
  hasKey: boolean;
  keyHint: string | null;
  model: string;
  effort: string;
  /** The start screen's last choices, shared between devices; null until any were made. */
  difficulty: number | null;
  answerBy: AnswerMode[] | null;
  updatedAt: string | null;
  /** No key of its own: this admin account runs on the server's (deprecated). */
  serverKey: boolean;
  models: { id: string; name: string; effort: boolean }[];
  efforts: string[];
}
