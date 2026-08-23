import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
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

export default function Candidates() {
  const { setView, setSelectedCandidate, authLoading, showToast } = useApp();
  const [candidates, setCandidates] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.industry.candidates();
      setCandidates(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load candidates.";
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
      <Card padded={false}>
        <div className="p-5 space-y-3">
          <SkeletonCard /><SkeletonCard />
        </div>
      </Card>
    );
  }

  if (error && !candidates) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load candidates</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!candidates) return null;

  if (candidates.length === 0) {
    return (
      <EmptyState
        title="No candidates yet"
        description="Once your opportunities are live, matched candidates will show up here."
      />
    );
  }

  return (
    <Card padded={false}>
      <div className="p-5">
        <Table
          columns={[
            { key: "name", label: "Candidate" },
            { key: "match", label: "Match" },
            { key: "skills", label: "Skills" },
            { key: "gaps", label: "Gaps" },
            { key: "status", label: "Status" },
          ]}
          rows={candidates}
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
    </Card>
  );
}
