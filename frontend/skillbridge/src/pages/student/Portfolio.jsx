import React, { useCallback, useEffect, useState } from "react";
import { Github, Linkedin, Mail, Award, Briefcase, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
// Certifications, achievements, projects and internships have no backing API endpoint
// yet (see implementation_plan.md), so they stay sourced from local sample data for now.
import { STUDENT } from "../../data/student.js";
import { levelTone } from "../../utils/helpers.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import ProgressBar from "../../components/common/ProgressBar.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";

export default function Portfolio() {
  const { authLoading, showToast } = useApp();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const profile = await api.student.profile();
      setData(profile);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load your profile.";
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
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load your profile</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  if (!data) return null;

  const { user, profile, skills } = data;
  const avatarInitials = (user.name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const meta = [profile.education, profile.year, user.organization].filter(Boolean).join(" · ");

  return (
    <div className="space-y-5">
      <Card className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-white font-semibold text-2xl shrink-0" style={{ background: T.primary }}>
          {avatarInitials || "?"}
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold" style={{ color: T.dark }}>{user.name}</h2>
          <p className="text-sm" style={{ color: T.muted }}>{meta}</p>
          <div className="flex items-center gap-3 mt-2">
            {profile.github ? (
              <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={16} color={T.muted} /></a>
            ) : (
              <Github size={16} color={T.muted} />
            )}
            {profile.linkedin ? (
              <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={16} color={T.muted} /></a>
            ) : (
              <Linkedin size={16} color={T.muted} />
            )}
            <a href={`mailto:${user.email}`} aria-label="Email"><Mail size={16} color={T.muted} /></a>
          </div>
        </div>
        <Badge tone="success">Verified Profile</Badge>
      </Card>

      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>About</h3>
        <p className="text-sm" style={{ color: T.muted }}>
          {profile.about || "No bio added yet."}
        </p>
      </Card>

      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Skills</h3>
        {skills.length === 0 ? (
          <p className="text-sm" style={{ color: T.muted }}>No skills recorded yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
            {skills.map((s) => <ProgressBar key={s.name} label={s.name} value={s.level} tone={levelTone(s.level)} />)}
          </div>
        )}
      </Card>

      <div className="grid md:grid-cols-2 gap-5">
        <Card>
          <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Certifications</h3>
          <ul className="space-y-2">
            {STUDENT.certifications.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm" style={{ color: T.dark }}><Award size={15} color={T.primary} className="mt-0.5 shrink-0" />{c}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Achievements</h3>
          <ul className="space-y-2">
            {STUDENT.achievements.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm" style={{ color: T.dark }}><Award size={15} color={T.warning} className="mt-0.5 shrink-0" />{c}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Projects</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {STUDENT.projects.map((p) => (
            <div key={p.name} className="p-3 rounded-lg" style={{ background: T.bg }}>
              <h4 className="text-sm font-semibold mb-1" style={{ color: T.dark }}>{p.name}</h4>
              <p className="text-xs" style={{ color: T.muted }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Internships</h3>
        {STUDENT.internships.map((i) => (
          <p key={i} className="text-sm flex items-center gap-2" style={{ color: T.dark }}><Briefcase size={15} color={T.primary} />{i}</p>
        ))}
      </Card>
    </div>
  );
}
