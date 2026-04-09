'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import type { AppState, AnalysisResult, Screen } from '@/lib/types'
import styles from './page.module.css'

// ─── Sub-components ───────────────────────────────────────────────────────────

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className={styles.eyebrow}>{children}</p>
}

function PrimaryBtn({ onClick, children, style }: { onClick?: () => void; children: React.ReactNode; style?: React.CSSProperties }) {
  return <button className={styles.btnPrimary} onClick={onClick} style={style}>{children}</button>
}

function OutlineBtn({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  return <button className={styles.btnOutline} onClick={onClick}>{children}</button>
}

function RedBtn({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  return <button className={styles.btnRed} onClick={onClick}>{children}</button>
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return <button className={styles.backBtn} onClick={onClick}>←</button>
}

function NavBar({ onBack, right }: { onBack?: () => void; right?: React.ReactNode }) {
  return (
    <div className={styles.navBar}>
      {onBack ? <BackBtn onClick={onBack} /> : <div style={{ width: 36 }} />}
      {right}
    </div>
  )
}

function ScoreLabel({ score }: { score: number }) {
  const label = score < 40 ? 'Below Average' : score < 60 ? 'Average' : score < 80 ? 'Competitive' : 'Strong'
  const cls = score < 40 ? styles.labelRed : score < 60 ? styles.labelAmber : styles.labelGreen
  return <span className={`${styles.scoreLabel} ${cls}`}>{label}</span>
}

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className={styles.progTrack}>
      <div
        className={styles.progFill}
        style={{ width: `${pct}%`, background: color, transition: 'width 1s cubic-bezier(0.4,0,0.2,1)' }}
      />
    </div>
  )
}

// ─── Screens ──────────────────────────────────────────────────────────────────

