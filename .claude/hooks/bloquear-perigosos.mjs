#!/usr/bin/env node
// PreToolUse (Bash e PowerShell): barra comandos que destroem trabalho ou pulam o fluxo de revisão.
import { lerEntrada, negar, git, BRANCHES_PROTEGIDAS } from "./_util.mjs";

const entrada = await lerEntrada();
const cmd = String(entrada?.tool_input?.command ?? "");
const cwd = entrada?.cwd || process.cwd();
if (!cmd) process.exit(0);

const regras = [
  [/\bgit\s+push\b[^\n;&|]*(\s--force(?!-with-lease)\b|\s-f\b)/, "push --force reescreve histórico. Use --force-with-lease só na sua branch, e peça ao humano."],
  [/\bgit\s+push\b[^\n;&|]*\b(origin\s+)?(main|master)\b/, "push direto para main/master. A main só recebe merge revisado (por pull request ou com o comando /fechar-tarefa do kit completo)."],
  [/\bgit\s+reset\s+--hard\b/, "git reset --hard apaga trabalho não commitado. Use git stash ou peça ao humano."],
  [/\bgit\s+clean\s+-[a-z]*f/, "git clean -f apaga arquivos não versionados. Peça ao humano."],
  [/\bgit\s+checkout\s+--\s+\./, "checkout -- . descarta todas as mudanças locais. Peça ao humano."],
  [/--no-verify\b/, "--no-verify pula os hooks de verificação do git."],
  [/\brm\s+-[a-z]*r[a-z]*f?\s+(\/|~|\.\.|\$HOME)(\s|$|\/\s*$)/, "rm -r em /, ~ ou .. é destrutivo demais."],
  [/\bdrop\s+(database|schema)\b/i, "DROP DATABASE/SCHEMA não roda pelo agente."],
  [/\b(curl|wget)\b[^|\n]*\|\s*(sudo\s+)?(ba|z)?sh\b/, "baixar e executar script direto (curl | sh) não é permitido."],
  [/\bchmod\s+-R?\s*777\b/, "chmod 777 abre permissão para todo mundo."],
  [/\bmigrate\b[^\n]*\bzero\b[^\n]*--settings[^\n]*prod/i, "reverter migrations com settings de produção não é permitido."],
  // Windows (PowerShell e cmd)
  [/\b(remove-item|rm|ri|del|erase|rd|rmdir)\b(?=[^\n;|]*\s-(r|recurse)\b|[^\n;|]*\s\/s\b)[^\n;|]*\s(['"]?([a-z]:\\?|\\|~|\.\.|\$home|\$env:userprofile|\$env:systemroot)['"]?)(\s|$)/i, "apagar recursivamente a raiz do disco, a pasta do usuário ou .. é destrutivo demais."],
  [/\b(invoke-webrequest|iwr|invoke-restmethod|irm|curl|wget)\b[^\n]*\|\s*(invoke-expression|iex)\b/i, "baixar e executar script direto (iwr | iex) não é permitido."],
  [/\b(format-volume|clear-disk|initialize-disk)\b/i, "formatar ou limpar disco não roda pelo agente."],
];

for (const [re, motivo] of regras) {
  if (re.test(cmd)) negar(`Bloqueado pelo claude-code-guarda: ${motivo}`);
}

// Commit direto em branch protegida: o trabalho vai numa branch t-NN-slug.
if (/\bgit\s+commit\b/.test(cmd)) {
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], cwd);
  const emMerge = git(["rev-parse", "-q", "--verify", "MERGE_HEAD"], cwd);
  if (BRANCHES_PROTEGIDAS.includes(branch) && !emMerge) {
    negar(`Bloqueado pelo claude-code-guarda: commit direto na ${branch}. Crie a branch da tarefa: git switch -c t-NN-slug.`);
  }
}
process.exit(0);
