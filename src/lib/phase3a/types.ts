export type ResumeBasics = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
};

export type ResumeExperience = {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
};

export type ResumeEducation = {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type ResumeSkill = {
  id: string;
  name: string;
  level: string;
};

export type ResumeContent = {
  basics: ResumeBasics;
  experiences: ResumeExperience[];
  educations: ResumeEducation[];
  skills: ResumeSkill[];
};

export type ResumeContentSnapshot = ResumeContent & {
  resumeId: string;
  revision: number;
};

export type ResumeContentUpdate = ResumeContent & {
  expectedRevision: number;
};
