// FIX: Moved PlotOutline and OutlineAct here to be the single source of truth for these types and resolve the 'Cannot find name' error.
export interface OutlineAct {
  title: string;
  description: string;
  parts: {
    title: string;
    description: string;
  }[];
}

export interface PlotOutline {
  acts: OutlineAct[];
}

export enum ChapterStatus {
  Draft = 'Bản nháp',
  Completed = 'Hoàn thành',
  NeedsReview = 'Cần xem lại',
}

export interface Revision {
  timestamp: number;
  content: string;
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  status: ChapterStatus;
  order: number;
  history?: Revision[];
}

export interface Story {
  title: string;
  genre: string;
  plot: string;
  characters: string;
  setting: string;
  chapters: Chapter[];
  outline: PlotOutline | null;
}
