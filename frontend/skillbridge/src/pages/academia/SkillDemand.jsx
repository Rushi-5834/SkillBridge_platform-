import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import ProgressBar from "../../components/common/ProgressBar.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

export default function SkillDemand() {
  const { authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.academia.skillDemand();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load skill demand.";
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
    return <SkeletonCard />;
  }

  if (error && !data) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load skill demand</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  const rows = data || [];

  return (
    <Card>
      <h3 className="font-semibold text-sm mb-4" style={{ color: T.dark }}>Industry Demand Ranking</h3>
      {rows.length === 0 ? (
        <EmptyState
          title="No demand data yet"
          description="Once industry partners post opportunities with required skills, demand rankings will show up here."
        />
      ) : (
        <div className="space-y-4">
          {rows.map((d, i) => (
            <div key={d.skill}>
              <div className="flex justify-between text-sm mb-1">
                <span style={{ color: T.dark }}>{i + 1}. {d.skill}</span>
                <span className="font-medium" style={{ color: T.dark }}>{d.demand}</span>
              </div>
              <ProgressBar value={d.demand} tone="primary" />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
