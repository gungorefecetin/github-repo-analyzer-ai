import type { RepoMetadata as RepoMetadataType } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

interface RepoMetadataProps {
  metadata: RepoMetadataType;
}

export function RepoMetadataDisplay({ metadata }: RepoMetadataProps) {
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <h2 className="font-semibold text-white">
          {metadata.owner}/{metadata.name}
        </h2>
        {metadata.description && (
          <p className="w-full text-gray-400">{metadata.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 text-gray-400">
          <span title="Stars">&#9733; {formatNumber(metadata.stars)}</span>
          <span title="Forks">&#9741; {formatNumber(metadata.forks)}</span>
          {metadata.language && <span>{metadata.language}</span>}
          {metadata.license && <span>{metadata.license}</span>}
          <span>{formatNumber(metadata.size_kb)} KB</span>
          {metadata.open_issues > 0 && (
            <span>{formatNumber(metadata.open_issues)} issues</span>
          )}
        </div>
        {metadata.topics.length > 0 && (
          <div className="flex w-full flex-wrap gap-1.5 pt-1">
            {metadata.topics.slice(0, 8).map((topic) => (
              <span
                key={topic}
                className="rounded-full bg-blue-950/50 px-2.5 py-0.5 text-xs text-blue-400"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
