// ==========================================================================
// ফলাফল দেখানোর অংশ: ০৬, ০৪, ০৩ নং, মন্তব্য, মিল-পরীক্ষা।
// ফর্মের কোন ঘরে কোন নাম দেখাবে, সেটা এই ফাইলে বদলানো যায়।
// ==========================================================================

import { useState } from "react";
import TwoColumnTable from "./TwoColumnTable.jsx";

function CommentCard({ title, text }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // কপি না হলে হাতে চেপে ধরে কপি করা যাবে
    }
  }
  return (
    <div className="border border-gray-300 rounded-lg bg-white p-3">
      <div className="flex justify-between items-center">
        <span className="font-semibold text-sm">{title}</span>
        <button
          onClick={copy}
          className="text-xs border rounded px-2 py-1 print:hidden"
        >
          {copied ? "কপি হয়েছে ✓" : "কপি"}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{text}</p>
    </div>
  );
}

export default function ResultView({ built, onReset }) {
  const { result: r, checks, comments, info, allOk } = built;
  const s6 = r.sec06;
  const s4 = r.sec04;
  const s3 = r.sec03;
  const product = r.inputs.productName;

  return (
    <div className="mt-6">
      {/* মিল-পরীক্ষার সারাংশ */}
      <div
        className={
          "rounded-lg px-3 py-3 font-semibold text-sm " +
          (allOk ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")
        }
      >
        {allOk
          ? "✓ সব মিল-পরীক্ষা ঠিক আছে"
          : "✗ কিছু মিল নেই, নিচের মিল-পরীক্ষা দেখো। ফর্মে লিখবে না।"}
      </div>

      {/* ০৬ নং */}
      <TwoColumnTable
        title="০৬ নং: সম্ভাব্য আয়-ব্যয় হিসাব"
        note="মেয়াদ ১ বছর রেখে ৩ মাস/৬ মাস কেটে দিও।"
        leftTitle="ব্যয়: উদ্যোগ পরিচালন ব্যয়"
        rightTitle="আয়"
        left={[
          ...s6.items,
          { label: "মোট ব্যয়", amount: s6.totalExpense, bold: true },
          { label: "নীট লাভ/উদ্বৃত্ত", amount: s6.netProfit },
          { label: "মোট", amount: s6.total, bold: true },
        ]}
        right={[
          { label: `উদ্যোগের মূল আয় (${product})`, amount: s6.income },
          { label: "অন্যান্য আয়", amount: 0 },
          { label: "মোট", amount: s6.incomeTotal, bold: true },
        ]}
        footer={
          <div className="mt-2 border border-gray-300 rounded-lg bg-white px-3 py-2 text-sm">
            (অ) মোট ব্যয় ÷ মোট আয় × ১০০ = <b>{s6.expensePct}%</b>
            <br />
            (আ) নীট লাভ ÷ মোট আয় × ১০০ = <b>{s6.profitPct}%</b>
          </div>
        }
      />

      {/* ০৪ নং */}
      <TwoColumnTable
        title="০৪ নং: বিনিয়োগ পরিকল্পনা"
        leftTitle="তহবিলের উৎস"
        rightTitle="তহবিলের ব্যবহার"
        left={[
          { label: "সংস্থায় আবেদনকৃত বিনিয়োগের পরিমাণ", amount: s4.loan },
          {
            label: "নিজস্ব তহবিল (হাতে নগদ + ব্যাংক স্থিতি)",
            amount: s4.ownFund,
          },
          { label: "অন্যান্য উৎস (যদি থাকে)", amount: 0 },
          { label: "মোট বিনিয়োজিত তহবিল", amount: s4.totalSource, bold: true },
        ]}
        right={[
          { label: s4.kaLabel, amount: s4.ka },
          { label: "(খ) উদ্যোগ পরিচালন ব্যয়", amount: s4.kha },
          { label: s4.gaLabel, amount: s4.ga },
          { label: "(ঘ) অন্যান্য", amount: 0 },
          { label: "মোট", amount: s4.totalUse, bold: true },
        ]}
      />

      {/* ০৩ নং */}
      <TwoColumnTable
        title="০৩ নং: বর্তমান আর্থিক চিত্র"
        leftTitle="তহবিল ও দায়"
        rightTitle="সম্পত্তি"
        left={[
          { label: "(i) নিজস্ব তহবিল/পুঁজি (Equity)", amount: s3.own },
          { label: "(ii) সংস্থা থেকে গৃহীত বিনিয়োগের স্থিতি", amount: 0 },
          {
            label: "(iii) অন্য সংস্থা/প্রতিষ্ঠান থেকে গৃহীত ঋণের স্থিতি",
            amount: 0,
          },
          { label: "(iv) অন্য ব্যক্তি থেকে গৃহীত ঋণ/ধার স্থিতি", amount: 0 },
          { label: "(v) বাকীতে মালামাল ক্রয়", amount: 0 },
          { label: "(vi) অন্যান্য (যদি থাকে)", amount: 0 },
          { label: "মোট", amount: s3.own, bold: true },
        ]}
        right={[
          {
            label: "(i) উদ্যোগের সমাপনী মূল্য",
            amount: s3.closing,
            text: s3.closing === 0 ? "ফাঁকা" : undefined,
          },
          { label: s3.fixedAssetLabel, amount: s3.fixedAsset },
          { label: "(iii) সংস্থায় জমাকৃত সঞ্চয়", amount: s3.savings },
          { label: "(iv) অন্যান্য সম্পত্তি", amount: 0 },
          { label: "(v) অগ্রীম প্রদান", amount: 0, text: "ফাঁকা" },
          { label: "(vi) হাতে নগদ", amount: s3.cash },
          { label: "(vii) ব্যাংক স্থিতি", amount: s3.bank },
          { label: "মোট", amount: s3.total, bold: true },
        ]}
      />

      {/* মন্তব্য */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">
          মন্তব্য (অফিস পর্যায়)
        </h2>
        <p className="text-xs text-red-700 mt-1">
          [ ] বন্ধনীর তথ্য (তারিখ, মজুদ, পরিশোধের রেকর্ড) সত্যি দেখে নিজে বসাবে।
          "কথায়" অংশ লেখার আগে একবার পড়ে নিও।
        </p>
        <div className="grid gap-2 mt-2">
          <CommentCard title="(i) শাখা পর্যায়" text={comments.i} />
          <CommentCard title="(ii) সরজমিন পরিদর্শন" text={comments.ii} />
          <CommentCard title="(iii) চূড়ান্ত অনুমোদন" text={comments.iii} />
        </div>
      </section>

      {/* মিল-পরীক্ষা */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">
          মিল-পরীক্ষা
        </h2>
        <div className="mt-2 border border-gray-300 rounded-lg bg-white overflow-hidden">
          {checks.map((c, i) => (
            <div
              key={i}
              className={
                "px-3 py-2 text-sm border-t first:border-t-0 " +
                (c.ok ? "" : "bg-red-50")
              }
            >
              <div className="flex gap-2">
                <span
                  className={
                    c.ok ? "text-green-700 font-bold" : "text-red-700 font-bold"
                  }
                >
                  {c.ok ? "✓" : "✗"}
                </span>
                <span>{c.label}</span>
              </div>
              <div className="text-xs text-gray-500 ml-6">{c.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* যাচাইয়ের তথ্য */}
      <section className="mt-5">
        <h2 className="bg-[#1f3864] text-white rounded-lg px-3 py-2 font-semibold">
          যাচাইয়ের তথ্য
        </h2>
        <p className="text-xs text-gray-600 mt-1">
          এগুলো অ্যাপ বিচার করে না। সদস্যের আসল অবস্থা দেখে তুমি বিচার করবে।
        </p>
        <div className="mt-2 border border-gray-300 rounded-lg bg-white overflow-hidden">
          {info.map((x, i) => (
            <div
              key={i}
              className="flex justify-between px-3 py-2 text-sm border-t first:border-t-0"
            >
              <span>{x.label}</span>
              <span>{x.value}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-red-700 mt-2">
          সংস্থার নীতি (সঞ্চয়-ঋণ অনুপাত, প্রথম ঋণের সীমা, ঋণ-বৃদ্ধির ধাপ) এই
          অ্যাপ জানে না। ওগুলো তোমাকেই মেলাতে হবে।
        </p>
      </section>

      <div className="mt-5 flex flex-wrap gap-2 print:hidden">
        <button
          onClick={() => window.print()}
          className="border rounded-lg px-4 py-2 text-sm bg-white"
        >
          প্রিন্ট / PDF
        </button>
        {/* নিচে নামার পর আবার উপরে না গিয়েই নতুন ফর্ম শুরু করা যায় */}
        <button
          onClick={onReset}
          className="bg-[#1f3864] text-white rounded-lg px-4 py-2 text-sm font-semibold"
        >
          নতুন ফর্ম (সব ফাঁকা করো)
        </button>
      </div>
    </div>
  );
}
