// @vitest-environment jsdom
// ==========================================================================
// পর্দার পরীক্ষা: ইনপুট দিয়ে বাটন চাপলে ফর্ম আসে কি না, আর নতুন প্রকল্প যোগ করলে
// ড্রপডাউনে আসে কি না। চালাতে: npm test
// ==========================================================================

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App.jsx'

beforeEach(() => {
  cleanup()
  localStorage.clear()
})

async function fillForm(user, { loan, savings, project, product, profit, prior, workers, outside, pct }) {
  const box = (label) => screen.getByLabelText(label, { exact: false })
  await user.type(box('ঋণের পরিমাণ'), loan)
  await user.type(box('সদস্যের সঞ্চয়'), savings)
  await user.selectOptions(box('ঋণের প্রকল্পের ধরন'), project)
  await user.type(box('পণ্যের নাম'), product)
  await user.type(box('সংস্থার লাভ'), profit)
  await user.clear(box('আগের ঋণ'))
  await user.type(box('আগের ঋণ'), prior)
  await user.type(box('মোট শ্রমিক'), workers)
  await user.type(box('বাইরের শ্রমিক'), outside)
  await user.clear(box('ব্যয়ের শতাংশ'))
  await user.type(box('ব্যয়ের শতাংশ'), pct)
}

describe('অ্যাপের পর্দা', () => {
  it('ইনপুট দিয়ে বাটন চাপলে ০৬, ০৪, ০৩ নং ও মন্তব্য আসে (বাংলা অঙ্কসহ)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await fillForm(user, {
      loan: '১,০০,০০০', savings: '10500', project: 'মুরগির খামার (খাদ্য কাঁচামাল)',
      product: 'মুরগির খাদ্য', profit: '10800', prior: '0', workers: '3', outside: '1', pct: '60',
    })
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('✓ সব মিল-পরীক্ষা ঠিক আছে')).toBeTruthy()
    expect(screen.getByText(/০৬ নং: সম্ভাব্য আয়-ব্যয় হিসাব/)).toBeTruthy()
    expect(screen.getByText(/০৪ নং: বিনিয়োগ পরিকল্পনা/)).toBeTruthy()
    expect(screen.getByText(/০৩ নং: বর্তমান আর্থিক চিত্র/)).toBeTruthy()
    expect(screen.getByText(/অনুমোদিত বিনিয়োগ: ১,০০,০০০ \(এক লক্ষ\) টাকা, মেয়াদ ১ বছর/)).toBeTruthy()
    expect(screen.getByText('60%')).toBeTruthy()
  })

  it('ভুল বা ফাঁকা ইনপুটে ত্রুটির বার্তা দেখায়', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি করো' }))
    expect(await screen.findByText('ঋণের পরিমাণ লেখো')).toBeTruthy()
  })

  it('নতুন প্রকল্প যোগ করলে ফর্মের ড্রপডাউনে আসে', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'প্রকল্প' }))
    await user.click(screen.getByRole('button', { name: '+ নতুন প্রকল্প যোগ করো' }))
    const nameBox = screen.getByLabelText('প্রকল্পের নাম (ড্রপডাউনে যা দেখাবে)', { exact: false })
    await user.type(nameBox, 'সেলাই মেশিন ব্যবসা')
    await user.type(screen.getByLabelText('মন্তব্যে নাম', { exact: false }), 'সেলাই ব্যবসা')
    await user.click(screen.getByRole('button', { name: 'সংরক্ষণ' }))
    await user.click(screen.getByRole('button', { name: 'ফর্ম তৈরি' }))
    const select = screen.getByLabelText('ঋণের প্রকল্পের ধরন', { exact: false })
    expect(within(select).getByText('সেলাই মেশিন ব্যবসা')).toBeTruthy()
  })
})
