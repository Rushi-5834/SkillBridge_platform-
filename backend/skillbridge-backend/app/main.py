from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func
from .config import settings
from .database import Base, engine, get_db
from .models import (
    User, StudentProfile, Skill, StudentSkill, AssessmentQuestion, AssessmentAttempt,
    LearningResource, Opportunity, Application, Collaboration
)
from .schemas import (
    RegisterIn, TokenOut, UserOut, ProfileUpdateWithSkills, AssessmentSubmit,
    OpportunityCreate, ApplicationStatusUpdate, CollaborationCreate
)
from .auth import hash_password, verify_password, create_token, get_current_user, require_roles
from .services.matching import score_opportunity, target_role_gap, normalize_skill

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SkillBridge API", version="1.0.0", description="AI-powered Academia–Industry Skill Intelligence backend")

origins = [x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok", "service": "skillbridge-api"}

def get_student(db: Session, user: User):
    student = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    if not student:
        raise HTTPException(404, "Student profile not found")
    return student

def serialize_user(user: User):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role, "organization": user.organization}

@app.post("/api/auth/register", response_model=TokenOut)
def register(payload: RegisterIn, db: Session = Depends(get_db)):
    if payload.role not in {"student", "industry", "academia"}:
        raise HTTPException(400, "Role must be student, industry or academia")
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(409, "Email already registered")
    user = User(
        name=payload.name,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        organization=payload.organization,
    )
    db.add(user)
    db.flush()
    if payload.role == "student":
        db.add(StudentProfile(user_id=user.id, target_role="Frontend Developer"))
    db.commit()
    return {"access_token": create_token(user), "token_type": "bearer"}

@app.post("/api/auth/login", response_model=TokenOut)
def login(email: str = Query(...), password: str = Query(...), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower()).first()
    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")
    return {"access_token": create_token(user), "token_type": "bearer"}

