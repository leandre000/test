"use client";
import { useEffect, useState } from "react";
const lessons = [
  [
    "Start with a problem",
    "Think of a task you did twice last week. Name the person affected and a sign that it went well.",
    "Task and audience",
  ],
  [
    "Products big and small",
    "A public service like Irembo serves many people. A checklist for one lab can also be a product. Choose the smallest useful version.",
    "User",
    "Smallest useful change",
  ],
  [
    "Test a promise",
    "“Faster” needs a comparison. Time the same task before and after your change.",
    "Baseline",
    "Test and success measure",
  ],
  [
    "Prompting ladder",
    "Move from asking for an answer to asking for a critique. Which assumptions would you ask a reviewer to test?",
    "First attempt",
    "Revised request",
  ],
  [
    "Six-part prompt builder",
    "Ask for questions about a claim you wrote. Keep ownership of the revision.",
    "Role",
    "Task",
    "Context",
    "Constraints",
    "Output format",
    "Quality check",
  ],
  [
    "PRIME plan",
    "Before opening a chat, decide what is worth asking and who can check the result.",
    "Purpose",
    "Research",
    "Interview",
    "Mechanics",
    "Examples",
  ],
  [
    "Prepare your workspace",
    "Separate untouched sources from working copies. Decide how to track revisions and protect identities.",
    "Folder structure",
    "Review and permissions",
  ],
  [
    "Build a tracker",
    "Use one row per source. Record its date, owner and the claim it supports. Test your columns on a public report.",
    "Column names",
    "Example row",
  ],
  [
    "One-page product canvas",
    "Focus on one problem. What is the cheapest way to test whether your idea helps?",
    "Audience",
    "Problem",
    "Solution",
    "Resources",
    "First experiment",
  ],
  [
    "Explain your AI use",
    "Check university policy. Describe your own contribution and verify any generated references.",
    "Tool and purpose",
    "What I changed",
    "How I verified it",
  ],
  [
    "Review content",
    "Read each sentence aloud. Trace one factual claim back to the original evidence.",
    "Claim",
    "Source and page",
    "What remains uncertain",
  ],
  [
    "Your workbook",
    "Review the notes below before downloading a plain text copy.",
  ],
];
const key = "rcil-course-v1";
export default function Course() {
  const [step, go] = useState(0),
    [notes, write] = useState<Record<string, string>>({}),
    [save, toggle] = useState(false),
    [notice, tell] = useState(""),
    [quiz, answer] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        write(JSON.parse(raw));
        toggle(true);
      }
    } catch {
      tell("Local storage unavailable.");
    }
  }, []);
  useEffect(() => {
    if (save)
      try {
        localStorage.setItem(key, JSON.stringify(notes));
      } catch {
        tell("Could not save. Download your workbook.");
      }
  }, [save, notes]);
  const [title, text, ...fields] = lessons[step];
  function section(i: number) {
    return lessons[i]
      .slice(2)
      .map((f) => f + " — " + (notes[i + f] || ""))
      .join("\n");
  }
  const book = lessons
    .slice(0, -1)
    .map(([l], i) => l + "\n" + section(i))
    .join("\n\n");
  return (
    <section className="panel">
      <label>
        Course map
        <select value={step} onChange={(e) => go(+e.target.value)}>
          {lessons.map(([l], i) => (
            <option key={l} value={i}>
              {i + 1}. {l}
            </option>
          ))}
        </select>
      </label>
      <progress
        max={11}
        value={
          lessons
            .slice(0, -1)
            .filter((l, i) => l.slice(2).every((f) => notes[i + f]?.trim()))
            .length
        }
        aria-label="Completed worksheets"
      />
      <h2>{title}</h2>
      <p>{text}</p>
      {fields.map((f) => (
        <label key={step + f}>
          {f}
          <textarea
            maxLength={3000}
            value={notes[step + f] || ""}
            onChange={(e) => write({ ...notes, [step + f]: e.target.value })}
          />
        </label>
      ))}
      {[4, 5, 8, 9, 11].includes(step) && (
        <pre style={{ whiteSpace: "pre-wrap" }}>
          {step === 11 ? book : section(step)}
        </pre>
      )}
      {step === 10 && (
        <>
          <label>
            Which check establishes that a source supports your claim?
            <select value={quiz} onChange={(e) => answer(e.target.value)}>
              <option value="">Choose</option>
              <option>Read the original passage</option>
              <option>Ask AI to confirm</option>
            </select>
          </label>
          <p role="status">
            {quiz &&
              (quiz.startsWith("Read")
                ? "Correct. Check the surrounding context too."
                : "Try again. A model can repeat a citation error.")}
          </p>
        </>
      )}
      <div className="row">
        {step > 0 && <button onClick={() => go(step - 1)}>← Previous</button>}
        {step < 11 ? (
          <button className="btn" onClick={() => go(step + 1)}>
            Next lesson →
          </button>
        ) : (
          <a
            download="RCIL-workbook.txt"
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(book)}
          >
            Download workbook
          </a>
        )}
      </div>
      <label>
        <input
          type="checkbox"
          checked={save}
          onChange={(e) => {
            toggle(e.target.checked);
            if (!e.target.checked)
              try {
                localStorage.removeItem(key);
              } catch {
                tell("Clear your browser storage manually.");
              }
          }}
        />{" "}
        Save on this device (avoid shared devices)
      </label>
      <button
        onClick={() => {
          if (confirm("Clear all your course notes?")) {
            write({});
            answer("");
            toggle(false);
            try {
              localStorage.removeItem(key);
            } catch {
              tell("Clear your browser storage manually.");
            }
          }
        }}
      >
        Clear workbook
      </button>
      {notice}
    </section>
  );
}
