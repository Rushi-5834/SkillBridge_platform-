import React, { useCallback, useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

const PIE_COLORS = [T.success, "#E2E8F0"];

export default function PlacementReadiness() {
  const { authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.academia.readiness();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load placement readiness.";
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
      <div className="grid md:grid-cols-2 gap-5">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error && !data) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load placement readiness</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!data) return null;

  const distribution = data.readinessDistribution || [];
  const hasData = distribution.some((r) => r.students > 0);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <Card className="flex flex-col items-center justify-center text-center">
        {hasData ? (
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={[
                    { name: "Ready", value: data.placementReadiness?.ready ?? 0 },
                    { name: "Not Ready", value: data.placementReadiness?.notReady ?? 0 },
                  ]}
                  dataKey="value" innerRadius={55} outerRadius={80} paddingAngle={2}
                >
                  {PIE_COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                </Pie>
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 8, borderColor: T.border, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState title="No readiness data yet" description="Placement readiness will appear once students are tracked." />
        )}
      </Card>
      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Readiness by Skill Band</h3>
        {distribution.length === 0 ? (
          <EmptyState title="No bands yet" description="Skill-band breakdowns will show up here once data is available." />
        ) : (
          <div className="space-y-3">
            {distribution.map((r) => (
              <div key={r.band} className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ background: T.bg }}>
                <span className="text-sm" style={{ color: T.dark }}>{r.band}</span>
                <span className="text-sm font-medium" style={{ color: T.dark }}>{r.students} students</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
