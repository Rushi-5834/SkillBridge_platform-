import re
from collections import defaultdict
from difflib import SequenceMatcher
from sqlalchemy.orm import Session
from ..config import settings
from ..models import Skill, StudentProfile, StudentSkill, RoleSkillRequirement

ALIASES = {
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "js": "javascript",
    "ts": "typescript",
    "reactjs": "react",
    "node": "node.js",
    "nodejs": "node.js",
    "postgres": "postgresql",
    "powerbi": "power bi",
    "aws": "cloud (aws)",
}

def normalize_skill(value: str) -> str:
    s = re.sub(r"[^a-z0-9+#./ -]", "", value.lower()).strip()
    return ALIASES.get(s, s)

def similarity(a: str, b: str) -> float:
    a, b = normalize_skill(a), normalize_skill(b)
    if a == b:
        return 1.0
    return SequenceMatcher(None, a, b).ratio()

def get_student_skill_map(db: Session, student: StudentProfile):
    rows = (
        db.query(StudentSkill, Skill)
        .join(Skill, StudentSkill.skill_id == Skill.id)
        .filter(StudentSkill.student_id == student.id)
        .all()
    )
    result = {}
    for ss, skill in rows:
        result[normalize_skill(skill.name)] = {"name": skill.name, "level": ss.level}
    return result

def score_against_skills(student_map, required_skills):
    matched, gaps = [], []
    per_skill = []
    for required in required_skills:
        req_name = required["name"] if isinstance(required, dict) else required
        required_level = float(required.get("level", 70)) if isinstance(required, dict) else 70
        normalized = normalize_skill(req_name)

        best = None
        best_sim = 0
        for student_name, data in student_map.items():
            sim = similarity(student_name, normalized)
            if sim > best_sim:
                best_sim, best = sim, data

        if best and best_sim >= 0.72:
            ratio = min(best["level"] / required_level, 1.0)
            contribution = 100 * ratio
            if best["level"] >= required_level:
                matched.append(req_name)
                status = "Match"
            else:
                gaps.append(req_name)
                status = "Gap"
            per_skill.append({
                "skill": req_name,
                "student_level": round(best["level"], 1),
                "required_level": required_level,
                "similarity": round(best_sim * 100, 1),
                "status": status,
            })
        else:
            gaps.append(req_name)
            per_skill.append({
                "skill": req_name,
                "student_level": 0,
                "required_level": required_level,
                "similarity": 0,
                "status": "Missing",
            })

    score = round(sum(x["student_level"] / x["required_level"] for x in per_skill) / len(per_skill) * 100) if per_skill else 0
    return {
        "match": max(0, min(100, score)),
        "matched_skills": matched,
        "skill_gaps": gaps,
        "breakdown": per_skill,
    }

def score_opportunity(db: Session, student: StudentProfile, opportunity):
    student_map = get_student_skill_map(db, student)
    return score_against_skills(student_map, opportunity.required_skills)

def target_role_gap(db: Session, student: StudentProfile):
    role = student.target_role or "Frontend Developer"
    reqs = (
        db.query(RoleSkillRequirement, Skill)
        .join(Skill, RoleSkillRequirement.skill_id == Skill.id)
        .filter(RoleSkillRequirement.role.ilike(role))
        .all()
    )
    required = [{"name": skill.name, "level": req.required_level} for req, skill in reqs]
    if not required:
        required = [{"name": s, "level": 70} for s in ["JavaScript", "React", "TypeScript", "SQL", "Git & GitHub"]]
    return role, score_against_skills(get_student_skill_map(db, student), required)
