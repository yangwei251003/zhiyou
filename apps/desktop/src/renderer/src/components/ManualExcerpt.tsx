import { useState } from 'react'
import type { ImportedEvidenceItem } from '../../../shared/contracts'
import { useRealCareerStore } from '../store/RealCareerStore'
import { Button } from './ui/Button'
import { Dialog } from './ui/Dialog'
import { Field } from './ui/Field'
import { useToast } from './ui/Toast'

export function ManualExcerpt({ item }: { item: ImportedEvidenceItem }) {
  const career = useRealCareerStore()
  const { show } = useToast()
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState('1')
  const [text, setText] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const scan = item.pendingScan
  if (!scan || item.status !== 'needs_ocr') return null
  const ready =
    confirmed &&
    Boolean(text.trim()) &&
    Number.isInteger(Number(page)) &&
    Number(page) > 0 &&
    Number(page) <= scan.maxPage
  const busy = career.busy === 'import'
  const save = async () => {
    if (busy || !ready) return
    const result = await career.importEvidence({
      scanId: scan.id,
      page: Number(page),
      text: text.trim(),
      confirmed: true,
    })
    if (!result.ok) {
      setError('未保存。请核对页码与原件，必要时重新选择资料。')
      return
    }
    const [saved] = result.value.items
    if (saved?.status !== 'imported') {
      setError(saved?.message ?? '未保存，请重新选择资料。')
      return
    }
    show(saved.message)
    setOpen(false)
  }
  return (
    <>
      <Button variant="secondary" disabled={busy} onClick={() => setOpen(true)}>
        手录摘录
      </Button>
      <Dialog
        open={open}
        title="手录原文"
        description={item.name}
        onClose={() => {
          if (!busy) {
            setOpen(false)
            setConfirmed(false)
          }
        }}
        footer={
          <Button disabled={!ready || busy} onClick={() => void save()}>
            保存原件和摘录
          </Button>
        }
      >
        <p>仅保存一段原文和对应页码，原件仍待 OCR。不会自动核验事实或上传给 AI。</p>
        <p>
          {career.snapshot?.persistenceMode === 'memory-only'
            ? '仅保留在临时内存，退出后丢失。'
            : '原件和摘录将加密保存在本机。'}
        </p>
        <Field
          label="原件页码"
          hint={scan.maxPage === 1 ? '单页原件填 1。' : '请按原件核对实际页码。'}
          required
        >
          <input
            type="number"
            min={1}
            max={scan.maxPage}
            step={1}
            value={page}
            onChange={(e) => {
              setPage(e.target.value)
              setConfirmed(false)
            }}
          />
        </Field>
        <Field label="手录原文" hint="最多 4000 字。" required>
          <textarea
            rows={5}
            maxLength={4000}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setConfirmed(false)
            }}
          />
        </Field>
        <label>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          我已对照原件核对页码和摘录
        </label>
        {error && <p role="alert">{error}</p>}
      </Dialog>
    </>
  )
}
