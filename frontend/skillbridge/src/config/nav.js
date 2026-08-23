import {
  LayoutDashboard, ClipboardList, Target, BookOpen, Briefcase, FileText, User,
  Plus, Users, BarChart3, TrendingUp, Award, Building2,
} from "lucide-react";

export const NAV = {
  student: [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "assessment", label: "Assessment", icon: ClipboardList },
    { key: "gap", label: "Skill Gap Analysis", icon: Target },
    { key: "learning", label: "Learning", icon: BookOpen },
    { key: "opportunities", label: "Opportunities", icon: Briefcase },
    { key: "applications", label: "Applications", icon: FileText },
    { key: "portfolio", label: "Portfolio", icon: User },
  ],
  industry: [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "post", label: "Post Opportunity", icon: Plus },
    { key: "candidates", label: "Candidates", icon: Users },
  ],
  academia: [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "analytics", label: "Student Analytics", icon: BarChart3 },
    { key: "demand", label: "Skill Demand", icon: TrendingUp },
    { key: "readiness", label: "Placement Readiness", icon: Award },
    { key: "collab", label: "Industry Collaboration", icon: Building2 },
  ],
};

export const NAV_TITLES = {
  dashboard: "Dashboard",
  assessment: "Assessment",
  gap: "Skill Gap Analysis",
  learning: "Learning Recommendations",
  opportunities: "Opportunities",
  opportunityDetail: "Opportunity Details",
  applications: "Applications",
  portfolio: "Portfolio",
  post: "Post Opportunity",
  candidates: "Candidates",
  candidateDetail: "Candidate Match",
  analytics: "Student Analytics",
  demand: "Skill Demand",
  readiness: "Placement Readiness",
  collab: "Industry Collaboration",
};
