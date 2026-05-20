let currentShortCode = "";

async function shortenURL() {
  const url = document.getElementById("urlInput").value.trim();
  const customCode = document.getElementById("customCode").value.trim();

  if (!url) return alert("Please enter a URL");

  // Show loader
  document.getElementById("btnText").style.display = "none";
  document.getElementById("btnLoader").style.display = "inline";

  try {
    const res = await fetch("/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ original_url: url, custom_code: customCode || null })
    });

    const data = await res.json();
    currentShortCode = data.short_code;

    const resultDiv = document.getElementById("result");
    const linkEl = document.getElementById("shortLink");
    linkEl.href = data.short_url;
    linkEl.textContent = data.short_url;
    resultDiv.style.display = "block";
  } catch (e) {
    alert("Something went wrong. Please try again.");
  }

  // Hide loader
  document.getElementById("btnText").style.display = "inline";
  document.getElementById("btnLoader").style.display = "none";
}

function copyLink() {
  const link = document.getElementById("shortLink").textContent;
  navigator.clipboard.writeText(link);
  const btn = event.currentTarget;
  btn.innerHTML = '<i class="bi bi-check-lg"></i>';
  setTimeout(() => btn.innerHTML = '<i class="bi bi-clipboard"></i>', 2000);
}

function viewAnalytics() {
  window.location.href = `/dashboard?code=${currentShortCode}`;
}

async function loadDashboard() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");

  try {
    const res = await fetch("/links/all");
    const links = await res.json();

    // Summary
    const totalClicks = links.reduce((sum, l) => sum + l.total_clicks, 0);
    const top = links.reduce((a, b) => a.total_clicks > b.total_clicks ? a : b, links[0]);

    document.getElementById("totalLinks").textContent = links.length;
    document.getElementById("totalClicks").textContent = totalClicks;
    document.getElementById("topLink").textContent = top ? `/${top.short_code}` : "—";

    // Links list
    const listDiv = document.getElementById("linksList");
    if (links.length === 0) {
      listDiv.innerHTML = `<div class="glass-card" style="text-align:center;color:var(--muted);padding:2rem;">No links yet. <a href="/" style="color:var(--purple)">Create one!</a></div>`;
    } else {
      listDiv.innerHTML = links.map((l, i) => `
        <div class="link-card" style="animation-delay:${i * 0.07}s">
          <div>
            <a class="link-code" href="/${l.short_code}" target="_blank">/${l.short_code}</a>
            <div class="link-orig">${l.original_url.length > 60 ? l.original_url.substring(0, 60) + '...' : l.original_url}</div>
          </div>
          <div class="link-meta">
            <span class="clicks-badge"><i class="bi bi-cursor-fill"></i> ${l.total_clicks} clicks</span>
            <button class="analytics-btn" onclick="showAnalytics('${l.short_code}')">
              <i class="bi bi-bar-chart"></i> Analytics
            </button>
          </div>
        </div>
      `).join("");
    }

    if (code) showAnalytics(code);
  } catch (e) {
    console.error("Dashboard load error:", e);
  }
}

let dailyChartInstance, deviceChartInstance, browserChartInstance;

async function showAnalytics(code) {
  const res = await fetch(`/analytics/${code}`);
  const data = await res.json();

  const panel = document.getElementById("analyticsPanel");
  panel.style.display = "block";
  panel.scrollIntoView({ behavior: "smooth", block: "start" });

  document.getElementById("analyticsTitle").textContent = `/${code}`;
  document.getElementById("analyticsUrl").textContent = data.original_url;
  document.getElementById("totalClicksBadge").textContent = `${data.total_clicks} clicks`;

  if (dailyChartInstance) dailyChartInstance.destroy();
  if (deviceChartInstance) deviceChartInstance.destroy();
  if (browserChartInstance) browserChartInstance.destroy();

  const chartDefaults = {
    plugins: { legend: { labels: { color: "#888", font: { size: 11 } } } },
    scales: {}
  };

  dailyChartInstance = new Chart(document.getElementById("dailyChart"), {
    type: "line",
    data: {
      labels: Object.keys(data.daily_clicks),
      datasets: [{
        label: "Clicks",
        data: Object.values(data.daily_clicks),
        borderColor: "#7c6af7",
        backgroundColor: "rgba(124,106,247,0.1)",
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#7c6af7",
        pointRadius: 4
      }]
    },
    options: {
      ...chartDefaults,
      scales: {
        x: { ticks: { color: "#555" }, grid: { color: "rgba(255,255,255,0.04)" } },
        y: { ticks: { color: "#555" }, grid: { color: "rgba(255,255,255,0.04)" } }
      }
    }
  });

  deviceChartInstance = new Chart(document.getElementById("deviceChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(data.devices),
      datasets: [{ data: Object.values(data.devices), backgroundColor: ["#7c6af7", "#f76af7", "#6af7d4"], borderWidth: 0 }]
    },
    options: { ...chartDefaults, cutout: "65%" }
  });

  browserChartInstance = new Chart(document.getElementById("browserChart"), {
    type: "bar",
    data: {
      labels: Object.keys(data.browsers),
      datasets: [{ label: "Browsers", data: Object.values(data.browsers), backgroundColor: "rgba(124,106,247,0.7)", borderRadius: 6 }]
    },
    options: {
      ...chartDefaults,
      scales: {
        x: { ticks: { color: "#555" }, grid: { color: "rgba(255,255,255,0.04)" } },
        y: { ticks: { color: "#555" }, grid: { color: "rgba(255,255,255,0.04)" } }
      }
    }
  });
}