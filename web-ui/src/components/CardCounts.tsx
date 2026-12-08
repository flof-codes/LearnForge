import { useTranslation } from 'react-i18next';

interface Props {
  newCount?: number;
  dueCount?: number;
  cardCount?: number;
}

/**
 * New, due and total cards as three fixed-width columns. An empty value keeps its slot,
 * so the numbers of stacked rows line up.
 */
export default function CardCounts({ newCount = 0, dueCount = 0, cardCount = 0 }: Props) {
  const { t } = useTranslation('app');
  const pill = 'inline-block w-10 text-center text-[11px] tabular-nums py-0.5 rounded';

  return (
    <div className="flex items-center gap-1 shrink-0">
      <span className="w-10">
        {newCount > 0 && (
          <span className={`${pill} bg-accent-blue/15 text-accent-blue`} title={t('cards.filterNew')}>
            {newCount}
          </span>
        )}
      </span>
      <span className="w-10">
        {dueCount > 0 && (
          <span className={`${pill} bg-accent-green/15 text-accent-green`} title={t('cards.filterDue')}>
            {dueCount}
          </span>
        )}
      </span>
      <span className="w-10 text-right text-[11px] tabular-nums text-text-muted" title={cardCount > 0 ? t('topics.cardTotal', { count: cardCount }) : undefined}>
        {cardCount > 0 ? cardCount : ''}
      </span>
    </div>
  );
}
