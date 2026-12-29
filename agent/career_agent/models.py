from pydantic import BaseModel, Field


class JobDescriptionInput(BaseModel):
    role: str = Field(max_length=200)
    company: str = Field(default="", max_length=200)
    content: str = Field(max_length=40000)


class ProjectInput(BaseModel):
    name: str = Field(max_length=200)
    goal: str = Field(max_length=5000)
    technologies: str = Field(default="", max_length=2000)
    proof: str = Field(default="", max_length=5000)


class SkillInput(BaseModel):
    name: str = Field(max_length=200)
    level: str = Field(default="", max_length=50)


class CareerAnalysisRequest(BaseModel):
    jobDescriptions: list[JobDescriptionInput]
    projects: list[ProjectInput] = []
    skills: list[SkillInput] = []


class ProjectMatch(BaseModel):
    project: str
    requirementsAddressed: list[str]
    missingEvidence: list[str]


class CareerAnalysisResult(BaseModel):
    keyRequirements: list[str]
    skillGaps: list[str]
    projectMatches: list[ProjectMatch]
    sevenDayPlan: list[str]
    linkedinDraft: str
    naukriDraft: str
