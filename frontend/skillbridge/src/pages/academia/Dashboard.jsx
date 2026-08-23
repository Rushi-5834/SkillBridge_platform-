import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

const PIE_COLORS = [T.success, "#E2E8F0"];

export default function AcademiaDashboard() {
  const { authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.academia.dashboard();
      setData(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load the academia dashboard.";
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
        <div className="grid sm:grid-cols-3 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
        <SkeletonCard />
      </div>
    );
  }

  if (error && !data) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load the dashboard</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!data) return null;

  const readinessDistribution = data.readinessDistribution || [];
  const topGaps = data.topGaps || [];
  const hasStudents = (data.totalStudents || 0) > 0;

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-2xl font-bold" style={{ color: T.dark }}>{data.placementReadiness?.ready ?? 0}%</p>
          <p className="text-xs mt-1" style={{ color: T.muted }}>Students Placement-Ready</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold" style={{ color: T.dark }}>{data.internshipParticipation ?? 0}%</p>
          <p className="text-xs mt-1" style={{ color: T.muted }}>Internship Participation</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold" style={{ color: T.dark }}>{data.totalStudents ?? 0}</p>
          <p className="text-xs mt-1" style={{ color: T.muted }}>Total Students Tracked</p>
        </Card>
      </div>

      {!hasStudents ? (
        <Card>
          <EmptyState
            title="No student data yet"
            description="Once students are tracked in the system, readiness and skill-gap analytics will show up here."
          />
        </Card>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-5">
            <Card>
              <h3 className="font-semibold text-sm mb-4" style={{ color: T.dark }}>Student Skill Readiness Distribution</h3>
              <div style={{ width: "100%", height: 220 }}>
                <ResponsiveContainer>
                  <BarChart data={readinessDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false} />
                    <XAxis dataKey="band" tick={{ fontSize: 11, fill: T.muted }} axisLine={{ stroke: T.border }} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: T.muted }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 8, borderColor: T.border, fontSize: 12 }} />
                    <Bar dataKey="students" fill={T.primary} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <h3 className="font-semibold text-sm mb-4" style={{ color: T.dark }}>Placement Readiness</h3>
              <div style={{ width: "100%", height: 220 }} className="flex items-center justify-center">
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
            </Card>
          </div>

          <Card>
            <h3 className="font-semibold text-sm mb-4" style={{ color: T.dark }}>Top Skill Gaps (Aggregate)</h3>
            {topGaps.length === 0 ? (
              <EmptyState
                title="No skill gaps found"
                description="Aggregate skill gaps across students will appear here once available."
              />
            ) : (
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer>
                  <BarChart data={topGaps} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: T.muted }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="skill" type="category" width={110} tick={{ fontSize: 12, fill: T.dark }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 8, borderColor: T.border, fontSize: 12 }} />
                    <Bar dataKey="students" fill={T.warning} radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

export { PIE_COLORS };
