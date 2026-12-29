"use strict";

const improved = document.body.dataset.version === "after";
document.body.innerHTML = `<main>
  <h1>Shot review</h1>
  <p class="meta">Scene 04 · 00:02.400</p>
  <div class="take">${improved ? "Active take · Take B" :
    '<button data-demo="choose-take" id="take">Choose Take B</button>'}</div>
  <label>Review note <input data-demo-text="note" id="note" placeholder="What should change?"></label>
  <div class="actions">
    <button class="primary" data-demo="add-note" id="add-note">Add note</button>
    <button data-demo="handoff" id="handoff">Preview handoff</button>
  </div>
  <p id="result" role="status"></p>
</main>`;

const note = document.querySelector("#note");
const result = document.querySelector("#result");
let chosen = improved;
let saved = "";

function feedback(text, type) {
  result.textContent = text;
  result.className = type;
}

if (!improved) {
  const take = document.querySelector("#take");
  take.onclick = () => {
    chosen = true;
    take.textContent = "Chosen · Take B";
  };
}
document.querySelector("#add-note").onclick = () => {
  if (!chosen) {
    feedback("Choose a take before adding a note.", "error");
    return;
  }
  if (!note.value.trim()) {
    feedback("Enter a note first.", "error");
    return;
  }
  saved = note.value.trim();
  feedback("Note added to Take B at 00:02.400.", "success");
};
document.querySelector("#handoff").onclick = () => {
  if (saved) {
    feedback("Take B · 00:02.400 · " + saved, "success");
  } else {
    feedback("The handoff is empty. Add a note first.", "error");
  }
};
