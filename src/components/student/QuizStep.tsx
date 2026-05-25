'use client'

import type { Question, OptionKey } from '@/types'

const OPTIONS: { key: OptionKey; label: string }[] = [
  { key: 'strongly_agree',    label: 'Strongly agree' },
  { key: 'agree',             label: 'Agree' },
  { key: 'disagree',          label: 'Disagree' },
  { key: 'strongly_disagree', label: 'Strongly disagree' },
]

interface Props {
  questions: Question[]
  answers: Record<string, OptionKey>
  currentQ: number
  onAnswer: (questionId: string, optionKey: OptionKey) => void
  onNext: (idx: number) => void
  onComplete: (answers: Record<string, OptionKey>) => void
  onBack: () => void
}

export default function QuizStep({ questions, answers, currentQ, onAnswer, onNext, onComplete, onBack }: Props) {
  const q = questions[currentQ]
  if (!q) return null

  const selected = answers[q.id]
  const isLast = currentQ === questions.length - 1
  const progress = ((currentQ + 1) / questions.length) * 100

  const handleNext = () => {
    if (!selected) return
    if (isLast) {
      onComplete({ ...answers })
    } else {
      onNext(currentQ + 1)
    }
  }

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '64px 24px' }}>
      {/* Progress */}
      <div style={{ marginBottom: 40 }}>
        <p style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>
          Question {currentQ + 1} of {questions.length}
        </p>
        <div style={{ height: 1.5, background: 'var(--line)', borderRadius: 1 }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'var(--ink)', borderRadius: 1, transition: 'width 0.4s' }} />
        </div>
      </div>

      <h2 style={{ fontSize: 24, marginBottom: 32, lineHeight: 1.4 }}>{q.text}</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 36 }}>
        {OPTIONS.map(opt => (
          <button
            key={opt.key}
            onClick={() => onAnswer(q.id, opt.key)}
            style={{
              padding: '14px 18px',
              border: `0.5px solid ${selected === opt.key ? 'var(--ink)' : 'var(--line)'}`,
              borderRadius: 'var(--radius-sm)',
              background: selected === opt.key ? 'var(--paper)' : 'var(--white)',
              color: selected === opt.key ? 'var(--ink)' : 'var(--ink2)',
              textAlign: 'left',
              fontSize: 14,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn" onClick={currentQ === 0 ? onBack : () => onNext(currentQ - 1)}>
          ← Back
        </button>
        <button
          className="btn btn-primary"
          onClick={handleNext}
          disabled={!selected}
          style={{ opacity: selected ? 1 : 0.4, pointerEvents: selected ? 'auto' : 'none' }}
        >
          {isLast ? 'See results' : 'Next'} →
        </button>
      </div>
    </div>
  )
}
