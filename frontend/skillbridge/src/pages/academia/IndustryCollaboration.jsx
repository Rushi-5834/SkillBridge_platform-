import React, { useCallback, useEffect, useState } from "react";
import { Building2, AlertTriangle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import { StatusBadge } from "../../components/common/Badge.jsx";
import { SkeletonCard } from "../../components/common/Skeleton.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";

const COLLAB_TYPES = ["Hiring Partner", "Internship Partner", "Research Partner"];

const inputStyle = {
  borderColor: T.border,
  color: T.dark,
};

export default function IndustryCollaboration() {
  const { authLoading, showToast } = useApp();
  const [collaborations, setCollaborations] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);

  const [industryId, setIndustryId] = useState("");
  const [type, setType] = useState(COLLAB_TYPES[0]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setFetching(true);
    setError(null);
    try {
      const result = await api.academia.collaborations.list();
      setCollaborations(result);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to load collaborations.";
      setError(message);
      showToast(message, "error");
    } finally {
      setFetching(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading) load();
  }, [authLoading, load]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!industryId) {
      showToast("Enter the industry partner's ID.", "error");
      return;
    }
    setSending(true);
    try {
      await api.academia.collaborations.create({
        industry_id: Number(industryId),
        type,
        message: message || undefined,
      });
      showToast("Collaboration request sent.");
      setIndustryId("");
      setMessage("");
      load();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to send collaboration request.";
      showToast(msg, "error");
    } finally {
      setSending(false);
    }
  };

  if (authLoading || fetching) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (error && !collaborations) {
    return (
      <Card className="flex flex-col items-center text-center gap-3 py-10">
        <AlertTriangle size={22} color={T.error} />
        <p className="text-sm font-medium" style={{ color: T.dark }}>Couldn't load collaborations</p>
        <p className="text-xs" style={{ color: T.muted }}>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </Card>
    );
  }

  const rows = collaborations || [];

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{ color: T.dark }}>Send a Collaboration Request</h3>
        <form onSubmit={handleSend} className="grid sm:grid-cols-[1fr_1fr_2fr_auto] gap-3 items-end">
          <div>
            <label className="text-xs block mb-1" style={{ color: T.muted }}>Industry Partner ID</label>
            <input
              type="number"
              min="1"
              value={industryId}
              onChange={(e) => setIndustryId(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border"
              style={inputStyle}
              placeholder="e.g. 2"
            />
          </div>
          <div>
            <label className="text-xs block mb-1" style={{ color: T.muted }}>Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border"
              style={inputStyle}
            >
              {COLLAB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs block mb-1" style={{ color: T.muted }}>Message (optional)</label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border"
              style={inputStyle}
              placeholder="Short note to the partner"
            />
          </div>
          <Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send Request"}</Button>
        </form>
      </Card>

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            title="No collaborations yet"
            description="Send a request to an industry partner to start a collaboration."
          />
        </Card>
      ) : (
        rows.map((c) => (
          <Card key={c.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "#EFF6FF" }}>
                <Building2 size={18} color={T.primary} />
              </div>
              <div>
                <h3 className="font-semibold text-sm" style={{ color: T.dark }}>{c.name}</h3>
                <p className="text-xs" style={{ color: T.muted }}>{c.type}</p>
              </div>
            </div>
            <StatusBadge status={c.status} />
          </Card>
        ))
      )}
    </div>
  );
}
