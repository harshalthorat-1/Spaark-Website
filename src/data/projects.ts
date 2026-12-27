import { DEFAULT_CMS_DATA } from '../cms/cmsStore';
import type { ProjectCaseConfig } from '../cms/cmsTypes';

export type ProjectCategory = ProjectCaseConfig['category'];
export type ProjectOrientation = ProjectCaseConfig['orientation'];
export type PortfolioProject = ProjectCaseConfig;

export const PORTFOLIO_PROJECTS: PortfolioProject[] = DEFAULT_CMS_DATA.projects;
