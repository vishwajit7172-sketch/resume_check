export interface BreakdownItem {
  score: number
  max: number
}

export interface GapItem {
  skill: string
  have: boolean
}

export interface AnalysisResult {
  score: number
  scoreLabel: 'Below Average' | 'Average' | 'Competitive' | 'Strong'
  behindPct: number
  breakdown: {
    skills: BreakdownItem
    experience: BreakdownItem
    projects: BreakdownItem
    proof: BreakdownItem
    clarity: BreakdownItem
  }
  feedback: string[]
  gaps: GapItem[]
  matchPct: number
  actions: string[]
}

export type Screen =
  | 'landing'
  | 'roles'
  | 'loading'
  | 'result'
  | 'breakdown'
  | 'feedback'
  | 'gap'
  | 'action'
  | 'final'

export interface AppState {
  resumeText: string
  fileName: string
  targetRole: string
  result: AnalysisResult | null
}
