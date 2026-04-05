let recognition;
let isRecording = false;

let finalText = "";
let seenWords = new Set();

const textBox = document.getElementById("textBox");
const status = document.getElementById("status");

// ---------------- LOAD ----------------
function load() {
  render();
}
load();

// ---------------- VOICE ENGINE (UNCHANGED LOGIC) ----------------
function initSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "ro-RO";

  recognition.onresult = (event) => {

    let newWords = [];

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];

      if (!result.isFinal) continue;

      const words = result[0].transcript
        .trim()
        .toLowerCase()
        .split(/\s+/);

      for (let w of words) {
        if (seenWords.has(w)) continue;
        seenWords.add(w);
        newWords.push(w);
      }
    }

    if (newWords.length > 0) {
      finalText += newWords.join(" ") + " ";
      textBox.value = finalText.trim();
    }
  };
}

// ---------------- RECORD ----------------
document.getElementById("btnRecord").onclick = () => {

  if (!recognition) initSpeech();

  if (!isRecording) {

    finalText = "";
    seenWords = new Set();
    textBox.value = "";

    recognition.start();
    isRecording = true;
    status.innerText = "🎙️ Recording...";
  } else {

    recognition.stop();
    isRecording = false;
    status.innerText = "⏹️ Stopped";
  }
};

// ---------------- SAVE TASK (WITH AUDIO SNAPSHOT) ----------------
document.getElementById("btnSave").onclick = () => {

  const text = textBox.value.trim();
  if (!text) return;

  const now = new Date();

  const item = {
    id: Date.now(),
    text,
    audioSnapshot: text, // 🔥 voice text stored
    date: now.toLocaleString("ro-RO"),
    day: now.toLocaleDateString("ro-RO")
  };

  let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  let history = JSON.parse(localStorage.getItem("history") || "[]");

  tasks.unshift(item);
  history.unshift(item);

  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("history", JSON.stringify(history));

  textBox.value = "";
  finalText = "";
  seenWords = new Set();

  render();
};

// ---------------- DELETE ----------------
function deleteTask(id) {
  let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  tasks = tasks.filter(t => t.id !== id);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

// ---------------- SEARCH ----------------
document.getElementById("searchBox").addEventListener("input", (e) => {
  render(e.target.value.toLowerCase());
});

// ---------------- EXPORT PDF ----------------
function exportPDF() {
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  const win = window.open("");

  win.document.write("<h1>TODO Export</h1>");
  tasks.forEach(t => {
    win.document.write(`<p>${t.text} - ${t.date}</p>`);
  });

  win.print();
}

// ---------------- EXPORT CSV (EXCEL) ----------------
function exportCSV() {
  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

  let csv = "Text,Date\n";
  tasks.forEach(t => {
    csv += `"${t.text}","${t.date}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "todo.csv";
  a.click();
}

// ---------------- RENDER ----------------
function render(filter = "") {

  const tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
  const history = JSON.parse(localStorage.getItem("history") || "[]");

  const filtered = tasks.filter(t =>
    t.text.toLowerCase().includes(filter)
  );

  document.getElementById("todoList").innerHTML = filtered.map(t => `
    <div class="item">
      <div>${t.text}</div>
      <small>${t.date}</small>
      <button class="deleteBtn" onclick="deleteTask(${t.id})">Șterge</button>
    </div>
  `).join("");

  document.getElementById("historyList").innerHTML = history.map(h => `
    <div class="item">
      <b>${h.day}</b><br/>
      ${h.text}<br/>
      <small>${h.date}</small>
    </div>
  `).join("");
}