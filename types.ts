export interface UserProfile {
  name: string;
  role: string;
  targetRole: string;
  skills: string; // Comma separated string from input
}

export interface SkillNode {
  id: string;
  group: number;
  radius: number;
  // D3 Simulation properties
  index?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface SkillLink {
  source: string | SkillNode;
  target: string | SkillNode;
  value: number;
  index?: number;
}

export interface GraphData {
  nodes: SkillNode[];
  links: SkillLink[];
}

export interface TrajectoryPoint {
  year: string;
  potential: number;
  confidence: number;
  roleLevel: string;
}

export interface SkillGap {
  skill: string;
  description: string;
  currentLevel: number; // 0-100
  requiredLevel: number; // 0-100
  gap: number;
  notes?: string;
}

export interface ProgressLog {
  id: string;
  date: string; // ISO String
  skillName: string;
  activity: string;
  durationValue: number;
  durationUnit: 'minutes' | 'months' | 'years';
}

export interface AnalysisResult {
  graphData: GraphData;
  trajectory: TrajectoryPoint[];
  skillGaps: SkillGap[];
  fairnessScore: 'Pass' | 'Flagged';
  timestamp: number;
}