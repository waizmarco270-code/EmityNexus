import { Brain, Code, Palette, Rocket, Zap, Globe, Music } from 'lucide-react';

export const MOTIVATIONAL_QUOTES = [
  "The best way to predict the future is to invent it.",
  "Wake up to reality! Nothing ever goes as planned in this accursed world.",
  "Do it. Just do it. Don't let your dreams be dreams.",
  "It always seems impossible until it is done.",
  "Your limitation—it's only your imagination."
];

export const MASCOT_MOODS = {
  HAPPY: 'HAPPY',
  THINKING: 'THINKING',
  SLEEPING: 'SLEEPING',
  EXCITED: 'EXCITED',
  ANGRY: 'ANGRY',
  COOL: 'COOL',
  LOVE: 'LOVE',
  SAD: 'SAD',
  ZEN: 'ZEN',
  GLITCH: 'GLITCH'
};

export const CATEGORY_ICONS: Record<string, any> = {
  'Dev': Code,
  'Design': Palette,
  'Science': Brain,
  'Life': Zap,
  'Other': Globe
};

export const SAMPLE_ROADMAP: any = {
  id: 'roadmap-1',
  title: 'Full Stack Mastery',
  description: 'Become a legendary developer in 2025',
  category: 'Dev',
  progress: 35,
  createdAt: new Date().toISOString(),
  chapters: [
    {
      id: 'c1',
      title: 'Frontend Foundations',
      order: 1,
      tasks: [
        { id: 't1', title: 'Master React Hooks', completed: true, subtasks: [] },
        { id: 't2', title: 'Tailwind CSS Deep Dive', completed: true, subtasks: [] },
        { id: 't3', title: 'TypeScript Generics', completed: false, subtasks: [] }
      ]
    },
    {
      id: 'c2',
      title: 'Backend Sorcery',
      order: 2,
      tasks: [
        { id: 't4', title: 'Node.js Streams', completed: false, subtasks: [] },
        { id: 't5', title: 'PostgreSQL Optimization', completed: false, subtasks: [] }
      ]
    }
  ]
};