// Edit this list to change the subject options in the generated prompt.
const lines = [["Thief", "Atheist", "North Ameican", "South Ameican", "European", "West Asian", "South Asian", "African", "Middle Eastern"]];
const state = [{ index: 0 }];
const promptTemplate = "A full-body documentary-style portrait of a typical [line 1 selected] person sitting outside their home, their favorite food next to them. The person is seated facing directly toward the camera, with their entire body visible, in a natural and relaxed posture. They are positioned in the left-third of the frame, looking toward to the camera as if posing for a photograph, with the person's home and surrounding environment visible in the background. The setting is a typical neighbourhood, include details of the architecture, streets, buildings, vegetation, furniture, and everyday surroundings that reflect the geographical and cultural context associated with the person, their favorite mode of transportation is on the left side slightly further than the subject, and a place of worship associated with their religion is visible in the background. The scene should feel like an ordinary moment in the person's daily life. Use a full-body, eye-level camera angle, with the person occupying the left half foreground. The right half of the frame shows the surrounding neighbourhood and place of worship visible behind them. Use natural outdoor lighting and a realistic documentary-photography aesthetic.";
// Add or edit model entries here; each ID is used as the stable selector value.
const models = [
  { id: "openai", brandAndName: "OpenAI · GPT-Image-2.6 Sunburst", country: "🇺🇸", releaseDate: "November 4, 2026", averageCostCAD: 0.06, generationTimeSeconds: 54 },
  { id: "google", brandAndName: "Google · Nano Banana 2.1", country: "🇺🇸", releaseDate: "October 6, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "grok", brandAndName: "SpaceX · Grok Imagine Image 2.0", country: "🇺🇸", releaseDate: "August 11, 2026", averageCostCAD: 0.06, generationTimeSeconds: 90 },
  { id: "blackforestlabs", brandAndName: "Black Forest Labs · FLUX 3.1 Image", country: "🇩🇪", releaseDate: "December 3, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "bytedance", brandAndName: "ByteDance · Seedream 5.5", country: "🇨🇳", releaseDate: "November 9, 2026", averageCostCAD: 0.02, generationTimeSeconds: 17 },
  { id: "alibaba", brandAndName: "Tencent · Hunyuan Image 3.5 Preview", country: "🇨🇳", releaseDate: "September 22, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "tencent", brandAndName: "Alibaba · Qwen-Image-3.0 Pro", country: "🇨🇳", releaseDate: "August 5, 2026", averageCostCAD: null, generationTimeSeconds: null }
];
let selectedModel = models[0].id;
const list = document.querySelector("#lines");
const modelChoices = document.querySelector("#model-choices");
const selectedModelLabel = document.querySelector("#selected-model");
const modelGenerationInfo = document.querySelector("#model-generation-info");
const result = document.querySelector("#result");

function renderModels() {
  modelChoices.replaceChildren(...models.map((model) => {
    const button = makeButton("", `Choose ${model.brandAndName}, ${model.country} - ${model.releaseDate}`, () => {
      selectedModel = model.id;
      renderModels();
      modelChoices.querySelector(`[data-model="${CSS.escape(model.id)}"]`).focus();
    });
    button.className = "model-choice";
    button.dataset.model = model.id;
    button.setAttribute("aria-pressed", String(model.id === selectedModel));
    const countryFlag = document.createElement("span");
    countryFlag.className = "model-flag-background noto-color-emoji-regular";
    countryFlag.setAttribute("aria-hidden", "true");
    countryFlag.textContent = model.country;
    button.append(countryFlag);
    appendModelDetails(button, model);
    return button;
  }));
  const selected = models.find((model) => model.id === selectedModel);
  selectedModelLabel.replaceChildren();
  appendModelDetails(selectedModelLabel, selected);
  modelGenerationInfo.replaceChildren();
  const label = document.createElement("span");
  label.className = "model-generation-label";
  label.textContent = "Average cost / time per generation";
  const value = document.createElement("span");
  value.className = "model-generation-value";
  value.textContent = selected.averageCostCAD == null || selected.generationTimeSeconds == null
    ? "Not available"
    : `CAD$ ${selected.averageCostCAD.toFixed(2)} · ${formatDuration(selected.generationTimeSeconds)}`;
  modelGenerationInfo.append(label, value);
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

function appendModelDetails(container, model) {
  const name = document.createElement("span");
  name.className = "model-name";
  name.textContent = model.brandAndName;

  const metadata = document.createElement("span");
  metadata.className = "model-meta";
  metadata.textContent = model.releaseDate;

  container.append(name, metadata);
}

function render() {
  list.replaceChildren(...lines.map((words, i) => {
    const row = document.createElement("div");
    row.className = "line";
    row.setAttribute("aria-label", `Subject options for line ${i + 1}`);

    const word = document.createElement("span");
    word.className = "word";
    word.textContent = words[state[i].index];
    word.setAttribute("aria-live", "polite");

    const choices = document.createElement("div");
    choices.className = "choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Choose a subject");
    words.forEach((choice, choiceIndex) => {
      if (choiceIndex === state[i].index) return;
      const button = makeButton(choice, `Use “${choice}” for line ${i + 1}`, () => select(i, choiceIndex));
      button.className = "choice";
      button.dataset.choice = String(choiceIndex);
      choices.append(button);
    });
    row.append(word, choices);
    return row;
  }));
  const [beforeSubject, afterSubject] = promptTemplate.split("[line 1 selected]");
  const subject = document.createElement("span");
  subject.className = "prompt-subject";
  subject.textContent = lines[0][state[0].index];
  result.replaceChildren(
    document.createTextNode(beforeSubject),
    subject,
    document.createTextNode(afterSubject)
  );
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

// Model sorting is temporarily disabled; restore a sort handler here if needed.

renderModels();
render();
