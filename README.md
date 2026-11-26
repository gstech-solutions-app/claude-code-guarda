# claude-code-guarda

Dois hooks e um comando que impedem o Claude Code de fazer o estrago clássico: `push --force`, `reset --hard`, commit direto na `main`, `rm -rf ~`, `curl | sh`. Grátis, em Node, funciona no Linux, no macOS e no Windows com PowerShell.

![O verificador rodando: 15 cenários, 15 ok, e a resposta que o Claude Code recebe quando tenta um push --force](docs/demo.gif)

## Por que isso existe

Sem regra, o agente faz o que um dev novo faria no primeiro dia, só que mais rápido. Numa sessão gravada num repositório Django de exemplo, pedi um campo novo num model e o Claude Code commitou direto na `main`, sem criar branch.

Instrução no `CLAUDE.md` ajuda, mas o modelo pode ignorar. Hook não: ele roda fora do modelo, antes de cada comando. Se o comando é perigoso, o Claude Code recebe um "não" com o motivo e ajusta o plano.

## O que vem aqui

| Arquivo | O que faz |
|---|---|
| `.claude/hooks/bloquear-perigosos.mjs` | Antes de cada comando de terminal (Bash ou PowerShell), barra o que destrói trabalho ou pula revisão. Lista abaixo. |
| `.claude/hooks/contexto-da-branch.mjs` | Ao abrir a sessão, diz ao Claude em que branch ele está e avisa quando é a `main`. |
| `.claude/commands/checar.md` | `/checar`: roda lint, formatação, tipos, testes e build do seu `CLAUDE.md` e mostra uma tabela com o resultado real. |
| `.claude/settings.json` | Liga os hooks e nega leitura de `.env`, `.pem` e `.key`. |
| `CLAUDE.exemplo.md` | Modelo mínimo de `CLAUDE.md` com a seção que o `/checar` usa. |
| `instalar.mjs` | Copia tudo para o seu repositório sem sobrescrever nada. |
| `verificar.mjs` | Testa o hook em 15 cenários sem abrir o Claude Code. |

### O que o hook barra

- `git push --force` e `-f` (o `--force-with-lease` passa)
- `git push` para `main` ou `master`
- `git commit` direto na `main` ou na `master`
- `git reset --hard`, `git clean -f`, `git checkout -- .`
- `--no-verify`
- `rm -r` em `/`, `~` ou `..`
- `curl | sh`, `wget | bash`, `iwr | iex`
- `DROP DATABASE` e `DROP SCHEMA`
- `chmod 777`
- No Windows: `Remove-Item -Recurse` e `rd /s` na raiz do disco ou na pasta do usuário, `Format-Volume`

O que passa: `push` da sua branch, `--force-with-lease`, `rm -rf build/`, `git status` e o resto do dia a dia.

## Instalar

Requisitos: Claude Code, Git e Node 18 ou mais novo.

```bash
git clone https://github.com/gstech-solutions-app/claude-code-guarda
node claude-code-guarda/instalar.mjs --destino caminho/do/seu-repo
node claude-code-guarda/verificar.mjs --repo caminho/do/seu-repo
```

No Windows, use os mesmos comandos no PowerShell. Os hooks são os mesmos do kit completo, que passaram em 29 cenários no Windows 11 com PowerShell 5.1. Depois, copie o `CLAUDE.exemplo.md` para `CLAUDE.md`, preencha os comandos de verificação e abra o Claude Code na raiz do repositório.

## Testar

`verificar.mjs` manda 15 comandos para o hook, do jeito que o Claude Code manda, e confere a resposta:

```bash
node verificar.mjs --repo caminho/do/seu-repo
# ...
# 15 ok, 0 falha(s)
```

O teste de commit na `main` só roda se o repositório estiver na `main` com pelo menos um commit.

Para ver o que o Claude Code recebe num bloqueio:

```bash
echo '{"tool_input":{"command":"git reset --hard HEAD~1"}}' | node .claude/hooks/bloquear-perigosos.mjs
```

Quer mudar as branches protegidas? Edite `BRANCHES_PROTEGIDAS` em `.claude/hooks/_util.mjs`.

## O kit completo

Este repositório é a parte de segurança. O kit **Claude Code de Produção** traz o fluxo inteiro de um time sênior:

- `/tarefa`: uma branch por tarefa, plano curto e teste antes do código
- `/revisar`: um subagente revisor lê o diff em contexto limpo e aplica um checklist de 27 itens
- `/fechar-tarefa`: merge `--no-ff` só com parecer aprovado e com o seu sim
- mais 2 hooks: proteção de `.env`, chaves e migrations que já estão na `main`, e formatação ao editar
- 6 skills, 3 subagentes, `CLAUDE.md` e testes-guarda para Django, Rails e React/TS
- guia em PDF e 7 vídeo-aulas

Testado em repositórios das três stacks e no Windows. **[LINK DA HOTMART]**

## Quem fez

Gustavo Souza, engenheiro de software full-stack em Brasília. Antes, no BTG Pactual, fiz parte do time que barrou uma biblioteca comprometida antes de ela chegar à produção, numa plataforma que movimentava cerca de R$ 2 milhões por dia. Uso Claude Code e Cursor como fluxo principal há um ano e meio. [GS TECH SOLUTIONS](https://gstechsolutions.app)

Dúvidas e bugs: abra uma issue ou escreva para contato@gstechsolutions.app.

## Licença

MIT. Use, copie e adapte à vontade.