function LandingScreen({ onContinue }: {
  onContinue: (resumeText: string, fileName: string) => void
}) {
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setText(result || '')
    }
    reader.readAsText(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleContinue = () => {
    if (!text.trim()) {
      alert('Please upload a resume or paste your resume text first.')
      return
    }
    onContinue(text, fileName)
  }

  return (
    <div className={styles.screen}>
      <div style={{ marginBottom: 'auto', paddingTop: 20 }}>
        <Eyebrow>Reality Check</Eyebrow>
        <h1 className={styles.h1}>
          Think your resume is strong?{' '}
          <span style={{ color: 'var(--muted)' }}>Let&apos;s check.</span>
        </h1>
        <p className={styles.subtext}>Get your real score in 10 seconds.<br />No sugarcoating. No false hope.</p>
      </div>

      <div className={styles.formStack}>
        <div
          className={`${styles.uploadZone} ${dragging ? styles.uploadDragging : ''} ${fileName ? styles.uploadDone : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            style={{ display: 'none' }}
            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
          />
          <div className={styles.uploadIcon}>{fileName ? '✅' : '📄'}</div>
          <div className={styles.uploadTitle}>{fileName || 'Upload Resume'}</div>
          <div className={styles.uploadSub}>{fileName ? 'File ready' : 'PDF, DOC, DOCX, TXT — or drag & drop'}</div>
        </div>

        <div className={styles.divider}><span>or</span></div>

        <textarea
          className={styles.resumeTextarea}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your resume text here… include skills, experience, projects, education, links"
        />

        <PrimaryBtn onClick={handleContinue}>Check My Score →</PrimaryBtn>
        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--dim)' }}>Free. No signup required.</p>
      </div>
    </div>
  )
}

const PRESET_ROLES = [
  { emoji: '💻', label: 'Software Developer' },
  { emoji: '📱', label: 'Digital Marketing' },
  { emoji: '📊', label: 'Data Analyst' },
  { emoji: '💼', label: 'Sales Executive' },
  { emoji: '🎨', label: 'UI/UX Designer' },
  { emoji: '🚀', label: 'Product Manager' },
]

function RolesScreen({ onBack, onContinue }: {
  onBack: () => void
  onContinue: (role: string) => void
}) {
  const [selected, setSelected] = useState('')
  const [custom, setCustom] = useState('')

  const activeRole = custom || selected

  const handleContinue = () => {
    if (!activeRole.trim()) {
      alert('Please select or type your target role.')
      return
    }
    onContinue(activeRole)
  }

  return (
    <div className={styles.screen}>
      <NavBar onBack={onBack} right={<span style={{ fontSize: 13, color: 'var(--muted)' }}>Step 1 of 2</span>} />
      <Eyebrow>Target Role</Eyebrow>
      <h2 className={styles.h2}>What role are you aiming for?</h2>
      <p className={styles.subtext} style={{ marginBottom: 24 }}>Be honest. This determines your reality check.</p>

      <div className={styles.roleGrid}>
        {PRESET_ROLES.map((r) => (
          <button
            key={r.label}
            className={`${styles.roleCard} ${selected === r.label && !custom ? styles.roleSelected : ''}`}
            onClick={() => { setSelected(r.label); setCustom('') }}
          >
            {r.emoji} {r.label}
          </button>
        ))}
      </div>

      <input
        type="text"
        className={styles.roleInput}
        value={custom}
        onChange={(e) => { setCustom(e.target.value); setSelected('') }}
        placeholder="Or type your target role…"
      />

      <PrimaryBtn onClick={handleContinue} style={{ marginTop: 20 }}>Show My Reality →</PrimaryBtn>
    </div>
  )
}

function LoadingScreen() {
  const steps = [
    'Checking your skills',
    'Comparing with real candidates',
    'Finding what\'s missing',
    'Calculating actual chances',
    'Preparing your reality check',
  ]
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const iv = setInterval(() => {
      setActiveStep((p) => Math.min(p + 1, steps.length))
    }, 900)
    return () => clearInterval(iv)
  }, [steps.length])

  return (
    <div className={styles.screen}>
      <div className={styles.loaderWrap}>
        <div>
          <Eyebrow>Analyzing</Eyebrow>
          <h2 className={styles.h2} style={{ textAlign: 'center', fontSize: 20 }}>Analyzing your resume…</h2>
        </div>
        <div className={styles.spinner} />
        <div className={styles.loadSteps}>
          {steps.map((s, i) => (
            <div
              key={i}
              className={`${styles.loadStep} ${i < activeStep ? styles.stepDone : ''} ${i === activeStep ? styles.stepActive : ''}`}
            >
              <div className={styles.stepDot} />
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ResultScreen({ result, role, onBreakdown, onRestart }: {
  result: AnalysisResult
  role: string
  onBreakdown: () => void
  onRestart: () => void
}) {
  const [displayScore, setDisplayScore] = useState(0)

  useEffect(() => {
    const target = result.score
    let current = 0
    const step = Math.ceil(target / 40)
    const iv = setInterval(() => {
      current = Math.min(current + step, target)
      setDisplayScore(current)
      if (current >= target) clearInterval(iv)
    }, 30)
    return () => clearInterval(iv)
  }, [result.score])

  const scoreColor = result.score < 40 ? 'var(--red)' : result.score < 70 ? 'var(--amber)' : 'var(--green)'

  return (
    <div className={styles.screen}>
      <NavBar right={<span className={styles.tag}>{role}</span>} />

      <div className={styles.scoreCenter}>
        <p style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 500 }}>
          Reality Score
        </p>
        <div className={styles.scoreBig} style={{ color: scoreColor }}>
          {displayScore}
        </div>
        <ScoreLabel score={result.score} />
        <p className={styles.rankTxt}>
          You are behind <strong style={{ color: 'var(--txt)' }}>{result.behindPct}%</strong> of candidates<br />
          applying for this role.
        </p>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <PrimaryBtn onClick={onBreakdown}>See Full Breakdown →</PrimaryBtn>
        <OutlineBtn onClick={onRestart}>Start Over</OutlineBtn>
      </div>
    </div>
  )
}

const BREAKDOWN_CATS = [
  { key: 'skills', label: 'Skills', desc: 'What you know' },
  { key: 'experience', label: 'Experience', desc: 'What you\'ve done' },
  { key: 'projects', label: 'Projects', desc: 'Proof of work' },
  { key: 'proof', label: 'Proof', desc: 'Can you prove it?' },
  { key: 'clarity', label: 'Clarity', desc: 'Resume quality' },
] as const

function BreakdownScreen({ result, onBack, onNext }: {
  result: AnalysisResult
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className={styles.screen}>
      <NavBar onBack={onBack} />
      <p className={styles.sectionTitle}>Where you actually stand</p>
      <p className={styles.sectionSub}>Recruiters don&apos;t guess. They compare.</p>

      <div className={styles.progWrap}>
        {BREAKDOWN_CATS.map((c) => {
          const d = result.breakdown[c.key]
          const pct = Math.round((d.score / d.max) * 100)
          const color = pct < 40 ? 'var(--red)' : pct < 70 ? 'var(--amber)' : 'var(--green)'
          return (
            <div key={c.key} className={styles.progRow}>
              <div className={styles.progHeader}>
                <div>
                  <span className={styles.progName}>{c.label}</span>
                  <span style={{ fontSize: 11, color: 'var(--dim)', marginLeft: 6 }}>{c.desc}</span>
                </div>
                <span className={styles.progScore}>{d.score}/{d.max}</span>
              </div>
              <ProgressBar value={d.score} max={d.max} color={color} />
            </div>
          )
        })}
      </div>

      <div className={styles.totalCard}>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>TOTAL SCORE</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span className={styles.totalNum}>{result.score}</span>
          <span style={{ fontSize: 16, color: 'var(--dim)' }}>/100</span>
        </div>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 20 }}>
        <OutlineBtn onClick={onNext}>See Reality Check →</OutlineBtn>
      </div>
    </div>
  )
}

function FeedbackScreen({ result, onBack, onNext }: {
  result: AnalysisResult
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className={styles.screen}>
      <NavBar onBack={onBack} />
      <p className={styles.sectionTitle}>Why you&apos;re getting ignored</p>
      <p className={styles.sectionSub}>This is uncomfortable. Read it anyway.</p>

      <div className={styles.feedbackList}>
        {result.feedback.map((f, i) => (
          <div key={i} className={styles.feedbackItem}>
            <span className={styles.feedbackIcon}>✗</span>
            <span className={styles.feedbackTxt}>{f}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 20 }}>
        <OutlineBtn onClick={onNext}>See Market Gap →</OutlineBtn>
      </div>
    </div>
  )
}

function GapScreen({ result, role, onBack, onNext }: {
  result: AnalysisResult
  role: string
  onBack: () => void
  onNext: () => void
}) {
  const summaryTxt =
    result.matchPct >= 60
      ? 'You\'re closer than average. Close the remaining gaps fast.'
      : result.matchPct >= 40
      ? 'You match about half. The gaps are real and fixable.'
      : 'You match less than half of what this role demands.'

  return (
    <div className={styles.screen}>
      <NavBar onBack={onBack} />
      <p className={styles.sectionTitle}>What the market expects vs you</p>
      <p className={styles.sectionSub}>Companies aren&apos;t rejecting you randomly.</p>

      <div className={styles.matchCard}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 2 }}>SKILLS MATCH</div>
          <div
            className={styles.matchBig}
            style={{ color: result.matchPct < 50 ? 'var(--red)' : result.matchPct < 70 ? 'var(--amber)' : 'var(--green)' }}
          >
            {result.matchPct}%
          </div>
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', maxWidth: 160, textAlign: 'right', lineHeight: 1.5 }}>
          {summaryTxt}
        </p>
      </div>

      <div className={styles.gapSections}>
        {result.gaps.map((g, i) => (
          <div key={i} className={styles.gapRow}>
            <span className={styles.gapSkill}>{g.skill}</span>
            <span className={`${styles.gapStatus} ${g.have ? styles.gapHave : styles.gapMissing}`}>
              {g.have ? '✓ Have' : '✗ Missing'}
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 20 }}>
        <OutlineBtn onClick={onNext}>See Action Plan →</OutlineBtn>
      </div>
    </div>
  )
}

function ActionScreen({ result, onBack, onNext }: {
  result: AnalysisResult
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className={styles.screen}>
      <NavBar onBack={onBack} />
      <p className={styles.sectionTitle}>What to fix. Start today.</p>
      <p className={styles.sectionSub}>No motivation. Just action.</p>

      <div className={styles.actionList}>
        {result.actions.map((a, i) => (
          <div key={i} className={styles.actionStep}>
            <div className={styles.stepNum}>{i + 1}</div>
            <div className={styles.stepTxt}>{a}</div>
          </div>
        ))}
      </div>

      <div className={styles.redNote}>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
          Do this, then come back and re-check. Most people improve their score within 7 days.
        </p>
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 20 }}>
        <RedBtn onClick={onNext}>See Full Report →</RedBtn>
      </div>
    </div>
  )
}

function FinalScreen({ result, role, onRestart }: {
  result: AnalysisResult
  role: string
  onRestart: () => void
}) {
  const downloadReport = () => {
    const lines = [
      'RESUME REALITY CHECK REPORT',
      `Role: ${role}`,
      `Score: ${result.score}/100 — ${result.scoreLabel}`,
      `Behind: ${result.behindPct}% of candidates are ahead of you`,
      `Market Match: ${result.matchPct}%`,
      '',
      'REALITY CHECK',
      ...(result.feedback || []).map((f) => `• ${f}`),
      '',
      'SKILL GAPS',
      ...(result.gaps || []).map((g) => `${g.have ? '✓' : '✗'} ${g.skill}`),
      '',
      'ACTION PLAN',
      ...(result.actions || []).map((a, i) => `${i + 1}. ${a}`),
      '',
      'Generated by Resume Reality Check — resumereality.in',
    ].join('\n')

    const blob = new Blob([lines], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'resume-reality-check.txt'
    a.click()
  }

  const shareScore = () => {
    const txt = `My resume reality score: ${result.score}/100 for ${role}. I'm behind ${result.behindPct}% of candidates. Time to fix it. → resumereality.in`
    if (navigator.share) {
      navigator.share({ text: txt })
    } else {
      navigator.clipboard.writeText(txt).then(() => alert('Score copied to clipboard!'))
    }
  }

  return (
    <div className={styles.screen}>
      <div style={{ paddingTop: 20, marginBottom: 'auto' }}>
        <Eyebrow>Done</Eyebrow>
        <h2 className={styles.h2}>Now it&apos;s<br />your move.</h2>
        <p className={styles.subtext} style={{ marginTop: 10 }}>
          Most people read this and change nothing.<br />That&apos;s why they stay stuck.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
        <button className={styles.finalBtn} onClick={onRestart}>
          <span>Re-check after improvement</span>
          <span style={{ color: 'var(--muted)' }}>→</span>
        </button>
        <button className={styles.finalBtn} onClick={downloadReport}>
          <span>Download report</span>
          <span style={{ color: 'var(--muted)' }}>↓</span>
        </button>
        <button className={styles.finalBtn} onClick={shareScore}>
          <span>Share my score</span>
          <span style={{ color: 'var(--muted)' }}>↗</span>
        </button>
      </div>

      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--dim)', marginTop: 24 }}>Brutal, but fixable.</p>
    </div>
  )
}

