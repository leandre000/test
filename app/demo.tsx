"use client";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  Sparkles,
  PenLine,
  ChartNoAxesCombined,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
const replies = [
  [
    "Companion feedback",
    "What connects monitoring to success? Which part of your data supports that link?",
  ],
  [
    "Show me an example",
    "Compare two roads with similar budgets. Did the one monitored more often finish sooner? Check what else differed.",
  ],
  [
    "Challenge back",
    "You might argue that faster completion is success. What about cost, safety and quality? Which measure did you choose in advance?",
  ],
  [
    "How could this section be stronger?",
    "Define success, cite the survey and name a competing explanation. An association alone cannot show cause.",
  ],
];
export default function Demo() {
  const reduce = useReducedMotion();
  const [i, set] = useState(0);
  return (
    <div className="demo">
      <div className="row spread">
        <b className="eyebrow">
          <span className="dot" />
          Interactive example
        </b>
        <button
          className="reset"
          onClick={() => set(0)}
          aria-label="Reset example"
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="claim">
        <b>
          <PenLine size={17} />
          Student’s claim
        </b>
        <blockquote>
          “Strong monitoring systems <mark>lead to</mark> project success.”
        </blockquote>
      </div>
      <details className="data">
        <summary>
          <ChartNoAxesCombined size={18} />
          Road project survey<span>Sample data</span>
        </summary>
        <p>Monitoring score / completion time</p>
        {["4 / 10 · 18 months", "6 / 10 · 15 months", "8 / 10 · 13 months"].map(
          (s) => (
            <div key={s}>{s}</div>
          ),
        )}
        <small>Illustrative figures only</small>
      </details>
      <motion.div
        key={i}
        initial={reduce || !i ? false : { y: 4 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.18 }}
        className="reply"
        aria-live="polite"
      >
        <b>
          <Sparkles size={19} />
          {replies[i][0]}
        </b>
        {replies[i][1]}
      </motion.div>
      <div className="choices">
        {replies.slice(1).map(([label], j) => (
          <button
            key={label}
            aria-pressed={i === j + 1}
            onClick={() => set(j + 1)}
          >
            {label}
            <ArrowRight size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}
