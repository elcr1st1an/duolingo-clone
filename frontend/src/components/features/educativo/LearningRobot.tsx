type Mood = "neutral" | "happy" | "thinking";

export function LearningRobot({ mood = "neutral", className = "" }: { mood?: Mood; className?: string }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true" className={className} fill="none">
    <path d="M50 11v12" stroke="#167D74" strokeWidth="5" strokeLinecap="round" />
    <circle cx="50" cy="9" r="6" fill="#FFD85A" />
    <rect x="12" y="21" width="76" height="62" rx="22" fill="#63C62F" stroke="#257A42" strokeWidth="4" />
    <rect x="22" y="31" width="56" height="41" rx="12" fill="#173E47" />
    {mood === "happy" ? <>
      <path d="M32 47q5-8 10 0M58 47q5-8 10 0" stroke="#C4FFAD" strokeWidth="4" strokeLinecap="round" />
      <path d="M41 58q9 10 18 0" stroke="#C4FFAD" strokeWidth="3" strokeLinecap="round" />
    </> : <>
      <circle cx="37" cy="47" r="4" fill="#C4FFAD" /><circle cx="63" cy="47" r="4" fill="#C4FFAD" />
      <path d={mood === "thinking" ? "M47 60h7" : "M43 57q7 6 14 0"} stroke="#C4FFAD" strokeWidth="3" strokeLinecap="round" />
    </>}
    <path d="M28 85v5M72 85v5" stroke="#257A42" strokeWidth="6" strokeLinecap="round" />
  </svg>;
}
