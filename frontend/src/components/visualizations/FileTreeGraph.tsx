"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  type Node,
  type Edge,
  Background,
  Controls,
  type NodeMouseHandler,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { FileTreeNode } from "@/lib/types";
import { Card } from "@/components/ui/Card";

interface FileTreeGraphProps {
  tree: FileTreeNode;
}

interface NodeData extends Record<string, unknown> {
  label: string;
  nodeType: "file" | "directory";
  language?: string;
  path: string;
}

const MAX_NODES = 80;
const MAX_DEPTH = 4;
const H_GAP = 220;
const V_GAP = 50;

function buildNodesEdges(
  node: FileTreeNode,
  parentId: string | null,
  depth: number,
  counters: { yPerDepth: number[]; total: number }
): { nodes: Node<NodeData>[]; edges: Edge[] } {
  if (counters.total >= MAX_NODES || depth >= MAX_DEPTH) {
    return { nodes: [], edges: [] };
  }

  const id = node.path || node.name;
  const x = depth * H_GAP;

  if (!counters.yPerDepth[depth]) counters.yPerDepth[depth] = 0;
  const y = counters.yPerDepth[depth] * V_GAP;
  counters.yPerDepth[depth] += 1;
  counters.total += 1;

  const isDir = node.type === "directory";

  const flowNode: Node<NodeData> = {
    id,
    position: { x, y },
    data: {
      label: node.name,
      nodeType: node.type,
      language: node.language,
      path: node.path,
    },
    style: {
      background: isDir ? "#1e3a5f" : "#1f2937",
      border: `1px solid ${isDir ? "#2563eb" : "#374151"}`,
      borderRadius: "6px",
      padding: "6px 10px",
      fontSize: "11px",
      color: isDir ? "#93c5fd" : "#d1d5db",
      minWidth: "120px",
    },
  };

  const edges: Edge[] = [];
  if (parentId) {
    edges.push({
      id: `${parentId}-${id}`,
      source: parentId,
      target: id,
      style: { stroke: "#374151", strokeWidth: 1 },
    });
  }

  const childResults = (node.children || []).map((child) =>
    buildNodesEdges(child, id, depth + 1, counters)
  );

  return {
    nodes: [flowNode, ...childResults.flatMap((r) => r.nodes)],
    edges: [...edges, ...childResults.flatMap((r) => r.edges)],
  };
}

export function FileTreeGraph({ tree }: FileTreeGraphProps) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildNodesEdges(tree, null, 0, { yPerDepth: [], total: 0 }),
    [tree]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);
  const [selected, setSelected] = useState<NodeData | null>(null);

  const onNodeClick: NodeMouseHandler<Node<NodeData>> = useCallback(
    (_, node) => {
      setSelected(node.data);
    },
    []
  );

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
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          colorMode="dark"
        >
          <Background color="#374151" gap={16} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      {selected && (
        <Card className="!p-3">
          <div className="text-xs space-y-1">
            <div>
              <span className="text-gray-500">Name: </span>
              <span className="text-gray-200">{selected.label}</span>
            </div>
            <div>
              <span className="text-gray-500">Path: </span>
              <span className="text-gray-400 font-mono">{selected.path}</span>
            </div>
            <div>
              <span className="text-gray-500">Type: </span>
              <span className="text-gray-400">{selected.nodeType}</span>
            </div>
            {selected.language && (
              <div>
                <span className="text-gray-500">Language: </span>
                <span className="text-gray-400">{selected.language}</span>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
