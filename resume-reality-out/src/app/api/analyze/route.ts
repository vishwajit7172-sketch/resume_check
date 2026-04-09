import { NextRequest, NextResponse } from 'next/server'
import { generateFallback } from '@/lib/fallback'

export async function POST(req: NextRequest) {
  try {
    const { resumeText, targetRole } = await req.json()

    if (!resumeText || !targetRole) {
      return NextResponse.json({ error: 'Missing resumeText or targetRole' }, { status: 400 })
    }

    const prompt = `You are a brutal but fair resume analyzer. Analyze this resume for the role of "${targetRole}".

Resume:
${resumeText.slice(0, 4000)}

Return ONLY a valid JSON object — no markdown fences, no preamble, no extra text. Use this exact structure:
{
  "score": <integer 0-100>,
  "scoreLabel": <"Below Average" | "Average" | "Competitive" | "Strong">,
  "behindPct": <integer — what % of candidates are BETTER than this person for this role>,
  "breakdown": {
    "skills": {"score": <0-30>, "max": 30},
    "experience": {"score": <0-20>, "max": 20},
    "projects": {"score": <0-20>, "max": 20},
    "proof": {"score": <0-15>, "max": 15},
    "clarity": {"score": <0-15>, "max": 15}
  },
  "feedback": [<3-4 short, direct, uncomfortable observations about why this resume fails for this role>],
  "gaps": [
    {"skill": "<specific skill name>", "have": <true|false>},
    {"skill": "<specific skill name>", "have": <true|false>},
    {"skill": "<specific skill name>", "have": <true|false>},
    {"skill": "<specific skill name>", "have": <true|false>},
    {"skill": "<specific skill name>", "have": <true|false>}
  ],
  "matchPct": <integer 0-100>,
  "actions": [<exactly 3 specific action steps, each under 15 words, starting with a strong verb>]
}

Rules:
- Be honest. Don't soften feedback.
- Base everything ONLY on actual resume content provided.
- feedback items should be direct and specific, not generic.
- gaps should name real skills expected for this role.
- score of 0-39 = Below Average, 40-59 = Average, 60-79 = Competitive, 80-100 = Strong`

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    const data = await response.json()
    const raw = (data.choices?.[0]?.message?.content || '')
      .replace(/```json|```/g, '')
      .trim()

    const result = JSON.parse(raw)
    return NextResponse.json(result)
  } catch (err) {
    console.error('Analyze error:', err)
    const body = await req.json().catch(() => ({ resumeText: '', targetRole: 'this role' }))
    return NextResponse.json(generateFallback(body.resumeText || '', body.targetRole || 'this role'))
  }
}
