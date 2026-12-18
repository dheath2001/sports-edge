// ========================================
// SPORTS EDGE - DATE NAVIGATOR V1
// ========================================

(function () {
  "use strict";

  function localDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function parseDate(value) {
    return new Date(value + "T12:00:00");
  }

  let selectedDate = localDate();
  let requestNumber = 0;
  let loadingDate = null;
  let notificationDate = null;
  let followToday = true;

  // ========================================
  // DATE NAVIGATOR STYLING
  // ========================================

  const style = document.createElement("style");

  style.textContent = `
    #date-navigator {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      margin: 18px 0;
    }

    .se-date-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 15px;
    }

    .se-date-title {
      font-size: 19px;
      font-weight: 700;
      text-align: center;
    }

    .se-date-arrow {
      background: var(--panel2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 18px;
      cursor: pointer;
      font-size: 20px;
    }

    .se-date-week {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 8px;
    }

    .se-date-day {
      background: var(--panel2);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 12px 4px;
      cursor: pointer;
      text-align: center;
    }

    .se-date-day:hover {
      border-color: var(--accent);
    }

    .se-date-day.active {
      background: var(--accent);
      color: #06111e;
      border-color: var(--accent);
    }

    .se-date-day.today:not(.active) {
      border-color: var(--accent);
    }

    .se-day-name {
      display: block;
      font-size: 12px;
      margin-bottom: 6px;
    }

    .se-day-number {
      display: block;
      font-size: 21px;
      font-weight: bold;
    }

    .se-date-bottom {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 15px;
    }

    #se-date-picker {
      flex: 0 1 auto;
      color-scheme: dark;
    }

    #se-date-mode {
      font-size: 12px;
      margin-left: auto;
      color: var(--muted);
    }

    @media(max-width: 600px) {
      #date-navigator {
        padding: 12px;
      }

      .se-date-week {
        gap: 4px;
      }

      .se-date-title {
        font-size: 15px;
      }

      .se-day-number {
        font-size: 17px;
      }

      #se-date-mode {
        width: 100%;
        margin-left: 0;
      }
    }
  `;

  document.head.appendChild(style);

  // ========================================
  // CREATE DATE NAVIGATOR
  // ========================================

  const home = document.getElementById("home-page");
  const heading = home.querySelector("h1");

  const navigator = document.createElement("div");

  navigator.id = "date-navigator";

  navigator.innerHTML = `
    <div class="se-date-top">

      <button
        type="button"
        class="se-date-arrow"
        id="se-previous-day"
        aria-label="Previous day">
        &#8249;
      </button>

      <div
        class="se-date-title"
        id="se-date-title">
      </div>

      <button
        type="button"
        class="se-date-arrow"
        id="se-next-day"
        aria-label="Next day">
        &#8250;
      </button>

    </div>

    <div
      class="se-date-week"
      id="se-date-week">
    </div>

    <div class="se-date-bottom">

      <button
        type="button"
        class="action-button"
        id="se-today">
        Today
      </button>

      <input
        type="date"
        id="se-date-picker"
        aria-label="Select game date">

      <button
        type="button"
        class="action-button"
        id="se-refresh-date">
        Refresh
      </button>

      <span id="se-date-mode"></span>

    </div>
  `;

  home.querySelector(".panel").before(navigator);

  const picker = document.getElementById("se-date-picker");
  const title = document.getElementById("se-date-title");
  const week = document.getElementById("se-date-week");
  const mode = document.getElementById("se-date-mode");

  // ========================================
  // RENDER DATE CONTROLS
  // ========================================

  function renderDates() {
    const date = parseDate(selectedDate);
    const today = localDate();

    title.textContent = date.toLocaleDateString(
      undefined,
      {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      }
    );

    picker.value = selectedDate;

    if (selectedDate === today) {
      heading.textContent = "Today's Games";
      mode.textContent = "Live updates enabled";
      mode.style.color = "var(--green)";
    } else if (selectedDate < today) {
      heading.textContent = "Previous Games";
      mode.textContent = "Historical scores";
      mode.style.color = "var(--muted)";
    } else {
      heading.textContent = "Upcoming Games";
      mode.textContent = "Upcoming schedule";
      mode.style.color = "var(--muted)";
    }

    week.replaceChildren();

    for (let offset = -3; offset <= 3; offset++) {
      const day = parseDate(selectedDate);

      day.setDate(day.getDate() + offset);

      const value = localDate(day);

      const button = document.createElement("button");

      button.type = "button";
      button.className = "se-date-day";

      if (value === selectedDate) {
        button.classList.add("active");
      }

      if (value === today) {
        button.classList.add("today");
      }

      button.setAttribute(
        "aria-pressed",
        String(value === selectedDate)
      );

      const name = document.createElement("span");

      name.className = "se-day-name";

      name.textContent = day.toLocaleDateString(
        undefined,
        { weekday: "short" }
      );

      const number = document.createElement("span");

      number.className = "se-day-number";
      number.textContent = day.getDate();

      button.append(name, number);

      button.addEventListener("click", () => {
        changeDate(value);
      });

      week.appendChild(button);
    }
  }

  // ========================================
  // LOAD SCORES FOR SELECTED DATE
  // ========================================

  async function loadDateFeed(id, date) {
    const url = new URL(feedUrls[id]);

    url.searchParams.set(
      "dates",
      date.replace(/-/g, "")
    );

    url.searchParams.set("limit", "1000");

    const response = await fetch(url.toString(), {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("Scoreboard unavailable");
    }

    const json = await response.json();

    return (json.events || [])
      .map(event => parseGame(event, feedMap[id]))
      .filter(Boolean)
      .filter(game => {
        const start = new Date(game.date);

        return (
          !Number.isNaN(start.getTime()) &&
          localDate(start) === date
        );
      });
  }

  // ========================================
  // REFRESH SCOREBOARD
  // ========================================

  async function refreshSelectedDate() {
    const date = selectedDate;

    if (loadingDate === date) return;

    const request = ++requestNumber;

    loadingDate = date;

    const status = document.getElementById("score-status");

    status.textContent = "Loading games...";

    try {
      const ids = Object.keys(feedUrls);

      const results = await Promise.allSettled(
        ids.map(id => loadDateFeed(id, date))
      );

      // Ignore outdated requests if the user
      // has already selected another date.

      if (request !== requestNumber) return;

      let updated = [];
      let successful = 0;

      results.forEach(result => {
        if (result.status === "fulfilled") {
          successful++;
          updated.push(...result.value);
        }
      });

      const unique = new Map();

      updated.forEach(game => {
        unique.set(game.league + ":" + game.id, game);
      });

      games = [...unique.values()];

      // Only send score notifications for today.

      if (date === localDate()) {
        if (notificationDate !== date) {
          previousScores = {};
          notificationDate = date;
        }

        try {
          checkFavoriteScoreChanges();
        } catch (error) {
          console.warn("Notification unavailable", error);
        }
      }

      renderHomeGames();

      if (successful === 0) {
        status.textContent =
          "Score feeds unavailable. Please try Refresh.";

        document.getElementById("home-games")
          .textContent =
          "Games could not be retrieved for this date.";

      } else {
        status.textContent =
          successful + " of " + ids.length + " league feeds available" +
          " • " + games.length + " games" +
          " • Updated " +
          new Date().toLocaleTimeString();
      }

    } catch (error) {
      if (request !== requestNumber) return;

      status.textContent =
        "Unable to load games. Please try Refresh.";

      console.warn("Date Navigator:", error);

    } finally {
      if (request === requestNumber) {
        loadingDate = null;
      }
    }
  }

  // ========================================
  // CHANGE SELECTED DATE
  // ========================================

  function changeDate(value) {
    if (!value) return;

    if (Number.isNaN(parseDate(value).getTime())) {
      return;
    }

    if (value === selectedDate) {
      followToday = value === localDate();
      return;
    }

    selectedDate = value;
    followToday = value === localDate();

    requestNumber++;
    loadingDate = null;
    notificationDate = null;

    games = [];

    document.getElementById("home-games")
      .replaceChildren();

    renderDates();
    refreshSelectedDate();
  }

  function moveDate(amount) {
    const date = parseDate(selectedDate);

    date.setDate(date.getDate() + amount);

    changeDate(localDate(date));
  }

  // ========================================
  // BUTTON CONTROLS
  // ========================================

  document.getElementById("se-previous-day")
    .addEventListener("click", () => moveDate(-1));

  document.getElementById("se-next-day")
    .addEventListener("click", () => moveDate(1));

  document.getElementById("se-today")
    .addEventListener("click", () => {
      changeDate(localDate());
    });

  document.getElementById("se-refresh-date")
    .addEventListener("click", refreshSelectedDate);

  picker.addEventListener("change", () => {
    changeDate(picker.value);
  });

  // ========================================
  // AUTOMATIC LIVE UPDATES
  // ========================================

  setInterval(() => {
    if (followToday && selectedDate !== localDate()) {
      changeDate(localDate());
      return;
    }

    if (selectedDate === localDate()) {
      refreshSelectedDate();
    }
  }, 30000);

  // ========================================
  // INITIALIZE
  // ========================================

  renderDates();
  refreshSelectedDate();

  console.log(
    "Sports Edge Date Navigator V1 loaded successfully."
  );

})();
