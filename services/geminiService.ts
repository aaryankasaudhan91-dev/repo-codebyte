import { GoogleGenAI } from "@google/genai";
import { UserProfile, SkillGap, TrajectoryPoint, GraphData } from '../types';

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

export const generatePolicyBrief = async (
  profile: UserProfile,
  gaps: SkillGap[],
  trajectory: TrajectoryPoint[],
  graphData: GraphData
): Promise<string> => {
  const ai = getClient();
  if (!ai) {
    return "API Key not configured. Unable to generate intelligent policy brief.";
  }

  // 1. Analyze Skill Gaps
  const criticalGaps = gaps.filter(g => g.gap > 25).map(g => g.skill);
  const moderateGaps = gaps.filter(g => g.gap <= 25 && g.gap > 5).map(g => g.skill);

  // 2. Analyze Trajectory
  const startPotential = trajectory[0]?.potential || 0;
  const endPotential = trajectory[trajectory.length - 1]?.potential || 0;
  const growthDelta = endPotential - startPotential;
  const trajectoryTrend = growthDelta > 15 ? "Accelerated Growth" : growthDelta > 0 ? "Steady Progression" : "Stagnation Warning";

  // 3. Analyze Skill Graph
  const coreClusters = graphData.nodes
    .filter(n => n.group === 1)
    .map(n => n.id)
    .slice(0, 5)
    .join(", ");
  
  const adjacentOpportunities = graphData.nodes
    .filter(n => n.group === 2)
    .map(n => n.id)
    .slice(0, 3)
    .join(", ");

  const prompt = `
    Act as "MentO IntellO", a senior AI Career Strategist. 
    Generate a high-level **Strategic Policy Brief** for the following employee, synthesizing multiple data streams to provide actionable intelligence.

    **Employee Profile:**
    - **Name:** ${profile.name}
    - **Current Role:** ${profile.role}
    - **Target Role:** ${profile.targetRole || "Not specified (Focus on general upskilling)"}

    **Data Analysis Inputs:**
    1. **Skill Gap Report (Risk Analysis):**
       - **Critical Gaps (Urgent):** ${criticalGaps.length > 0 ? criticalGaps.join(", ") : "None - Solid Foundation"}
       - **Moderate Gaps:** ${moderateGaps.length > 0 ? moderateGaps.join(", ") : "None"}

    2. **Trajectory Simulation (5-Year Outlook):**
       - **Trend Classification:** ${trajectoryTrend}
       - **Projected Potential:** ${startPotential}/100 → ${endPotential}/100
       
    3. **Skill Graph Topology (Network Analysis):**
       - **Core Clusters (Stronghold):** ${coreClusters}
       - **Adjacent Nodes (Expansion Opportunities):** ${adjacentOpportunities}

    **Output Requirements:**
    Generate a concise, professional, and directive brief (max 250 words) using the following structure:

    1. **Executive Summary**: A holistic assessment of the candidate's fit for their current role ${profile.targetRole ? `and potential transition to **${profile.targetRole}**` : ''}, referencing the *Trajectory Trend*.
    
    2. **Strategic Recommendations**: Provide exactly 3 high-impact, specific actions:
       - **Gap Mitigation**: Address the most critical skill gap directly.
       - **Network Expansion**: Recommend learning one of the *Adjacent Nodes* to expand their skill graph.
       - **Career Acceleration**: A strategic move based on their *Role* and *Projected Potential*.

    3. **Mentorship Directive**: A single, powerful sentence instructing the mentor on the primary focus area (e.g., "Focus on technical depth," "Prioritize leadership exposure").

    **Tone:** Executive, analytical, forward-looking, and constructive. Use **bolding** for key terms.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating policy brief. Please check API configuration.";
  }
};