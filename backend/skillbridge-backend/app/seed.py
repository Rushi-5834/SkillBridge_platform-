from sqlalchemy.orm import Session
from .database import Base, engine, SessionLocal
from .models import User, StudentProfile, Skill, StudentSkill, AssessmentQuestion, LearningResource, Opportunity, RoleSkillRequirement
from .auth import hash_password

Base.metadata.create_all(bind=engine)
db: Session = SessionLocal()

def user(email, name, role, organization=None):
    row = db.query(User).filter(User.email == email).first()
    if row:
        return row
    row = User(name=name, email=email, role=role, organization=organization, password_hash=hash_password("demo123"))
    db.add(row); db.flush(); return row

student_user = user("priya@skillbridge.demo", "Priya Sharma", "student", "Government Polytechnic Institute")
industry_user = user("hr@techcorp.demo", "TechCorp HR", "industry", "TechCorp Solutions")
academia_user = user("admin@gpi.demo", "GPI Admin", "academia", "Government Polytechnic Institute")

student = db.query(StudentProfile).filter(StudentProfile.user_id == student_user.id).first()
if not student:
    student = StudentProfile(
        user_id=student_user.id, education="B.Tech CSE", year="3rd Year",
        target_role="Frontend Developer",
        about="Frontend-focused student building React applications.",
    )
    db.add(student); db.flush()

skill_levels = {
    "JavaScript": 85, "React": 78, "Communication": 80, "CSS / Tailwind": 70,
    "Git & GitHub": 65, "SQL": 60, "Data Structures": 55, "Python": 45,
    "TypeScript": 40, "System Design": 35, "Figma": 30, "Node.js": 30,
    "Cloud (AWS)": 25,
}
for name, level in skill_levels.items():
    skill = db.query(Skill).filter(Skill.name == name).first()
    if not skill:
        skill = Skill(name=name, aliases=[])
        db.add(skill); db.flush()
    row = db.query(StudentSkill).filter(StudentSkill.student_id == student.id, StudentSkill.skill_id == skill.id).first()
    if not row:
        db.add(StudentSkill(student_id=student.id, skill_id=skill.id, level=level, source="demo_seed"))

role_requirements = {
    "Frontend Developer": {"JavaScript": 90, "React": 90, "Communication": 70, "Git & GitHub": 60, "CSS / Tailwind": 80, "SQL": 75, "TypeScript": 65, "System Design": 70},
    "Full-Stack Developer": {"React": 80, "Node.js": 75, "SQL": 75, "TypeScript": 70, "Git & GitHub": 60},
}
for role, reqs in role_requirements.items():
    for skill_name, level in reqs.items():
        skill = db.query(Skill).filter(Skill.name == skill_name).first()
        if not skill:
            skill = Skill(name=skill_name, aliases=[]); db.add(skill); db.flush()
        if not db.query(RoleSkillRequirement).filter(RoleSkillRequirement.role == role, RoleSkillRequirement.skill_id == skill.id).first():
            db.add(RoleSkillRequirement(role=role, skill_id=skill.id, required_level=level))

questions = [
    ("JavaScript", "What does the 'this' keyword refer to inside a regular function called as a method?", ["The global object", "The object the method was called on", "Undefined always", "The function itself"], 1),
    ("React", "Which hook is used to persist state across re-renders in a functional component?", ["useEffect", "useState", "useRef", "useContext"], 1),
    ("CSS", "Which property is used to create a responsive grid layout?", ["display: flex", "display: grid", "position: sticky", "float: left"], 1),
    ("Problem Solving", "What is the time complexity of binary search on a sorted array?", ["O(n)", "O(n log n)", "O(log n)", "O(1)"], 2),
    ("SQL", "Which clause is used to filter grouped rows in SQL?", ["WHERE", "HAVING", "GROUP BY", "ORDER BY"], 1),
    ("Git", "Which command creates a new branch and switches to it?", ["git branch new", "git checkout -b new", "git merge new", "git clone new"], 1),
    ("System Design", "What is the primary purpose of a load balancer?", ["Store data permanently", "Distribute traffic across servers", "Compile code", "Encrypt passwords"], 1),
    ("Communication", "In a stand-up update, which format is most effective?", ["Long narrative story", "Yesterday / Today / Blockers", "Only blockers", "Silence unless asked"], 1),
]
if db.query(AssessmentQuestion).count() == 0:
    for category, q, options, correct in questions:
        db.add(AssessmentQuestion(category=category, question=q, options=options, correct_index=correct))

resources = [
    ("TypeScript for React Developers", "Coursera", "TypeScript", 12),
    ("System Design Primer for Beginners", "GeeksforGeeks", "System Design", 8),
    ("Advanced SQL for Web Apps", "Udemy", "SQL", 6),
    ("React Advanced Patterns", "freeCodeCamp", "React", 10),
]
if db.query(LearningResource).count() == 0:
    for title, provider, skill_name, hours in resources:
        db.add(LearningResource(title=title, provider=provider, target_skill=skill_name, hours=hours))

if db.query(Opportunity).count() == 0:
    db.add_all([
        Opportunity(industry_id=industry_user.id, role="UI Engineer", company="Cloudnine Systems", location="Hyderabad", type="Internship", required_skills=["React", "CSS / Tailwind", "Figma"], description="Build accessible and responsive UI components."),
        Opportunity(industry_id=industry_user.id, role="Frontend Developer Intern", company="Zynovate Technologies", location="Bengaluru", type="Internship", required_skills=["React", "JavaScript", "CSS / Tailwind", "Git & GitHub"], description="Work on frontend features with the product team."),
        Opportunity(industry_id=industry_user.id, role="Full-Stack Developer", company="Meridian Softworks", location="Pune · Remote", type="Full-time", required_skills=["React", "Node.js", "SQL", "TypeScript"], description="Develop and maintain full-stack web applications."),
    ])

db.commit()
db.close()
print("SkillBridge demo database seeded.")
