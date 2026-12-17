// ==========================================================================
// ফর্মের দুই কলামের ছক (বাম ও ডান)।
// মোবাইলে বাম অংশ উপরে, ডান অংশ নিচে আসে। বড় পর্দায় (md) পাশাপাশি।
// এই লাইনটাই সেটা ঠিক করে:  grid grid-cols-1 md:grid-cols-2
// ==========================================================================

import { showAmount } from '../logic/format.js'

function Side({ title, rows }) {
  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
      <div className="bg-blue-100 px-3 py-2 text-sm font-semibold">{title}</div>
      {rows.map((row, i) => (
        <div
          key={i}
          className={
            'flex justify-between gap-3 px-3 py-2 text-sm border-t border-gray-200 ' +
            (row.bold ? 'font-bold bg-gray-50' : '')
          }
        >
          <span>{row.label}</span>
          <span className="whitespace-nowrap">{row.text ?? showAmount(row.amount)}</span>
        </div>
      ))}
    </div>
  )
}

export default function TwoColumnTable({ title, note, leftTitle, rightTitle, left, right, footer }) {
  return (
    <section className="mt-5">
      <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">{title}</h2>
      {note && <p className="text-xs text-gray-600 mt-1">{note}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
        <Side title={leftTitle} rows={left} />
        <Side title={rightTitle} rows={right} />
      </div>
      {footer}
    </section>
  )
}
