import { render, screen, fireEvent } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { SentenceTrace, reviewIssues } from './SentenceTrace'
const claim = {
  id: 'c',
  text: '搭建了看板。核对 3.5 小时。',
  revisionId: 'r1',
  evidenceFactId: 'a',
  reviewRequired: false,
  reviewed: true,
  reviewedAt: null,
  originalText: null,
  rationale: null,
}
const draft = {
  name: '示例',
  versionId: 'v1',
  jobId: 'j',
  validationValid: true,
  exported: false,
  blockingIssues: [],
  atsText: '',
  sections: [{ id: 's', kind: 'text', title: '项目', claims: [claim] }],
}
const fact = {
  id: 'a',
  revisionId: 'r1',
  sourceCount: 0,
  sources: [],
  title: '看板',
  category: 'project',
  claim: claim.text,
  resumeAllowed: true,
  aiAllowed: false,
  sensitivity: 'standard' as const,
}
it('preserves decimal values, separates permissions and opens the parent claim', () => {
  const inspect = vi.fn()
  render(<SentenceTrace draft={draft} facts={[fact]} inspect={inspect} />)
  fireEvent.click(screen.getByRole('button', { name: /第 2 句/ }))
  expect(screen.getByText('简历 允许 · AI 未授权')).toBeVisible()
  fireEvent.click(screen.getByText('打开整条表述与来源'))
  expect(inspect).toHaveBeenCalledWith('c')
  fireEvent.click(screen.getByRole('checkbox'))
  expect(screen.getByText('没有待处理的句子。')).toBeVisible()
})
it('blocks stale, absent and revoked revisions even with an old positive validation', () => {
  expect(reviewIssues(draft, [fact])).toEqual([])
  expect(reviewIssues(draft, [])).toContain('找不到核验事实')
  expect(reviewIssues(draft, [{ ...fact, revisionId: 'r2' }])).toContain('引用已过期')
  expect(reviewIssues(draft, [{ ...fact, resumeAllowed: false }])).toContain('未授权简历使用')
  expect(
    reviewIssues(
      {
        ...draft,
        sections: [
          { ...draft.sections[0]!, claims: [{ ...claim, reviewRequired: true, reviewed: false }] },
        ],
      },
      [fact],
    ),
  ).toContain('改写待本人确认')
})
