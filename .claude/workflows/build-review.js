export const meta = {
  name: 'build-review',
  description: 'One builder edits, read-only reviewers check each round, a proof agent verifies the acceptance bar',
  whenToUse: 'Any website change that needs agents: mode "plan" returns a plan for the lead to approve; mode "build" executes an approved plan with review rounds and a final proof.',
  phases: [
    { title: 'Plan', detail: 'builder drafts a plan, edits nothing' },
    { title: 'Build', detail: 'the only agent that edits files' },
    { title: 'Review', detail: 'read-only reviewers, in parallel' },
    { title: 'Proof', detail: 'runs the acceptance checks alone, so timings are not skewed' },
  ],
}

// args: {
//   mode: 'plan' | 'build',
//   goal, acceptance, scope, context,   // strings
//   plan,                               // approved plan text (build mode)
//   branch,                             // e.g. 'unslop-speed'; never main
//   checks: [cmd],                      // must pass before every push
//   reviewers: [{key, brief}],          // read-only lenses
//   proof,                              // how to prove `acceptance` (optional)
//   maxRounds                           // default 2
// }
const A = args || {}
const ROUNDS = A.maxRounds || 2
const BRIEF = `GOAL: ${A.goal}
ACCEPTANCE (what "done" means): ${A.acceptance}
SCOPE (files you may touch): ${A.scope}
BRANCH: ${A.branch} — never commit to main, never merge, never force-push, never run \`netlify deploy\`, never touch .env or secrets.
CONTEXT: ${A.context || '-'}`

const PLAN = { type: 'object', properties: {
  plan: { type: 'string' }, files: { type: 'array', items: { type: 'string' } },
  risks: { type: 'array', items: { type: 'string' } }, questions: { type: 'array', items: { type: 'string' } },
}, required: ['plan', 'files', 'risks', 'questions'] }

const BUILD = { type: 'object', properties: {
  commits: { type: 'array', items: { type: 'string' } },
  summary: { type: 'string' },
  rejected: { type: 'array', items: { type: 'string' }, description: 'findings you did not fix, each with why' },
  checks_passed: { type: 'boolean' },
}, required: ['commits', 'summary', 'rejected', 'checks_passed'] }

const FINDINGS = { type: 'object', properties: {
  verdict: { type: 'string', enum: ['ship', 'fix'] },
  findings: { type: 'array', items: { type: 'object', properties: {
    severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
    where: { type: 'string' }, problem: { type: 'string' }, fix: { type: 'string' },
  }, required: ['severity', 'where', 'problem', 'fix'] } },
}, required: ['verdict', 'findings'] }

const PROOF = { type: 'object', properties: {
  passed: { type: 'boolean' }, evidence: { type: 'string' },
  failures: { type: 'array', items: { type: 'string' } },
}, required: ['passed', 'evidence', 'failures'] }

if (A.mode === 'plan') {
  phase('Plan')
  return await agent(`You are the BUILDER. Write a plan for the lead to approve. Edit NOTHING.
${BRIEF}
Read the code the change touches first. Return: the plan as ordered steps with the files each touches, risks, and any question only the owner (Vaidik) can answer.`,
    { label: 'builder:plan', phase: 'Plan', schema: PLAN })
}

const commits = []
let open = []          // findings carried into the next build round
let proof = null
for (let round = 1; round <= ROUNDS; round++) {
  const built = await agent(`You are the BUILDER, the ONLY agent allowed to edit files. Round ${round}/${ROUNDS}.
${BRIEF}
APPROVED PLAN (the lead reviewed it; follow it, don't widen it):
${A.plan}
${open.length ? `OPEN FINDINGS from reviewers/proof — fix each, or reject it with a reason if it's wrong:\n${JSON.stringify(open, null, 1)}` : 'No open findings yet: execute the plan.'}
Work on ${A.branch}: \`git pull --rebase\` before each push, small logical commits, push each. Before each push these must pass: ${(A.checks || []).join(' ; ') || 'none listed'}.
If you hit a decision only Vaidik can make, don't guess: leave it undone and list it in \`rejected\`.`,
    { label: `builder:r${round}`, phase: 'Build', schema: BUILD })
  if (!built) { log(`Builder failed in round ${round}; stopping.`); break }
  commits.push(...built.commits)
  log(`Round ${round}: ${built.commits.length} commits. ${built.summary}`)

  phase('Review')
  const reviews = await parallel((A.reviewers || []).map(r => () => agent(`You are the ${r.key.toUpperCase()} REVIEWER. READ-ONLY: never edit, commit or push. Do NOT run Lighthouse or other timing tests (a separate proof agent does, alone).
${BRIEF}
YOUR LENS: ${r.brief}
Review what changed: \`git fetch && git diff main...origin/${A.branch}\`; this round's commits: ${built.commits.join(', ') || '(none)'}.
Builder's notes: ${built.summary}. Builder rejected: ${JSON.stringify(built.rejected)} — if a rejection is wrong, report it again with the reason.
Report only problems you confirmed (reproduced, or read in the code with a concrete failure scenario). No nits presented as blockers. verdict "ship" only if nothing blocker/major remains.`,
    { label: `review:${r.key}:r${round}`, phase: 'Review', schema: FINDINGS })))
  open = reviews.filter(Boolean).flatMap((r, i) => r.findings
    .filter(f => f.severity !== 'minor')
    .map(f => ({ ...f, from: (A.reviewers[i] || {}).key })))
  const minors = reviews.filter(Boolean).flatMap(r => r.findings.filter(f => f.severity === 'minor'))
  log(`Round ${round} review: ${open.length} blocker/major, ${minors.length} minor.`)
  if (open.length) continue

  if (!A.proof) break
  proof = await agent(`You are the PROOF agent. READ-ONLY. You alone run timing tests, so nothing else competes for the CPU.
${BRIEF}
PROVE THE ACCEPTANCE BAR: ${A.proof}
Report raw numbers per run and where the JSON/output is saved. passed=true only if every required run meets the bar.`,
    { label: `proof:r${round}`, phase: 'Proof', schema: PROOF })
  if (proof && proof.passed) break
  open = (proof ? proof.failures : ['proof agent failed']).map(f => ({ severity: 'blocker', where: 'acceptance', problem: f, fix: 'make the acceptance bar pass', from: 'proof' }))
}

return { done: !open.length && (!A.proof || (proof && proof.passed)), commits, open, proof }
