import type {
  ActivityCounts, MeetingDetail, MeetingStats, OverviewPayload, OverviewProject, OverviewUser,
} from '../api/overview/route';

export type Tone = 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'gray';
export type Theme = 'light' | 'dark';

export interface CountedItem { label: string; count: number }
export interface DayBucket { d: string; v: number }
export interface FunnelStage { label: string; count: number }
export interface StatusSlice { label: string; value: number; palette: PaletteName }

export type PaletteName = 'blue' | 'violet' | 'ok' | 'warn' | 'bad' | 'ink' | 'amber' | 'green' | 'red';

export interface ViewModel {
  users:           OverviewUser[];
  workUsers:       OverviewUser[];
  personalUsers:   OverviewUser[];
  projects:        OverviewProject[];
  meetings:        MeetingStats;
  meetingDetails:  MeetingDetail[];
  activity:        ActivityCounts;
  signups:         DayBucket[];
  funnel:          FunnelStage[];
  platforms:       CountedItem[];
  maturity:        CountedItem[];
  qaCompletion:    { question: string; answered: number }[];
  briefedProjects: number;
  totalAnswers:    number;
  archTypes:       CountedItem[];
  states:          CountedItem[];
  cancelReasons:   CountedItem[];
  meetingStatus:   StatusSlice[];
  dominantState:   string;
  usersSpark:      number[];
  projectsSpark:   number[];
  scheduledSpark:  number[];
  cancelledSpark:  number[];
}

export type { OverviewPayload, OverviewProject, OverviewUser, MeetingDetail, MeetingStats, ActivityCounts };