// ─── App Shell ────────────────────────────────────────────────────────────────

const INITIAL_STATE: AppState = {
  resumeText: '',
  fileName: '',
  targetRole: '',
  result: null,
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [state, setState] = useState<AppState>(INITIAL_STATE)

  const goTo = useCallback((s: Screen) => {
    setScreen(s)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleLandingContinue = (resumeText: string, fileName: string) => {
    setState((p) => ({ ...p, resumeText, fileName }))
    goTo('roles')
  }

  const handleRolesContinue = async (role: string) => {
    setState((p) => ({ ...p, targetRole: role }))
    goTo('loading')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: state.resumeText, targetRole: role }),
      })
      const result: AnalysisResult = await res.json()
      setState((p) => ({ ...p, result }))
    } catch (e) {
      console.error(e)
    }

    // Minimum loading time for psychology
    await new Promise((r) => setTimeout(r, 4800))
    goTo('result')
  }

  const restart = () => {
    setState(INITIAL_STATE)
    goTo('landing')
  }

  const r = state.result

  return (
    <main className={styles.app}>
      {screen === 'landing' && (
        <LandingScreen onContinue={handleLandingContinue} />
      )}
      {screen === 'roles' && (
        <RolesScreen onBack={() => goTo('landing')} onContinue={handleRolesContinue} />
      )}
      {screen === 'loading' && <LoadingScreen />}
      {screen === 'result' && r && (
        <ResultScreen result={r} role={state.targetRole} onBreakdown={() => goTo('breakdown')} onRestart={restart} />
      )}
      {screen === 'breakdown' && r && (
        <BreakdownScreen result={r} onBack={() => goTo('result')} onNext={() => goTo('feedback')} />
      )}
      {screen === 'feedback' && r && (
        <FeedbackScreen result={r} onBack={() => goTo('breakdown')} onNext={() => goTo('gap')} />
      )}
      {screen === 'gap' && r && (
        <GapScreen result={r} role={state.targetRole} onBack={() => goTo('feedback')} onNext={() => goTo('action')} />
      )}
      {screen === 'action' && r && (
        <ActionScreen result={r} onBack={() => goTo('gap')} onNext={() => goTo('final')} />
      )}
      {screen === 'final' && r && (
        <FinalScreen result={r} role={state.targetRole} onRestart={restart} />
      )}
    </main>
  )
}
