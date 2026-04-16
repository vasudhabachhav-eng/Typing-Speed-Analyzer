const quotes = {
  easy: ["Practice daily", "Typing is fun"],
  medium: ["Consistency is the key to success"],
  hard: ["JavaScript enables dynamic web applications"]
};

let time = 60, timer, startTime, started = false;

const quoteEl = document.getElementById("quote");
const inputEl = document.getElementById("input");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const timeEl = document.getElementById("time");

function loadQuote() {
  const level = document.getElementById("difficulty").value;
  const text = quotes[level][0];
  quoteEl.innerHTML = text.split("").map(c => `<span>${c}</span>`).join("");
}

function startTimer() {
  timer = setInterval(() => {
    time--;
    timeEl.innerText = time;
    if (time <= 0) {
      clearInterval(timer);
      finishTest();
    }
  }, 1000);
}

inputEl.addEventListener("input", () => {
  if (!started) {
    startTimer();
    startTime = new Date();
    started = true;
  }

  const spans = quoteEl.querySelectorAll("span");
  const typed = inputEl.value.split("");
  let correct = 0;

  spans.forEach((s, i) => {
    if (typed[i] === s.innerText) {
      s.className = "correct";
      correct++;
    } else if (typed[i] == null) {
      s.className = "";
    } else {
      s.className = "wrong";
    }
  });

  const acc = Math.round((correct / typed.length) * 100) || 0;
  accEl.innerText = acc;

  const elapsed = (new Date() - startTime) / 60000;
  const words = inputEl.value.split(" ").length;
  const wpm = Math.round(words / elapsed) || 0;

  wpmEl.innerText = wpm;
});

function finishTest() {
  inputEl.disabled = true;

  const result = {
    date: new Date().toLocaleString(),
    wpm: wpmEl.innerText,
    acc: accEl.innerText
  };

  const data = JSON.parse(localStorage.getItem("history")) || [];
  data.push(result);
  localStorage.setItem("history", JSON.stringify(data));

  loadHistory();
  loadLeaderboard();
  drawChart();
}

function restartTest() {
  time = 60;
  started = false;
  inputEl.value = "";
  inputEl.disabled = false;
  timeEl.innerText = time;
  wpmEl.innerText = 0;
  accEl.innerText = 0;
  clearInterval(timer);
  loadQuote();
}

function loadHistory() {
  const data = JSON.parse(localStorage.getItem("history")) || [];
  const table = document.getElementById("historyTable");

  table.innerHTML = "<tr><th>Date</th><th>WPM</th><th>Acc</th></tr>";

  data.forEach(d => {
    table.innerHTML += `<tr><td>${d.date}</td><td>${d.wpm}</td><td>${d.acc}%</td></tr>`;
  });
}

function loadLeaderboard() {
  const data = JSON.parse(localStorage.getItem("history")) || [];
  const top = data.sort((a,b)=>b.wpm-a.wpm).slice(0,5);

  const list = document.getElementById("leaderboard");
  list.innerHTML = "";

  top.forEach(d=>{
    list.innerHTML += `<li>${d.wpm} WPM (${d.acc}%)</li>`;
  });
}

function drawChart() {
  const data = JSON.parse(localStorage.getItem("history")) || [];
  const ctx = document.getElementById("chart");

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d=>d.date),
      datasets: [{
        label: 'WPM',
        data: data.map(d=>d.wpm)
      }]
    }
  });
}

function clearHistory(){
  localStorage.clear();
  loadHistory();
  loadLeaderboard();
}

function toggleTheme(){
  document.body.classList.toggle("light");
}

loadQuote();
loadHistory();
loadLeaderboard();