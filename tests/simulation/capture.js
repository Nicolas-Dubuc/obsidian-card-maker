"use strict";
/* Simulation 402x874 par CDP : emulation d'appareil, scenarios du
   harnais, captures PNG et assertions lues dans la page.
   Usage : node tests/simulation/capture.js [dossier-sortie] */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

function findChrome() {
  const cache = path.join(os.homedir(), ".cache", "puppeteer");
  const found = [];
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "chrome") found.push(full);
    }
  };
  walk(cache);
  return found[0] || "/opt/meta-chromium/chrome";
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch (e) { /* pas encore pret. */ }
    await sleep(250);
  }
  throw new Error("Chrome CDP injoignable");
}

class Cdp {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => resolve();
      this.ws.onerror = reject;
      this.ws.onmessage = (message) => {
        const data = JSON.parse(message.data);
        if (data.id && this.pending.has(data.id)) {
          const { resolve: res, reject: rej } = this.pending.get(data.id);
          this.pending.delete(data.id);
          if (data.error) rej(new Error(JSON.stringify(data.error)));
          else res(data.result);
        } else if (data.method) {
          const listeners = this.events.get(data.method) || [];
          this.events.delete(data.method);
          for (const listener of listeners) listener(data.params);
        }
      };
    });
  }
  send(method, params) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  once(method) {
    return new Promise((resolve) => {
      const listeners = this.events.get(method) || [];
      listeners.push(resolve);
      this.events.set(method, listeners);
    });
  }
  close() { if (this.ws) this.ws.close(); }
}

async function main() {
  const sortie = process.argv[2] ||
    path.join(__dirname, "captures");
  fs.mkdirSync(sortie, { recursive: true });
  const harnais = "file://" + path.join(__dirname, "harnais.html");
  const scenarios = [
    ["en-cours", ""],
    ["cartes", "?vue=cartes"],
    ["cartes-grille", "?vue=cartes-grille"],
    ["filtres", "?vue=filtres"],
    ["sets", "?vue=sets"],
    ["apercu", "?vue=apercu"],
    ["fiche", "?vue=fiche"],
    ["fiche-face-pleine", "?vue=fiche-face-pleine"],
    ["fiche-question-chat", "?vue=fiche-question-chat"],
    ["confirmation", "?vue=confirmation"],
    ["fiche-enregistrer", "?vue=fiche-enregistrer"],
    ["fiche-chat-clavier", "?vue=fiche-chat-clavier"],
    ["fiche-apres-fleche", "?vue=fiche-apres-fleche"],
    ["fiche-chantiers", "?vue=fiche-chantiers"],
    ["face-age-requis", "?vue=face-age-requis"],
    ["face-projet", "?vue=face-projet"],
  ];
  const chrome = findChrome();
  const port = 9400 + Math.floor(Math.random() * 400);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cm-chrome-"));
  const child = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu",
    "--hide-scrollbars", "--force-device-scale-factor=1",
    "--remote-debugging-address=127.0.0.1", "--remote-debugging-port=" + port,
    "--user-data-dir=" + profile, "about:blank"],
    { stdio: ["ignore", "ignore", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (d) => { stderr += String(d); });
  try {
    const targets = await waitJson("http://127.0.0.1:" + port + "/json/list");
    const page = targets.find((t) => t.type === "page");
    const cdp = new Cdp(page.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 402, height: 874, deviceScaleFactor: 1, mobile: true,
    });
    for (const [nom, query] of scenarios) {
      const loaded = cdp.once("Page.loadEventFired");
      await cdp.send("Page.navigate", { url: harnais + query });
      await Promise.race([loaded, sleep(6000)]);
      await sleep(700);
      const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
      const fichier = path.join(sortie, nom + "-402x874.png");
      fs.writeFileSync(fichier, Buffer.from(shot.data, "base64"));
      console.log("capture", fichier);
    }
    const loaded = cdp.once("Page.loadEventFired");
    await cdp.send("Page.navigate", { url: harnais + "?test=1" });
    await Promise.race([loaded, sleep(6000)]);
    let texte = "";
    for (let i = 0; i < 40; i++) {
      await sleep(500);
      const evaluation = await cdp.send("Runtime.evaluate", {
        expression: "document.getElementById('resultats').textContent",
        returnByValue: true,
      });
      texte = evaluation.result.value || "";
      if (texte.includes("TOUT PASSE") || texte.includes("ECHECS") ||
          texte.includes("ERREUR")) break;
    }
    console.log(texte);
    fs.writeFileSync(path.join(sortie, "assertions.txt"), texte + "\n");
    cdp.close();
    if (!texte.includes("TOUT PASSE")) process.exitCode = 1;
  } catch (error) {
    if (stderr) process.stderr.write(stderr.slice(-2000));
    throw error;
  } finally {
    child.kill();
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
