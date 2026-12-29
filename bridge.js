"use strict";

// Only explicitly marked controls participate in recording and playback.
(() => {
  if (window.parent === window) return;
  const protocol = "demopatch-v1";
  const post = (payload) => window.parent.postMessage({ protocol, ...payload }, location.origin);
  const textTypes = new Set(["text", "search", "tel", "url", "email"]);
  const isText = (node) => node instanceof HTMLTextAreaElement ||
    (node instanceof HTMLInputElement && textTypes.has(node.type));
  let recording = false;

  document.addEventListener("click", (event) => {
    if (!recording || !event.isTrusted) return;
    const control = event.target.closest("[data-demo]");
    if (control) post({ type: "step", step: { action: "click", target: control.dataset.demo } });
  }, true);
  document.addEventListener("input", (event) => {
    const control = event.target;
    if (!recording || !event.isTrusted || !isText(control) || !control.dataset.demoText) return;
    post({ type: "step", step: { action: "type", target: control.dataset.demoText, value: control.value } });
  }, true);

  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || event.origin !== location.origin || event.data?.protocol !== protocol) return;
    const { type, step, id, enabled } = event.data;
    if (type === "ping") post({ type: "ready" });
    if (type === "record") recording = enabled === true;
    if (type !== "perform") return;
    let error = "";
    if (step?.action === "click") {
      const control = document.querySelector('[data-demo="' + CSS.escape(step.target) + '"]');
      if (control instanceof HTMLElement && !control.matches(":disabled")) {
        control.scrollIntoView({ block: "nearest" });
        control.click();
      } else {
        error = "Button unavailable";
      }
    } else if (step?.action === "type") {
      const control = document.querySelector('[data-demo-text="' + CSS.escape(step.target) + '"]');
      if (isText(control) && !control.disabled && !control.readOnly) {
        control.value = step.value;
        control.dispatchEvent(new Event("input", { bubbles: true }));
        control.dispatchEvent(new Event("change", { bubbles: true }));
      } else {
        error = "Text field unavailable";
      }
    }
    post({ type: "result", id, error });
  });
})();