@app.get("/api/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return serialize_user(user)

@app.get("/api/student/profile")
def student_profile(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    skills = db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id).filter(StudentSkill.student_id == student.id).all()
    return {
        "user": serialize_user(user),
        "profile": {
            "education": student.education, "year": student.year, "target_role": student.target_role,
            "about": student.about, "github": student.github, "linkedin": student.linkedin, "portfolio": student.portfolio,
        },
        "skills": [{"name": skill.name, "level": ss.level, "source": ss.source} for ss, skill in skills],
    }

@app.put("/api/student/profile")
def update_student_profile(payload: ProfileUpdateWithSkills, user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    for key in ["education", "year", "target_role", "about", "github", "linkedin", "portfolio"]:
        setattr(student, key, getattr(payload, key))
    if payload.skills:
        for item in payload.skills:
            canonical = normalize_skill(item.name)
            skill = db.query(Skill).filter(func.lower(Skill.name) == canonical.lower()).first()
            if not skill:
                skill = Skill(name=item.name.strip())
                db.add(skill)
                db.flush()
            row = db.query(StudentSkill).filter(StudentSkill.student_id == student.id, StudentSkill.skill_id == skill.id).first()
            if row:
                row.level = item.level
                row.source = item.source
            else:
                db.add(StudentSkill(student_id=student.id, skill_id=skill.id, level=item.level, source=item.source))
    db.commit()
    return student_profile(user, db)

@app.get("/api/student/dashboard")
def student_dashboard(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    role, gap = target_role_gap(db, student)
    opportunities = db.query(Opportunity).filter(Opportunity.active == True).order_by(Opportunity.created_at.desc()).all()
    ranked = []
    for op in opportunities:
        result = score_opportunity(db, student, op)
        ranked.append({
            "id": op.id, "role": op.role, "company": op.company, "location": op.location, "type": op.type,
            "skills": op.required_skills, "match": result["match"], "why": result["matched_skills"], "gap": result["skill_gaps"]
        })
    ranked.sort(key=lambda x: x["match"], reverse=True)
    skills = db.query(StudentSkill, Skill).join(Skill, StudentSkill.skill_id == Skill.id).filter(StudentSkill.student_id == student.id).all()
    apps = db.query(Application, Opportunity).join(Opportunity, Application.opportunity_id == Opportunity.id).filter(Application.student_id == student.id).order_by(Application.applied_at.desc()).all()
    readiness = round(sum(x.level for x, _ in skills) / len(skills)) if skills else 0
    return {
        "name": user.name, "targetRole": role, "readiness": readiness,
        "skills": [{"name": skill.name, "level": ss.level} for ss, skill in skills],
        "gaps": [{"name": s, "severity": "High Gap" if next((b["student_level"] for b in gap["breakdown"] if b["skill"] == s), 0) < 50 else "Small Gap"} for s in gap["skill_gaps"]],
        "compatibility": gap["match"],
        "opportunities": ranked[:6],
        "applications": [{"id": a.id, "role": op.role, "company": op.company, "date": a.applied_at.strftime("%d %b %Y"), "stage": a.stage} for a, op in apps],
    }

@app.get("/api/assessment/questions")
def assessment_questions(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    rows = db.query(AssessmentQuestion).order_by(AssessmentQuestion.id).all()
    return [{"id": q.id, "category": q.category, "q": q.question, "options": q.options} for q in rows]

@app.post("/api/assessment/submit")
def submit_assessment(payload: AssessmentSubmit, user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    questions = db.query(AssessmentQuestion).all()
    if not questions:
        raise HTTPException(400, "No assessment questions seeded")
    correct = sum(1 for q in questions if str(q.id) in payload.answers and payload.answers[str(q.id)] == q.correct_index)
    score = round(correct / len(questions) * 100)
    readiness = score
    attempt = AssessmentAttempt(student_id=student.id, score=score, readiness=readiness)
    db.add(attempt)
    db.commit()
    return {"score": score, "readiness": readiness, "total": len(questions), "correct": correct}

@app.get("/api/student/gap-analysis")
def gap_analysis(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    role, result = target_role_gap(db, student)
    return {"targetRole": role, "compatibility": result["match"], "breakdown": result["breakdown"], "gaps": result["skill_gaps"]}

@app.get("/api/student/learning")
def learning_recommendations(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    _, result = target_role_gap(db, student)
    gaps = set(normalize_skill(x) for x in result["skill_gaps"])
    resources = db.query(LearningResource).all()
    ranked = [r for r in resources if normalize_skill(r.target_skill) in gaps]
    if not ranked:
        ranked = resources
    return [{"id": r.id, "title": r.title, "provider": r.provider, "targets": r.target_skill, "hours": f"{r.hours:g} hrs", "url": r.url} for r in ranked]

@app.get("/api/opportunities")
def opportunities(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    student = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first() if user.role == "student" else None
    rows = db.query(Opportunity).filter(Opportunity.active == True).order_by(Opportunity.created_at.desc()).all()
    out = []
    for op in rows:
        match = score_opportunity(db, student, op) if student else {"match": None, "matched_skills": [], "skill_gaps": []}
        out.append({
            "id": op.id, "role": op.role, "company": op.company, "location": op.location, "type": op.type,
            "skills": op.required_skills, "description": op.description,
            "match": match["match"], "why": match["matched_skills"], "gap": match["skill_gaps"]
        })
    return out

@app.get("/api/opportunities/{opportunity_id}")
def opportunity_detail(opportunity_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    op = db.get(Opportunity, opportunity_id)
    if not op:
        raise HTTPException(404, "Opportunity not found")
    student = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first() if user.role == "student" else None
    result = score_opportunity(db, student, op) if student else {"match": None, "matched_skills": [], "skill_gaps": []}
    return {"id": op.id, "role": op.role, "company": op.company, "location": op.location, "type": op.type, "skills": op.required_skills, "description": op.description, "match": result["match"], "why": result["matched_skills"], "gap": result["skill_gaps"]}

@app.post("/api/opportunities/{opportunity_id}/apply")
def apply_opportunity(opportunity_id: int, user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    op = db.get(Opportunity, opportunity_id)
    if not op or not op.active:
        raise HTTPException(404, "Opportunity not found")
    existing = db.query(Application).filter(Application.opportunity_id == opportunity_id, Application.student_id == student.id).first()
    if existing:
        raise HTTPException(409, "Already applied")
    app_row = Application(opportunity_id=opportunity_id, student_id=student.id, stage="Applied")
    db.add(app_row)
    db.commit()
    return {"message": "Application submitted successfully", "application_id": app_row.id, "stage": app_row.stage}

@app.get("/api/applications")
def applications(user: User = Depends(require_roles("student")), db: Session = Depends(get_db)):
    student = get_student(db, user)
    rows = db.query(Application, Opportunity).join(Opportunity, Application.opportunity_id == Opportunity.id).filter(Application.student_id == student.id).order_by(Application.applied_at.desc()).all()
    return [{"id": a.id, "role": op.role, "company": op.company, "date": a.applied_at.strftime("%d %b %Y"), "stage": a.stage} for a, op in rows]

@app.get("/api/industry/dashboard")
def industry_dashboard(user: User = Depends(require_roles("industry")), db: Session = Depends(get_db)):
    opportunities = db.query(Opportunity).filter(Opportunity.industry_id == user.id).all()
    applicant_count = db.query(Application).join(Opportunity, Application.opportunity_id == Opportunity.id).filter(Opportunity.industry_id == user.id).count()
    all_skills = []
    for op in opportunities:
        all_skills.extend(op.required_skills)
    counts = {}
    for s in all_skills:
        key = normalize_skill(s)
        counts[key] = counts.get(key, 0) + 1
    top = [x[0] for x in sorted(counts.items(), key=lambda x: x[1], reverse=True)[:5]]
    candidates = db.query(StudentProfile).all()
    ranked = []
    for student in candidates:
        best = 0
        for op in opportunities:
            r = score_opportunity(db, student, op)
            best = max(best, r["match"])
        ranked.append(best)
    return {
        "activeOpportunities": len([x for x in opportunities if x.active]),
        "totalApplicants": applicant_count,
        "topSkills": top,
        "recommended": sum(1 for x in ranked if x >= 70),
    }

@app.post("/api/industry/opportunities")
def create_opportunity(payload: OpportunityCreate, user: User = Depends(require_roles("industry")), db: Session = Depends(get_db)):
    op = Opportunity(industry_id=user.id, company=user.organization or user.name, role=payload.role, location=payload.location, type=payload.type, required_skills=payload.required_skills, description=payload.description)
    db.add(op)
    db.commit()
    db.refresh(op)
    return {"id": op.id, "message": "Opportunity posted successfully"}

@app.get("/api/industry/candidates")
def industry_candidates(user: User = Depends(require_roles("industry")), db: Session = Depends(get_db)):
    opportunities = db.query(Opportunity).filter(Opportunity.industry_id == user.id, Opportunity.active == True).all()
    students = db.query(StudentProfile, User).join(User, StudentProfile.user_id == User.id).all()
    result = []
    for student, student_user in students:
        best = {"match": 0, "matched_skills": [], "skill_gaps": []}
        for op in opportunities:
            score = score_opportunity(db, student, op)
            if score["match"] > best["match"]:
                best = score
        result.append({
            "id": student.id, "name": student_user.name, "match": best["match"],
            "skills": best["matched_skills"], "gaps": best["skill_gaps"], "status": "New"
        })
    result.sort(key=lambda x: x["match"], reverse=True)
    return result

@app.get("/api/industry/candidates/{student_id}")
def industry_candidate_detail(student_id: int, user: User = Depends(require_roles("industry")), db: Session = Depends(get_db)):
    student = db.get(StudentProfile, student_id)
    if not student:
        raise HTTPException(404, "Candidate not found")
    student_user = db.get(User, student.user_id)
    opportunities = db.query(Opportunity).filter(Opportunity.industry_id == user.id, Opportunity.active == True).all()
    best = {"match": 0, "matched_skills": [], "skill_gaps": []}
    for op in opportunities:
        score = score_opportunity(db, student, op)
        if score["match"] > best["match"]:
            best = score
    return {"id": student.id, "name": student_user.name, "match": best["match"], "skills": best["matched_skills"], "gaps": best["skill_gaps"], "status": "New"}

@app.patch("/api/industry/applications/{application_id}")
def update_application(application_id: int, payload: ApplicationStatusUpdate, user: User = Depends(require_roles("industry")), db: Session = Depends(get_db)):
    row = db.query(Application, Opportunity).join(Opportunity, Application.opportunity_id == Opportunity.id).filter(Application.id == application_id, Opportunity.industry_id == user.id).first()
    if not row:
        raise HTTPException(404, "Application not found")
    application, _ = row
    allowed = {"Applied", "Shortlisted", "Interview", "Selected", "Rejected"}
    if payload.stage not in allowed:
        raise HTTPException(400, "Invalid application stage")
    application.stage = payload.stage
    db.commit()
    return {"message": "Application status updated", "stage": application.stage}

@app.get("/api/academia/dashboard")
def academia_dashboard(user: User = Depends(require_roles("academia")), db: Session = Depends(get_db)):
    students = db.query(StudentProfile).all()
    ready = 0
    distribution = {"0-40%": 0, "41-60%": 0, "61-80%": 0, "81-100%": 0}
    for student in students:
        skills = db.query(StudentSkill).filter(StudentSkill.student_id == student.id).all()
        readiness = round(sum(x.level for x in skills) / len(skills)) if skills else 0
        if readiness >= 70:
            ready += 1
        band = "0-40%" if readiness <= 40 else "41-60%" if readiness <= 60 else "61-80%" if readiness <= 80 else "81-100%"
        distribution[band] += 1
    gaps = {}
    for student in students:
        _, result = target_role_gap(db, student)
        for gap in result["skill_gaps"]:
            gaps[gap] = gaps.get(gap, 0) + 1
    return {
        "placementReadiness": {"ready": round(ready / len(students) * 100) if students else 0, "notReady": round((len(students) - ready) / len(students) * 100) if students else 0},
        "internshipParticipation": 0,
        "totalStudents": len(students),
        "readinessDistribution": [{"band": k, "students": v} for k, v in distribution.items()],
        "topGaps": [{"skill": k, "students": v} for k, v in sorted(gaps.items(), key=lambda x: x[1], reverse=True)[:5]],
    }

@app.get("/api/academia/skill-demand")
def academia_skill_demand(user: User = Depends(require_roles("academia")), db: Session = Depends(get_db)):
    rows = db.query(Opportunity).filter(Opportunity.active == True).all()
    counts = {}
    for op in rows:
        for s in op.required_skills:
            key = normalize_skill(s)
            counts[key] = counts.get(key, 0) + 1
    max_count = max(counts.values(), default=1)
    return [{"skill": skill, "demand": round(count / max_count * 100)} for skill, count in sorted(counts.items(), key=lambda x: x[1], reverse=True)]

@app.get("/api/academia/readiness")
def academia_readiness(user: User = Depends(require_roles("academia")), db: Session = Depends(get_db)):
    data = academia_dashboard(user, db)
    return {"placementReadiness": data["placementReadiness"], "readinessDistribution": data["readinessDistribution"]}

@app.get("/api/academia/collaborations")
def academia_collaborations(user: User = Depends(require_roles("academia")), db: Session = Depends(get_db)):
    rows = db.query(Collaboration, User).join(User, Collaboration.industry_id == User.id).filter(Collaboration.academia_id == user.id).all()
    return [{"id": c.id, "name": industry.name, "type": c.type, "status": c.status} for c, industry in rows]

@app.post("/api/academia/collaborations")
def create_collaboration(payload: CollaborationCreate, user: User = Depends(require_roles("academia")), db: Session = Depends(get_db)):
    industry = db.get(User, payload.industry_id)
    if not industry or industry.role != "industry":
        raise HTTPException(404, "Industry partner not found")
    row = Collaboration(academia_id=user.id, industry_id=industry.id, type=payload.type, message=payload.message, status="Pending")
    db.add(row)
    db.commit()
    return {"message": "Collaboration request sent", "id": row.id}
