const monthInput = document.getElementById("month");
const calendarGrid = document.getElementById("calendar-grid");
const monthLabel = document.getElementById("month-label");
const teachingCount = document.getElementById("teaching-count");
const lateCount = document.getElementById("late-count");
const absentCount = document.getElementById("absent-count");
const status = document.getElementById("status");
const resetButton = document.getElementById("reset");
const downloadButton = document.getElementById("download");
const notesField = document.getElementById("notes");
const paidInputs = document.querySelectorAll("input[name='paid']");

const storageKey = "niaz-teaching-days";

const state = {
  month: "",
  days: {},
  paid: "",
  notes: "",
};

const loadState = () => {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);
  } catch (error) {
    console.warn("Unable to load saved data", error);
  }
};

const saveState = () => {
  localStorage.setItem(storageKey, JSON.stringify(state));
};

const formatMonthLabel = (value) => {
  if (!value) return "Select a month";
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleString(undefined, { month: "long", year: "numeric" });
};

const renderSummary = () => {
  const teachingDays = Object.values(state.days).filter((day) => day.teaching).length;
  const lateDays = Object.values(state.days).filter((day) => day.late).length;

  teachingCount.textContent = teachingDays;
  lateCount.textContent = lateDays;
  absentCount.textContent = Math.floor(lateDays / 3);

  status.textContent = teachingDays >= 20 ? "Completed" : "In progress";
};

const updatePaidInputs = () => {
  paidInputs.forEach((input) => {
    input.checked = input.value === state.paid;
  });
};

const renderCalendar = () => {
  calendarGrid.innerHTML = "";
  if (!state.month) return;

  const [year, month] = state.month.split("-").map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startWeekday = firstDay.getDay();

  monthLabel.textContent = formatMonthLabel(state.month);

  for (let i = 0; i < startWeekday; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day-card empty";
    calendarGrid.appendChild(emptyCell);
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    const dateObj = new Date(year, month - 1, day);
    const dateKey = `${state.month}-${String(day).padStart(2, "0")}`;
    const dayData = state.days[dateKey] || { teaching: false, late: false };

    const card = document.createElement("div");
    card.className = "day-card";

    const header = document.createElement("header");
    header.innerHTML = `<span>${day}</span><span>${dateObj.toLocaleString(undefined, { weekday: "short" })}</span>`;

    const teachingLabel = document.createElement("label");
    const teachingInput = document.createElement("input");
    teachingInput.type = "checkbox";
    teachingInput.checked = dayData.teaching;
    teachingInput.addEventListener("change", () => {
      const current = state.days[dateKey] || { teaching: false, late: false };
      state.days[dateKey] = { ...current, teaching: teachingInput.checked };
      renderSummary();
      saveState();
    });
    teachingLabel.appendChild(teachingInput);
    teachingLabel.appendChild(document.createTextNode("Teaching day"));

    const lateLabel = document.createElement("label");
    const lateInput = document.createElement("input");
    lateInput.type = "checkbox";
    lateInput.checked = dayData.late;
    lateInput.addEventListener("change", () => {
      const current = state.days[dateKey] || { teaching: false, late: false };
      state.days[dateKey] = { ...current, late: lateInput.checked };
      renderSummary();
      saveState();
    });
    lateLabel.appendChild(lateInput);
    lateLabel.appendChild(document.createTextNode("Late 5+ mins"));

    card.append(header, teachingLabel, lateLabel);
    calendarGrid.appendChild(card);
  }
};

const resetMonth = () => {
  if (!state.month) return;
  const monthPrefix = `${state.month}-`;
  state.days = Object.fromEntries(
    Object.entries(state.days).filter(([key]) => !key.startsWith(monthPrefix))
  );
  renderCalendar();
  renderSummary();
  saveState();
};

const downloadData = () => {
  const data = {
    month: state.month,
    paid: state.paid,
    notes: state.notes,
    days: state.days,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "niaz-teaching-days.json";
  link.click();
  URL.revokeObjectURL(link.href);
};

monthInput.addEventListener("change", (event) => {
  state.month = event.target.value;
  renderCalendar();
  renderSummary();
  saveState();
});

notesField.addEventListener("input", (event) => {
  state.notes = event.target.value;
  saveState();
});

paidInputs.forEach((input) => {
  input.addEventListener("change", () => {
    state.paid = input.value;
    saveState();
  });
});

resetButton.addEventListener("click", resetMonth);

downloadButton.addEventListener("click", downloadData);

loadState();
monthInput.value = state.month;
notesField.value = state.notes;
updatePaidInputs();
renderCalendar();
renderSummary();
