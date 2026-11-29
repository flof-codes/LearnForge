// DB Schema
export * from "./db/schema/index.js";
export type { Db } from "./db/types.js";

// Errors
export { NotFoundError, ValidationError, StaleTicketError } from "./lib/errors.js";

// Utilities
export { stripHtml } from "./lib/strip-html.js";
export { validateCardHtml } from "./lib/sanitize-card-html.js";
export { verifyCardOwnership } from "./lib/card-ownership.js";
export {
  checkSubscriptionAccess,
  type SubscriptionState,
  type SubscriptionCheck,
} from "./lib/subscription-gate.js";

// Cloze Parser
export {
  parseClozeText,
  renderClozeHtml,
  validateClozeData,
  type ClozeData,
  type ClozeDeletion,
} from "./lib/cloze-parser.js";

// Services - Bloom
export {
  computeBloomTransition, computeLevelStep, applyLevelStep, correctnessFromRating, ratingFromCorrectness,
  RULES_VERSION, DEFAULT_CHANGE_RATE, LEVEL_THRESHOLD, PASS_MARK,
  type BloomTransitionResult, type LevelProgressResult,
} from "./services/bloom.js";

// Services - Dials (change rate, sessions, originals)
export {
  loadTopicRates, resolveCardRate, resolveTopicRate, getEffectiveCardRate, getEffectiveTopicRate,
  setChangeRate, validateChangeRate, type EffectiveRate, type RateSource, type SetChangeRateInput,
} from "./services/change-rate.js";
export {
  startSession, getSession, setSessionDifficulty, getOpenQuestions, validateDifficulty, SESSION_EXPIRY_HOURS,
  type StudySession, type StartSessionInput,
} from "./services/session-service.js";
export {
  listNoteTypes, getNoteType, resolveNoteType, saveNoteType, deleteNoteType, ensureBuiltinTypes, BUILTIN_TYPES,
  type NoteType, type SaveNoteTypeInput, type NoteTypeFieldDef, type CardTemplateDef,
} from "./services/note-types.js";
export {
  createNote, getNote, updateNote, deleteNote, listNotes, normalizeFields, rerenderNotesOfType, appMayEditNote,
  type Note, type NoteCardSummary, type CreateNoteInput, type UpdateNoteInput,
} from "./services/note-service.js";
export { convertLegacyClozeCards, type LegacyClozeReport } from "./services/legacy-cloze.js";
export { convertImportedOcclusionTypes, type OcclusionMigrationReport } from "./services/occlusion-migration.js";
export { readAnkiPackage, type AnkiPackage, type PackageVersion as AnkiPackageVersion } from "./lib/apkg/package.js";
export { textArray } from "./lib/sql-array.js";
export {
  previewAnkiPackage, importAnkiPackage,
  type AnkiPreview, type AnkiImportStats, type AnkiImportOptions, type ScheduleMode as AnkiScheduleMode,
} from "./services/anki-import.js";
export { verifyMediaSignature, signMediaRefs, unsignMediaRefsDeep, referencedMediaIds } from "./lib/media-url.js";
export {
  assertCanStartImport, createImportJob, getImportJob, listImportJobs, claimImportJob, deleteImportJob,
  markImportStaged, markImportRunning, setImportProgress, markImportDone, markImportFailed, importStatus,
  clearStagedPath, sweepAnkiImports, usersMissingEmbeddings,
  type AnkiImportJob, type AnkiImportStatus,
} from "./services/anki-import-jobs.js";
export { renderCardTemplate, renderClozeField, clozeNumbersIn, findClozeSpans, plainClozeText, occlusionsIn, RENDERER_VERSION, type RenderContext, type RenderResult } from "./lib/note-renderer.js";
export {
  parseOcclusionShape, occlusionToCloze, renderOcclusionSpan, validateOcclusionField, OCCLUSION_PREFIX,
  type OcclusionShape, type ParsedOcclusion,
} from "./lib/image-occlusion.js";
export {
  setOriginal, getCardOriginal, getCurrentOriginals, disputeOriginal, resolveDispute, markOriginalStale,
  type CardOriginal, type OriginalOption, type SetOriginalInput,
} from "./services/originals-service.js";

// Services - FSRS
export {
  createInitialFsrsState,
  processReview,
  applyModalityMultiplier,
  applyIntervalFactor,
  tutorIntervalFactor,
  intervalDays,
  WEB_INTERVAL_FACTOR,
  isValidModality,
  type FsrsDbState,
  type StudyModality,
} from "./services/fsrs.js";
export { optimizeUserParams } from "./services/fsrs-optimizer.js";

// Services - Embeddings
export { computeEmbedding, buildEmbeddingText } from "./services/embeddings.js";

// Services - Card
export {
  createCard,
  getCard,
  updateCard,
  deleteCard,
  resetCard,
  type CreateCardInput,
  type UpdateCardInput,
} from "./services/card-service.js";

// Services - Review
export { submitReview, deleteReview, gradeChoice, type SubmitReviewInput, type DeleteReviewOptions, type QuestionStyle } from "./services/review-service.js";

