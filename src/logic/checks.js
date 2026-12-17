// ==========================================================================
// মিল-পরীক্ষা: ফর্মের ঘরগুলো একটার সাথে আরেকটা মিলছে কি না দেখে।
// একটাও ✗ থাকলে ফর্মে লিখবে না।
// নতুন পরীক্ষা যোগ করতে চাইলে নিচের তালিকার শেষে এক লাইন বাড়াও।
// ==========================================================================

import { indian } from './format.js'

export function runChecks(r, settings) {
  const L = r.inputs.loan
  const C = r.inputs.orgProfit
  const s6 = r.sec06
  const s4 = r.sec04
  const s3 = r.sec03
  const itemAmounts = s6.items.map((x) => x.amount)

  // ৯ নং পরীক্ষার জন্য: ফর্মের কোন কোন অঙ্ক ঋণের সমান হয়ে গেছে
  const allNumbers = [
    ...itemAmounts, s6.totalExpense, s6.netProfit, s6.total, s6.income, s6.otherIncome, s6.incomeTotal,
    s4.ownFund, s4.otherSource, s4.totalSource, s4.ka, s4.kha, s4.ga, s4.gha, s4.totalUse,
    s3.own, s3.closing, s3.fixedAsset, s3.savings, s3.cash, s3.bank, s3.total,
  ]
  const sameAsLoan = allNumbers.filter((n) => n === L).length

  const ratio = L > 0 ? C / L : 0
  const raw = settings.minLoan // শুধু নামের সুবিধার জন্য

  return [
    { label: '১. ০৩ নং: বাম মোট = ডান মোট', ok: s3.own === s3.total, detail: `বাম ${indian(s3.own)} / ডান ${indian(s3.total)}` },
    { label: '২. ০৪ নং: বাম মোট = ডান মোট', ok: s4.totalSource === s4.totalUse, detail: `বাম ${indian(s4.totalSource)} / ডান ${indian(s4.totalUse)}` },
    {
      label: '৩. কাঁচামাল (বা গৃহ নির্মাণ) ≥ ঋণ',
      ok: (s4.ka > 0 ? s4.ka : s4.ga) >= L,
      detail: `${indian(s4.ka + s4.ga)} / ঋণ ${indian(L)}`,
    },
    { label: '৪. ০৪ (খ) = ০৬ মোট ব্যয়', ok: s4.kha === s6.totalExpense, detail: `০৪(খ) ${indian(s4.kha)} / ০৬ ব্যয় ${indian(s6.totalExpense)}` },
    {
      label: '৫. ০৪ নিজস্ব তহবিল = ০৩ নগদ + ব্যাংক',
      ok: s4.ownFund === s3.cash + s3.bank,
      detail: `০৪ ${indian(s4.ownFund)} / ০৩ ${indian(s3.cash + s3.bank)}`,
    },
    {
      label: '৬. ০৬: ব্যয় + লাভ = আয়',
      ok: s6.totalExpense + s6.netProfit === s6.incomeTotal,
      detail: `${indian(s6.totalExpense)} + ${indian(s6.netProfit)} = ${indian(s6.totalExpense + s6.netProfit)} / আয় ${indian(s6.incomeTotal)}`,
    },
    { label: '৭. ব্যয়% + লাভ% = ১০০', ok: s6.expensePct + s6.profitPct === 100, detail: `${s6.expensePct} + ${s6.profitPct}` },
    {
      label: '৮. ব্যয় > ২ লাখ ও ০৩ নিজস্ব তহবিল ≥ ১.৮ লাখ',
      ok: s6.totalExpense > settings.minExpense && s3.own >= settings.minOwnFund,
      detail: `ব্যয় ${indian(s6.totalExpense)} / ০৩ নিজস্ব ${indian(s3.own)}`,
    },
    { label: '৯. কোনো অঙ্ক ঋণের সমান নয়', ok: sameAsLoan === 0, detail: `ঋণ ${indian(L)}; সমান পাওয়া গেছে: ${sameAsLoan} টি` },
    {
      label: '১০. নগদ, ব্যাংক, নিজস্ব তহবিল (০৪ ও ০৩) রাউন্ড',
      ok: [s3.cash, s3.bank, s4.ownFund, s3.own].every((n) => n % 10000 === 0),
      detail: `নগদ ${indian(s3.cash)}, ব্যাংক ${indian(s3.bank)}, ০৪ নিজস্ব ${indian(s4.ownFund)}, ০৩ নিজস্ব ${indian(s3.own)}`,
    },
    {
      label: '১১. ব্যয়ের কোনো লাইন ঋণাত্মক নয় ও (vi) অন্তত ৫%',
      ok: Math.min(...itemAmounts) >= 0 && itemAmounts[5] >= 0.05 * s6.totalExpense,
      detail: `(vi) ${indian(itemAmounts[5])} / মোট ব্যয় ${indian(s6.totalExpense)}`,
    },
    {
      label: '১২. ইনপুট যুক্তিসঙ্গত (ঋণ ≥ ন্যূনতম, সংস্থার লাভ ঋণের ৫-১৫%)',
      ok: L >= raw && ratio >= settings.orgProfitMinPct / 100 && ratio <= settings.orgProfitMaxPct / 100,
      detail: `সংস্থার লাভ ÷ ঋণ = ${(ratio * 100).toFixed(1)}%`,
    },
  ]
}

// যাচাইয়ের তথ্য: এগুলো অ্যাপ বিচার করে না, তুমি সদস্যের আসল অবস্থা দেখে বিচার করবে
export function extraInfo(r) {
  const L = r.inputs.loan
  return [
    { label: 'সঞ্চয় ÷ ঋণ', value: `${((r.inputs.savings / L) * 100).toFixed(1)}%` },
    { label: 'নীট লাভ ÷ মোট আয়', value: `${((r.sec06.netProfit / r.sec06.incomeTotal) * 100).toFixed(1)}%` },
    {
      label: 'ঋণ ÷ আগের ঋণ (গুণ)',
      value: r.sec03.priorLoan > 0 ? (L / r.sec03.priorLoan).toFixed(2) : 'আগের ঋণ নেই',
    },
    { label: '০৪ নিজস্ব তহবিল ÷ সঞ্চয় (গুণ)', value: (r.sec04.ownFund / r.inputs.savings).toFixed(1) },
  ]
}
