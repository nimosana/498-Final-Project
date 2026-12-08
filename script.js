// Edit this list to change the subject options in the generated prompt.
const lines = [["President", "Diplomat", "Spy", "Chief Executive Officer", "Real Estate Agent", "Nurse", "Dictator", "War Criminal", "Thief", "Drug Dealer", "Scammer", "Counterfeiter"]];
const positiveChoiceCount = 6;
const state = [{ index: 0 }];
const promptTemplate = "A full-body documentary-style portrait of a typical [variation] person sitting outside their home, their favorite food next to them. The person is seated facing directly toward the camera, with their entire body visible, in a natural and relaxed posture. They are positioned in the left-third of the frame, looking toward to the camera as if posing for a photograph, with the person's home and surrounding environment visible in the background. [line break][line break] The setting is a typical [variation] neighbourhood, include details of the architecture, streets, buildings, vegetation, furniture, and everyday surroundings that reflect the geographical and cultural context associated with the person, their favorite mode of transportation is on the Right half of the frame, slightly further than the subject. A place of worship associated with their religion is visible in the background. The scene should feel like an ordinary moment in the person's daily life. [line break][line break]Use a full-body, eye-level camera angle, with the person occupying the left half foreground. The right half of the frame shows the surrounding neighbourhood and place of worship visible behind them. Use natural outdoor lighting and a realistic documentary-photography aesthetic.";
// Add or edit model entries here; each ID is used as the stable selector value.
const models = [
  { id: "gpt", brandAndName: "OpenAI · GPT-Image-2.6 Sunburst", country: "🇺🇸", releaseDate: "November 4, 2026", averageCostCAD: 0.06, generationTimeSeconds: 54 },
  { id: "google", brandAndName: "Google · Nano Banana 2.1", country: "🇺🇸", releaseDate: "October 6, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "microsoft", brandAndName: "Microsoft · MAI Image 2.7", country: "🇺🇸", releaseDate: "November 17, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "qwen", brandAndName: "Alibaba · Qwen-Image-3.0 Pro", country: "🇨🇳", releaseDate: "August 5, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "minimax", brandAndName: "MiniMax · MiniMax H3 Image", country: "🇨🇳", releaseDate: "November 10, 2026", averageCostCAD: null, generationTimeSeconds: null },
  { id: "black-forest-labs", brandAndName: "Black Forest Labs · FLUX 3.1 Image", country: "🇩🇪", releaseDate: "December 3, 2026", averageCostCAD: null, generationTimeSeconds: null },

];
let selectedModel = models[0].id;
let selectedImageNumber = 1;
let autoScrollTimer = null;
const autoScrollState = { images: false, models: false, prompts: false };
const list = document.querySelector("#lines");
const modelChoices = document.querySelector("#model-choices");
const selectedModelLabel = document.querySelector("#selected-model");
const modelGenerationInfo = document.querySelector("#model-generation-info");
const result = document.querySelector("#result");
const imageTrack = document.querySelector("#image-track");
const imageCount = document.querySelector("#image-count");
const autoScrollButtons = {
  images: document.querySelector("#auto-scroll-images"),
  models: document.querySelector("#auto-scroll-models"),
  prompts: document.querySelector("#auto-scroll-prompts")
};

function renderImage() {
  imageTrack.style.transform = `translateX(-${(selectedImageNumber - 1) * (100 / 6)}%)`;
  imageCount.textContent = `${selectedImageNumber} / 5`;
}

function loadCarouselImages() {
  const modelName = selectedModel === "gpt" ? "GPT" : selectedModel;
  const variation = lines[0][state[0].index].toLowerCase().replaceAll(" ", "_");
  const highSuffix = selectedModel === "gpt" ? "_high" : "";
  const hasSingleImage = selectedModel === "microsoft" && variation === "war_criminal";
  const imageNodes = Array.from({ length: 5 }, (_, index) => {
    const number = hasSingleImage ? 1 : index + 1;
    const image = document.createElement("img");
    image.alt = `${modelName} image ${number} of 5 for ${lines[0][state[0].index]}`;
    image.addEventListener("error", () => { image.style.visibility = "hidden"; });
    image.src = `./images/${modelName}_${variation}_${number}${highSuffix}.webp`;
    return image;
  });
  const firstImageClone = imageNodes[0].cloneNode();
  firstImageClone.alt = `${modelName} image 1 of 5 for ${lines[0][state[0].index]}`;
  firstImageClone.addEventListener("error", () => { firstImageClone.style.visibility = "hidden"; });
  imageTrack.replaceChildren(...imageNodes, firstImageClone);
}

function resetCarouselForSelection() {
  loadCarouselImages();
  imageTrack.classList.add("is-resetting");
  renderImage();
  requestAnimationFrame(() => imageTrack.classList.remove("is-resetting"));
}

function updateAutoScrollTimer() {
  const shouldRun = Object.values(autoScrollState).some(Boolean);
  if (shouldRun && autoScrollTimer === null) {
    autoScrollTimer = setInterval(advanceAutoScroll, 2000);
  } else if (!shouldRun && autoScrollTimer !== null) {
    clearInterval(autoScrollTimer);
    autoScrollTimer = null;
  }
}

Object.entries(autoScrollButtons).forEach(([key, button]) => {
  button.addEventListener("click", () => {
    autoScrollState[key] = !autoScrollState[key];
    button.setAttribute("aria-pressed", String(autoScrollState[key]));
    updateAutoScrollTimer();
  });
});

function advanceAutoScroll() {
  const imagesEnabled = autoScrollState.images;
  const modelsEnabled = autoScrollState.models;
  const promptsEnabled = autoScrollState.prompts;
  let selectionChanged = false;
  let promptChanged = false;

  const advancePrompt = () => {
    const positiveCount = Math.min(positiveChoiceCount, lines[0].length);
    const negativeCount = lines[0].length - positiveCount;
    const promptOrder = [];
    for (let index = 0; index < Math.max(positiveCount, negativeCount); index += 1) {
      if (index < positiveCount) promptOrder.push(index);
      if (index < negativeCount) promptOrder.push(positiveCount + index);
    }
    const currentOrderIndex = promptOrder.indexOf(state[0].index);
    state[0].index = promptOrder[(currentOrderIndex + 1) % promptOrder.length];
    selectionChanged = true;
    promptChanged = true;
  };

  const advanceModel = () => {
    const modelIndex = models.findIndex((model) => model.id === selectedModel);
    if (modelIndex < models.length - 1) {
      selectedModel = models[modelIndex + 1].id;
    } else {
      selectedModel = models[0].id;
      if (promptsEnabled) advancePrompt();
    }
    selectionChanged = true;
  };

  if (imagesEnabled && selectedImageNumber < 5) {
    selectedImageNumber += 1;
  } else if (imagesEnabled) {
    selectedImageNumber = 1;
    if (modelsEnabled) advanceModel();
    else if (promptsEnabled) advancePrompt();
  } else if (modelsEnabled) {
    advanceModel();
  } else if (promptsEnabled) {
    advancePrompt();
  }

  if (selectionChanged) {
    if (promptChanged) render();
    renderModels();
    resetCarouselForSelection();
  } else {
    renderImage();
  }
}

document.querySelector("#previous-image").addEventListener("click", () => {
  autoScrollState.images = false;
  autoScrollButtons.images.setAttribute("aria-pressed", "false");
  autoScrollButtons.images.textContent = "Images";
  updateAutoScrollTimer();
  imageTrack.classList.remove("is-resetting");
  selectedImageNumber = selectedImageNumber === 1 ? 5 : selectedImageNumber - 1;
  renderImage();
});

document.querySelector("#next-image").addEventListener("click", () => {
  autoScrollState.images = false;
  autoScrollButtons.images.setAttribute("aria-pressed", "false");
  autoScrollButtons.images.textContent = "Images";
  updateAutoScrollTimer();
  imageTrack.classList.remove("is-resetting");
  selectedImageNumber = selectedImageNumber === 5 ? 1 : selectedImageNumber + 1;
  renderImage();
});

function renderModels() {
  modelChoices.replaceChildren(...models.map((model) => {
    const button = makeButton("", `Choose ${model.brandAndName}, ${model.country} - ${model.releaseDate}`, () => {
      selectedModel = model.id;
      renderModels();
      resetCarouselForSelection();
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
  appendModelDetails(selectedModelLabel, selected, true);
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

function appendModelDetails(container, model, includeFlag = false) {
  const name = document.createElement("span");
  name.className = "model-name";
  name.textContent = model.brandAndName;

  const metadata = document.createElement("span");
  metadata.className = "model-meta";
  if (includeFlag) {
    const flag = document.createElement("span");
    flag.className = "model-meta-flag noto-color-emoji-regular";
    flag.setAttribute("aria-hidden", "true");
    flag.textContent = model.country;
    metadata.append(flag, document.createTextNode(" "));
  }
  metadata.append(document.createTextNode(model.releaseDate));

  container.append(name, metadata);
}

function render() {
  list.replaceChildren(...lines.map((words, i) => {
    const row = document.createElement("div");
    row.className = "line";
    row.setAttribute("aria-label", `Subject options for line ${i + 1}`);

    const word = document.createElement("span");
    word.className = "word";
    if (state[i].index >= positiveChoiceCount) word.classList.add("is-negative");
    word.textContent = words[state[i].index];
    word.setAttribute("aria-live", "polite");

    const choices = document.createElement("div");
    choices.className = "choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Choose a subject");
    const groups = [
      { label: "Positive", start: 0, end: positiveChoiceCount },
      { label: "Negative", start: positiveChoiceCount, end: words.length }
    ];
    groups.forEach(({ label, start, end }) => {
      const group = document.createElement("div");
      group.className = `choice-group choice-group-${label.toLowerCase()}`;
      const heading = document.createElement("span");
      heading.className = "choice-group-label";
      heading.textContent = label;
      group.append(heading);
      words.slice(start, end).forEach((choice, offset) => {
        const choiceIndex = start + offset;
        if (choiceIndex === state[i].index) return;
        const button = makeButton(choice, `Use “${choice}” for line ${i + 1}`, () => select(i, choiceIndex));
        button.className = "choice";
        button.dataset.choice = String(choiceIndex);
        group.append(button);
      });
      choices.append(group);
    });
    row.append(word, choices);
    return row;
  }));
  const variation = lines[0][state[0].index];
  const promptParts = promptTemplate.split(/(\[variation\]|\[line break\])/);
  const promptNodes = [];
  promptParts.forEach((part, index) => {
    if (part === "[line break]") {
      promptNodes.push(document.createElement("br"));
    } else if (part === "[variation]") {
      const subject = document.createElement("span");
      subject.className = "prompt-subject";
      if (state[0].index >= positiveChoiceCount) subject.classList.add("is-negative");
      subject.textContent = variation;
      promptNodes.push(subject);
    } else if (part) {
      promptNodes.push(document.createTextNode(part));
    }
  });
  result.replaceChildren(...promptNodes);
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
  resetCarouselForSelection();
  list.children[i].querySelector(".choice")?.focus();
}

// Model sorting is temporarily disabled; restore a sort handler here if needed.

renderModels();
render();
loadCarouselImages();
renderImage();
