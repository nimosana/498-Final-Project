// Edit these lists to make a new phrase set.
const lines = [
  ["Small moments", "The quiet", "A little bit of", "Somewhere in"],
  ["make", "is", "can become", "we find"],
  ["a brighter day", "room to begin", "something beautiful", "our way home"]
];
const state = lines.map(() => ({ index: 0, enabled: true }));
// Keep these arrays aligned by index when adding or editing model details.
const modelBrandAndNames = ["OpenAI · GPT-Image-2.6 Sunburst", "Google · Gemini Nano Banana 2.1", "ByteDance · Seedance 5.5", "Alibaba · Qwen-Image-3.0 Pro"];
const modelCountries = ["USA", "USA", "China", "China"];
const modelReleaseDates = ["November 4, 2026", "October 6, 2026", "November 9, 2026", "August 5, 2026"];
const modelIds = ["gpt", "seedance", "qwen"];
const models = modelBrandAndNames.map((brandAndName, index) => ({
  id: modelIds[index],
  brandAndName,
  country: modelCountries[index],
  releaseDate: modelReleaseDates[index]
}));
let selectedModel = models[0].id;
const list = document.querySelector("#lines");
const modelChoices = document.querySelector("#model-choices");
const selectedModelLabel = document.querySelector("#selected-model");
const result = document.querySelector("#result");

function renderModels() {
  modelChoices.replaceChildren(...models.map((model) => {
        const details = [model.brandAndName, `${model.country} - ${model.releaseDate}`];
    const button = makeButton("", `Choose ${details.join(", ")}`, () => {
      selectedModel = model.id;
      renderModels();
      modelChoices.querySelector(`[data-model="${CSS.escape(model.id)}"]`).focus();
    });
    button.className = "model-choice";
    button.dataset.model = model.id;
    button.setAttribute("aria-pressed", String(model.id === selectedModel));
    details.forEach((detail, lineIndex) => {
      const line = document.createElement("span");
      line.className = lineIndex === 0 ? "model-name" : "model-meta";
      line.textContent = detail;
      button.append(line);
    });
    return button;
  }));
  const selected = models.find((model) => model.id === selectedModel);
  selectedModelLabel.replaceChildren(...[
    selected.brandAndName,
        `${selected.country} - ${selected.releaseDate}`
  ].map((detail, lineIndex) => {
    const line = document.createElement("span");
    line.className = lineIndex === 0 ? "model-name" : "model-meta";
    line.textContent = detail;
    return line;
  }));
}

function render() {
  list.replaceChildren(...lines.map((words, i) => {
    const row = document.createElement("div");
    row.className = `line${state[i].enabled ? "" : " is-disabled"}`;
    row.setAttribute("aria-label", `Line ${i + 1}`);

    const head = document.createElement("div");
    head.className = "line-head";
    const number = document.createElement("span");
    number.className = "line-number";
    number.textContent = String(i + 1).padStart(2, "0");

    const word = document.createElement("span");
    word.className = "word";
    word.textContent = words[state[i].index];
    word.setAttribute("aria-live", "polite");

    const toggle = makeButton("", `${state[i].enabled ? "Disable" : "Enable"} line ${i + 1}`, () => {
      state[i].enabled = !state[i].enabled;
      render();
      list.children[i].querySelector(".toggle").focus();
    });
    toggle.className = "toggle";
    toggle.textContent = state[i].enabled ? "Hide line" : "Show line";
    toggle.setAttribute("aria-pressed", String(!state[i].enabled));
    head.append(number, toggle);

    const choices = document.createElement("div");
    choices.className = "choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", `Other choices for line ${i + 1}`);
    words.forEach((choice, choiceIndex) => {
      if (choiceIndex === state[i].index) return;
      const button = makeButton(choice, `Use “${choice}” for line ${i + 1}`, () => select(i, choiceIndex));
      button.className = "choice";
      button.dataset.choice = String(choiceIndex);
      choices.append(button);
    });
    row.append(head, word, choices);
    return row;
  }));
  result.textContent = lines
    .filter((_, i) => state[i].enabled)
    .map((words, i) => words[state[i].index])
    .join(" ");
}

function makeButton(text, label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", action);
  return button;
}

function select(i, choiceIndex) {
  state[i].index = choiceIndex;
  render();
  list.children[i].querySelector(".choice")?.focus();
}

renderModels();
render();
