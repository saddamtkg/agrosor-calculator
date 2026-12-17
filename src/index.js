// ==========================================================================
// সব হিসাব একসাথে চালানোর একটি ফাংশন। পর্দা (App) এটাই ডাকে।
// ==========================================================================

import { calculate } from './logic/calc.js'
import { runChecks, extraInfo } from './logic/checks.js'
import { makeComments } from './logic/comments.js'
import { priorYesTemplates, priorNoTemplates, visitTemplates } from './data/commentTemplates.js'

export function buildForm(inputs, projects, settings) {
  const result = calculate(inputs, projects, settings)
  const checks = runChecks(result, settings)
  const comments = makeComments(result, {
    priorYes: priorYesTemplates,
    priorNo: priorNoTemplates,
    visit: visitTemplates,
  })
  return { result, checks, comments, info: extraInfo(result), allOk: checks.every((c) => c.ok) }
}
