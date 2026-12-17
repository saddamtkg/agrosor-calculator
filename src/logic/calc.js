// ==========================================================================
// হিসাবের মূল ইঞ্জিন। সব নিয়ম এই ফাইলে।
// এখানে শুধু হিসাব আছে, পর্দার কোনো কিছু নেই।
//
// হিসাবের ক্রম (শিটের মতোই):
//   ১. মোট পরিচালন ব্যয় P ঠিক করা   ২. আয় ও লাভ   ৩. নিজস্ব তহবিল N (P-এর উপরে)
//   ৪. ০৪ নং   ৫. ০৩ নং
// ভ্যারিয়েশন নম্বর (১-১০) বদলালে ব্যয়ের ভাগ ও অঙ্ক সামান্য বদলায়।
// ==========================================================================

import { roundTo, ceilTo, amountWords } from './format.js'
import { FALLBACK_PROJECT_NAME } from '../data/defaultProjects.js'
import { numberWords } from '../data/numberWords.js'

const sin = Math.sin

// নাম ধরে প্রকল্প খোঁজা। না পেলে "অন্যান্য দোকান-ব্যবসা" ব্যবহার হয়।
export function findProject(projects, name) {
  const found = projects.find((p) => p.name === name)
  if (found) return { project: found, known: true }
  const fallback = projects.find((p) => p.name === FALLBACK_PROJECT_NAME) || projects[projects.length - 1]
  return { project: fallback, known: false }
}

// ঋণ অনুযায়ী মোট পরিচালন ব্যয়ের মাত্রা (সরলরেখায় মাঝের মান)
export function scaleExpense(loan, points) {
  const pts = [...points].sort((a, b) => a[0] - b[0])
  const first = pts[0]
  const last = pts[pts.length - 1]
  if (loan <= first[0]) return (first[1] * loan) / first[0]
  if (loan >= last[0]) return (last[1] * loan) / last[0]
  let i = 0
  for (let k = 0; k < pts.length; k++) if (pts[k][0] <= loan) i = k
  const [a1, b1] = pts[i]
  const [a2, b2] = pts[i + 1]
  return b1 + ((loan - a1) * (b2 - b1)) / (a2 - a1)
}

// যেকোনো সংখ্যা দিলে ১ থেকে ১০-এর মধ্যে আনে
export function normalizeVariation(x) {
  if (!Number.isFinite(x)) return 1
  return ((Math.floor(x) - 1) % 10 + 10) % 10 + 1
}

