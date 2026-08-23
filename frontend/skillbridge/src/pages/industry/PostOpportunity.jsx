import React, { useState } from "react";
import { T } from "../../config/tokens.js";
import { useApp } from "../../context/AppContext.jsx";
import api, { ApiError } from "../../services/api.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";

const DRAFT_DISABLED_MESSAGE = "Saving drafts isn't available yet — publish the opportunity when it's ready.";

export default function PostOpportunity() {
  const { showToast, setView } = useApp();
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("Internship");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const required_skills = skills.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await api.industry.createOpportunity({ role, location, type, required_skills, description });
      showToast(res?.message || "Opportunity posted successfully.");
      setView("candidates");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to post opportunity. Please try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="max-w-xl">
      <h3 className="font-semibold text-sm mb-4" style={{ color: T.dark }}>Post a New Opportunity</h3>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="text-xs font-medium block mb-1.5" style={{ color: T.dark }}>Role Title</label>
          <input
            required
            className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2"
            style={{ borderColor: T.border }}
            placeholder="e.g. Frontend Developer Intern"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={submitting}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium block mb-1.5" style={{ color: T.dark }}>Location</label>
            <input
              required
              className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2"
              style={{ borderColor: T.border }}
              placeholder="e.g. Bengaluru"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div>
            <label className="text-xs font-medium block mb-1.5" style={{ color: T.dark }}>Type</label>
            <select
              className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2"
              style={{ borderColor: T.border }}
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={submitting}
            >
              <option>Internship</option>
              <option>Full-time</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium block mb-1.5" style={{ color: T.dark }}>Required Skills (comma separated)</label>
          <input
            required
            className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2"
            style={{ borderColor: T.border }}
            placeholder="React, JavaScript, CSS"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            disabled={submitting}
          />
        </div>
        <div>
          <label className="text-xs font-medium block mb-1.5" style={{ color: T.dark }}>Description</label>
          <textarea
            required
            rows={4}
            className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:ring-2 resize-none"
            style={{ borderColor: T.border }}
            placeholder="Describe the role and responsibilities..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={submitting}
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: T.error }}>{error}</p>
        )}
        <div className="flex gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Publishing…" : "Publish Opportunity"}
          </Button>
          <span title={DRAFT_DISABLED_MESSAGE}>
            <Button variant="secondary" type="button" disabled aria-disabled="true" aria-describedby="draft-disabled-reason">
              Save as Draft
            </Button>
          </span>
        </div>
        <p id="draft-disabled-reason" className="text-xs" style={{ color: T.muted }}>
          {DRAFT_DISABLED_MESSAGE}
        </p>
      </form>
    </Card>
  );
}
