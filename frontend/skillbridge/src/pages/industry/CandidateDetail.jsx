import React from "react";
import { ChevronLeft, CheckCircle2, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { matchTone } from "../../utils/helpers.js";
import { useApp } from "../../context/AppContext.jsx";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { Badge, StatusBadge } from "../../components/common/Badge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

const SHORTLIST_DISABLED_MESSAGE = "Shortlisting will be available when the application is linked.";

export default function CandidateDetail() {
  const { selectedCandidate: candidate, setView } = useApp();

  if (!candidate) {
    return (
      <EmptyState
        title="No candidate selected"
        description="Choose a candidate from the table to view their match breakdown."
        actionLabel="View Candidates"
        onAction={() => setView("candidates")}
      />
    );
  }

  return (
    <div className="max-w-2xl space-y-5">
      <button className="flex items-center gap-1 text-sm font-medium" style={{ color: T.primary }} onClick={() => setView("candidates")}>
        <ChevronLeft size={15} /> Back to Candidates
      </button>
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: T.dark }}>{candidate.name}</h2>
            <StatusBadge status={candidate.status} />
          </div>
          <Badge tone={matchTone(candidate.match)}>{candidate.match}% match</Badge>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg" style={{ background: "#F0FDF4" }}>
            <p className="text-xs font-semibold flex items-center gap-1.5 mb-1.5" style={{ color: T.success }}><CheckCircle2 size={13} /> Why this candidate matches</p>
            <ul className="text-sm space-y-1" style={{ color: T.dark }}>{candidate.skills.map((s) => <li key={s}>• {s}</li>)}</ul>
          </div>
          <div className="p-3 rounded-lg" style={{ background: "#FFFBEB" }}>
            <p className="text-xs font-semibold flex items-center gap-1.5 mb-1.5" style={{ color: "#B45309" }}><AlertTriangle size={13} /> Skill gaps</p>
            {candidate.gaps.length ? (
              <ul className="text-sm space-y-1" style={{ color: T.dark }}>{candidate.gaps.map((s) => <li key={s}>• {s}</li>)}</ul>
            ) : <p className="text-sm" style={{ color: T.dark }}>No significant gaps.</p>}
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <span title={SHORTLIST_DISABLED_MESSAGE}>
            <Button disabled aria-disabled="true" aria-describedby="shortlist-disabled-reason">
              Shortlist Candidate
            </Button>
          </span>
          <Button variant="secondary">Message</Button>
        </div>
        <p id="shortlist-disabled-reason" className="text-xs mt-2" style={{ color: T.muted }}>
          {SHORTLIST_DISABLED_MESSAGE}
        </p>
      </Card>
    </div>
  );
}
