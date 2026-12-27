// The Groq model used by every AI feature. Change it here only.
// (Fallback models live in server.cjs.)
export const AI_MODEL = "openai/gpt-oss-120b";

// gpt-oss models reason before answering; "low" keeps that short so it does
// not use up max_tokens.
export const AI_OPTIONS = { model: AI_MODEL, reasoning_effort: "low" };

// Add to the system prompt of features that show the reply as plain text.
export const TEXT_RULES =
  " Write in plain text only: no markdown, no asterisks, no headings, no tables." +
  " Never invent facts about the candidate. If no resume or experience is provided, do not claim any employer, job, years of experience, project, tool or number;" +
  " write only about interest in the role and willingness to share a resume.";