// Services - Stored questions for the study view
export {
  QUESTION_PROMPT_VERSION, QUESTION_BATCH_SIZE, getAnswerContext,
  validateAnswerModes, pickQuestionForm, validateQuestionPayload, normalizeGapAnswer, gradeGap,
  getTutorQueue, toQuestionRequest, storeQuestions, serveTutorBatch, submitTutorAnswer, difficultyBand, checkTutorItems,
  type QuestionForm, type AnswerMode, type QuestionTerm, type ChoicePayload, type GapPayload, type OpenPayload, type QuestionPayload,
  type TutorQueueOptions, type TutorQueueEntry, type WrittenQuestion, type TutorQuestion, type TutorPlainCard, type TutorItem,
  type ServeTutorOptions, type TutorAnswerInput,
} from "./services/card-questions.js";
export {
  QUESTION_SYSTEM_PROMPT, buildQuestionBatchPrompt, GRADING_SYSTEM_PROMPT, buildGradingPrompt,
  type QuestionRequest, type AnswerContext,
} from "./lib/question-prompt.js";

export {
  TUTOR_MODELS, TUTOR_EFFORTS, DEFAULT_TUTOR_MODEL, DEFAULT_TUTOR_EFFORT,
  getTutorSettings, saveTutorSettings, removeTutorKey, loadTutorCredentials, validateApiKey,
  type TutorModelId, type TutorEffort, type TutorSettingsView, type SaveTutorSettingsInput, type TutorCredentials,
} from "./services/tutor-settings.js";
export { sealSecret, openSecret } from "./lib/secret-box.js";

// Services - Study
export { getStudyCards, getStudySummary, type GetStudyCardsOptions } from "./services/study-service.js";
export { getDueForecast, getStudyStats } from "./services/study-stats.js";
export { getCardHistory, getDueHistory, getReviewHistory, getCreatedHistory, type CardHistoryPoint } from "./services/card-history.js";

// Services - Topic
export {
  listTopics,
  getTopic,
  getTopicTree,
  getTopicBreadcrumb,
  createTopic,
  updateTopic,
  deleteTopic,
  type CreateTopicInput,
  type UpdateTopicInput,
} from "./services/topic-service.js";

// Services - Context
export { getTopicContext, getSimilarCards } from "./services/context-service.js";

// Services - Search
export { searchCards } from "./services/search-service.js";

// Services - Card List (paginated browse)
export {
  listCards,
  type ListCardsInput,
  type ListCardsResult,
  type CardListStatus,
  type CardListSort,
} from "./services/card-list-service.js";

// Services - Backfill
export { backfillEmbeddings, type BackfillOptions, type BackfillProgress } from "./services/backfill-service.js";

// Services - Shares
export {
  createShareLink,
  listShareLinks,
  revokeShareLink,
  getSharePreview,
  acceptShareLink,
  type SharePreview,
  type AcceptShareOptions,
} from "./services/shares.js";

// Services - Focus
export {
  getFocusTopics,
  setFocusTopics,
  clearFocusTopics,
  getExpandedFocus,
  type FocusTopicInput,
  type FocusTopicRow,
  type ExpandedFocusEntry,
} from "./services/focus-service.js";

// Services - Auth Tokens
export {
  createAuthToken,
  consumeAuthToken,
  invalidateAuthTokens,
  hashAuthToken,
  TOKEN_TTL_MS,
  RESEND_COOLDOWN_MS,
  type AuthTokenType,
} from "./services/auth-token-service.js";

// Services - Help while studying
export {
  getHelpSubject, findHelp, storeHelp, saveCardTerm, cleanHelpTerm, getChatSubject, recordFeedback, storeRewrite, undoFeedback,
  type HelpSubject, type HelpKind, type FeedbackInput, type ChatAnswerInput,
} from "./services/study-help.js";
export { FEEDBACK_LABELS, type FeedbackLabel } from "./services/card-feedback.js";
export {
  HELP_PROMPT_VERSION, DEFINE_SYSTEM_PROMPT, TUTORIAL_SYSTEM_PROMPT, buildDefinePrompt, buildTutorialPrompt, validateTutorial, validateDefinition,
  CHAT_SYSTEM_PROMPT, buildChatContext, cleanChatThread,
  type HelpContext, type Tutorial, type TutorialVisual, type ChatContext, type ChatAnswer, type ChatMessage,
} from "./lib/help-prompt.js";

// Image utils
export { extFromMime } from "./lib/image-utils.js";
export { loadCardMedia, mediaIdsIn, type CardMedia, type CardMediaEntry, type AttachedImage } from "./lib/card-media.js";

export {
  startAppPairing, pollAppPairing, getAppPairing, claimAppPairing, resolveAppToken, listAppTokens, revokeAppToken, revokeAppTokenById,
  getAppAccount, hashAppToken, normalizeAppPairCode, APP_TOKEN_PREFIX, APP_PAIR_CODE_TTL_MS, APP_TOKEN_TTL_MS,
  type AppTokenRow, type AppTokenCheck, type AppAccount, type StartAppPairingInput,
} from "./services/app-token-service.js";
