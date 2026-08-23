import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import OpportunityCard from "../../components/student/OpportunityCard.jsx";

export default function Opportunities() {
  const { setView, setSelectedOpp, authLoading, showToast } = useApp();
  const [opportunities, setOpportunities] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.opportunities.list();
      setOpportunities(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load opportunities.";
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
      <div className="grid md:grid-cols-3 gap-5">
        <SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div>
    );
  }

  if (error && !opportunities) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load opportunities</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!opportunities) return null;

  if (opportunities.length === 0) {
    return (
      <EmptyState
        title="No opportunities right now"
        description="Active job and internship postings will appear here as soon as they're available."
      />
    );
  }

  return (
    <div className="grid md:grid-cols-3 gap-5">
      {opportunities.map((op) => (
        <OpportunityCard key={op.id} op={op} onView={() => { setSelectedOpp(op); setView("opportunityDetail"); }} />
      ))}
    </div>
  );
}
