"use client";

import { FOLDER_TREE } from "@/components/entities/landing.type";
import { FolderTreeRow } from "@/components/molecules/FolderTreeRow/FolderTreeRow";
import { usePointerTilt } from "@/lib/hooks/usePointerTilt";

export function StarterSpecCard() {
  const cardRef = usePointerTilt();

  return (
    <div className="w-full">
      <p className="mb-2 font-mono text-[11px] text-[#5e5e66]">
        Repository folder structure
      </p>
      <div
        ref={cardRef}
        className="kuta-tilt-card border border-[rgba(11,11,12,0.18)] bg-[#ffffff] shadow-[0_14px_34px_rgba(11,11,12,0.06)]"
      >
        <div className="flex items-center justify-between border-b border-[rgba(11,11,12,0.1)] bg-[#f4f4f5] px-4 py-2.5">
          <span className="font-mono text-[11px] font-medium text-[#0b0b0c]">
            kuta/
          </span>
        </div>

        <ul className="divide-y divide-[rgba(11,11,12,0.06)] py-1.5">
          {FOLDER_TREE.map((node) => (
            <FolderTreeRow key={`${node.branch}-${node.path}`} node={node} />
          ))}
        </ul>

        <div className="flex items-center justify-between border-t border-[rgba(11,11,12,0.1)] px-4 py-2 font-mono text-[11px] text-[#5e5e66]"></div>
      </div>
    </div>
  );
}
