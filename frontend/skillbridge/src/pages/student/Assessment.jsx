import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, ArrowRight, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import ProgressBar from "../../components/common/ProgressBar.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import ReadinessRing from "../../components/student/ReadinessRing.jsx";

export default function Assessment() {
  const { setView, authLoading, showToast } = useApp();
  const [questions, setQuestions] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedIndex }
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { score, readiness, total, correct }

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const rows = await api.assessment.questions();
      setQuestions(rows);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load assessment questions.";
      setError(message);
      showToast(message, "error");
    } finally {
      setFetching(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  if (authLoading || fetching) {
    return (
      <div className="max-w-2xl mx-auto"><SkeletonCard /></div>
    );
  }

  if (error && !questions) {
    return (
      <Card className="max-w-2xl mx-auto flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load the assessment</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!questions) return null;

  if (questions.length === 0) {
    return (
      <EmptyState
        title="No assessment available"
        description="There are no assessment questions set up yet. Check back later."
      />
    );
  }

  if (result) {
    return (
      <Card className="max-w-xl mx-auto text-center">
        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#F0FDF4" }}>
          <CheckCircle2 size={26} color={T.success} />
        </div>
        <h2 className="text-lg font-semibold mb-1" style={{ color: T.dark }}>Assessment Complete</h2>
        <p className="text-sm mb-6" style={{ color: T.muted }}>
          You scored {result.correct} of {result.total} ({result.score}%). Here's your updated readiness snapshot.
        </p>
        <div className="flex justify-center mb-6"><ReadinessRing value={result.readiness} /></div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => setView("gap")}>View Skill Gap Analysis <ArrowRight size={14} /></Button>
          <Button variant="secondary" onClick={() => setView("dashboard")}>Back to Dashboard</Button>
        </div>
      </Card>
    );
  }

  const total = questions.length;
  const q = questions[idx];
  const selectedIdx = answers[q.id];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const response = await api.assessment.submit(answers);
      setResult(response);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to submit your assessment. Please try again.";
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="mb-5">
        <div className="flex justify-between text-xs mb-1.5" style={{ color: T.muted }}>
          <span>Question {idx + 1} of {total}</span>
          <span>{Math.round(((idx + 1) / total) * 100)}% complete</span>
        </div>
        <ProgressBar value={idx + 1} max={total} tone="primary" height={6} />
      </div>

      <Badge tone="primary">{q.category}</Badge>
      <h2 className="text-base font-semibold mt-3 mb-5" style={{ color: T.dark }}>{q.q}</h2>

      <div className="space-y-2.5" role="radiogroup" aria-label={q.q}>
        {q.options.map((opt, i) => {
          const selected = selectedIdx === i;
          return (
            <button
              key={i}
              role="radio"
              aria-checked={selected}
              onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
              className="w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors focus:outline-none focus-visible:ring-2"
              style={{ borderColor: selected ? T.primary : T.border, background: selected ? "#EFF6FF" : "#fff", color: T.dark }}
            >
              <span className="inline-flex items-center gap-3">
                <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0" style={{ borderColor: selected ? T.primary : T.border }}>
                  {selected && <span className="w-2 h-2 rounded-full" style={{ background: T.primary }} />}
                </span>
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-between mt-7">
        <Button variant="secondary" disabled={idx === 0 || submitting} onClick={() => setIdx((i) => Math.max(0, i - 1))}>
          <ChevronLeft size={14} /> Previous
        </Button>
        {idx < total - 1 ? (
          <Button disabled={selectedIdx === undefined} onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}>
            Next <ChevronRight size={14} />
          </Button>
        ) : (
          <Button disabled={selectedIdx === undefined || submitting} onClick={handleSubmit}>
            {submitting ? "Submitting…" : "Submit Assessment"}
          </Button>
        )}
      </div>
    </Card>
  );
}
