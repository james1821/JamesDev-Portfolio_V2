export interface Personal {
  name: string
  title: string
  summary: string
  photo: string
  email: string
  linkedin: string
  github: string
  resume: string
  location?: string
  availability?: string
  /**
   * Opening line of the speech bubble beside the portrait. Falls back to a
   * generic greeting when unset, so the bubble still reads as speech.
   */
  bubbleIntro?: string
}

export interface Skill {
  id: string
  name: string
  category: string
  icon?: string
  order: number
}

export interface Experience {
  id: string
  company: string
  companyLogo?: string
  role: string
  startDate: string
  endDate: string
  description: string
  tech: string[]
  order: number
}

export interface Project {
  id: string
  title: string
  description: string
  image: string
  tech: string[]
  demo: string
  github: string
  featured: boolean
  order: number
  /** URL segment for the detail page. Falls back to the title, then the id. */
  slug?: string
  /** Long-form write-up shown on the project page, one entry per paragraph. */
  longDescription?: string[]
  /** Screenshots for the project page, in display order. */
  gallery?: string[]
  /** What the project does, shown as a short checklist on the detail page. */
  highlights?: string[]
}

export interface CurrentWork {
  id: string
  title: string
  description: string
  image: string
  /** What's actually being worked on, shown as a short checklist. Optional. */
  bullets?: string[]
  /** Where the work lives: a demo, repo or write-up. Optional. */
  link?: string
  /**
   * Links this card to an existing project. When set, the card points at that
   * project's detail page and takes precedence over `link`.
   */
  projectId?: string
  /**
   * What the portfolio owner would say about this out loud, used as one line in
   * the homepage speech bubble. Falls back to `description` when unset.
   */
  bubbleLine?: string
  active: boolean
  order: number
}

export interface Certification {
  id: string
  title: string
  issuer: string
  issuerLogo?: string
  date: string
  description: string
  link: string
  order: number
}

export interface PortfolioContent {
  personal: Personal
  skills: Skill[]
  experience: Experience[]
  projects: Project[]
  currentWork: CurrentWork[]
  certifications: Certification[]
}

export type CollectionName = 'skills' | 'experience' | 'projects' | 'currentWork' | 'certifications'

export interface AssistantReply {
  answer: string
  remaining: number
  model: string
}

export interface AssistantError {
  reason: 'rate_limited' | 'unavailable' | 'invalid'
  message: string
  remaining: number
}
