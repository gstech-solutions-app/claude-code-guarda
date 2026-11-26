// Utilidades compartilhadas pelos hooks do claude-code-guarda (versão grátis do kit "Claude Code de Produção").
// Requer Node 18+. Sem dependências externas.
import { execFileSync } from "node:child_process";

export async function lerEntrada() {
  let dados = "";
  for await (const pedaco of process.stdin) dados += pedaco;
  try {
    return JSON.parse(dados || "{}");
  } catch {
    return {};
  }
}

export function negar(motivo) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: motivo,
      },
    }),
  );
  process.exit(0);
}

export function git(args, cwd) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

// Branches protegidas: só recebem merge revisado. Mude aqui se o seu projeto usar outros nomes.
export const BRANCHES_PROTEGIDAS = ["main", "master"];
