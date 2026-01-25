import React, { useEffect, useRef } from 'react';
import { 
  select, 
  selectAll, 
  forceSimulation, 
  forceLink, 
  forceManyBody, 
  forceCenter, 
  forceCollide, 
  drag as d3Drag,
  Simulation 
} from 'd3';
import { GraphData, SkillNode, SkillLink } from '../types';

interface SkillGraphProps {
  data: GraphData;
}

const SkillGraph: React.FC<SkillGraphProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const width = svgRef.current.clientWidth;
    const height = 400; // Fixed height
    
    // Clear previous SVG content
    select(svgRef.current).selectAll("*").remove();
    // Remove any existing tooltips to prevent duplication
    selectAll(".skill-tooltip").remove();

    const svg = select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height]);

    // Create Tooltip
    const tooltip = select("body").append("div")
      .attr("class", "skill-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "rgba(15, 23, 42, 0.95)")
      .style("border", "1px solid rgba(51, 65, 85, 0.5)")
      .style("color", "#f8fafc")
      .style("padding", "12px")
      .style("border-radius", "12px")
      .style("font-family", "Inter, sans-serif")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("z-index", "9999")
      .style("box-shadow", "0 10px 15px -3px rgba(0, 0, 0, 0.5)")
      .style("backdrop-filter", "blur(8px)")
      .style("min-width", "180px")
      .style("transform", "translateY(-50%)");

    // Define Glow Filter
    const defs = svg.append("defs");
    const filter = defs.append("filter")
        .attr("id", "glow");
    filter.append("feGaussianBlur")
        .attr("stdDeviation", "2.5")
        .attr("result", "coloredBlur");
    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Deep copy data for D3 mutation
    const nodes: SkillNode[] = JSON.parse(JSON.stringify(data.nodes));
    const links: SkillLink[] = JSON.parse(JSON.stringify(data.links));

    // Simulation setup
    const simulation = forceSimulation<SkillNode>(nodes)
      .force("link", forceLink<SkillNode, SkillLink>(links).id(d => d.id).distance((d: any) => d.source.group === 0 ? 100 : 60))
      .force("charge", forceManyBody().strength(-300))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide().radius((d: any) => d.radius + 10).strength(0.7));

    // Links
    const link = svg.append("g")
      .attr("stroke", "#475569")
      .attr("stroke-opacity", 0.4)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", (d: any) => Math.sqrt(d.value || 1) * 1.5)
      .attr("stroke-dasharray", (d: any) => d.target.group === 2 ? "4,4" : "0"); // Dashed lines for adjacent suggestions

    // Color Logic
    const getNodeColor = (group: number) => {
        if (group === 0) return "#f8fafc"; // Role: White
        if (group === 1) return "#06b6d4"; // Core: Cyan
        return "#a855f7"; // Adjacent: Purple
    };

    const getGroupLabel = (group: number) => {
        if (group === 0) return "Target Role";
        if (group === 1) return "Core Skill";
        return "Growth Opportunity";
    };

    // Nodes
    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d: any) => d.radius)
      .attr("fill", (d: any) => getNodeColor(d.group))
      .attr("stroke", (d: any) => d.group === 0 ? "rgba(255,255,255,0.2)" : "rgba(15, 23, 42, 0.5)")
      .attr("stroke-width", (d: any) => d.group === 0 ? 8 : 2) // Halo for hub
      .style("filter", "url(#glow)")
      .style("cursor", "pointer")
      .on("mouseover", (event, d: any) => {
         // Highlight node
         select(event.currentTarget)
           .transition()
           .duration(200)
           .attr("stroke", "#fff")
           .attr("stroke-width", 3)
           .attr("r", d.radius + 5);
           
         // Show tooltip
         tooltip.style("visibility", "visible")
                .html(`
                  <div class="flex items-center gap-2 mb-2">
                     <div class="h-3 w-3 rounded-full" style="background-color: ${getNodeColor(d.group)}"></div>
                     <span class="font-bold text-sm text-white">${d.id}</span>
                  </div>
                  <div class="space-y-1.5 border-t border-slate-700/50 pt-2">
                    <div class="flex justify-between items-center gap-4">
                        <span class="text-slate-400">Type</span> 
                        <span class="text-slate-200 font-medium bg-slate-800/50 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
                            ${getGroupLabel(d.group)}
                        </span>
                    </div>
                    ${d.group !== 0 ? `
                    <div class="flex justify-between items-center gap-4">
                        <span class="text-slate-400">Relevance</span> 
                        <span class="text-cyan-300 font-mono font-bold">${Math.min(100, Math.round(d.radius * 3))}%</span>
                    </div>` : ''}
                  </div>
                `);
      })
      .on("mousemove", (event) => {
         tooltip.style("top", (event.pageY) + "px")
                .style("left", (event.pageX + 20) + "px");
      })
      .on("mouseout", (event, d: any) => {
         // Reset node
         select(event.currentTarget)
           .transition()
           .duration(200)
           .attr("stroke", d.group === 0 ? "rgba(255,255,255,0.2)" : "rgba(15, 23, 42, 0.5)")
           .attr("stroke-width", d.group === 0 ? 8 : 2)
           .attr("r", d.radius);

         tooltip.style("visibility", "hidden");
      })
      .call(drag(simulation) as any);

    // Labels
    const text = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d: any) => d.id)
      .attr("font-size", (d: any) => d.group === 0 ? "14px" : "11px")
      .attr("font-family", "Inter, sans-serif")
      .attr("font-weight", (d: any) => d.group === 0 ? "700" : "500")
      .attr("fill", (d: any) => d.group === 0 ? "#fff" : "#cbd5e1")
      .attr("dx", (d: any) => d.radius + 6)
      .attr("dy", 4)
      .style("pointer-events", "none")
      .style("text-shadow", "0 2px 4px rgba(0,0,0,0.8)");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => Math.max(d.radius, Math.min(width - d.radius, d.x))) // Bound within SVG
        .attr("cy", (d: any) => Math.max(d.radius, Math.min(height - d.radius, d.y)));
      
      text
        .attr("x", (d: any) => Math.max(d.radius, Math.min(width - d.radius, d.x)))
        .attr("y", (d: any) => Math.max(d.radius, Math.min(height - d.radius, d.y)));
    });

    // Real-time Simulation Effect
    const updateInterval = setInterval(() => {
        // Occasional slight movement to show graph is "alive"
        if (Math.random() > 0.8) {
            simulation.alpha(0.05).restart();
        }
    }, 1000);

    function drag(simulation: Simulation<SkillNode, undefined>) {
      function dragstarted(event: any) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }
      
      function dragged(event: any) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
        
        // Update tooltip position while dragging
        tooltip.style("top", (event.sourceEvent.pageY) + "px")
               .style("left", (event.sourceEvent.pageX + 20) + "px");
      }
      
      function dragended(event: any) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }
      
      return d3Drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => {
        clearInterval(updateInterval);
        simulation.stop();
        tooltip.remove();
    };

  }, [data]);

  const downloadCSV = () => {
    if (!data.nodes.length) return;
    
    const headers = ['Skill ID', 'Group', 'Relevance Score (Radius)'];
    const rows = data.nodes.map(node => [
        `"${node.id}"`,
        node.group,
        node.radius.toFixed(2)
    ]);
    
    const csvContent = [
        headers.join(','),
        ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'skill_graph_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden flex flex-col h-full hover:border-slate-600/50 transition-colors">
      <div className="bg-white/5 px-6 py-4 border-b border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
            <h3 className="text-sm font-bold text-slate-100 tracking-wide">Skill Graph Network</h3>
            <p className="text-[10px] text-slate-400">Interactive Hub-and-Spoke Model</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={downloadCSV}
                className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-white bg-slate-700/50 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2"
                title="Export Data as CSV"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Export
            </button>
        </div>
      </div>
      
      <div className="relative h-[400px] w-full">
        {/* Legend Overlay */}
        <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-sm border border-slate-700/50 p-3 rounded-xl pointer-events-none">
            <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-white border-2 border-slate-600"></div>
                <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">Target Role</span>
            </div>
            <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">Core Skills</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">Growth Path</span>
            </div>
        </div>
        
        <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>
      </div>
    </div>
  );
};

export default SkillGraph;