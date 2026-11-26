#!/usr/bin/env node
// Instalador do claude-code-guarda. Copia a pasta .claude e o CLAUDE.exemplo.md para o seu repositório.
// Uso: node instalar.mjs --destino caminho/do/seu-repo
// Não apaga nada: arquivo que já existe no destino fica como está, e a versão daqui vai para .guarda-novo/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const i = process.argv.indexOf("--destino");
const destino = path.resolve(i > -1 ? process.argv[i + 1] : ".");

if (!fs.existsSync(path.join(destino, ".git"))) {
  console.error(`Não achei um repositório git em ${destino}. Use --destino com a raiz do repositório.`);
  process.exit(1);
}
if (Number(process.versions.node.split(".")[0]) < 18) {
  console.error(`Node 18+ é necessário (encontrado ${process.versions.node}).`);
  process.exit(1);
}

const arquivos = [
  ".claude/settings.json",
  ".claude/hooks/_util.mjs",
  ".claude/hooks/bloquear-perigosos.mjs",
  ".claude/hooks/contexto-da-branch.mjs",
  ".claude/commands/checar.md",
  "CLAUDE.exemplo.md",
];

let copiados = 0, aoLado = 0, iguais = 0;
for (const rel of arquivos) {
  const origem = path.join(AQUI, rel);
  let alvo = path.join(destino, rel);
  if (fs.existsSync(alvo)) {
    if (fs.readFileSync(alvo).equals(fs.readFileSync(origem))) { iguais++; continue; }
    alvo = path.join(destino, ".guarda-novo", rel);
    aoLado++;
    console.log(`já existe, mantido: ${rel} (versão nova em .guarda-novo/${rel})`);
  } else copiados++;
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.copyFileSync(origem, alvo);
}
console.log(`\n${copiados} copiado(s), ${aoLado} ao lado em .guarda-novo/, ${iguais} igual(is).`);
console.log("Próximo passo: node verificar.mjs --repo " + JSON.stringify(destino));
