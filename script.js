const formatCurrency = (value) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(value);

const state = {
  productType: "door",
  width: 1800,
  height: 2100,
  quantity: 1,
  opening: "hinged",
  finish: "natural",
  glass: "clear",
  hardware: "standard",
  installation: false,
};

const pricing = {
  baseRate: {
    door: 1400,
    window: 1150,
  },
  opening: {
    hinged: 1,
    sliding: 1.08,
    stacker: 1.2,
    fixed: 0.92,
  },
  finish: {
    natural: 1,
    charcoal: 1.04,
    white: 1.03,
    black: 1.06,
  },
  glass: {
    clear: 1,
    tinted: 1.1,
    double: 1.25,
  },
  hardware: {
    standard: 0,
    premium: 850,
    smart: 1800,
  },
  installation: 0.12,
  vat: 0.15,
};

const elements = {
  productType: document.querySelectorAll("input[name='productType']"),
  width: document.querySelector("#width"),
  height: document.querySelector("#height"),
  quantity: document.querySelector("#quantity"),
  opening: document.querySelector("#opening"),
  finish: document.querySelector("#finish"),
  glass: document.querySelector("#glass"),
  hardware: document.querySelector("#hardware"),
  installation: document.querySelector("#installation"),
  quoteTotal: document.querySelector("#quoteTotal"),
  summaryList: document.querySelector("#summaryList"),
  submitQuote: document.querySelector("#submitQuote"),
};

const clampNumber = (value, min, max) =>
  Math.min(Math.max(Number(value), min), max);

const calculateQuote = () => {
  const widthM = state.width / 1000;
  const heightM = state.height / 1000;
  const area = widthM * heightM;
  const base = area * pricing.baseRate[state.productType];
  const openingMultiplier = pricing.opening[state.opening];
  const finishMultiplier = pricing.finish[state.finish];
  const glassMultiplier = pricing.glass[state.glass];
  const hardwareAdd = pricing.hardware[state.hardware];
  const unitPrice = base * openingMultiplier * finishMultiplier * glassMultiplier + hardwareAdd;
  const installationFee = state.installation ? unitPrice * pricing.installation : 0;
  const subtotal = (unitPrice + installationFee) * state.quantity;
  const total = subtotal + subtotal * pricing.vat;

  return {
    area,
    base,
    unitPrice,
    installationFee,
    subtotal,
    total,
  };
};

const renderSummary = () => {
  const { area, unitPrice, installationFee, subtotal, total } = calculateQuote();
  const summaryItems = [
    ["Product", state.productType === "door" ? "Aluminium door" : "Aluminium window"],
    ["Size", `${state.width}mm × ${state.height}mm (${area.toFixed(2)}m²)`],
    ["Opening", state.opening],
    ["Finish", state.finish.replace(/(^.|_.)/g, (match) => match.toUpperCase())],
    [
      "Glass",
      state.glass === "double" ? "Double glazed" : `${state.glass} safety`,
    ],
    ["Hardware", state.hardware],
    ["Quantity", state.quantity],
  ];

  if (state.installation) {
    summaryItems.push(["Installation", formatCurrency(installationFee)]);
  }

  summaryItems.push(["Unit estimate", formatCurrency(unitPrice)]);
  summaryItems.push(["Subtotal", formatCurrency(subtotal)]);

  elements.summaryList.innerHTML = summaryItems
    .map(
      ([label, value]) =>
        `<li><span>${label}</span><strong>${value}</strong></li>`
    )
    .join("");

  elements.quoteTotal.textContent = formatCurrency(total);
};

const updateState = (key, value) => {
  state[key] = value;
  renderSummary();
};

const bindEvents = () => {
  elements.productType.forEach((input) => {
    input.addEventListener("change", (event) => updateState("productType", event.target.value));
  });

  elements.width.addEventListener("input", (event) => {
    const { min, max } = event.target;
    updateState("width", clampNumber(event.target.value, min, max));
  });

  elements.height.addEventListener("input", (event) => {
    const { min, max } = event.target;
    updateState("height", clampNumber(event.target.value, min, max));
  });

  elements.quantity.addEventListener("input", (event) => {
    const { min, max } = event.target;
    updateState("quantity", clampNumber(event.target.value, min, max));
  });

  elements.opening.addEventListener("change", (event) => updateState("opening", event.target.value));
  elements.finish.addEventListener("change", (event) => updateState("finish", event.target.value));
  elements.glass.addEventListener("change", (event) => updateState("glass", event.target.value));
  elements.hardware.addEventListener("change", (event) => updateState("hardware", event.target.value));

  elements.installation.addEventListener("change", (event) =>
    updateState("installation", event.target.checked)
  );

  elements.submitQuote.addEventListener("click", () => {
    const clientName = document.querySelector("#clientName").value.trim();
    const clientPhone = document.querySelector("#clientPhone").value.trim();
    const clientEmail = document.querySelector("#clientEmail").value.trim();

    if (!clientName || !clientPhone || !clientEmail) {
      window.alert("Please share your name, phone, and email so we can confirm the quote.");
      return;
    }

    window.alert(
      "Thanks! Your configuration has been saved. We will contact you within 1 business day."
    );
  });
};

bindEvents();
renderSummary();
