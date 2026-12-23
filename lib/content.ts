export const funds = [
  "Fund a cohort",
  "Sponsor a companion",
  "Fund the model",
  "Fund a laptop",
];
export const forms: Record<string, [string, string, string[]]> = {
  "apply/student": [
    "Apply for research support",
    "Tell us where your research has stalled. Applying does not guarantee a place.",
    [
      "University",
      "Department",
      "Program, level and year",
      "Research stage",
      "Support requested",
      "Weekly availability",
    ],
  ],
  "apply/companion": [
    "Be a companion",
    "Fellows learn to ask questions that preserve student authorship. By applying you agree to uphold our academic integrity principles.",
    [
      "University",
      "Discipline and level",
      "Relevant experience",
      "Weekly availability",
    ],
  ],
  "universities/register": [
    "Register your university",
    "Start a conversation about hosting companions or training a team.",
    [
      "Institution",
      "Department",
      "Your role",
      "Audience and needs",
      "Preferred timeframe",
    ],
  ],
  "research/collaborate": [
    "Research with us",
    "Propose a joint research question or field project.",
    ["Project topic", "Objective", "How could we collaborate?"],
  ],
  "research/data/request": [
    "Request data",
    "Ask about access or purchase. Each request needs review of consent, licensing and permitted use.",
    [
      "Dataset or topic",
      "Intended use",
      "Scope and format",
      "Access or purchase inquiry",
    ],
  ],
  "support/pledge": [
    "Make a pledge",
    "Express interest only. No payment will be taken. Please leave out banking details.",
    ["Funding route", "Preferred follow-up"],
  ],
  "support/partner": [
    "Become a funding partner",
    "Discuss a grant or longer-term institutional partnership.",
    ["Organization", "Role", "Area of interest"],
  ],
  feedback: [
    "Tell us what we should do better",
    "You can leave out your identity. Anonymous feedback cannot receive a reply.",
    [],
  ],
  contact: ["Contact RCIL", "Ask the team a question.", ["Subject"]],
};
export const pages: Record<string, [string, string, ...string[]]> = {
  about: [
    "Developing and enriching universities from within.",
    "We want more students in Rwanda to leave university ready to defend a decision with evidence. Our starting point is a conversation between a student and someone trained to listen closely.",
    "what-we-do",
    "academic-integrity",
    "contact",
  ],
  "what-we-do": [
    "A companion beside you",
    "Our model pairs a student with a trained fellow twice a week. First, map the claim and its evidence. Then look for missing steps and competing explanations. Bring your own revision to the next meeting and practise defending it. Your supervisor remains responsible for academic guidance.",
    "programs/research-companionship",
    "ai-companion",
    "learn",
    "apply",
  ],
  "programs/research-companionship": [
    "Research companionship",
    "Work through a question, literature search, choice of methods and defence. Each meeting ends with a task you can do independently. Intake dates are awaiting confirmation.",
    "apply/student",
    "apply/companion",
  ],
  apply: [
    "Find your role",
    "Choose the kind of support you need or the experience you can share.",
    "apply/student",
    "apply/companion",
    "universities/register",
    "research/collaborate",
    "support",
  ],
  universities: [
    "Bring companionship to campus",
    "Explore hosted fellows, training for your own university team or curriculum workshops with faculty. Agree on supervision boundaries and how progress will be evaluated before starting.",
    "universities/register",
  ],
  research: [
    "Research in the field",
    "Work with local partners to define a question. Combine interviews, observation and quantitative evidence, then check interpretations with participants.",
    "research/collaborate",
    "research/travel-to-transform",
    "research/data",
  ],
  "research/travel-to-transform": [
    "Travel to Transform",
    "Our fieldwork model starts with a question communities care about. Students plan consent, gather evidence and share findings back. No field trips are currently announced.",
    "research/data",
    "research/collaborate",
  ],
  "research/data": [
    "Research data catalogue",
    "You can describe your topic and intended use for individual review.",
    "research/data/request",
  ],
  support: [
    "Fund the people and the tools",
    "Support a student cohort, a companion’s time, training and curriculum development, or a laptop for research. Pledges record interest only.",
    "support/partner",
  ],
  cohorts: [
    "Our Ambassadors to Ripple",
    "We plan to share students’ research questions and what they learned along the way.",
    "apply",
  ],
  news: ["Latest news", "Explore the model behind our work.", "what-we-do"],
  learn: [
    "Learn by doing",
    "Use your own problem to practise planning, questioning and reviewing research.",
    "learn/think-before-you-prompt",
    "learn/research-studio",
  ],
  "learn/think-before-you-prompt": [
    "Think Before You Prompt",
    "Product building, prompt engineering and ideation. Your worksheet stays in this tab unless you choose to save it. Avoid confidential information.",
  ],
  "learn/research-studio": [
    "Research studio",
    "Lesson preview • Why good fixes often backfire. Think of a policy that improved a result at first. Who changed their behaviour in response? Sketch how that reaction could reverse the gain over time. Further lessons await review.",
    "learn/think-before-you-prompt",
  ],
  "ai-companion": [
    "A second reader that asks better questions",
    "Look for an unsupported claim, inspect its source and decide whether to narrow it. Try this scripted example. Live AI and draft uploads are unavailable.",
    "academic-integrity",
  ],
  privacy: [
    "Privacy",
    "RCIL stores your answers in Supabase in Frankfurt so authorized staff can review your request and follow up. Resend sends staff the form type and reference number. Your answers and contact details stay out of the notification. We use temporary hashed identifiers for rate limiting. Avoid sensitive or identifiable research data. You can request correction or deletion through contact.",
    "contact",
  ],
  terms: [
    "Terms of use",
    "Draft for review. You retain responsibility for your own research, permissions and submissions. Participation and outcomes are never guaranteed. Pledges are expressions of interest.",
    "academic-integrity",
  ],
  "academic-integrity": [
    "Academic integrity",
    "You choose the argument, check each reference and write every submission. We do not sell theses, ghostwrite, promise grades or replace supervisors. Follow your university’s disclosure rules.",
    "feedback",
  ],
  accessibility: [
    "Accessibility",
    "Use the skip link or Tab to move between controls. Let us know the page, assistive technology and difficulty if anything gets in your way.",
    "feedback",
  ],
};
export const known = (obj: object, key: string) => Object.hasOwn(obj, key);
