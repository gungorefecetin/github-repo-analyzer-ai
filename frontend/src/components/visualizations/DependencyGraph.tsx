"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  type Node,
  type Edge,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  type NodeMouseHandler,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { DependencyGraph as DependencyGraphType } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { COLORS } from "@/lib/constants";

interface DependencyGraphProps {
  graph: DependencyGraphType;
}

interface DepNodeData extends Record<string, unknown> {
  label: string;
  group: string;
  size: number;
  language: string;
  fullId: string;
}

const MAX_NODES = 60;
const MAX_EDGES = 200;
const GRID_COLS = 8;
const CELL_W = 200;
const CELL_H = 120;

export function DependencyGraph({ graph }: DependencyGraphProps) {
  const initialNodes = useMemo(() => {
    const groups = [...new Set(graph.nodes.map((n) => n.group))];

    return graph.nodes.slice(0, MAX_NODES).map((n, i) => {
      const groupIdx = groups.indexOf(n.group);
      const col = groupIdx % GRID_COLS;
      const row = Math.floor(i / GRID_COLS);
      const jitterX = (i % 3) * 40;
      const jitterY = Math.floor((i % 9) / 3) * 30;
      const nodeSize = Math.max(80, Math.min(n.size / 3, 160));
      const colorIdx = groupIdx % COLORS.languages.length;

      return {
        id: n.id,
        position: { x: col * CELL_W + jitterX, y: row * CELL_H + jitterY },
        data: {
          label: n.label,
          group: n.group,
          size: n.size,
          language: n.language,
          fullId: n.id,
        } satisfies DepNodeData,
        style: {
          background: "#1f2937",
          border: `2px solid ${COLORS.languages[colorIdx]}`,
          borderRadius: "6px",
          padding: "4px 8px",
          fontSize: "10px",
          color: "#d1d5db",
          width: nodeSize,
          textAlign: "center" as const,
        },
      };
    });
  }, [graph.nodes]);

  const nodeIds = useMemo(
    () => new Set(initialNodes.map((n) => n.id)),
    [initialNodes]
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      graph.edges
        .filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target))
        .slice(0, MAX_EDGES)
        .map((e) => ({
          id: `${e.source}->${e.target}`,
          source: e.source,
          target: e.target,
          style: { stroke: "#374151", strokeWidth: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "#4b5563" },
        })),
    [graph.edges, nodeIds]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const [selected, setSelected] = useState<DepNodeData | null>(null);

  const onNodeClick: NodeMouseHandler<Node<DepNodeData>> = useCallback(
    (_, node) => {
      setSelected(node.data);
    },
    []
  );

  if (graph.nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-gray-800 text-gray-500 text-sm">
        No dependency data available
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-96 rounded-lg border border-gray-800 overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.05}
          colorMode="dark"
        >
          <Background color="#374151" gap={16} />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor="#374151"
            maskColor="rgba(3, 7, 18, 0.8)"
            style={{ background: "#111827" }}
          />
        </ReactFlow>
      </div>
      {selected && (
        <Card className="!p-3">
          <div className="text-xs space-y-1">
            <div>
              <span className="text-gray-500">File: </span>
              <span className="text-gray-200 font-mono">
                {selected.fullId}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Group: </span>
              <span className="text-gray-400">{selected.group}</span>
            </div>
            <div>
              <span className="text-gray-500">Size: </span>
              <span className="text-gray-400">{selected.size} lines</span>
            </div>
            <div>
              <span className="text-gray-500">Language: </span>
              <span className="text-gray-400">{selected.language}</span>
            </div>
          </div>
        </Card>
      )}
      {graph.nodes.length > MAX_NODES && (
        <p className="text-xs text-gray-600 text-center">
          Showing {MAX_NODES} of {graph.nodes.length} nodes
        </p>
      )}
    </div>
  );
}