export function calculate(inputs, projects, settings) {
  const L = inputs.loan
  const S = inputs.savings
  const C = inputs.orgProfit
  const prior = inputs.priorLoan > 0 ? inputs.priorLoan : 0
  const WO = inputs.workersOutside > 0 ? inputs.workersOutside : 0
  const exp = inputs.expensePct / 100
  const v = normalizeVariation(inputs.variation)
  const pOverride = inputs.expenseOverride > 0 ? inputs.expenseOverride : 0
  const incomeOverride = inputs.incomeOverride > 0 ? inputs.incomeOverride : 0
  const { project, known } = findProject(projects, inputs.projectName)

  // ---- ধাপ ১ ও ২: মোট ব্যয় P, আয় ও লাভ ----
  const pScale = scaleExpense(L, settings.scalePoints)
  const pAdjusted = pScale * (1 + (v - 5.5) * 0.012)
  let income
  if (incomeOverride > 0) income = incomeOverride
  else if (pOverride > 0) income = Math.round(pOverride / exp)
  else income = roundTo(pAdjusted / exp, -3)
  const P = pOverride > 0 ? pOverride : Math.round(income * exp)
  const profit = income - P

  // ---- ০৬ নং-এর ব্যয়ের ছয় লাইন ----
  const rem = P - C // সংস্থার লাভ বাদে বাকি ব্যয়
  const monthlyPay = project.basePay * Math.pow(L / 100000, 0.25) * (1 + 0.08 * sin(v * 1.3))
  const i1 = WO === 0 ? 0 : Math.min(roundTo(WO * monthlyPay * 12, -3), roundTo(0.4 * rem, -3))
  const r2 = rem * project.wageShare * (1 + 0.12 * sin(v * 2.3 + 1))
  const r3 = rem * project.rentShare * (1 + 0.1 * sin(v * 3.1 + 2))
  const r4 = rem * project.transportShare * (1 + 0.12 * sin(v * 4.3 + 3))
  const rawSum = r2 + r3 + r4
  // "অন্যান্য" ঘর অন্তত ১০% রাখতে বাকি লাইনগুলো দরকার হলে ছোট করা হয়
  const factor = rawSum > 0 ? Math.max(0, Math.min(1, (0.9 * rem - i1) / rawSum)) : 1
  const i2 = roundTo(r2 * factor, -2)
  const i3 = roundTo(r3 * factor, -2)
  const i4 = roundTo(r4 * factor, -2)
  const i5 = C
  const i6 = P - i1 - i2 - i3 - i4 - i5 // বাকিটা "অন্যান্য"-তে যায়, তাই যোগফল সবসময় মেলে

  // ---- ধাপ ৩: নিজস্ব তহবিল N (রাউন্ড, P-এর উপরে) ----
  const N = Math.max(settings.minOwnFund, ceilTo(P + 5000, 10000))
  const bankShare = 0.34 + 0.014 * v
  const bank0 = roundTo(N * bankShare, -4)
  const bank = bank0 === L || N - bank0 === L ? bank0 + 10000 : bank0 // ঋণের সমান যেন না হয়
  const cash = N - bank

  // ---- ধাপ ৪: ০৪ নং ----
  const totalSource = L + N
  const ka = project.isConstruction ? totalSource - P : 0 // (ক) মূলধনী ব্যয় (ঘর নির্মাণে)
  const ga = project.isConstruction ? 0 : totalSource - P // (গ) কাঁচামাল ক্রয়

  // ---- ধাপ ৫: ০৩ নং ----
  const closing0 = prior > 0 ? roundTo(prior * (1 + 0.07 * sin(v * 5.7 + 0.5)), -3) : 0
  const closing = closing0 === L ? closing0 + 3000 : closing0
  const fixedAsset0 = roundTo(project.fixedAssetBase * Math.pow(L / 100000, 0.6) * (1 + 0.15 * sin(v * 2.9)), -3)
  const total03Target = ceilTo(N + S + closing + fixedAsset0, 10000) // ০৩-এর মোট রাউন্ড করার জন্য
  const fixedAsset = total03Target - N - S - closing
  const total03 = closing + fixedAsset + S + cash + bank

  const incomeTotal = income // অন্যান্য আয় সবসময় 0

  return {
    inputs: { ...inputs, loan: L, savings: S, variation: v },
    project,
    known,
    words: amountWords(L, numberWords),

    sec06: {
      items: [
        { label: `(i) কর্মী/শ্রমিকের বেতন-ভাতা (বাইরের ${WO} জন)`, amount: i1 },
        { label: `(ii) ${project.wageLabel}`, amount: i2 },
        { label: '(iii) ঘর ভাড়া', amount: i3 },
        { label: `(iv) ${project.transportLabel}`, amount: i4 },
        { label: '(v) বিনিয়োগের লাভ (সংস্থার)', amount: i5 },
        { label: `(vi) ${project.otherLabel}`, amount: i6 },
      ],
      totalExpense: i1 + i2 + i3 + i4 + i5 + i6,
      netProfit: profit,
      total: i1 + i2 + i3 + i4 + i5 + i6 + profit,
      income,
      otherIncome: 0,
      incomeTotal,
      expensePct: Math.round((P / incomeTotal) * 100),
      profitPct: 100 - Math.round((P / incomeTotal) * 100),
    },

    sec04: {
      loan: L,
      ownFund: N,
      otherSource: 0,
      totalSource,
      ka,
      kha: P,
      ga,
      gha: 0,
      totalUse: ka + P + ga + 0,
      kaLabel:
        ka > 0
          ? `(ক) মূলধনী ব্যয় → ২) গৃহ নির্মাণ (${inputs.productName})`
          : '(ক) মূলধনী ব্যয়',
      gaLabel: `(গ) কাঁচামাল ক্রয় (${inputs.productName})`,
    },

    sec03: {
      own: total03,
      closing,
      fixedAsset,
      fixedAssetLabel: `(ii) স্থায়ী সম্পত্তি (${project.fixedAssetDesc}, আনুমানিক)`,
      savings: S,
      cash,
      bank,
      total: closing + fixedAsset + 0 + S + cash + bank,
      priorLoan: prior,
    },
  }
}
