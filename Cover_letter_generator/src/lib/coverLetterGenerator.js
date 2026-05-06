import { normalizeText, topKeywords, overlapScore } from "./normalize";

function sentenceCase(s) {
  const t = String(s ?? "").trim();
  if (!t) return "";
  return t[0].toUpperCase() + t.slice(1);
}

function guessRole(jdText) {
  // Try to detect common role phrases like "Software Engineer" or "Frontend Developer"
  const patterns = [
    /(software engineer|frontend developer|backend developer|data scientist|product manager|project manager|full stack developer|ui\/ux designer|devops engineer)/i,
    /(engineer|developer|manager|designer)\s*(i{0,2}|junior|senior)?\s*(software|frontend|backend|data|product|project|ui\/ux|devops)?/i,
  ];
  for (const p of patterns) {
    const m = jdText.match(p);
    if (m?.[1]) return sentenceCase(m[1].replace(/\s+/g, " ").trim());
  }
  return "the role";
}

function pickMatchedHighlights(jdText, resumeText) {
  // Heuristic: extract keywords from JD; keep those that also appear in resume.
  const jdCandidates = topKeywords(jdText, { limit: 22 });
  const resumeLower = normalizeText(resumeText).toLowerCase();

  const matched = [];
  for (const kw of jdCandidates) {
    if (resumeLower.includes(kw.toLowerCase())) matched.push(kw);
  }

  // Expand with a few extra JD words that overlap.
  // Keep it deterministic and limited.
  const score = overlapScore(jdText, resumeText, matched);
  const limit = score >= 6 ? 10 : 7;
  return matched.slice(0, limit);
}

export function generateCoverLetter({
  jobDescription,
  resumeText,
  applicantName,
}) {
  const jd = normalizeText(jobDescription);
  const resume = normalizeText(resumeText);

  if (!jd || !resume) {
    return {
      coverLetter: "",
      highlights: [],
      role: guessRole(jd),
    };
  }

  const role = guessRole(jd);
  const highlights = pickMatchedHighlights(jd, resume);

  const openerName = applicantName
    ? sentenceCase(applicantName)
    : "Hiring Team";

  const headline = applicantName ? `Dear ${openerName},` : "Dear Hiring Team,";

  const highlightLine = highlights.length
    ? highlights.join(" • ")
    : "your key requirements";

  const para1 = `I am excited to apply for ${role}. After reviewing your job description, I’m confident my experience aligns well with your needs—particularly around ${highlightLine}.`;

  const mappedPoints = highlights.length
    ? [
        `In past projects, I delivered results by focusing on ${highlights.slice(0, 3).join(", ")}—translating requirements into actionable plans and measurable outcomes.`,
        `I’ve consistently partnered with cross-functional teams and stakeholders to ensure clear communication, strong ownership, and high-quality delivery.`,
        `I bring a pragmatic, detail-oriented approach to ${highlights.slice(3, 7).join(", ")}, using structured problem-solving to improve performance, reliability, and user impact.`,
      ]
    : [
        `I’m excited by this role because it matches the strengths I bring—structured execution, strong communication, and continuous improvement.`,
        `I focus on turning requirements into real deliverables, aligning stakeholders, and driving outcomes.`,
      ];

  const body2 = mappedPoints.slice(0, 3).join("\n\n");

  const closing = `Thank you for your time and consideration. I would welcome the opportunity to discuss how my background can help your team succeed. I’ve attached my resume for your review.`;

  const signoff = applicantName
    ? `Sincerely,\n${sentenceCase(applicantName)}`
    : "Sincerely,\n";

  const coverLetter = [headline, "", para1, "", body2, "", closing, "", signoff]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");

  return { coverLetter, highlights, role };
}
