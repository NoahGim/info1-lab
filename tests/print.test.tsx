import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { chapters, exams, isPublicTest } from '../src/lib/content';
import { PrintSheet, resolvePrint } from '../src/pages/Print';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

const targets: [string, string][] = [...exams.map((e) => ['exam', e.id] as [string, string]), ...chapters.map((c) => ['chapter', c.id] as [string, string])];

describe('인쇄', () => {
  it('학생용 문제지에는 풀이·힌트·해설·추가 테스트가 없다', () => {
    for (const [kind, id] of targets) {
      const doc = resolvePrint(kind, id)!;
      const html = renderToStaticMarkup(<PrintSheet {...doc} answerKey={false} />);
      expect(html).toContain('비공식 자체 제작');
      expect(html).toContain('answer-box');
      for (const { p } of doc.items) {
        expect(html).toContain(esc(p.prompt));
        const body = p.solution.split('\n').slice(1).map((l) => l.trim()).filter((l) => l.length >= 8 && !p.prompt.includes(l)); // 문제 본문이 인용한 조각은 제외
        for (const line of body) expect(html, `${p.id}: ${line}`).not.toContain(esc(line));
        expect(html, p.id).not.toContain(esc(p.rationale));
        for (const h of p.hints) if (h.length >= 6 && !p.prompt.includes(h) && !p.constraints.includes(h)) expect(html, `${p.id} hint`).not.toContain(esc(h));
        expect(html).not.toContain('추가 테스트');
        expect(p.tests.some((t) => !isPublicTest(p, t)) || p.tests.length === p.examples.length).toBe(true);
      }
    }
  });
  it('해설지에는 풀이와 테스트 표가 있다', () => {
    const doc = resolvePrint('exam', 'E01')!;
    const html = renderToStaticMarkup(<PrintSheet {...doc} answerKey />);
    expect(html).toContain('해설지');
    expect(html).not.toContain('answer-box');
    for (const { p } of doc.items) expect(html).toContain(esc(p.solution.split('\n')[1].trim()));
  });
  it('없는 대상은 null', () => {
    expect(resolvePrint('exam', 'E99')).toBeNull();
    expect(resolvePrint('nope', 'x')).toBeNull();
  });
});
