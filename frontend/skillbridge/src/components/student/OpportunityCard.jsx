import React from "react";
import { MapPin, Clock, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";
import { T } from "../../config/tokens.js";
import { matchTone } from "../../utils/helpers.js";
import Card from "../common/Card.jsx";
import { Badge } from "../common/Badge.jsx";
import Button from "../common/Button.jsx";

export default function OpportunityCard({ op, onView, compact }) {
  return (
    <Card className="flex flex-col h-full">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <h3 className="font-semibold text-sm truncate" style={{ color: T.dark }}>{op.role}</h3>
          <p className="text-xs" style={{ color: T.muted }}>{op.company}</p>
        </div>
        <Badge tone={matchTone(op.match)}>{op.match}% match</Badge>
      </div>
      <div className="flex items-center gap-3 text-xs mb-3" style={{ color: T.muted }}>
        <span className="flex items-center gap-1"><MapPin size={12} />{op.location}</span>
        <span className="flex items-center gap-1"><Clock size={12} />{op.type}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {op.skills.map((s) => <Badge key={s} tone="muted">{s}</Badge>)}
      </div>
      {!compact && (
        <div className="space-y-1.5 mb-3">
          <p className="text-xs flex items-start gap-1.5" style={{ color: T.success }}>
            <CheckCircle2 size={13} className="mt-0.5 shrink-0" /> Why you match: {op.why.join(", ")}
          </p>
          {op.gap.length > 0 && (
            <p className="text-xs flex items-start gap-1.5" style={{ color: "#B45309" }}>
              <AlertTriangle size={13} className="mt-0.5 shrink-0" /> Skill gap: {op.gap.join(", ")}
            </p>
          )}
        </div>
      )}
      <div className="mt-auto pt-2">
        <Button size="sm" className="w-full" onClick={onView}>View Opportunity <ExternalLink size={13} /></Button>
      </div>
    </Card>
  );
}
