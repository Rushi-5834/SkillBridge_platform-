import React, { useState } from "react";
import { ChevronLeft, MapPin, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { matchTone } from "../../utils/helpers.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

export default function OpportunityDetail() {
  const { selectedOpp: op, setView, showToast } = useApp();
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  if (!op) {
    return (
      <EmptyState
        title="No opportunity selected"
        description="Choose an opportunity from the list to see its details."
        actionLabel="Browse Opportunities"
        onAction={() => setView("opportunities")}
      />
    );
  }

  const handleApply = async () => {
    setApplying(true);
    try {
      const res = await api.opportunities.apply(op.id);
      setApplied(true);
      showToast(res?.message || "Application submitted successfully.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Duplicate application — not a failure from the student's point of view,
        // just confirmation they're already in the pipeline for this role.
        setApplied(true);
        showToast("You've already applied to this opportunity.", "error");
      } else {
        const message = err instanceof ApiError ? err.message : "Failed to submit your application.";
        showToast(message, "error");
      }
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <button className="flex items-center gap-1 text-sm font-medium" style={{ color: T.primary }} onClick={() => setView("opportunities")}>
        <ChevronLeft size={15} /> Back to Opportunities
      </button>
      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: T.dark }}>{op.role}</h2>
            <p className="text-sm" style={{ color: T.muted }}>{op.company}</p>
            <div className="flex items-center gap-3 text-xs mt-2" style={{ color: T.muted }}>
              <span className="flex items-center gap-1"><MapPin size={13} />{op.location}</span>
              <span className="flex items-center gap-1"><Clock size={13} />{op.type}</span>
            </div>
          </div>
          {op.match != null && <Badge tone={matchTone(op.match)}>{op.match}% match</Badge>}
        </div>

        <div className="mb-4">
          <h4 className="text-sm font-semibold mb-2" style={{ color: T.dark }}>Required Skills</h4>
          <div className="flex flex-wrap gap-1.5">{op.skills.map((s) => <Badge key={s} tone="muted">{s}</Badge>)}</div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-5">
          <div className="p-3 rounded-lg" style={{ background: "#F0FDF4" }}>
            <p className="text-xs font-semibold flex items-center gap-1.5 mb-1.5" style={{ color: T.success }}><CheckCircle2 size={13} /> Why you match</p>
            {op.why?.length ? (
              <ul className="text-sm space-y-1" style={{ color: T.dark }}>{op.why.map((w) => <li key={w}>• {w}</li>)}</ul>
            ) : <p className="text-sm" style={{ color: T.dark }}>No matching skills identified yet.</p>}
          </div>
          <div className="p-3 rounded-lg" style={{ background: "#FFFBEB" }}>
            <p className="text-xs font-semibold flex items-center gap-1.5 mb-1.5" style={{ color: "#B45309" }}><AlertTriangle size={13} /> Skill gap</p>
            {op.gap?.length ? (
              <ul className="text-sm space-y-1" style={{ color: T.dark }}>{op.gap.map((w) => <li key={w}>• {w}</li>)}</ul>
            ) : <p className="text-sm" style={{ color: T.dark }}>No major gaps — you're a strong fit.</p>}
          </div>
        </div>

        <Button onClick={handleApply} disabled={applying || applied}>
          {applied ? "Applied ✓" : applying ? "Submitting…" : "Apply Now"}
        </Button>
      </Card>
    </div>
  );
}
