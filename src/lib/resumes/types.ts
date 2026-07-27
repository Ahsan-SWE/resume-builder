import type { ResumeThemeSettings } from "@/lib/resumes/theme";
import type { ResumeSectionKey, ResumeTemplateKey } from "@/lib/resumes/constants";

export type ResumeStatus = "active" | "deleted";

export type ResumeCardDTO = {
  id: string;
  title: string;
  templateKey: ResumeTemplateKey;
  templateVersion: number;
  revision: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type ResumeBasicsDTO = {
  fullName: string | null;
  headline: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  summary: string | null;
  photoBlobKey: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string | null;
};

export type ResumeSectionDTO = {
  id: string;
  key: ResumeSectionKey;
  customLabel: string | null;
  enabled: boolean;
  sortOrder: number;
};

export type ResumeSnapshotDTO = ResumeCardDTO & {
  locale: string;
  themeSettings: ResumeThemeSettings;
  basics: ResumeBasicsDTO;
  sections: ResumeSectionDTO[];
  createdAt: string;
};

export type ResumeListResult = {
  items: ResumeCardDTO[];
  total: number;
};
