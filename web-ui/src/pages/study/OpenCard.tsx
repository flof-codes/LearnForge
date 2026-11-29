import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, MessageCircle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RatingButtons from '../../components/RatingButtons';
import { tutorService } from '../../api/tutor';
import TermText from './TermText';
import MicButton from './MicButton';
import CardMenu from './CardMenu';
import FigureView from './FigureView';
import BottomBar from './BottomBar';
import { barButton, primaryButton } from './buttons';
import type { QuestionAnswer } from './QuestionCard';
import { useStudyHelp, type HelpProps } from './useStudyHelp';
import { SelectionBar, SelectionPopover, DefinitionBox, RewriteNote } from './StudyHelp';
import HelpPanel from './HelpPanel';
import FeedbackSheet from './FeedbackSheet';
import { useIsPhone } from '../../hooks/useIsPhone';
import { useTextSelection } from '../../hooks/useTextSelection';
import { dictationSupported } from '../../hooks/useDictation';
import { suggestedRating, tutorErrorKey, isStaleTicket } from '../../utils/tutor';
import type { ChatAnswered, OpenGrade, TutorQuestion } from '../../types';

interface Props extends HelpProps {
  item: Extract<TutorQuestion, { form: 'open' }>;
  onAnswer: (answer: QuestionAnswer) => void;
  onViewDetail?: () => void;
  saving?: boolean;
  /** The session's difficulty, changed from the card's menu. */
  difficulty: number;
  onChangeDifficulty: (difficulty: number) => Promise<void>;
  /** Phone layout: the session's header row hosts the card's menu, and the label row above the question goes. */
  menuSlot?: HTMLElement | null;
  /** The card was answered elsewhere or its question replaced: the session drops it. */
  onStale?: () => void;
  /** The session allows dictation: show the microphone where the browser can listen. */
  dictate?: boolean;
}

const field = 'flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-bg-secondary border border-border text-text-primary focus:outline-none focus:border-accent-blue';

/**
 * An open question: the learner answers in their own words, the answer is
 * graded against the question's key points, and they may ask the tutor about
 * it, before or after, in the help panel. Only the rating writes the review.
 */
