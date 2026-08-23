import React from "react";
import { FileText } from "lucide-react";
import { T } from "../../config/tokens.js";
import Button from "./Button.jsx";

export default function EmptyState({ icon: Icon = FileText, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: "#EFF6FF" }}>
        <Icon size={22} color={T.primary} />
      </div>
      <h3 className="font-semibold mb-1" style={{ color: T.dark }}>{title}</h3>
      <p className="text-sm mb-4 max-w-sm" style={{ color: T.muted }}>{description}</p>
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}
