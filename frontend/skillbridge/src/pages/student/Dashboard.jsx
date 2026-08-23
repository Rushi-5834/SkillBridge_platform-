import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight, BookOpen, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
// STUDENT is only used below for Learning Recommendations, which stays on
// /api/student/learning in a later integration phase — everything else on this
// page now comes from the live API.
import { STUDENT } from "../../data/student.js";
import { levelTone } from "../../utils/helpers.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import ProgressBar from "../../components/common/ProgressBar.jsx";
import { Badge, StatusBadge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import ReadinessRing from "../../components/student/ReadinessRing.jsx";
import OpportunityCard from "../../components/student/OpportunityCard.jsx";

export default function StudentDashboard() {
  const { loading, setView, setSelectedOpp, currentUser, authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const dashboard = await api.student.dashboard();
      setData(dashboard);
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

  if (loading || authLoading || fetching) {
    return (
      <div className="space-y-5">
        <SkeletonCard />
        <div className="grid md:grid-cols-2 gap-5"><SkeletonCard /><SkeletonCard /></div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load your dashboard</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!data) return null;

  const displayName = currentUser?.name || data.name || "";
  const firstName = displayName.split(" ")[0] || "";
  const avatarInitials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Backend gap-analysis returns a single target-role compatibility figure;
  // adapt it to the { role, match } shape the Recommended Career card expects.
  const recommendedCareers = [{ role: data.targetRole, match: data.compatibility }];

  return (
    <div className="space-y-5">
      {/* Welcome strip */}
      <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold text-lg" style={{ background: T.primary }}>
            {avatarInitials || "?"}
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: T.dark }}>Welcome back, {firstName}</h2>
            <p className="text-sm" style={{ color: T.muted }}>{currentUser?.organization || ""}</p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setView("assessment")}>Retake Assessment <ArrowRight size={14} /></Button>
      </Card>

      {/* Readiness + Top skills/gaps */}
      <div className="grid md:grid-cols-3 gap-5">
        <Card className="flex flex-col items-center justify-center text-center">
          <ReadinessRing value={data.readiness} />
          <p className="text-xs mt-2" style={{ color: T.muted }}>Based on your latest assessment and profile</p>
        </Card>

        <Card className="md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Top Skills</h3>
            <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("portfolio")}>View all</button>
          </div>
          <div className="space-y-3">
            {data.skills.length === 0 && (
              <p className="text-sm" style={{ color: T.muted }}>No skills recorded yet — add some from your profile.</p>
            )}
            {data.skills.slice(0, 4).map((s) => (
              <ProgressBar key={s.name} label={s.name} value={s.level} tone={levelTone(s.level)} />
            ))}
          </div>
        </Card>
      </div>

      {/* Skill gaps + Recommended career */}
      <div className="grid md:grid-cols-3 gap-5">
        <Card className="md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Skill Gaps</h3>
            <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("gap")}>Full analysis</button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {data.gaps.length === 0 && (
              <p className="text-sm" style={{ color: T.muted }}>No skill gaps identified for your target role.</p>
            )}
            {data.gaps.map((g) => (
              <div key={g.name} className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ background: T.bg }}>
                <span className="text-sm" style={{ color: T.dark }}>{g.name}</span>
                <StatusBadge status={g.severity} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Recommended Career</h3>
          {recommendedCareers.map((c, i) => (
            <div key={c.role} className={i === 0 ? "mb-4" : ""}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium" style={{ color: T.dark }}>{c.role}</span>
                <Badge tone={c.match >= 75 ? "success" : c.match >= 50 ? "warning" : "error"}>{c.match}%</Badge>
              </div>
              <ProgressBar value={c.match} tone={c.match >= 75 ? "success" : "warning"} />
            </div>
          ))}
        </Card>
      </div>

      {/* Recommended opportunities */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Recommended Opportunities</h3>
          <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("opportunities")}>View all</button>
        </div>
        {data.opportunities.length === 0 ? (
          <p className="text-sm" style={{ color: T.muted }}>No active opportunities right now. Check back soon.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {data.opportunities.slice(0, 3).map((op) => (
              <OpportunityCard key={op.id} op={op} onView={() => { setSelectedOpp(op); setView("opportunityDetail"); }} compact />
            ))}
          </div>
        )}
      </Card>

      {/* Learning + applications */}
      <div className="grid md:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Learning Recommendations</h3>
            <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("learning")}>View all</button>
          </div>
          <div className="space-y-2.5">
            {STUDENT.learningRecs.slice(0, 2).map((l) => (
              <div key={l.title} className="flex items-start gap-3 px-3 py-2.5 rounded-lg" style={{ background: T.bg }}>
                <BookOpen size={16} color={T.primary} className="mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: T.dark }}>{l.title}</div>
                  <div className="text-xs" style={{ color: T.muted }}>{l.provider} · {l.hours}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm" style={{ color: T.dark }}>Application Progress</h3>
            <button className="text-xs font-medium" style={{ color: T.primary }} onClick={() => setView("applications")}>View all</button>
          </div>
          <div className="space-y-2">
            {data.applications.length === 0 && (
              <p className="text-sm" style={{ color: T.muted }}>You haven't applied to any opportunities yet.</p>
            )}
            {data.applications.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ background: T.bg }}>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: T.dark }}>{a.role}</div>
                  <div className="text-xs" style={{ color: T.muted }}>{a.company}</div>
                </div>
                <StatusBadge status={a.stage} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
