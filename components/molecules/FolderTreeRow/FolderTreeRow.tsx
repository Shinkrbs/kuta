import { StatusPill } from "@/components/atoms/StatusPill/StatusPill";
import type { FolderNode } from "@/components/entities/landing.type";

export function FolderTreeRow({ node }: { node: FolderNode }) {
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-1.5 font-mono text-[12px]">
      <span className="truncate text-[#0b0b0c]">
        <span className="mr-1.5 whitespace-pre text-[rgba(11,11,12,0.35)]">
          {node.branch}
        </span>
        <span className={node.highlight ? "font-semibold" : "font-normal"}>
          {node.path}
        </span>
      </span>
      <StatusPill tone={node.highlight ? "dark" : "light"}>
        {node.role}
      </StatusPill>
    </li>
  );
}
