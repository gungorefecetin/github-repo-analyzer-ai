import type { TechStack } from "@/lib/types";
import { TECH_STACK_CATEGORIES } from "@/lib/constants";
import { Card } from "@/components/ui/Card";

interface TechStackDisplayProps {
  techStack: TechStack;
}

export function TechStackDisplay({ techStack }: TechStackDisplayProps) {
  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-gray-300">Tech Stack</h3>
      <div className="space-y-3">
        {TECH_STACK_CATEGORIES.map(({ key, label }) => {
          const items = techStack[key as keyof TechStack];
          if (!items || (Array.isArray(items) && items.length === 0))
            return null;

          return (
            <div key={key}>
              <p className="mb-1 text-xs text-gray-500">{label}</p>
              <div className="flex flex-wrap gap-1.5">
                {Array.isArray(items) ? (
                  items.map((item) => (
                    <span
                      key={item}
                      className="rounded bg-gray-800 px-2 py-0.5 text-xs text-gray-300"
                    >
                      {item}
                    </span>
                  ))
                ) : (
                  <span className="rounded bg-gray-800 px-2 py-0.5 text-xs text-gray-300">
                    {items}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {techStack.package_manager && (
          <div>
            <p className="mb-1 text-xs text-gray-500">Package Manager</p>
            <span className="rounded bg-gray-800 px-2 py-0.5 text-xs text-gray-300">
              {techStack.package_manager}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
