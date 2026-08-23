import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { StatusBadge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Timeline from "../../components/common/Timeline.jsx";

export default function Applications() {
  const { setView, authLoading, showToast } = useApp();
  const [applications, setApplications] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.applications.list();
      setApplications(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load your applications.";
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
      <div className="space-y-4">
        <SkeletonCard /><SkeletonCard />
      </div>
    );
  }

  if (error && !applications) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load your applications</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!applications) return null;

  if (applications.length === 0) {
    return (
      <EmptyState
        title="No applications yet"
        description="Apply to an opportunity and track its progress here."
        actionLabel="Browse Opportunities"
        onAction={() => setView("opportunities")}
      />
    );
  }

  return (
    <div className="space-y-4">
      {applications.map((a) => (
        <Card key={a.id}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-sm" style={{ color: T.dark }}>{a.role}</h3>
              <p className="text-xs" style={{ color: T.muted }}>{a.company} · Applied {a.date}</p>
            </div>
            <StatusBadge status={a.stage} />
          </div>
          <div className="mt-5 overflow-x-auto"><Timeline stage={a.stage} /></div>
        </Card>
      ))}
    </div>
  );
}
