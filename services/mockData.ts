import { AnalysisResult, GraphData, SkillGap, TrajectoryPoint, UserProfile, SkillNode, SkillLink } from '../types';

// Mock Logic: Skill Graph Mapping
// Generates a Hub-and-Spoke network: Role -> Core Skills -> Adjacent Opportunities
export const generateSkillGraph = (profile: UserProfile): GraphData => {
  const { role, targetRole, skills: skillsInput } = profile;
  const nodes: SkillNode[] = [];
  const links: SkillLink[] = [];

  // 1. Central Node: The Hub
  // Prioritize Target Role to visualize the goal. Fallback to Current Role.
  const roleId = targetRole && targetRole.trim().length > 0 ? targetRole : (role && role.trim().length > 0 ? role : "Target Role");
  nodes.push({ id: roleId, group: 0, radius: 35 });

  // 2. Core Skills (From Input)
  // Group 1 represents Current Skills
  const skills = skillsInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
  const coreSkills = skills.length > 0 ? skills : ['Strategic Thinking', 'Project Mgmt', 'Communication'];

  coreSkills.forEach(skill => {
    // Add Node
    nodes.push({ 
        id: skill, 
        group: 1, 
        radius: 20 + Math.random() * 5 // varying size based on 'proficiency'
    });
    
    // Link to Role
    links.push({ 
        source: roleId, 
        target: skill, 
        value: 3 // Strong connection
    });
  });

  // 3. Adjacent/Gap Skills (Mocked suggestions)
  // Group 2 represents Growth Opportunities
  const ecosystem = [
    'AI Ethics', 'Cloud Architecture', 'System Design', 
    'Neural Networks', 'Data Storytelling', 'Cross-Functional Comms',
    'Change Management', 'Rust', 'GraphQL', 'Kubernetes'
  ];
  
  // Pick random adjacent skills that aren't already in core skills
  const availableAdjacent = ecosystem.filter(s => !coreSkills.includes(s));
  const selectedAdjacent = availableAdjacent.sort(() => 0.5 - Math.random()).slice(0, Math.max(3, Math.floor(coreSkills.length / 2)));

  selectedAdjacent.forEach(skill => {
    nodes.push({ id: skill, group: 2, radius: 15 });
    
    // Link to a random core skill to simulate a "Learning Path" (e.g. You know React -> Learn Next.js)
    const randomCore = coreSkills[Math.floor(Math.random() * coreSkills.length)];
    links.push({ 
        source: randomCore, 
        target: skill, 
        value: 1 // Weaker connection (pathway)
    });
    
    // Occasionally link back to role directly if it's a major skill
    if (Math.random() > 0.7) {
        links.push({ source: roleId, target: skill, value: 1 });
    }
  });

  return { nodes, links };
};

// Mock Logic: Trajectory Simulation
export const generateTrajectory = (): TrajectoryPoint[] => {
  const currentYear = new Date().getFullYear();
  const data: TrajectoryPoint[] = [];
  let currentPotential = 50;

  for (let i = 0; i <= 5; i++) {
    currentPotential += 5 + Math.random() * 10;
    // Cap at 100
    if (currentPotential > 100) currentPotential = 100;

    data.push({
      year: (currentYear + i).toString(),
      potential: Math.round(currentPotential),
      confidence: Math.round(80 + Math.random() * 15), // High confidence
      roleLevel: i === 0 ? 'Junior' : i < 3 ? 'Mid-Level' : 'Senior'
    });
  }
  return data;
};

const getSkillDescription = (skill: string): string => {
  const descriptions: Record<string, string> = {
    "Product Strategy": "Ability to define vision and roadmap for products.",
    "Agile": "Iterative approach to project management and software development.",
    "User Research": "Understanding user behaviors, needs, and motivations.",
    "Stakeholder Management": "Organizing and monitoring stakeholder relationships.",
    "Leadership": "Guiding and motivating a team towards a common goal.",
    "Strategy": "Planning and directing overall operations and movements.",
    "Coding": "Writing computer programs and analyzing algorithms.",
    "Advanced Analytics": "Autonomous examination of data using sophisticated tools.",
    "Communication": "Effectively exchanging information with others.",
    "Data Analysis": "Inspecting, cleansing, and modeling data.",
    "Project Mgmt": "Leading the work of a team to achieve all project goals.",
    "Cloud": "Using remote servers hosted on the Internet."
  };
  
  return descriptions[skill] || `Applied knowledge and technical competency in ${skill}.`;
};

// Mock Logic: Skill Gap Analysis
export const generateSkillGaps = (skillsInput: string): SkillGap[] => {
  const skills = skillsInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
  const gaps: SkillGap[] = [];

  // Mock checking against a "Standard Industry Benchmark"
  skills.forEach(skill => {
    const possessed = 0; // Default to 0 for edit mode simulation
    const required = Math.floor(60 + Math.random() * 40); // Random 60-100
    gaps.push({
      skill: skill,
      description: getSkillDescription(skill),
      currentLevel: possessed,
      requiredLevel: required,
      gap: Math.max(0, required - possessed),
      notes: ''
    });
  });

  // Add a missing critical skill
  gaps.push({
    skill: "Advanced Analytics",
    description: "Leveraging complex data techniques to discover deeper insights.",
    currentLevel: 0,
    requiredLevel: 85,
    gap: 85,
    notes: ''
  });

  return gaps;
};

// Mock Logic: Fairness Check
export const checkFairness = (): 'Pass' | 'Flagged' => {
  return Math.random() > 0.1 ? 'Pass' : 'Flagged'; // 90% pass rate
};

export const runFullAnalysis = (profile: UserProfile): AnalysisResult => {
  return {
    graphData: generateSkillGraph(profile),
    trajectory: generateTrajectory(),
    skillGaps: generateSkillGaps(profile.skills),
    fairnessScore: checkFairness(),
    timestamp: Date.now()
  };
};