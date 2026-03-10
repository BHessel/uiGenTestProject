import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolInvocationBadge, getLabel } from "../ToolInvocationBadge";

// getLabel unit tests

test("getLabel: str_replace_editor create pending", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "call", toolCallId: "1" })).toBe("Creating App.jsx");
});

test("getLabel: str_replace_editor create done", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "result", result: "", toolCallId: "1" })).toBe("Created App.jsx");
});

test("getLabel: str_replace_editor str_replace pending", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "str_replace", path: "/components/Button.tsx" }, state: "call", toolCallId: "1" })).toBe("Editing Button.tsx");
});

test("getLabel: str_replace_editor str_replace done", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "str_replace", path: "/components/Button.tsx" }, state: "result", result: "", toolCallId: "1" })).toBe("Edited Button.tsx");
});

test("getLabel: str_replace_editor insert done", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "insert", path: "/utils.ts" }, state: "result", result: "", toolCallId: "1" })).toBe("Edited utils.ts");
});

test("getLabel: str_replace_editor view done", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "view", path: "/App.jsx" }, state: "result", result: "", toolCallId: "1" })).toBe("Read App.jsx");
});

test("getLabel: file_manager rename pending", () => {
  expect(getLabel({ toolName: "file_manager", args: { command: "rename", path: "/old.tsx", new_path: "/new.tsx" }, state: "call", toolCallId: "1" })).toBe("Renaming old.tsx");
});

test("getLabel: file_manager rename done", () => {
  expect(getLabel({ toolName: "file_manager", args: { command: "rename", path: "/old.tsx", new_path: "/new.tsx" }, state: "result", result: "", toolCallId: "1" })).toBe("Renamed old.tsx to new.tsx");
});

test("getLabel: file_manager delete pending", () => {
  expect(getLabel({ toolName: "file_manager", args: { command: "delete", path: "/unused.tsx" }, state: "call", toolCallId: "1" })).toBe("Deleting unused.tsx");
});

test("getLabel: file_manager delete done", () => {
  expect(getLabel({ toolName: "file_manager", args: { command: "delete", path: "/unused.tsx" }, state: "result", result: "", toolCallId: "1" })).toBe("Deleted unused.tsx");
});

test("getLabel: extracts filename from nested path", () => {
  expect(getLabel({ toolName: "str_replace_editor", args: { command: "create", path: "/src/components/ui/Card.tsx" }, state: "call", toolCallId: "1" })).toBe("Creating Card.tsx");
});

test("getLabel: unknown tool falls back to tool name", () => {
  expect(getLabel({ toolName: "unknown_tool", args: {}, state: "call", toolCallId: "1" })).toBe("unknown_tool");
});

// Component rendering tests

test("ToolInvocationBadge shows label when pending", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "call", toolCallId: "1" }}
    />
  );
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("ToolInvocationBadge shows label when done", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "result", result: "", toolCallId: "1" }}
    />
  );
  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

test("ToolInvocationBadge shows spinner when pending", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "call", toolCallId: "1" }}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("ToolInvocationBadge shows green dot when done", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "result", result: "", toolCallId: "1" }}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});
