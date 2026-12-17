import { useState } from 'react'
import type { CareerFactSummary, ResumeDraftSummary } from '../../../shared/contracts'
import './sentence-trace.css'
type Claim = ResumeDraftSummary['sections'][number]['claims'][number]

export function provenance(claim: Claim, facts: CareerFactSummary[]) {
  const fact = facts.find(
    (f) =>
      f.revisionId === claim.revisionId && (!claim.evidenceFactId || f.id === claim.evidenceFactId),
  )
  const current = claim.evidenceFactId
    ? facts.find((f) => f.id === claim.evidenceFactId)
    : undefined
  const reason =
    (claim.sourceCount ?? 1) !== 1
      ? '未绑定单一修订'
      : !fact
        ? current
          ? '引用已过期'
          : '找不到核验事实'
        : !fact.resumeAllowed
          ? '未授权简历使用'
          : claim.reviewRequired && !claim.reviewed
            ? '改写待本人确认'
            : '修订与授权匹配'
  return { fact, current, reason, blocked: reason !== '修订与授权匹配' }
}
export function reviewIssues(draft: ResumeDraftSummary, facts: CareerFactSummary[]) {
  const claims = draft.sections.flatMap((s) => s.claims)
  const problems = new Set(draft.blockingIssues)
  if (!draft.validationValid && !problems.size) problems.add('版本未通过来源检查')
  if (!claims.length) problems.add('没有可核对的表述')
  claims.forEach((c) => {
    const check = provenance(c, facts)
    if (check.blocked) problems.add(check.reason)
  })
  return Array.from(problems)
}
export function SentenceTrace({
  draft,
  facts,
  inspect,
}: {
  draft: ResumeDraftSummary
  facts: CareerFactSummary[]
  inspect: (id: string) => void
}) {
  const [picked, pick] = useState(0)
  const [onlyProblems, filter] = useState(false)
  const rows = draft.sections.flatMap((section) =>
    section.claims.flatMap((claim) =>
      claim.text
        .split(/(?<=[。！？!?；;])|\n+|(?<=\.)\s+/u)
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text) => ({ claim, text, title: section.title, ...provenance(claim, facts) })),
    ),
  )
  const visible = rows
    .map((row, i) => ({ ...row, i }))
    .filter((row) => !onlyProblems || row.blocked)
  const active = visible.find((row) => row.i === picked) ?? visible[0]
  const fact = active?.fact
  return (
    <div className="sentence-trace">
      <div className="trace-head">
        <strong>核对 {rows.length} 句</strong>
        <label>
          <input
            type="checkbox"
            checked={onlyProblems}
            onChange={(e) => filter(e.target.checked)}
          />{' '}
          只看待处理（{rows.filter((row) => row.blocked).length}）
        </label>
      </div>
      <p>分句仅用于阅读。每句沿用原表述的证据，确认仍针对整条改写。</p>
      {visible.map((row) => (
        <button
          type="button"
          key={row.i}
          aria-pressed={active?.i === row.i}
          onClick={() => pick(row.i)}
        >
          <span data-blocked={row.blocked}>
            第 {row.i + 1} 句 · {row.title} · {row.reason}
          </span>
          {row.text}
        </button>
      ))}
      {!active ? (
        <p role="status">{rows.length ? '没有待处理的句子。' : '暂无表述。'}</p>
      ) : (
        <section aria-live="polite" aria-label="逐句核对结果">
          <h3>
            第 {active.i + 1} 句 · {active.reason}
          </h3>
          <p>{active.text}</p>
          <p>引用修订 {active.claim.revisionId || '无'}</p>
          <p>当前修订 {active.current?.revisionId ?? fact?.revisionId ?? '不可用'}</p>
          {fact ? (
            <>
              <strong>{fact.title}</strong>
              <p>{fact.claim}</p>
              <p>
                简历 {fact.resumeAllowed ? '允许' : '未授权'} · AI{' '}
                {fact.aiAllowed ? '允许' : '未授权'}
              </p>
              <p>
                {active.claim.reviewRequired
                  ? active.claim.reviewed
                    ? '已确认整条改写'
                    : '请核对数字、时间和个人职责，再确认整条改写。'
                  : '直接引用，无需改写确认。'}
              </p>
            </>
          ) : (
            <p>无法沿用其他版本的授权。请回到事实库核对后生成新版本。</p>
          )}
          <button type="button" onClick={() => inspect(active.claim.id)}>
            打开整条表述与来源
          </button>
        </section>
      )}
    </div>
  )
}
