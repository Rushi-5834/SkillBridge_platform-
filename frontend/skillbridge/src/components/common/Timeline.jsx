import React from "react";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import { T } from "../../config/tokens.js";
import { STAGES } from "../../utils/helpers.js";

export default function Timeline({ stage }) {
  const isRejected = stage === "Rejected";
  const currentIdx = STAGES.indexOf(stage);
  return (
    <div className="flex items-center w-full">
      {STAGES.map((s, i) => {
        const done = !isRejected && i < currentIdx;
        const active = !isRejected && i === currentIdx;
        return (
          <React.Fragment key={s}>
            <div className="flex flex-col items-center" style={{ minWidth: 84 }}>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center border-2"
                style={{
                  background: done ? T.success : active ? T.primary : "#fff",
                  borderColor: isRejected ? T.border : done ? T.success : active ? T.primary : T.border,
                }}
              >
                {done ? (
                  <CheckCircle2 size={16} color="#fff" />
                ) : active ? (
                  <Circle size={10} fill="#fff" color="#fff" />
                ) : (
                  <span className="text-xs" style={{ color: T.muted }}>{i + 1}</span>
                )}
              </div>
              <span className="text-xs mt-1.5 text-center" style={{ color: active ? T.dark : T.muted, fontWeight: active ? 600 : 400 }}>
                {s}
              </span>
            </div>
            {i < STAGES.length - 1 && (
              <div className="flex-1 h-0.5 mb-5" style={{ background: !isRejected && i < currentIdx ? T.success : T.border }} />
            )}
          </React.Fragment>
        );
      })}
      {isRejected && (
        <div className="flex flex-col items-center ml-2" style={{ minWidth: 84 }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center border-2" style={{ background: T.error, borderColor: T.error }}>
            <XCircle size={16} color="#fff" />
          </div>
          <span className="text-xs mt-1.5 font-semibold" style={{ color: T.error }}>Rejected</span>
        </div>
      )}
    </div>
  );
}
