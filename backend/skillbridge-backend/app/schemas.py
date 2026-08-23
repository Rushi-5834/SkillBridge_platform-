from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6)
    role: str
    organization: str | None = None

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    organization: str | None = None

class ProfileUpdate(BaseModel):
    education: str | None = None
    year: str | None = None
    target_role: str | None = None
    about: str | None = None
    github: str | None = None
    linkedin: str | None = None
    portfolio: str | None = None

class SkillInput(BaseModel):
    name: str
    level: float = Field(ge=0, le=100)
    source: str = "self_reported"

class ProfileUpdateWithSkills(ProfileUpdate):
    skills: list[SkillInput] = []

class AssessmentSubmit(BaseModel):
    answers: dict[str, int]

class OpportunityCreate(BaseModel):
    role: str
    location: str
    type: str
    required_skills: list[str]
    description: str

class ApplicationStatusUpdate(BaseModel):
    stage: str

class CollaborationCreate(BaseModel):
    industry_id: int
    type: str = "Hiring Partner"
    message: str | None = None
