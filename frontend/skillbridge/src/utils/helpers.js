export const STATUS_TONE = {
  Match: "success",
  Selected: "success",
  Shortlisted: "warning",
  "Small Gap": "warning",
  Interview: "warning",
  "High Gap": "error",
  Rejected: "error",
  Applied: "primary",
  New: "muted",
};

export const STAGES = ["Applied", "Shortlisted", "Interview", "Selected"];

export function levelTone(level) {
  if (level >= 75) return "success";
  if (level >= 50) return "warning";
  return "error";
}

export function matchTone(match) {
  if (match >= 80) return "success";
  if (match >= 60) return "warning";
  return "error";
}
