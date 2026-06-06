// MD to Video Player — VS Code extension (CommonJS, zero dependencies).
//
// Design goal: do NOT change the player. The single source of truth is the
// self-contained HTML at media/player.html (a copy of ../POC/index.html).
//
// One command: "MD to Video: Open Player" opens the player INSIDE VS Code as a
// webview panel. Nothing opens in an external browser, and no other extension
// is required — the webview is a built-in VS Code capability. Fully offline.

const vscode = require("vscode");

function activate(context) {
  const htmlPath = vscode.Uri.joinPath(context.extensionUri, "media", "player.html");
  let panel; // reuse a single panel if it already exists

  const open = vscode.commands.registerCommand("mdVideo.open", async () => {
    if (panel) {
      panel.reveal(vscode.ViewColumn.Active);
      return;
    }
    panel = vscode.window.createWebviewPanel(
      "mdVideoPlayer",
      "MD to Video",
      vscode.ViewColumn.Active,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, "media")]
      }
    );
    panel.onDidDispose(() => { panel = undefined; }, null, context.subscriptions);
    try {
      const bytes = await vscode.workspace.fs.readFile(htmlPath);
      // The HTML is fully self-contained (no external/relative resources), so
      // it renders directly in the webview. TextDecoder is available on the
      // extension host on every platform (Windows / Linux / macOS).
      panel.webview.html = new TextDecoder("utf-8").decode(bytes);
    } catch (err) {
      panel.webview.html =
        '<body style="font-family:sans-serif;padding:24px">Failed to load player: ' +
        String(err && err.message ? err.message : err) + "</body>";
    }
  });

  context.subscriptions.push(open);
}

function deactivate() {}

module.exports = { activate, deactivate };