export default function OpenCard({ item, onAnswer, onViewDetail, saving, dictate, difficulty, onChangeDifficulty, menuSlot, onStale, menuInfo, rewrite, onRewritten, dock }: Props) {
  const { t } = useTranslation('app');
  const { payload } = item;
  const [text, setText] = useState('');
  const [grade, setGrade] = useState<OpenGrade | null>(null);
  const [dontKnow, setDontKnow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const isPhone = useIsPhone();

  const done = grade !== null || dontKnow;
  const help = useStudyHelp(item.questionId, done, { usedBefore: rewrite?.used, dock });
  // The docked help panel leaves the question usable; a sheet over it does not.
  const { selection, clear } = useTextSelection(root, !menuOpen && !help.blocking);
  const terms = [...payload.terms, ...help.savedTerms];
  const correctness = grade?.correctness ?? 0;
  const mic = !!dictate && dictationSupported();
  // What the tutor is told the learner answered: the text and the grade's feedback on it.
  const given: ChatAnswered | null = grade ? { text: text.trim(), feedback: grade.feedback } : dontKnow ? { dontKnow: true } : null;

  const send = async () => {
    const answer = text.trim();
    if (!answer || busy) return;
    setBusy(true);
    setError(null);
    try {
      setGrade((await tutorService.grade(item.questionId, answer)).data);
    } catch (err) {
      if (isStaleTicket(err)) { onStale?.(); return; }
      setError(t(tutorErrorKey(err) === 'tutor.saveFailed' ? 'tutor.modelError' : tutorErrorKey(err)));
    } finally {
      setBusy(false);
    }
  };

  const submit = (rating: 1 | 2 | 3 | 4) => onAnswer(dontKnow ? { dontKnow: true, rating } : { text: text.trim(), rating });
  const suggestion = suggestedRating(correctness, help.used);
  const verdictKey = dontKnow ? 'notAnswered' : correctness >= 0.95 ? 'right' : correctness >= 0.8 ? 'mostly' : correctness >= 0.5 ? 'partly' : 'wrong';
  const verdictTone = correctness >= 0.8 ? 'text-accent-green' : correctness >= 0.5 ? 'text-warning' : 'text-danger';
  const block = 'lf-bleed px-4 py-3 border-t border-border space-y-1.5 md:mx-0 md:px-0';
  const who = 'text-[10px] uppercase tracking-wider text-text-muted';

  const menu = (
    <CardMenu
      difficulty={difficulty}
      onChangeDifficulty={onChangeDifficulty}
      card={{ frontHtml: item.frontHtml, backHtml: item.backHtml }}
      answered={done}
      onViewDetail={onViewDetail}
      onOpenChange={setMenuOpen}
      info={menuInfo}
      onFeedback={help.openFeedback}
    />
  );
  const selectionActions = selection && {
    selection,
    onDefine: () => { void help.define(selection.text, selection.region); clear(); },
    onTutorial: () => { help.openTutorial(selection.text); clear(); },
    onAsk: () => { help.openChat(selection.text); clear(); },
  };

  return (
    <>
      <div ref={root} className="space-y-4 pb-48 md:bg-bg-secondary md:rounded-xl md:border md:border-border md:p-6 md:pb-6 md:mb-48">
        {menuSlot ? createPortal(menu, menuSlot) : (
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-wider text-text-muted">{t('tutor.openQuestion')}</div>
            {menu}
          </div>
        )}

        {rewrite && <RewriteNote labels={rewrite.labels} onUndo={rewrite.onUndo} busy={rewrite.busy} />}

        <div className="text-lg font-medium leading-snug" data-select-region="stem">
          <TermText text={payload.stem} terms={terms} onLookup={help.noteLookup} />
        </div>
        {help.lookup && (
          <DefinitionBox
            lookup={help.lookup}
            onSave={() => void help.save()}
            onTutorial={() => help.openTutorial(help.lookup!.term)}
            onRetry={() => void help.define(help.lookup!.term, 'stem')}
            onClose={help.closeLookup}
          />
        )}

        {item.frontFigure && !(done && item.figure) && <FigureView html={item.frontFigure} />}

        {!done && !busy && (
          <p className="text-sm text-text-muted">{t(dictate && !mic ? 'tutor.openHintKeyboardMic' : mic ? 'tutor.openHintMic' : 'tutor.openHint')}</p>
        )}

        {(grade || busy) && (
          <div className={`${block} bg-accent-blue/10 md:px-4 md:rounded-lg md:border-0`}>
            <div className={who}>{t('tutor.yourAnswerLabel')}</div>
            <p className="whitespace-pre-wrap">{text.trim()}</p>
          </div>
        )}

        {busy && (
          <div className={block} aria-busy="true">
            <div className={who}>{t('tutor.tutor')}</div>
            <div className="h-4 w-9/12 rounded bg-bg-surface animate-pulse" />
            <div className="h-4 w-6/12 rounded bg-bg-surface animate-pulse" />
            <p className="text-sm text-text-muted">{t('tutor.checking')}</p>
          </div>
        )}

        {done && (
          <div className={block}>
            <div className={who}>{t('tutor.tutor')}</div>
            <p className={`font-semibold ${dontKnow ? 'text-danger' : verdictTone}`}>
              {t(`tutor.${verdictKey}`)}
              {grade && <span className="font-normal text-sm text-text-muted ml-2 tabular-nums">{Math.round(correctness * 100)} %</span>}
            </p>
            {grade && <p>{grade.feedback}</p>}
            {grade && (
              <ul className="space-y-1 text-[15px]">
                {grade.points.map((p, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {p.met
                      ? <Check size={16} className="shrink-0 mt-1 text-accent-green" aria-label={t('tutor.pointMet')} />
                      : <X size={16} className="shrink-0 mt-1 text-danger" aria-label={t('tutor.pointMissing')} />}
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            )}
            {(dontKnow || showModel) && (
              <p className="text-[15px]"><span className="text-text-muted">{t('tutor.modelAnswer')} </span>{payload.answer}</p>
            )}
            {done && item.figure && <div className="pt-1"><FigureView html={item.figure} /></div>}
            {grade && !showModel && (
                <button type="button" onClick={() => setShowModel(true)} className="text-sm px-3 py-1 rounded-full border border-border hover:bg-bg-hover transition-colors">{t('tutor.showModel')}</button>
            )}
          </div>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}
        {done && (
          <button type="button" onClick={() => help.openChat()} className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-blue">
            <MessageCircle size={16} /> {t('tutor.chat.ask')}
          </button>
        )}
      </div>

      {selectionActions && !isPhone && <SelectionPopover {...selectionActions} />}

      <BottomBar>
        {selectionActions && isPhone && <SelectionBar {...selectionActions} />}
        {!done ? (
          <>
            <div className="flex gap-2 items-stretch">
              {mic && <MicButton value={text} onText={setText} disabled={busy} />}
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                rows={3}
                placeholder={t('tutor.yourAnswer')}
                aria-label={t('tutor.yourAnswer')}
                disabled={busy}
                className={`${field} resize-none`}
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDontKnow(true)} disabled={busy} className={barButton}>{t('tutor.dontKnow')}</button>
              <button type="button" onClick={() => help.openChat()} disabled={busy} className={barButton}>
                <MessageCircle size={16} /> {t('tutor.chat.ask')}
              </button>
              <button type="button" onClick={send} disabled={busy || text.trim() === ''} className={primaryButton}>
                {busy ? t('tutor.checking') : t('tutor.send')}
              </button>
            </div>
          </>
        ) : (
          <RatingButtons onRate={submit} disabled={saving || busy || menuOpen || help.blocking} suggested={suggestion} />
        )}
      </BottomBar>

      <HelpPanel help={help} questionId={item.questionId} answered={done} given={given} dictate={dictate} />
      {help.feedbackOpen && (
        <FeedbackSheet questionId={item.questionId} onClose={help.closeFeedback} onRewritten={(r, labels) => onRewritten(r, labels, help.used)} />
      )}
    </>
  );
}
