import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as util from 'util';
const execAsync = util.promisify(exec);

function getCwd(): string | undefined {
  const folders = vscode.workspace.workspaceFolders;
  return folders && folders.length > 0 ? folders[0].uri.fsPath : undefined;
}

async function runPoetry(command: string, cwd: string) {
  const terminal = vscode.window.createTerminal({ name: "Poetry", cwd });
  terminal.show();
  terminal.sendText(command);
}

async function runPoetryAndShowOutput(command: string, cwd: string) {
  try {
    const { stdout, stderr } = await execAsync(command, { cwd });
    if (stdout.trim()) vscode.window.showInformationMessage(stdout.trim());
    if (stderr.trim()) vscode.window.showWarningMessage(stderr.trim());
  } catch (err: any) {
    vscode.window.showErrorMessage(err.message);
  }
}

export function activate(context: vscode.ExtensionContext) {
  const commands = [
    { id: "poetry.add", cmd: async (cwd: string) => {
        const pkg = await vscode.window.showInputBox({ prompt: "Package to add (e.g. requests or requests@^2.32)" });
        if (pkg) await runPoetry(`poetry add ${pkg}`, cwd);
      }},
    { id: "poetry.init", cmd: (cwd: string) => runPoetry("poetry init", cwd) },
    { id: "poetry.install", cmd: (cwd: string) => runPoetry("poetry install", cwd) },
    { id: "poetry.lock", cmd: (cwd: string) => runPoetry("poetry lock", cwd) },
    { id: "poetry.version", cmd: (cwd: string) => runPoetryAndShowOutput("poetry version", cwd) },
    { id: "poetry.update", cmd: (cwd: string) => runPoetry("poetry update", cwd) },
    { id: "poetry.cacheList", cmd: (cwd: string) => runPoetry("poetry cache list", cwd) },
    { id: "poetry.cacheClear", cmd: (cwd: string) => runPoetry("poetry cache clear", cwd) },
    { id: "poetry.envList", cmd: (cwd: string) => runPoetry("poetry env list", cwd) },
    { id: "poetry.envRemove", cmd: async (cwd: string) => {
        const env = await vscode.window.showInputBox({ prompt: "Environment name to remove (e.g. myproj-py3.10)" });
        if (env) await runPoetry(`poetry env remove ${env}`, cwd);
      }},
    { id: "poetry.sourceAdd", cmd: async (cwd: string) => {
        const name = await vscode.window.showInputBox({ prompt: "Source name" });
        const url = await vscode.window.showInputBox({ prompt: "Source URL" });
        if (name && url) await runPoetry(`poetry source add ${name} ${url}`, cwd);
      }},
    { id: "poetry.sourceRemove", cmd: async (cwd: string) => {
        const name = await vscode.window.showInputBox({ prompt: "Source name to remove" });
        if (name) await runPoetry(`poetry source remove ${name}`, cwd);
      }}
  ];

  for (const c of commands) {
    const disposable = vscode.commands.registerCommand(c.id, async () => {
      const cwd = getCwd();
      if (!cwd) return vscode.window.showErrorMessage("Open a folder first.");
      await c.cmd(cwd);
    });
    context.subscriptions.push(disposable);
  }

  vscode.window.showInformationMessage("Poetry Tools activated");
}

export function deactivate() {}
