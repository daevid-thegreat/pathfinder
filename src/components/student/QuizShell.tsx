'use client'

import { useState, useEffect } from 'react'
import type { Question, Programme, Recommendation, OptionKey } from '@/types'
import LandingStep from './LandingStep'
import LeadForm from './LeadForm'
import QuizStep from './QuizStep'
import ResultsStep from './ResultsStep'

type Step = 'landing' | 'lead' | 'quiz' | 'results'

interface Tenant {
  id: string
  name: string
  logo_url: string | null
  primary_colour: string
}

interface LeadData {
  name: string
  email: string
  phone_raw: string
  education_level: 'UG' | 'PG'
  track?: string
  previous_degree?: string
  job_role?: string
}

interface Props {
  tenant: Tenant
  questions: Question[]
  programmes: Programme[]
}

const STORAGE_KEY = (tid: string) => `pf_quiz_${tid}`

export default function QuizShell({ tenant, questions, programmes }: Props) {
  const [step, setStep] = useState<Step>('landing')
  const [leadData, setLeadData] = useState<LeadData | null>(null)
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({})
  const [currentQ, setCurrentQ] = useState(0)
  const [results, setResults] = useState<{
    recommendations: Recommendation[]
    confidence: number
  } | null>(null)

  // Restore quiz progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY(tenant.id))
    if (saved) {
      try {
        const { answers: a, currentQ: q } = JSON.parse(saved)
        if (a && q !== undefined) {
          setAnswers(a)
          setCurrentQ(q)
        }
      } catch {}
    }
  }, [tenant.id])

  // Persist quiz progress
  useEffect(() => {
    if (step === 'quiz') {
      localStorage.setItem(STORAGE_KEY(tenant.id), JSON.stringify({ answers, currentQ }))
    }
  }, [answers, currentQ, step, tenant.id])

  const handleLeadSubmit = (data: LeadData) => {
    setLeadData(data)
    setStep('quiz')
  }

  const handleAnswer = (questionId: string, optionKey: OptionKey) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionKey }))
  }

  const handleQuizComplete = async (finalAnswers: Record<string, OptionKey>) => {
    if (!leadData) return

    // Collect UTM params from URL
    const utm: Record<string, string> = {}
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(k => {
        const v = params.get(k)
        if (v) utm[k] = v
      })
    }

    const payload = {
      tenant_id:              tenant.id,
      ...leadData,
      consent_granted:        true,
      consent_policy_version: '1.0',
      answers: Object.entries(finalAnswers).map(([question_id, option_key]) => ({
        question_id,
        option_key,
      })),
      utm,
      client_meta: { user_agent: navigator.userAgent },
    }

    const res = await fetch('/api/quiz/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      const data = await res.json()
      setResults(data)
      localStorage.removeItem(STORAGE_KEY(tenant.id))
      setStep('results')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)' }}>
      {step === 'landing' && (
        <LandingStep tenant={tenant} onStart={() => setStep('lead')} />
      )}
      {step === 'lead' && (
        <LeadForm onSubmit={handleLeadSubmit} onBack={() => setStep('landing')} />
      )}
      {step === 'quiz' && (
        <QuizStep
          questions={questions}
          answers={answers}
          currentQ={currentQ}
          onAnswer={handleAnswer}
          onNext={(idx) => setCurrentQ(idx)}
          onComplete={handleQuizComplete}
          onBack={() => setStep('lead')}
        />
      )}
      {step === 'results' && results && (
        <ResultsStep
          tenant={tenant}
          recommendations={results.recommendations}
          confidence={results.confidence}
          onRestart={() => { setStep('landing'); setAnswers({}); setCurrentQ(0) }}
        />
      )}
    </div>
  )
}
