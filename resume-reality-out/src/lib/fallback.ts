import type { AnalysisResult } from './types'

export function generateFallback(resumeText: string, targetRole: string): AnalysisResult {
  const txt = resumeText.toLowerCase()
  const hasLinks = txt.includes('github') || txt.includes('portfolio') || txt.includes('http')
  const hasProjects = txt.includes('project') || txt.includes('built') || txt.includes('developed')
  const hasExp = txt.includes('year') || txt.includes('experience') || txt.includes('worked')
  const hasMetrics = /\d+%|\d+x|\$\d+|\d+ users|\d+ clients/.test(txt)

  let score = 18
  if (hasLinks) score += 14
  if (hasProjects) score += 12
  if (hasExp) score += 10
  if (hasMetrics) score += 8
  score = Math.min(score, 72)

  const scoreLabel =
    score < 40 ? 'Below Average' : score < 60 ? 'Average' : score < 80 ? 'Competitive' : 'Strong'

  const behindPct = Math.max(10, 100 - score - Math.floor(Math.random() * 8))

  return {
    score,
    scoreLabel,
    behindPct,
    breakdown: {
      skills: { score: Math.round(score * 0.3), max: 30 },
      experience: { score: hasExp ? Math.round(score * 0.18) : 4, max: 20 },
      projects: { score: hasProjects ? Math.round(score * 0.18) : 2, max: 20 },
      proof: { score: hasLinks ? 12 : 0, max: 15 },
      clarity: { score: hasMetrics ? 12 : 5, max: 15 },
    },
    feedback: [
      `Your profile lacks specific measurable achievements for ${targetRole}`,
      hasProjects
        ? 'Projects listed but missing impact metrics or real outcomes'
        : 'Zero proof of work — no projects, no links, nothing concrete',
      hasLinks
        ? 'Links present but portfolio depth is unclear to recruiters'
        : 'No GitHub, portfolio or live work makes you invisible to recruiters',
      'Resume reads like a duty list, not an achievement record',
    ],
    gaps: [
      { skill: 'Relevant technical skills for role', have: false },
      { skill: 'Portfolio or proof of work', have: hasLinks },
      { skill: 'Measurable project outcomes', have: hasMetrics },
      { skill: 'Industry keywords & tools', have: false },
      { skill: 'Domain experience', have: hasExp },
    ],
    matchPct: Math.round(score * 0.6),
    actions: [
      'Add 2 portfolio projects with live links and measurable results',
      `Learn the top 3 tools used in ${targetRole} roles (check 10 job listings)`,
      'Rewrite each bullet point: action verb + metric + outcome',
    ],
  }
}
