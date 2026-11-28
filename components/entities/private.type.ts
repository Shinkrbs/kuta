import type { UserSelect } from "@/lib/entities/user.type";

export type PrivateWelcomeCardProps = {
  user: UserSelect;
};

export const KUTA_LORE = {
  heading: "Why is it called Kuta?",
  paragraphs: [
    'In Filipino, "kuta" means fortress or bastion. Most starter templates hand you a screen door, a welcome mat, and a hopeful sticky note that says "please don\'t hack us."',
    "Kuta is the opposite. Before you even got to read this sentence, proxy.ts checked your cookie at the gate, Better Auth verified your session, Postgres confirmed your live role, and Axiom quietly printed a receipt saying you were allowed inside.",
    "Basically, we built a tiny concrete bunker for your Next.js app, so you can spend your energy building actual features instead of wondering why a random user can delete your admin account.",
    "Understand the architecture first before building anything! PLEASE PLEASE PLEASE. :/",
  ],
} as const;
