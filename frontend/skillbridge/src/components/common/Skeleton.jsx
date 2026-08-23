import React from "react";
import Card from "./Card.jsx";

export function Skeleton({ className = "", height = 16, width = "100%" }) {
  return <div className={`animate-pulse rounded-md ${className}`} style={{ background: "#E2E8F0", height, width }} />;
}

export function SkeletonCard() {
  return (
    <Card>
      <Skeleton height={14} width="40%" />
      <div className="mt-3"><Skeleton height={28} width="60%" /></div>
      <div className="mt-4 space-y-2">
        <Skeleton height={10} />
        <Skeleton height={10} width="80%" />
      </div>
    </Card>
  );
}

export default Skeleton;
