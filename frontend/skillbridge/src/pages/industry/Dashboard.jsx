import React, { useCallback, useEffect, useState } from "react";
import { Briefcase, Users, TrendingUp, Award, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { matchTone } from "../../utils/helpers.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import Table from "../../components/common/Table.jsx";
import { Badge, StatusBadge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

export default function IndustryDashboard() {
  const { setView, setSelectedCandidate, authLoading, showToast } = useApp();
  const [stats, setStats] = useState(null);
  const [candidates, setCandidates] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const [statsResult, candidatesResult] = await Promise.all([
        api.industry.dashboard(),
        api.industry.candidates(),
      ]);
      setStats(statsResult);
      setCandidates(candidatesResult);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load your dashboard.";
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
        <SkeletonCard />
      </div>
    );
  }

  if (error && !stats) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load your dashboard</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!stats) return null;

  const cards = [
    { label: "Active Opportunities", value: stats.activeOpportunities, icon: Briefcase },
    { label: "Total Applicants", value: stats.totalApplicants, icon: Users },
    { label: "Top Skills in Demand", value: stats.topSkills.length ? stats.topSkills.join(", ") : "—", icon: TrendingUp, isText: true },
    { label: "Recommended Candidates", value: stats.recommended, icon: Award },
  ];

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.label}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: "#EFF6FF" }}>
                <Icon size={17} color={T.primary} />
              </div>
              <p className={c.isText ? "text-sm font-semibold" : "text-2xl font-bold"} style={{ color: T.dark }}>{c.value}</p>
              <p className="text-xs mt-1" style={{ color: T.muted }}>{c.label}</p>
            </Card>
          );
        })}
      </div>

      <Card padded={false}>
        <div className="p-5 flex items-center justify-between">
          <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Recommended Candidates</h3>
          <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("candidates")}>View all</button>
        </div>
        {candidates && candidates.length === 0 ? (
          <div className="px-5 pb-5">
            <EmptyState
              title="No candidates yet"
              description="Once your opportunities are live, matched candidates will show up here."
            />
          </div>
        ) : (
          <div className="px-5 pb-5">
            <Table
              columns={[
                { key: "name", label: "Candidate" },
                { key: "match", label: "Match" },
                { key: "skills", label: "Skills" },
                { key: "gaps", label: "Gaps" },
                { key: "status", label: "Status" },
              ]}
              rows={candidates || []}
              renderCell={(row, key) => {
                if (key === "name") return (
                  <button className="font-medium hover:underline" style={{ color: T.dark }} onClick={() => { setSelectedCandidate(row); setView("candidateDetail"); }}>{row.name}</button>
                );
                if (key === "match") return <Badge tone={matchTone(row.match)}>{row.match}%</Badge>;
                if (key === "skills") return <span className="text-xs" style={{ color: T.muted }}>{row.skills.join(", ") || "—"}</span>;
                if (key === "gaps") return <span className="text-xs" style={{ color: T.muted }}>{row.gaps.join(", ") || "—"}</span>;
                if (key === "status") return <StatusBadge status={row.status} />;
                return row[key];
              }}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
