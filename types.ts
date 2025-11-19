
export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  subtasks: Subtask[];
  notes?: string;
}

export interface Chapter {
  id: string;
  title: string;
  tasks: Task[];
  order: number;
}

export interface Roadmap {
  id: string;
  title: string;
  description: string;
  category: 'Dev' | 'Design' | 'Science' | 'Life' | 'Other';
  chapters: Chapter[];
  progress: number; // 0-100
  createdAt: string;
}

export interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  priority: 'High' | 'Medium' | 'Low';
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completedToday: boolean;
  history: string[]; // ISO date strings
}

export interface Note {
  id: string;
  title: string;
  content: string; // Markdown
  updatedAt: string;
  tags: string[];
}

export interface UserState {
  name: string;
  xp: number;
  level: number;
  avatar: string;
  unlockedBadges: number[];
  hasOnboarded: boolean;
}

export interface AppState {
  user: UserState;
  roadmaps: Roadmap[];
  dailyTasks: DailyTask[];
  habits: Habit[];
  notes: Note[];
  theme: 'dark' | 'light' | 'cyber';
}

export enum ToolType {
  POMODORO = 'POMODORO',
  BREATHING = 'BREATHING',
  NOTES = 'NOTES',
  CALENDAR = 'CALENDAR'
}
