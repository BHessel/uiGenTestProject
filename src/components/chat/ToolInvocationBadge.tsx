"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

interface ToolInvocationBadgeProps {
  toolInvocation: ToolInvocation;
}

function filename(path: string): string {
  return path.split("/").filter(Boolean).pop() ?? path;
}

export function getLabel(toolInvocation: ToolInvocation): string {
  const { toolName, args, state } = toolInvocation;
  const done = state === "result";

  if (toolName === "str_replace_editor") {
    const command = args?.command as string | undefined;
    const path = args?.path as string | undefined;
    const file = path ? filename(path) : "";

    switch (command) {
      case "create":
        return done ? `Created ${file}` : `Creating ${file}`;
      case "str_replace":
      case "insert":
        return done ? `Edited ${file}` : `Editing ${file}`;
      case "view":
        return done ? `Read ${file}` : `Reading ${file}`;
      default:
        return done ? `Edited ${file}` : `Editing ${file}`;
    }
  }

  if (toolName === "file_manager") {
    const command = args?.command as string | undefined;
    const path = args?.path as string | undefined;
    const newPath = args?.new_path as string | undefined;
    const file = path ? filename(path) : "";
    const newFile = newPath ? filename(newPath) : "";

    switch (command) {
      case "rename":
        return done ? `Renamed ${file} to ${newFile}` : `Renaming ${file}`;
      case "delete":
        return done ? `Deleted ${file}` : `Deleting ${file}`;
      default:
        return done ? `Updated ${file}` : `Updating ${file}`;
    }
  }

  return toolName;
}

export function ToolInvocationBadge({ toolInvocation }: ToolInvocationBadgeProps) {
  const done = toolInvocation.state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {done ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600 flex-shrink-0" />
      )}
      <span className="text-neutral-700">{getLabel(toolInvocation)}</span>
    </div>
  );
}
