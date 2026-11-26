#!/usr/bin/env node
// SessionStart: conta ao Claude em que branch ele está e lembra do fluxo.
import { lerEntrada, git, BRANCHES_PROTEGIDAS } from "./_util.mjs";

const entrada = await lerEntrada();
const cwd = entrada?.cwd || process.cwd();
const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], cwd);
if (!branch) process.exit(0);
const sujo = git(["status", "--porcelain"], cwd) ? "há mudanças não commitadas" : "árvore limpa";
let texto = `Branch atual: ${branch} (${sujo}).`;
if (BRANCHES_PROTEGIDAS.includes(branch)) {
  texto += " Você está numa branch protegida: não edite nem commite aqui. Para começar trabalho, crie uma branch: git switch -c t-NN-slug.";
}
process.stdout.write(
  JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: texto } }),
);
process.exit(0);
