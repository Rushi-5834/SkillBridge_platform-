import React, { useCallback, useEffect, useState } from "react";
import { Target, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import Table from "../../components/common/Table.jsx";
import { StatusBadge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

// The backend reports each skill's status as "Match" / "Gap" / "Missing".
// Map that onto the same "Small Gap" / "High Gap" severity levels the rest of
// the app (StatusBadge, Dashboard) already understands.
function severityFor(row) {
  if (row.status === "Match") return "Match";
  return row.student_level < 50 ? "High Gap" : "Small Gap";
}

export default function GapAnalysis() {
  const { authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.student.gapAnalysis();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load your gap analysis.";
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
      <div className="space-y-5">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error && !data) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load your gap analysis</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!data) return null;

  const rows = (data.breakdown || []).map((b) => ({
    skill: b.skill,
    student: Math.round(b.student_level),
    required: Math.round(b.required_level),
    status: severityFor(b),
  }));

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs" style={{ color: T.muted }}>Target Role</p>
            <h2 className="text-lg font-semibold" style={{ color: T.dark }}>{data.targetRole}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs" style={{ color: T.muted }}>Compatibility</p>
              <p className="text-2xl font-bold" style={{ color: T.primary }}>{data.compatibility}%</p>
            </div>
            <div className="w-16 h-16">
              <svg viewBox="0 0 36 36" width="64" height="64">
                <path d="M18 2 a16 16 0 1 1 0 32 a16 16 0 1 1 0-32" fill="none" stroke="#EEF2F7" strokeWidth="4" />
                <path
                  d="M18 2 a16 16 0 1 1 0 32 a16 16 0 1 1 0-32" fill="none" stroke={T.primary} strokeWidth="4"
                  strokeDasharray={`${data.compatibility}, 100`} strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </Card>

      <Card padded={false}>
        <div className="p-5 pb-0">
          <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Skill-by-Skill Breakdown</h3>
        </div>
        <div className="p-5">
          {rows.length === 0 ? (
            <EmptyState
              title="No skill data yet"
              description="Add skills to your profile or take the assessment to see a breakdown here."
            />
          ) : (
            <Table
              columns={[
                { key: "skill", label: "Skill" },
                { key: "student", label: "Your Score" },
                { key: "required", label: "Required" },
                { key: "status", label: "Status" },
              ]}
              rows={rows}
              renderCell={(row, key) => {
                if (key === "student") return <span>{row.student}%</span>;
                if (key === "required") return <span>{row.required}%</span>;
                if (key === "status") return <StatusBadge status={row.status} />;
                return row[key];
              }}
            />
          )}
        </div>
      </Card>

      <Card className="flex items-start gap-3" style={{ background: "#EFF6FF", borderColor: "#BFDBFE" }}>
        <Target size={18} color={T.primaryDark} className="mt-0.5 shrink-0" />
        <p className="text-sm" style={{ color: T.primaryDark }}>
          <span className="font-semibold">How this is calculated: </span>
          your score comes directly from your latest assessment results and verified profile data, compared against the skill benchmarks employers set for this role. No hidden weighting — every number here traces back to a source you can see in your Portfolio.
        </p>
      </Card>
    </div>
  );
}
