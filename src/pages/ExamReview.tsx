import { Fragment } from 'react';
import { getChapter } from '../lib/content';
import type { ExamReview, ItemReview } from '../lib/review';

/** `code` 로 감싼 부분만 코드 글꼴로 보여 준다. */
const Rich = ({ text }: { text: string }) => <>{text.split('`').map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))}</>;

const ChapterLinks = ({ ids }: { ids: string[] }) => (
  <span className="rv-chapters">
    {ids.map((id) => (
      <a key={id} className="tag rv-ch" href={`#/lesson/${id}`}>
        {Number(id.slice(2))}장 {getChapter(id)?.title}
      </a>
    ))}
  </span>
);

const VERDICT: Record<ItemReview['verdict'], { label: string; cls: string }> = {
  correct: { label: '정답', cls: 'ok' },
  close: { label: '거의 맞음', cls: 'near' },
  wrong: { label: '다시 보기', cls: 'bad' },
};

export function ReviewSummary({ review }: { review: ExamReview }) {
  return (
    <section className="card rv-summary" aria-label="리뷰">
      <div className="row between wrap">
        <h2>리뷰</h2>
        <span className="muted small">{review.writtenAt} 작성</span>
      </div>
      <p className="rv-lead">
        <Rich text={review.summary} />
      </p>

      <h3>잘하는 부분</h3>
      <ul className="rv-list good">
        {review.strengths.map((s) => (
          <li key={s}>
            <Rich text={s} />
          </li>
        ))}
      </ul>

      <h3>지금 약한 부분</h3>
      <div className="rv-weak">
        {review.weaknesses.map((w) => (
          <div key={w.area} className="rv-weak-row">
            <div className="rv-weak-area">
              <Rich text={w.area} />
            </div>
            <div className="muted small">{w.items.map((n) => `${n}번`).join(' · ')}</div>
            <ChapterLinks ids={w.chapters} />
          </div>
        ))}
      </div>

      <h3>다음에 할 일</h3>
      <ol className="rv-list">
        {review.next.map((s) => (
          <li key={s}>
            <Rich text={s} />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ItemReviewView({ review }: { review: ItemReview }) {
  const v = VERDICT[review.verdict];
  return (
    <div className={`rv-item ${v.cls}`}>
      <div className="rv-item-head">
        <span className={`tag rv-verdict ${v.cls}`}>{v.label}</span>
        <strong>
          <Rich text={review.headline} />
        </strong>
      </div>
      {review.points && (
        <ul className="rv-list">
          {review.points.map((s) => (
            <li key={s}>
              <Rich text={s} />
            </li>
          ))}
        </ul>
      )}
      {(review.fix || review.fixCode) && (
        <div className="rv-fix">
          <div className="rv-fix-label">고치는 법</div>
          {review.fix && (
            <p>
              <Rich text={review.fix} />
            </p>
          )}
          {review.fixCode && <pre className="code plain">{review.fixCode}</pre>}
        </div>
      )}
      {review.chapters && review.chapters.length > 0 && (
        <div className="rv-related">
          <span className="muted small">관련 단원</span>
          <ChapterLinks ids={review.chapters} />
        </div>
      )}
    </div>
  );
}
