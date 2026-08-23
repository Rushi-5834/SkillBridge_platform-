import React from "react";
import { useApp } from "../context/AppContext.jsx";
import EmptyState from "../components/common/EmptyState.jsx";

import StudentDashboard from "../pages/student/Dashboard.jsx";
import Assessment from "../pages/student/Assessment.jsx";
import GapAnalysis from "../pages/student/GapAnalysis.jsx";
import Learning from "../pages/student/Learning.jsx";
import Opportunities from "../pages/student/Opportunities.jsx";
import OpportunityDetail from "../pages/student/OpportunityDetail.jsx";
import Applications from "../pages/student/Applications.jsx";
import Portfolio from "../pages/student/Portfolio.jsx";

import IndustryDashboard from "../pages/industry/Dashboard.jsx";
import PostOpportunity from "../pages/industry/PostOpportunity.jsx";
import Candidates from "../pages/industry/Candidates.jsx";
import CandidateDetail from "../pages/industry/CandidateDetail.jsx";

import AcademiaDashboard from "../pages/academia/Dashboard.jsx";
import SkillDemand from "../pages/academia/SkillDemand.jsx";
import PlacementReadiness from "../pages/academia/PlacementReadiness.jsx";
import IndustryCollaboration from "../pages/academia/IndustryCollaboration.jsx";

// Route table: role -> view key -> component
const ROUTES = {
  student: {
    dashboard: StudentDashboard,
    assessment: Assessment,
    gap: GapAnalysis,
    learning: Learning,
    opportunities: Opportunities,
    opportunityDetail: OpportunityDetail,
    applications: Applications,
    portfolio: Portfolio,
  },
  industry: {
    dashboard: IndustryDashboard,
    post: PostOpportunity,
    candidates: Candidates,
    candidateDetail: CandidateDetail,
  },
  academia: {
    dashboard: AcademiaDashboard,
    analytics: AcademiaDashboard,
    demand: SkillDemand,
    readiness: PlacementReadiness,
    collab: IndustryCollaboration,
  },
};

export default function AppRouter() {
  const { role, view, setView } = useApp();
  const Page = ROUTES[role] && ROUTES[role][view];

  if (!Page) {
    return (
      <EmptyState
        title="Nothing here yet"
        description="This section doesn't have data yet. Check back after your next update."
        actionLabel="Go to Dashboard"
        onAction={() => setView("dashboard")}
      />
    );
  }

  return <Page />;
}
