// ==========================================================================
// পরীক্ষা: অ্যাপের হিসাব আর Excel শিটের হিসাব হুবহু মেলে কি না।
// golden.json-এ ৩০টি কেসের শিটের ফল রাখা আছে। চালাতে: npm test
// ==========================================================================

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildForm } from '../src/index.js'
import { defaultProjects } from '../src/data/defaultProjects.js'
import { defaultSettings } from '../src/data/defaultSettings.js'

const golden = JSON.parse(readFileSync(new URL('./golden.json', import.meta.url), 'utf-8'))

describe('অ্যাপ বনাম শিট', () => {
  for (const g of golden) {
    it(g.name, () => {
      const { result, checks, comments } = buildForm(g.inputs, defaultProjects, defaultSettings)
      const e = g.expected
      expect(result.sec06.items.map((x) => x.amount)).toEqual(e.items)
      expect(result.sec06.totalExpense).toBe(e.totalExpense)
      expect(result.sec06.netProfit).toBe(e.netProfit)
      expect(result.sec06.total).toBe(e.total)
      expect(result.sec06.income).toBe(e.income)
      expect(result.sec06.expensePct).toBe(e.expensePct)
      expect(result.sec06.profitPct).toBe(e.profitPct)
      expect(result.sec04.ownFund).toBe(e.ownFund04)
      expect(result.sec04.ka).toBe(e.ka)
      expect(result.sec04.ga).toBe(e.ga)
      expect(result.sec04.totalSource).toBe(e.totalSource)
      expect(result.sec04.totalUse).toBe(e.totalUse)
      expect(result.sec03.closing).toBe(e.closing)
      expect(result.sec03.fixedAsset).toBe(e.fixedAsset)
      expect(result.sec03.cash).toBe(e.cash)
      expect(result.sec03.bank).toBe(e.bank)
      expect(result.sec03.own).toBe(e.own03)
      expect(result.sec03.total).toBe(e.total03)
      expect(comments.i).toBe(e.commentI)
      expect(comments.ii).toBe(e.commentII)
      expect(comments.iii).toBe(e.commentIII)
      expect(checks.every((c) => c.ok)).toBe(e.checksAllOk)
    })
  }
})
