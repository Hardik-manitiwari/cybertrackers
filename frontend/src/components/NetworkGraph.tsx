import React, { useState } from 'react';
import { Issue, Language } from '../types';
import { translations } from '../translations';

interface NetworkGraphProps {
  issue: Issue;
  lang: Language;
}

interface Node {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  type: 'post' | 'reply' | 'photo_cluster';
  source?: string;
  author: string;
}

interface Edge {
  from: string;
  to: string;
  type: 'thread' | 'similarity' | 'photo';
  label: string;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ issue, lang }) => {
  const t = translations[lang];
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  // Generate deterministic graph nodes from issue posts & replies
  const nodes: Node[] = [
    // Main Citizen Post (Root)
    {
      id: 'n-root',
      label: 'Origin Post',
      sub: issue.posts[0]?.author || 'Primary Citizen',
      x: 70,
      y: 110,
      type: 'post',
      source: issue.posts[0]?.source || 'Twitter',
      author: issue.posts[0]?.author || 'Citizen 1',
    },
    // Merged duplicates or additional citizen posts
    {
      id: 'n-post-2',
      label: 'Duplicate #1',
      sub: issue.posts[1]?.author || 'Citizen 2 (WhatsApp)',
      x: 180,
      y: 55,
      type: 'post',
      source: 'WhatsApp',
      author: issue.posts[1]?.author || 'Resident Group',
    },
    {
      id: 'n-post-3',
      label: 'Duplicate #2',
      sub: issue.posts[2]?.author || 'Portal Grievance',
      x: 190,
      y: 175,
      type: 'post',
      source: 'BPGRA Portal',
      author: issue.posts[2]?.author || 'Portal Petitioner',
    },
    {
      id: 'n-post-4',
      label: 'Cluster Viral',
      sub: 'Social Echo (4 retweets)',
      x: 300,
      y: 60,
      type: 'post',
      source: 'Twitter',
      author: 'Public RT Chain',
    },
    // Official Replies
    {
      id: 'n-reply-1',
      label: 'Officer Reply',
      sub: issue.assignedOfficer?.name || 'Executive Engineer',
      x: 320,
      y: 160,
      type: 'reply',
      author: issue.assignedOfficer?.name || 'Department EE',
    },
    {
      id: 'n-reply-2',
      label: 'HQ Directive',
      sub: 'Municipal Comm. Desk',
      x: 410,
      y: 105,
      type: 'reply',
      author: 'Dr. N. K. Singh (IAS)',
    },
  ];

  const edges: Edge[] = [
    { from: 'n-root', to: 'n-post-2', type: 'similarity', label: '94% Text Similarity' },
    { from: 'n-root', to: 'n-post-3', type: 'photo', label: 'Matching GPS Photo' },
    { from: 'n-post-2', to: 'n-post-4', type: 'thread', label: 'Retweet / Thread' },
    { from: 'n-root', to: 'n-reply-1', type: 'thread', label: 'Formal Redirection' },
    { from: 'n-post-3', to: 'n-reply-1', type: 'similarity', label: 'Consolidated Action' },
    { from: 'n-reply-1', to: 'n-reply-2', type: 'thread', label: 'Escalation Flow' },
  ];

  const getNode = (id: string) => nodes.find((n) => n.id === id);

  return (
    <div className="flex flex-col bg-[#F0F2F5] border border-gray-300 rounded-md p-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-xs font-bold text-[#002046] uppercase tracking-wider block">
            {t.networkGraphTitle}
          </span>
          <span className="text-[11px] text-gray-600">
            {t.networkGraphSub} ({issue.duplicatesMerged} duplicates merged)
          </span>
        </div>
        <span className="text-[10px] bg-blue-100 text-[#002046] px-1.5 py-0.5 rounded font-semibold border border-blue-200">
          AI Graph Engine
        </span>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-[220px] bg-white rounded border border-gray-200 overflow-hidden shadow-inner">
        <svg className="w-full h-full" viewBox="0 0 460 220">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#6B7280" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((edge, idx) => {
            const start = getNode(edge.from);
            const end = getNode(edge.to);
            if (!start || !end) return null;

            let strokeColor = '#3B82F6'; // Blue thread
            let strokeDash = 'none';

            if (edge.type === 'similarity') {
              strokeColor = '#06B6D4'; // Cyan for text similarity
              strokeDash = '4,4';
            } else if (edge.type === 'photo') {
              strokeColor = '#F59E0B'; // Amber/Orange for matching photo
            }

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            return (
              <g key={`edge-${idx}`}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={strokeColor}
                  strokeWidth={2}
                  strokeDasharray={strokeDash}
                  opacity={0.8}
                />
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isPost = node.type === 'post';

            return (
              <g
                key={node.id}
                className="cursor-pointer transition-transform hover:scale-105"
                onClick={() => setSelectedNode(node)}
              >
                {/* Outer halo if selected */}
                {isSelected && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill="none"
                    stroke="#1B365D"
                    strokeWidth={2}
                    strokeDasharray="3,3"
                  />
                )}

                {/* Node circle: Blue for posts, Green for replies */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isPost ? 14 : 15}
                  fill={isPost ? '#1D4ED8' : '#059669'}
                  stroke="#FFFFFF"
                  strokeWidth={2.5}
                  className="shadow"
                />

                {/* Node icon / label */}
                <text
                  x={node.x}
                  y={node.y + 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9px"
                  fontWeight="bold"
                >
                  {isPost ? 'P' : 'R'}
                </text>

                {/* Text Label Below Node */}
                <text
                  x={node.x}
                  y={node.y + 24}
                  textAnchor="middle"
                  fill="#1F2937"
                  fontSize="9.5px"
                  fontWeight="600"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Node Detail Popup if clicked */}
        {selectedNode && (
          <div className="absolute top-2 right-2 bg-white/95 backdrop-blur border border-gray-300 rounded p-2 text-left shadow-lg max-w-[200px] z-10 text-[11px]">
            <div className="flex justify-between items-center pb-1 border-b border-gray-200">
              <span className="font-bold text-[#002046]">{selectedNode.label}</span>
              <button
                type="button"
                className="text-gray-400 hover:text-black font-bold ml-2"
                onClick={() => setSelectedNode(null)}
              >
                ×
              </button>
            </div>
            <div className="mt-1 text-gray-700">
              <div><strong>Actor:</strong> {selectedNode.author}</div>
              {selectedNode.source && <div><strong>Channel:</strong> {selectedNode.source}</div>}
              <div><strong>Role:</strong> {selectedNode.type === 'post' ? 'Citizen Complainant' : 'Government Redressal'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-gray-300 text-[10.5px] text-gray-700">
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1D4ED8] inline-block"></span>
          <span>{t.legendCitizenPost}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block"></span>
          <span>{t.legendOfficialReply}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[#3B82F6] inline-block"></span>
          <span>{t.legendThreadEdge}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[#06B6D4] border-t border-dashed border-[#06B6D4] inline-block"></span>
          <span>{t.legendSimilarityEdge}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-[#F59E0B] inline-block"></span>
          <span>{t.legendPhotoEdge}</span>
        </div>
      </div>
    </div>
  );
};
