import React, { useCallback, useEffect, useState } from "react";
import { BookOpen, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

export default function Learning() {
  const { authLoading, showToast } = useApp();
  const [courses, setCourses] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.student.learning();
      setCourses(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load learning recommendations.";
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

  if (error && !courses) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load learning recommendations</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!courses) return null;

  if (courses.length === 0) {
    return (
      <EmptyState
        title="No recommendations right now"
        description="Once you have identified skill gaps, tailored courses will show up here."
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm" style={{ color: T.muted }}>Courses picked to close the gaps identified in your Skill Gap Analysis.</p>
      <div className="grid md:grid-cols-3 gap-5">
        {courses.map((l) => (
          <Card key={l.id || l.title}>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: "#EFF6FF" }}>
              <BookOpen size={17} color={T.primary} />
            </div>
            <h3 className="font-semibold text-sm mb-1" style={{ color: T.dark }}>{l.title}</h3>
            <p className="text-xs mb-3" style={{ color: T.muted }}>{l.provider} · {l.hours}</p>
            <Badge tone="warning">Targets: {l.targets}</Badge>
            <div className="mt-4">
              <Button
                size="sm"
                variant="secondary"
                className="w-full"
                disabled={!l.url}
                onClick={() => l.url && window.open(l.url, "_blank", "noopener,noreferrer")}
              >
                Start Course
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
