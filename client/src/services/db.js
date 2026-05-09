import { supabase } from '../utils/supabase.js'
import { randomQuestions } from '../utils/aptitudeQuestions.js'
import {
  generateInterviewQuestions,
  scoreAnswer,
  suggestWeakAreas,
  recommendTopics,
} from '../utils/aiService.js'

/**
 * Single thin abstraction over Supabase used by the React pages so that
 * Postgres column names (snake_case) never leak into the UI layer.
 *
 * Convention: every helper either returns the requested data, or throws.
 * Throw on the Supabase `error` object lets the caller surface a toast.
 */

function unwrap({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

const TIMER_MAP = {
  Beginner: 720,
  Intermediate: 900,
  Advanced: 1200,
}

/* ---------------------------- Auth + profiles --------------------------- */

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

export async function updateProfile(userId, patch) {
  const payload = {}
  if (patch.name !== undefined) payload.name = patch.name
  if (Array.isArray(patch.skills)) payload.skills = patch.skills
  if (Array.isArray(patch.weakAreas)) payload.weak_areas = patch.weakAreas
  if (patch.resumeUrl !== undefined) payload.resume_url = patch.resumeUrl
  if (patch.avatar !== undefined) payload.avatar = patch.avatar
  payload.updated_at = new Date().toISOString()
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data
}

/* ---------------------------- Mock interviews --------------------------- */

export async function startMockInterview({ userId, difficulty = 'Intermediate', roleFocus }) {
  const gen = generateInterviewQuestions({
    difficulty,
    roleFocus: roleFocus || 'Software Engineer',
  })
  const timer = TIMER_MAP[difficulty] || 900
  return unwrap(
    await supabase
      .from('mock_interviews')
      .insert({
        user_id: userId,
        difficulty,
        role_focus: roleFocus || 'Software Engineer',
        questions: gen.questions,
        answers: [],
        timer_seconds: timer,
        remaining_seconds: timer,
        status: 'in_progress',
        ai_notes: gen.rationale,
      })
      .select('*')
      .single()
  )
}

export async function getMockInterview(id) {
  return unwrap(await supabase.from('mock_interviews').select('*').eq('id', id).single())
}

export async function listMyMockInterviews(userId) {
  return unwrap(
    await supabase
      .from('mock_interviews')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  )
}

export async function saveMockAnswer({ interview, index, answer, remainingSeconds }) {
  const answers = Array.isArray(interview.answers) ? [...interview.answers] : []
  while (answers.length <= index) {
    answers.push({
      prompt: interview.questions?.[answers.length]?.text || '',
      answer: '',
      score: null,
    })
  }
  answers[index] = {
    prompt: interview.questions?.[index]?.text || '',
    answer: answer || '',
    score: scoreAnswer(answer, interview.difficulty),
  }
  return unwrap(
    await supabase
      .from('mock_interviews')
      .update({
        answers,
        remaining_seconds: remainingSeconds ?? interview.remaining_seconds,
        updated_at: new Date().toISOString(),
      })
      .eq('id', interview.id)
      .select('*')
      .single()
  )
}

export async function finalizeMockInterview({ interview, remainingSeconds, userId }) {
  const scores = (interview.answers || []).map((a) => a?.score || 0).filter((s) => s > 0)
  const sum = scores.reduce((a, b) => a + b, 0)
  const totalScore = scores.length ? Math.round(sum / scores.length) : 0

  const updated = unwrap(
    await supabase
      .from('mock_interviews')
      .update({
        total_score: totalScore,
        max_score: 100,
        status: 'completed',
        remaining_seconds: remainingSeconds ?? interview.remaining_seconds,
        updated_at: new Date().toISOString(),
      })
      .eq('id', interview.id)
      .select('*')
      .single()
  )

  await supabase.from('scores').insert({
    user_id: userId,
    type: 'mock_interview',
    category: interview.difficulty,
    value: totalScore,
    max: 100,
    meta: { mock_interview_id: interview.id },
  })

  return updated
}

/* ------------------------------- Aptitude ------------------------------- */

export async function startAptitudeTest({
  userId,
  category,
  questionCount = 5,
  durationSeconds = 600,
}) {
  if (!['Quantitative', 'Logical Reasoning', 'Verbal'].includes(category)) {
    throw new Error('Invalid category')
  }
  const questions = randomQuestions(category, Number(questionCount) || 5)
  const test = unwrap(
    await supabase
      .from('aptitude_tests')
      .insert({
        user_id: userId,
        category,
        questions,
        responses: [],
        total_questions: questions.length,
        duration_seconds: Number(durationSeconds) || 600,
        status: 'in_progress',
      })
      .select('*')
      .single()
  )
  // Hide correctIndex from caller
  return {
    ...test,
    questions: (test.questions || []).map((q) => ({
      id: q.id,
      text: q.text,
      options: q.options,
    })),
  }
}

export async function listMyAptitudeTests(userId) {
  return unwrap(
    await supabase
      .from('aptitude_tests')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
  )
}

export async function submitAptitudeTest({ id, userId, responses, timeUsedSeconds }) {
  const test = unwrap(
    await supabase.from('aptitude_tests').select('*').eq('id', id).single()
  )

  const safeResponses = responses || []
  let correct = 0
  ;(test.questions || []).forEach((q) => {
    const r = safeResponses.find((x) => x.questionId === q.id)
    if (r && r.selectedIndex === q.correctIndex) correct += 1
  })
  const total = test.total_questions || (test.questions || []).length
  const score = total ? Math.round((correct / total) * 100) : 0

  const updated = unwrap(
    await supabase
      .from('aptitude_tests')
      .update({
        responses: safeResponses,
        time_used_seconds: timeUsedSeconds ?? null,
        score,
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single()
  )

  await supabase.from('scores').insert({
    user_id: userId,
    type: 'aptitude',
    category: test.category,
    value: score,
    max: 100,
    meta: { aptitude_test_id: id },
  })

  const breakdown = (test.questions || []).map((q) => {
    const r = safeResponses.find((x) => x.questionId === q.id)
    return {
      id: q.id,
      selectedIndex: r?.selectedIndex,
      correctIndex: q.correctIndex,
      correct: r?.selectedIndex === q.correctIndex,
    }
  })

  return { test: updated, breakdown, correctCount: correct }
}

/* ------------------------------ Progress ------------------------------- */

export async function listProgress(userId) {
  return unwrap(
    await supabase
      .from('progress_tracking')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
  )
}

export async function upsertProgress({ userId, topic, progressPercent, streak }) {
  const row = {
    user_id: userId,
    topic,
    progress_percent: Math.min(100, Math.max(0, Number(progressPercent) || 0)),
    last_activity: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  if (streak !== undefined) row.streak = Number(streak)
  return unwrap(
    await supabase
      .from('progress_tracking')
      .upsert(row, { onConflict: 'user_id,topic' })
      .select('*')
      .single()
  )
}

export async function dashboardSummary(userId) {
  const [mockCountRes, aptCountRes, latestMockRes, latestAptRes, scoresRes, progressRes] =
    await Promise.all([
      supabase
        .from('mock_interviews')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'completed'),
      supabase
        .from('aptitude_tests')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'completed'),
      supabase
        .from('mock_interviews')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('aptitude_tests')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'completed')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('scores')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(12),
      supabase.from('progress_tracking').select('*').eq('user_id', userId),
    ])

  const errors = [
    mockCountRes.error,
    aptCountRes.error,
    latestMockRes.error,
    latestAptRes.error,
    scoresRes.error,
    progressRes.error,
  ].filter(Boolean)
  if (errors.length) throw new Error(errors.map((e) => e.message).join('; '))

  const scores = scoresRes.data || []
  const mockOnly = scores.filter((s) => s.type === 'mock_interview')
  const aptOnly = scores.filter((s) => s.type === 'aptitude')
  const avgMock = mockOnly.length
    ? mockOnly.reduce((a, s) => a + Number(s.value), 0) / mockOnly.length
    : 0
  const avgApt = aptOnly.length
    ? aptOnly.reduce((a, s) => a + Number(s.value), 0) / aptOnly.length
    : 0

  return {
    completedMocks: mockCountRes.count || 0,
    completedAptitude: aptCountRes.count || 0,
    latestMockScore: latestMockRes.data?.total_score ?? null,
    latestAptitudeScore: latestAptRes.data?.score ?? null,
    averageMockScore: Math.round(avgMock),
    averageAptitudeScore: Math.round(avgApt),
    scores,
    progress: progressRes.data || [],
  }
}

/* ----------------------------- Experiences ----------------------------- */

export async function listExperiences() {
  return unwrap(
    await supabase
      .from('interview_experiences')
      .select('*, profile:profiles(name, avatar)')
      .eq('flagged', false)
      .eq('moderated', false)
      .order('created_at', { ascending: false })
  )
}

export async function createExperience({ userId, ...payload }) {
  return unwrap(
    await supabase
      .from('interview_experiences')
      .insert({
        user_id: userId,
        company: payload.company,
        role: payload.role || '',
        difficulty: payload.difficulty || 'Medium',
        rounds: payload.rounds || [],
        tips: payload.tips || '',
        story: payload.story || '',
      })
      .select('*, profile:profiles(name, avatar)')
      .single()
  )
}

export async function deleteOwnExperience({ id, userId }) {
  const { error } = await supabase
    .from('interview_experiences')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}

/* -------------------------------- AI ----------------------------------- */

export async function aiInsights(userId) {
  const [profile, progressRes, scoresRes] = await Promise.all([
    fetchProfile(userId),
    supabase.from('progress_tracking').select('*').eq('user_id', userId),
    supabase
      .from('scores')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
  ])
  if (progressRes.error) throw new Error(progressRes.error.message)
  if (scoresRes.error) throw new Error(scoresRes.error.message)

  const payload = suggestWeakAreas({
    progressDocs: progressRes.data || [],
    recentScores: scoresRes.data || [],
    skills: profile?.skills || [],
  })

  await supabase.from('ai_usage_log').insert({
    user_id: userId,
    action: 'insights',
    provider: payload.provider,
  })

  return payload
}

export async function aiTopicRecommendations({ userId, weakAreas }) {
  const recommendations = recommendTopics(weakAreas || [])
  await supabase.from('ai_usage_log').insert({
    user_id: userId,
    action: 'topic_recommendations',
    provider: 'heuristic',
  })
  return recommendations
}

export async function aiPreviewQuestions({ userId, difficulty, roleFocus }) {
  const gen = generateInterviewQuestions({
    difficulty: difficulty || 'Intermediate',
    roleFocus: roleFocus || 'Software Engineer',
  })
  await supabase.from('ai_usage_log').insert({
    user_id: userId,
    action: 'preview_questions',
    provider: gen.provider,
  })
  return gen
}

/* ------------------------------- Admin --------------------------------- */

export async function adminStats() {
  const [users, admins, experiences, mocks, aptitude, scores] = await Promise.all([
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'student'),
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'admin'),
    supabase.from('interview_experiences').select('*', { count: 'exact', head: true }),
    supabase.from('mock_interviews').select('*', { count: 'exact', head: true }),
    supabase.from('aptitude_tests').select('*', { count: 'exact', head: true }),
    supabase.from('scores').select('*', { count: 'exact', head: true }),
  ])
  return {
    users: users.count || 0,
    admins: admins.count || 0,
    experiences: experiences.count || 0,
    mocks: mocks.count || 0,
    aptitude: aptitude.count || 0,
    scores: scores.count || 0,
  }
}

export async function adminListUsers() {
  return unwrap(
    await supabase.from('profiles').select('*').order('created_at', { ascending: false })
  )
}

export async function adminListExperiences() {
  return unwrap(
    await supabase
      .from('interview_experiences')
      .select('*, profile:profiles(name, email)')
      .order('created_at', { ascending: false })
  )
}

export async function adminDeleteUser({ id, currentUserId }) {
  if (id === currentUserId) throw new Error('Cannot delete yourself')
  const { data: target, error: tErr } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', id)
    .single()
  if (tErr) throw new Error(tErr.message)
  if (target?.role === 'admin') throw new Error('Cannot delete another admin')
  const { error } = await supabase.from('profiles').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminDeleteExperience(id) {
  const { error } = await supabase.from('interview_experiences').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminToggleFlagExperience(id) {
  const { data: current, error: gErr } = await supabase
    .from('interview_experiences')
    .select('flagged')
    .eq('id', id)
    .single()
  if (gErr) throw new Error(gErr.message)
  return unwrap(
    await supabase
      .from('interview_experiences')
      .update({ flagged: !current.flagged, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single()
  )
}

export async function adminAiUsageLog() {
  return unwrap(
    await supabase
      .from('ai_usage_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
  )
}
