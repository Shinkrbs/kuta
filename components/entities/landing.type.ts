export type FolderNode = {
  path: string;
  branch: string;
  role: string;
  highlight?: boolean;
};

export const FOLDER_TREE: readonly FolderNode[] = [
  { branch: "├──", path: "app/", role: "Routes -> pages/" },
  { branch: "├──", path: "components/", role: "Atomic Design UI" },
  {
    branch: "│   ├──",
    path: "atoms / molecules / organisms",
    role: "UI layers",
  },
  {
    branch: "│   ├──",
    path: "pages/",
    role: "Route compositions",
    highlight: true,
  },
  { branch: "│   └──", path: "entities/", role: "UI types & consts" },
  { branch: "├──", path: "lib/", role: "Domain & Hooks" },
  {
    branch: "│   ├──",
    path: "domain/",
    role: "actions -> services -> usecases",
    highlight: true,
  },
  { branch: "│   ├──", path: "entities/", role: "Zod & RBAC" },
  { branch: "│   └──", path: "hooks/", role: "Client hooks" },
  { branch: "├──", path: "database/", role: "Drizzle PG schema" },
  { branch: "├──", path: "tests/", role: "Tests" },
  { branch: "└──", path: "proxy.ts", role: "Layer 1 guard" },
];

export type StartStep = {
  code: string;
  prefix: string;
  suffix: string;
};

export const START_STEPS: readonly StartStep[] = [
  {
    code: "components/pages/LandingPage/LandingPage.tsx",
    prefix: "Get started by editing",
    suffix: ".",
  },
  {
    code: "bun run test",
    prefix: "Run",
    suffix: "to verify the security and contract tests.",
  },
  {
    code: "app/",
    prefix: "Add feature routes under",
    suffix: "and keep pages importing from components/pages/.",
  },
];
