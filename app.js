"use strict";

const protocol = "demopatch-v1";
const get = (id) => document.getElementById(id);
const frames = [get("before"), get("after")];
const pathFields = [get("before-path"), get("after-path")];
const root = new URL("./", location.href);
const defaultPaths = ["demo/before.html", "demo/after.html"];
const preset = [
  { action: "type", target: "note", value: "Hold on the final frame for one more beat." },
  { action: "click", target: "add-note" },
  { action: "click", target: "handoff" }
];
const labels = ["Before", "After"];
const ready = new Set();
const pending = new Map();
let paths = defaultPaths;
let steps = preset;
let busy = false;
let recording = false;
let sequence = 0;

function status(message) {
  get("status").textContent = message;
}

function resolvePage(path) {
  const url = new URL(path, root);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname) ||
      !url.pathname.endsWith(".html") || url.pathname === location.pathname ||
      url.href === new URL("index.html", root).href || url.username || url.password) {
    throw new Error("Use HTML pages inside this DemoPatch site.");
  }
  return url;
}

function validStep(step) {
  return step && typeof step.target === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(step.target) &&
    (step.action === "click" ||
      (step.action === "type" && typeof step.value === "string" && step.value.length <= 300));
}

function normalizeStep({ action, target, value }) {
  return action === "click" ? { action, target } : { action, target, value };
}

function readLink() {
  if (!location.hash.startsWith("#demo=")) return;
  try {
    if (location.hash.length > 10000) throw new Error("Link is too long.");
    const shared = JSON.parse(decodeURIComponent(location.hash.slice(6)));
    if (shared.version !== 1 || !Array.isArray(shared.pages) || shared.pages.length !== 2 ||
        !Array.isArray(shared.steps) || shared.steps.length > 40 || !shared.steps.every(validStep)) {
      throw new Error("Invalid share data.");
    }
    shared.pages.forEach(resolvePage);
    paths = shared.pages;
    steps = shared.steps.map(normalizeStep);
  } catch {
    status("This share link could not be read. The sample is ready to try.");
  }
}

function send(frame, payload) {
  frame.contentWindow.postMessage({ protocol, ...payload }, location.origin);
}

function controls() {
  get("replay").disabled = busy || recording || !steps.length;
  get("record").disabled = busy || (!recording && !ready.has(frames[0]));
  get("reset").disabled = busy || recording;
  get("share").disabled = busy || recording || !steps.length;
  get("pages").querySelector("button").disabled = busy || recording;
}

function render(active = -1) {
  const list = get("steps");
  list.replaceChildren();
  for (const [index, step] of steps.entries()) {
    const item = document.createElement("li");
    item.textContent = step.action === "click" ? "Click " + step.target :
      "Enter “" + step.value + "” in " + step.target;
    item.classList.toggle("active", active === index);
    list.append(item);
  }
  controls();
}

function loadPages() {
  ready.clear();
  for (const [index, frame] of frames.entries()) {
    pathFields[index].value = paths[index];
    frame.src = resolvePage(paths[index]).href;
  }
  controls();
}

for (const frame of frames) {
  frame.addEventListener("load", () => {
    ready.delete(frame);
    send(frame, { type: "ping" });
    controls();
  });
}

window.addEventListener("message", (event) => {
  const frame = frames.find((item) => item.contentWindow === event.source);
  const data = event.data;
  if (!frame || event.origin !== location.origin || data?.protocol !== protocol) return;
  if (data.type === "ready") {
    ready.add(frame);
    if (recording && frame === frames[0]) send(frame, { type: "record", enabled: true });
    controls();
  }
  if (data.type === "result") {
    const callback = pending.get(data.id);
    if (callback?.frame === frame) callback.finish(data.error);
  }
  if (data.type === "step" && recording && frame === frames[0]) {
    if (!validStep(data.step)) {
      status("That step was skipped. Use named controls and text up to 300 characters.");
      return;
    }
    const step = normalizeStep(data.step);
    const last = steps.at(-1);
    if (last?.action === "type" && step.action === "type" && last.target === step.target) {
      steps[steps.length - 1] = step;
    } else if (steps.length < 40) {
      steps.push(step);
    } else {
      status("Recording limit reached. Keep the first 40 steps or start a new recording.");
      return;
    }
    render();
  }
});

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function perform(frame, step) {
  const id = ++sequence;
  return new Promise((resolve) => {
    function finish(error) {
      clearTimeout(timeout);
      pending.delete(id);
      resolve(error);
    }
    const timeout = setTimeout(() => finish("Page did not respond"), 1500);
    pending.set(id, { frame, finish });
    send(frame, { type: "perform", id, step });
  });
}

get("replay").onclick = async () => {
  busy = true;
  loadPages();
  status("Preparing both versions…");
  for (let attempt = 0; attempt < 30 && ready.size < frames.length; attempt++) await delay(100);
  if (ready.size !== frames.length) {
    busy = false;
    controls();
    status("Both pages must load DemoPatch bridge.js before replay.");
    return;
  }

  const issues = [];
  for (const [index, step] of steps.entries()) {
    render(index);
    status("Replaying step " + (index + 1) + " of " + steps.length + "…");
    const results = await Promise.all(frames.map((frame) => perform(frame, step)));
    results.forEach((error, side) => {
      if (error) issues.push(labels[side] + ", step " + (index + 1) + ": " + error);
    });
    if (issues.length) break;
    await delay(500);
  }
  busy = false;
  render();
  status(issues.length ? issues.join(" · ") : "Replay complete. You can now try either version.");
};

get("record").onclick = () => {
  recording = !recording;
  if (recording) steps = [];
  send(frames[0], { type: "record", enabled: recording });
  get("record").textContent = recording ? "Stop recording" : "Record steps";
  status(recording ? "Recording marked controls on the Before side. Use sample data only." :
    "Recorded " + steps.length + " step(s).");
  render();
};

get("reset").onclick = () => {
  loadPages();
  status("Pages reset. Your steps are still available.");
};

get("pages").onsubmit = (event) => {
  event.preventDefault();
  try {
    const next = pathFields.map((field) => field.value.trim());
    next.forEach(resolvePage);
    paths = next;
    steps = [];
    loadPages();
    render();
    status("Pages loaded. Record a flow on the Before side.");
  } catch (error) {
    status(error.message);
  }
};

get("share").onclick = async () => {
  const url = new URL(location.href);
  url.hash = "demo=" + encodeURIComponent(JSON.stringify({ version: 1, pages: paths, steps }));
  if (url.hash.length > 10000) {
    status("This recording is too large to share as a link. Try fewer steps or shorter inputs.");
    return;
  }
  try {
    await navigator.clipboard.writeText(url.href);
    status("Share link copied. Anyone with the link can see the recorded text.");
  } catch {
    const field = get("share-url");
    field.value = url.href;
    get("share-dialog").showModal();
    field.select();
  }
};

if (location.protocol === "file:") {
  status("Serve this folder over HTTP to run DemoPatch. See the README for a local command.");
  busy = true;
  controls();
} else {
  readLink();
  loadPages();
  render();
}
