
/* ==========================================
   SPORTS EDGE — GAME CENTRE V2
   Live statistics and intelligent ordering
========================================== */

(() => {
  "use strict";

  const root = document.getElementById("game-details-content");
  if (!root) return;

  const style = document.createElement("style");

  style.textContent = `
    .se-table-wrap {
      max-height: 580px;
      overflow: auto;
    }

    .se-table thead th {
      position: sticky;
      top: 0;
      background: #111827;
      z-index: 3;
    }

    .se-table thead th:first-child {
      left: 0;
      z-index: 5;
    }

    .se-table tbody td:first-child {
      z-index: 2;
    }

    .se-v2-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin: 12px 0;
      font-size: 12px;
      color: #9aa9bd;
    }

    .se-v2-controls button,
    .se-v2-controls select {
      background: #182235;
      color: #e2e8f0;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 8px 12px;
      cursor: pointer;
    }

    .se-v2-controls button:hover {
      border-color: #43a5ff;
    }

    .se-v2-custom {
      padding: 12px;
      background: #182235;
      border-radius: 8px;
      margin-bottom: 10px;
    }

    .se-v2-custom-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px;
    }

    .se-v2-custom-row span {
      flex: 1;
    }

    .se-v2-custom-row button {
      background: #26344b;
      color: white;
      border: 0;
      border-radius: 4px;
      padding: 6px 12px;
      cursor: pointer;
    }

    .se-v2-version {
      color: #64748b;
      font-size: 11px;
      text-align: center;
      padding: 8px;
    }
  `;

  document.head.appendChild(style);

  const orders = {
    hockey: [
      "G", "A", "SOG", "PTS", "TOI", "+/-",
      "S%", "PPTOI", "SHTOI", "ESTOI",
      "EVTOI", "S", "SAT", "SM", "MS",
      "HT", "HIT", "BS", "BLK",
      "TK", "GV", "FW", "FL", "FO%",
      "SHFT", "SHIFTS", "PN", "PIM", "YTDG"
    ],

    goalies: [
      "SV", "SA", "SV%", "GA", "TOI",
      "EVSV", "PPSV", "SHSV", "PIM"
    ],

    passing: [
      "YDS", "TD", "C/ATT", "CMP%",
      "INT", "RTG", "QBR", "AVG",
      "SACKS", "LNG", "EPA"
    ],

    rushing: [
      "YDS", "TD", "CAR", "AVG",
      "LNG", "FUM", "EPA"
    ],

    receiving: [
      "YDS", "REC", "TD", "TGTS",
      "AVG", "LNG", "YAC", "EPA"
    ],

    defense: [
      "TOT", "SOLO", "SACKS", "TFL",
      "INT", "PD", "QB HTS", "FF", "FR"
    ],

    kicking: [
      "FG", "FG%", "LNG", "XP", "PTS"
    ],

    punting: [
      "NO", "YDS", "AVG", "NET",
      "IN 20", "TB", "LNG"
    ],

    returns: [
      "YDS", "TD", "NO", "AVG", "LNG"
    ],

    fumbles: [
      "FUM", "LOST", "REC"
    ]
  };

  const extraDefinitions = {
    BS: "Blocked shots — opposing shot attempts blocked by a skater.",
    HT: "Hits — officially recorded physical checks.",
    TK: "Takeaways — possession gained from an opposing player.",
    GV: "Giveaways — possession lost through a player's action.",
    ESTOI: "Even-strength time on ice.",
    SHFT: "Shifts — separate appearances on the ice.",
    FW: "Faceoffs won.",
    FL: "Faceoffs lost.",
    "FO%": "Percentage of faceoffs won.",
    PN: "Number of penalties assessed.",
    PIM: "Penalty minutes assessed.",
    YTDG: "Season-to-date goals.",
    SA: "Shots against — shots on goal faced by a goaltender.",
    SV: "Saves — opposing shots stopped by the goaltender.",
    GA: "Goals against.",
    "SV%": "Save percentage — saves divided by shots faced.",
    SOG: "Shots on goal — goals and shots stopped by a goaltender. Missed and blocked attempts do not count.",
    S: "Provider-reported shot statistic. Its exact relationship to SOG must be verified.",
    SM: "Provider-reported shot metric. Definition requires verification.",
    PTS: "Hockey points — goals plus assists.",
    "CMP%": "Percentage of attempted passes completed.",
    FF: "Forced fumbles.",
    FR: "Fumble recoveries.",
    FUM: "Fumbles.",
    LOST: "Fumbles lost to the opposing team.",
    YAC: "Yards after catch.",
    FG: "Field goals.",
    "FG%": "Field goal success percentage.",
    XP: "Extra points.",
    TB: "Touchbacks."
  };

  let preferences = {};

  try {
    preferences = JSON.parse(
      localStorage.getItem("sports-edge-v2-layout") || "{}"
    ) || {};
  } catch {
    preferences = {};
  }

  const scrollPositions = new Map();
  const customOpen = new Set();

  let currentGameTitle = "";

  function savePreferences() {
    try {
      localStorage.setItem(
        "sports-edge-v2-layout",
        JSON.stringify(preferences)
      );
    } catch {}
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;

    return node;
  }

  function normalize(value) {
    return String(value || "")
      .replace(/[↓↑ⓘ]/g, "")
      .trim()
      .toUpperCase();
  }

  function getLabel(cell) {
    const heading = cell.querySelector(".se-stat-heading");
    return normalize(heading?.textContent || cell.textContent);
  }

  function getCategory(group, labels) {
    const name = group.toLowerCase();

    if (
      name.includes("goalie") ||
      name.includes("goaltend")
    ) return "goalies";

    if (
      name.includes("forward") ||
      name.includes("skater") ||
      name.includes("defenc") ||
      labels.includes("TOI") ||
      labels.includes("SOG")
    ) return "hockey";

    if (name.includes("passing")) return "passing";
    if (name.includes("rushing")) return "rushing";
    if (name.includes("receiving")) return "receiving";
    if (name.includes("defens")) return "defense";
    if (name.includes("punting")) return "punting";
    if (name.includes("kicking")) return "kicking";
    if (name.includes("return")) return "returns";
    if (name.includes("fumble")) return "fumbles";

    return "other";
  }

  function numberValue(value) {
    const text = String(value || "").trim();

    if (/^\d+:\d+$/.test(text)) {
      const parts = text.split(":").map(Number);
      return parts[0] * 60 + parts[1];
    }

    if (/^[+-]?\d*\.?\d+%?$/.test(text)) {
      return parseFloat(text);
    }

    return NaN;
  }

  function addPoints(table, category) {
    if (category !== "hockey") return;

    const header = table.tHead?.rows[0];
    if (!header) return;

    const labels = [...header.cells].map(getLabel);

    if (labels.includes("PTS")) return;

    const goals = labels.indexOf("G");
    const assists = labels.indexOf("A");

    if (goals < 0 || assists < 0) return;

    const th = make("th");
    const button = make("button", "se-stat-heading", "PTS");

    button.title = "Sort by points";

    th.appendChild(button);
    header.appendChild(th);

    const rows = [...(table.tBodies[0]?.rows || [])];

    rows.forEach(row => {
      const g = numberValue(row.cells[goals]?.textContent);
      const a = numberValue(row.cells[assists]?.textContent);

      const points =
        Number.isFinite(g) && Number.isFinite(a)
          ? g + a
          : "—";

      row.appendChild(make("td", "", points));
    });
  }

  function addDefinitions(header, category) {
    [...header.cells].forEach(cell => {
      const label = getLabel(cell);

      if (label === "PTS" && category !== "hockey") return;

      const definition = extraDefinitions[label];

      if (!definition) return;

      if (cell.querySelector(".se-definition-button")) return;

      const help = make(
        "button",
        "se-definition-button",
        "ⓘ"
      );

      help.title = definition;

      help.onclick = () => {
        const existing = cell.closest(".se-section")
          ?.querySelector(".se-v2-definition");

        if (existing) existing.remove();

        const box = make(
          "div",
          "se-definition se-v2-definition",
          label + " — " + definition
        );

        cell.closest(".se-table-wrap")?.before(box);
      };

      cell.appendChild(help);
    });
  }

  function sortRows(table, label, descending) {
    const header = table.tHead?.rows[0];
    const body = table.tBodies[0];

    if (!header || !body) return;

    const index = [...header.cells]
      .findIndex(cell => getLabel(cell) === label);

    if (index < 0) return;

    const rows = [...body.rows];

    rows.sort((a, b) => {
      const av = numberValue(a.cells[index]?.textContent);
      const bv = numberValue(b.cells[index]?.textContent);

      if (!Number.isFinite(av) && !Number.isFinite(bv)) {
        return 0;
      }

      if (!Number.isFinite(av)) return 1;
      if (!Number.isFinite(bv)) return -1;

      return descending ? bv - av : av - bv;
    });

    rows.forEach(row => body.appendChild(row));

    [...header.cells].forEach(cell => {
      const button = cell.querySelector(".se-stat-heading");

      if (!button) return;

      const key = getLabel(cell);

      button.textContent = key + (
        key === label
          ? descending ? " ↓" : " ↑"
          : ""
      );
    });
  }

  function reorderTable(table, category, settings) {
    const header = table.tHead?.rows[0];

    if (!header) return;

    const cells = [...header.cells];
    const labels = cells.map(getLabel);

    const preferred = [
      ...(settings.order || orders[category] || []),
      ...labels.slice(1)
    ];

    const unique = [...new Set(preferred)];

    const indexes = cells
      .map((cell, index) => index)
      .slice(1)
      .sort((a, b) => {
        return unique.indexOf(labels[a]) -
          unique.indexOf(labels[b]);
      });

    indexes.unshift(0);

    const rows = [...table.rows];

    rows.forEach(row => {
      const original = [...row.cells];

      indexes.forEach(index => {
        if (original[index]) {
          row.appendChild(original[index]);
        }
      });
    });

    const core = new Set(
      (orders[category] || labels.slice(1)).slice(0, 8)
    );

    const newLabels = [...header.cells].map(getLabel);

    rows.forEach(row => {
      [...row.cells].forEach((cell, index) => {
        cell.style.display =
          settings.core &&
          index !== 0 &&
          !core.has(newLabels[index])
            ? "none"
            : "";
      });
    });
  }

  function renderCustomizer(
    panel, table, category, settings, key
  ) {
    panel.replaceChildren();

    const header = table.tHead?.rows[0];
    if (!header) return;

    const labels = [...header.cells]
      .slice(1)
      .map(getLabel);

    labels.forEach((label, index) => {
      const row = make("div", "se-v2-custom-row");
      const name = make("span", "", label);

      const up = make("button", "", "↑");
      const down = make("button", "", "↓");

      up.disabled = index === 0;
      down.disabled = index === labels.length - 1;

      function move(direction) {
        const next = [...labels];
        const target = index + direction;

        if (target < 0 || target >= next.length) return;

        [next[index], next[target]] =
          [next[target], next[index]];

        settings.order = next;

        savePreferences();

        reorderTable(table, category, settings);

        renderCustomizer(
          panel, table, category, settings, key
        );
      }

      up.onclick = () => move(-1);
      down.onclick = () => move(1);

      row.append(name, up, down);
      panel.appendChild(row);
    });
  }

  function enhanceTable(table, index) {
    if (table.dataset.seV2) return;

    const header = table.tHead?.rows[0];

    if (!header || getLabel(header.cells[0]) !== "PLAYER") {
      return;
    }

    table.dataset.seV2 = "true";

    const wrap = table.closest(".se-table-wrap");
    const heading = wrap?.previousElementSibling;

    if (!wrap) return;

    let group = heading?.textContent || "Statistics";

    if (/^forwards$/i.test(group)) {
      heading.textContent = "Forwards";
    }

    if (/^(defenses|defensemen)$/i.test(group)) {
      heading.textContent = "Defencemen";
    }

    if (/^goalies$/i.test(group)) {
      heading.textContent = "Goaltenders";
    }

    const labels = [...header.cells].map(getLabel);

    const category = getCategory(group, labels);

    const key = category === "other"
      ? "other-" + group
      : category;

    const settings = preferences[key] ||= {
      core: false,
      order: null,
      sort: null,
      descending: true
    };

    const teamName = table.closest(".se-section")
      ?.querySelector("h3")?.textContent || "";

    const scrollKey = teamName + "|" + group + "|" + index;

    addPoints(table, category);
    addDefinitions(header, category);

    const controls = make("div", "se-v2-controls");

    const view = make("select");

    const all = make("option", "", "All Statistics");
    all.value = "all";

    const core = make("option", "", "Core Statistics");
    core.value = "core";

    view.append(all, core);
    view.value = settings.core ? "core" : "all";

    const customize = make(
      "button", "", "Customize Columns"
    );

    const reset = make(
      "button", "", "Reset Layout"
    );

    const customPanel = make("div", "se-v2-custom");

    customPanel.hidden = !customOpen.has(scrollKey);

    controls.append(view, customize, reset);

    wrap.before(controls, customPanel);

    view.onchange = () => {
      settings.core = view.value === "core";
      savePreferences();
      reorderTable(table, category, settings);
    };

    customize.onclick = () => {
      customPanel.hidden = !customPanel.hidden;

      if (customPanel.hidden) {
        customOpen.delete(scrollKey);
      } else {
        customOpen.add(scrollKey);

        renderCustomizer(
          customPanel, table, category, settings, key
        );
      }
    };

    reset.onclick = () => {
      settings.order = null;
      settings.core = false;
      settings.sort = null;
      settings.descending = true;

      view.value = "all";

      savePreferences();

      reorderTable(table, category, settings);

      const defaultSort = category === "hockey"
        ? "PTS"
        : orders[category]?.[0];

      if (defaultSort) {
        sortRows(table, defaultSort, true);
      }

      renderCustomizer(
        customPanel, table, category, settings, key
      );
    };

    [...header.cells].forEach(cell => {
      const button = cell.querySelector(".se-stat-heading");

      if (!button) return;

      button.onclick = () => {
        const label = getLabel(cell);

        settings.descending =
          settings.sort === label
            ? !settings.descending
            : true;

        settings.sort = label;

        savePreferences();

        sortRows(table, label, settings.descending);
      };
    });

    reorderTable(table, category, settings);

    const defaultSort = category === "hockey"
      ? "PTS"
      : orders[category]?.[0];

    const sort = settings.sort || defaultSort;

    if (sort) {
      sortRows(
        table,
        sort,
        settings.sort ? settings.descending : true
      );
    }

    wrap.scrollLeft = scrollPositions.get(scrollKey)?.left || 0;
    wrap.scrollTop = scrollPositions.get(scrollKey)?.top || 0;

    wrap.addEventListener("scroll", () => {
      scrollPositions.set(scrollKey, {
        left: wrap.scrollLeft,
        top: wrap.scrollTop
      });
    }, { passive: true });

    if (!customPanel.hidden) {
      renderCustomizer(
        customPanel, table, category, settings, key
      );
    }
  }

  function improveTeamColors() {
    const names = [...root.querySelectorAll(".se-team-name")];

    const boston = names.map(name =>
      /boston bruins/i.test(name.textContent)
    );

    names.forEach((name, index) => {
      if (boston[index]) {
        name.style.borderBottomColor = "#FFB81C";
      }
    });

    root.querySelectorAll(".se-bars").forEach(bars => {
      [...bars.children].forEach((track, index) => {
        const bar = track.querySelector(".se-bar");

        if (bar && boston[index]) {
          bar.style.background = "#FFB81C";
        }
      });
    });

    root.querySelectorAll(".se-stat-values strong")
      .forEach(node => {
        if (
          boston.some(Boolean) &&
          node.textContent.trim() === "BOS"
        ) {
          node.style.color = "#FFB81C";
        }
      });
  }

  function enhanceBreakdown() {
    const names = {
      "GOALS": "G",
      "ASSISTS": "A",
      "SHOTS ON GOAL": "SOG",
      "POINTS": "PTS",
      "TIME ON ICE": "TOI",
      "PLUS/MINUS": "+/-",
      "POWER-PLAY TIME ON ICE": "PPTOI",
      "SHORT-HANDED TIME ON ICE": "SHTOI",
      "EVEN-STRENGTH TIME ON ICE": "EVTOI",
      "YARDS": "YDS",
      "TOUCHDOWNS": "TD",
      "SAVES": "SV",
      "GOALS AGAINST": "GA",
      "SAVE PERCENTAGE": "SV%",
      "TOTAL TACKLES": "TOT",
      "RECEPTIONS": "REC",
      "CARRIES": "CAR"
    };

    root.querySelectorAll(".se-player-grid").forEach(grid => {
      if (grid.dataset.seV2) return;

      grid.dataset.seV2 = "true";

      const cards = [...grid.children];

      const getKey = card => {
        const label = normalize(
          card.querySelector("span")?.textContent
        );

        return names[label] || label;
      };

      const category = getCategory(
        grid.previousElementSibling?.textContent || "",
        cards.map(getKey)
      );

      const priority = orders[category] || [];

      cards.sort((a, b) => {
        const ai = priority.indexOf(getKey(a));
        const bi = priority.indexOf(getKey(b));

        return (ai < 0 ? 999 : ai) -
          (bi < 0 ? 999 : bi);
      });

      cards.forEach(card => grid.appendChild(card));
    });
  }

  function enhance() {
    const title = document.getElementById(
      "game-details-title"
    )?.textContent || "";

    if (title !== currentGameTitle) {
      scrollPositions.clear();
      customOpen.clear();
      currentGameTitle = title;
    }

    root.querySelectorAll(".se-table")
      .forEach(enhanceTable);

    improveTeamColors();
    enhanceBreakdown();

    if (
      root.querySelector(".se-scoreboard") &&
      !root.querySelector(".se-v2-version")
    ) {
      root.appendChild(make(
        "div",
        "se-v2-version",
        "SPORTS EDGE • GAME CENTRE V2"
      ));
    }
  }
  // ==========================================
  // SPORTS EDGE V3 - HOCKEY STATISTICS UPDATE
  // ==========================================

  orders.hockey = [
    "G", "A", "PTS", "SOG", "SM",
    "+/-", "TOI", "ESTOI", "PPTOI",
    "SHTOI", "SHFT", "HT", "BS",
    "TK", "GV", "FW", "FL", "FO%",
    "PN", "PIM", "S%", "SAT"
  ];

  const hockeyNames = {
    "G": "Goals",
    "A": "Assists",
    "PTS": "Points",
    "SOG": "Shots on Goal",
    "SM": "Shots Missed",
    "+/-": "Plus/Minus",
    "TOI": "Time on Ice",
    "ESTOI": "Even-Strength Time on Ice",
    "PPTOI": "Power-Play Time on Ice",
    "SHTOI": "Short-Handed Time on Ice",
    "SHFT": "Shifts",
    "HT": "Hits",
    "BS": "Blocked Shots",
    "TK": "Takeaways",
    "GV": "Giveaways",
    "FW": "Faceoffs Won",
    "FL": "Faceoffs Lost",
    "FO%": "Faceoff Win Percentage",
    "PN": "Penalties",
    "PIM": "Penalty Minutes",
    "S%": "Shooting Percentage",
    "SAT": "Shot Attempts"
  };

  const hockeyDefinitions = {
    G: "Goals scored by the player during this game.",

    A: "Assists credited to players who contributed to a goal.",

    PTS: "Total points. Calculated by adding goals and assists. Example: 1 goal and 2 assists equals 3 points.",

    SOG: "Shots on goal. Includes goals and shots stopped by the opposing goaltender. Shots that miss the net or are blocked do not count. Sports Edge uses the provider's S field when available.",

    SM: "Shots missed. Shot attempts that miss the net, including shots that hit the post or crossbar without entering the net. Blocked attempts are recorded separately.",

    "+/-": "Plus/minus. Measures the difference between qualifying goals scored for and against a player's team while that player is on the ice. Power-play goals generally do not count.",

    TOI: "Total time spent on the ice during the game.",

    ESTOI: "Time spent on the ice while both teams have equal on-ice strength.",

    PPTOI: "Time spent on the ice while the player's team has a power play.",

    SHTOI: "Time spent on the ice while the player's team is short-handed.",

    SHFT: "Number of separate shifts played during the game.",

    HT: "Hits. Officially credited physical checks against opposing players.",

    BS: "Blocked shots. Opposing shot attempts prevented from reaching the net by the player.",

    TK: "Takeaways. Instances where a player is credited with gaining possession from an opponent.",

    GV: "Giveaways. Instances where a player is credited with losing possession to the opposing team.",

    FW: "Number of faceoffs won by the player.",

    FL: "Number of faceoffs lost by the player.",

    "FO%": "Faceoff win percentage. Faceoffs won divided by total faceoffs taken, multiplied by 100.",

    PN: "Number of penalties assessed to the player.",

    PIM: "Total penalty minutes assessed to the player.",

    "S%": "Shooting percentage. Goals divided by shots on goal, multiplied by 100.",

    SAT: "Shot attempts, including shots on goal, missed shots and blocked attempts when supplied by the data provider."
  };

  function hockeyKey(value) {
    const label = normalize(value);

    const aliases = {
      "S": "S",
      "SHOTS": "S",
      "SHOTS ON GOAL": "SOG",
      "SHOTS MISSED": "SM",
      "MISSED SHOTS": "SM",
      "YEAR-TO-DATE GOALS": "YTDG",
      "SEASON-TO-DATE GOALS": "YTDG",
      "EVTOI": "ESTOI",
      "HIT": "HT",
      "BLK": "BS",
      "SHIFTS": "SHFT"
    };

    if (aliases[label]) {
      return aliases[label];
    }

    const match = Object.keys(hockeyNames).find(
      key => normalize(hockeyNames[key]) === label
    );

    return match || label;
  }

  function cleanHockeyValue(value) {
    const text = String(value ?? "").trim();

    if (
      !text ||
      /^(undefined|null|n\/a|na|nan|--|-)$/i.test(text)
    ) {
      return "—";
    }

    return text;
  }

  function isAvailable(value) {
    return cleanHockeyValue(value) !== "—";
  }

  function isHockeySkater(group, labels) {
    const keys = labels.map(hockeyKey);

    if (
      /goalie|goaltend/i.test(group) ||
      keys.includes("SV") ||
      keys.includes("SV%")
    ) {
      return false;
    }

    return (
      keys.includes("TOI") &&
      keys.includes("G") &&
      keys.includes("A")
    ) || /forward|skater|defencemen|defensemen/i.test(group);
  }

  // Preserve existing football category detection.

  const originalGetCategory = getCategory;

  getCategory = function(group, labels) {
    if (isHockeySkater(group, labels)) {
      return "hockey";
    }

    return originalGetCategory(group, labels);
  };

  // Update saved hockey preferences.

  if (preferences.hockey) {
    const settings = preferences.hockey;

    if (Array.isArray(settings.order)) {
      settings.order = [...new Set(
        settings.order
          .map(hockeyKey)
          .map(key => key === "S" ? "SOG" : key)
          .filter(key => key !== "YTDG")
      )];
    }

    if (settings.sort === "S") {
      settings.sort = "SOG";
    }

    if (settings.sort === "YTDG") {
      settings.sort = "PTS";
    }

    savePreferences();
  }

  // Correct hockey table data.

  function correctHockeyTable(table) {
    const header = table.tHead?.rows[0];

    if (!header) return;

    const labels = [...header.cells].map(
      cell => hockeyKey(getLabel(cell))
    );

    const wrap = table.closest(".se-table-wrap");

    const group =
      wrap?.previousElementSibling?.textContent || "";

    if (!isHockeySkater(group, labels)) return;

    const shotsIndex = labels.indexOf("S");
    const sogIndex = labels.indexOf("SOG");
    const seasonIndex = labels.indexOf("YTDG");

    const rows = [...(table.tBodies[0]?.rows || [])];

    // Use S as the source of shots on goal.

    if (shotsIndex >= 0 && sogIndex >= 0) {
      rows.forEach(row => {
        const source = row.cells[shotsIndex];
        const target = row.cells[sogIndex];

        if (!source || !target) return;

        if (isAvailable(source.textContent)) {
          target.textContent =
            cleanHockeyValue(source.textContent);
        }
      });
    }

    // If SOG does not exist, rename S.

    if (shotsIndex >= 0 && sogIndex < 0) {
      const cell = header.cells[shotsIndex];

      const button =
        cell.querySelector(".se-stat-heading");

      if (button) {
        button.textContent = "SOG";
        button.title = "Sort by shots on goal";
      } else {
        cell.textContent = "SOG";
      }
    }

    // Remove duplicate S and season goals.

    const removeIndexes = [];

    if (shotsIndex >= 0 && sogIndex >= 0) {
      removeIndexes.push(shotsIndex);
    }

    if (seasonIndex >= 0) {
      removeIndexes.push(seasonIndex);
    }

    removeIndexes.sort((a, b) => b - a);

    [...table.rows].forEach(row => {
      removeIndexes.forEach(index => {
        if (row.cells[index]) {
          row.deleteCell(index);
        }
      });
    });

    // Normalize hockey column headings.

    [...header.cells].slice(1).forEach(cell => {
      const key = hockeyKey(getLabel(cell));

      const button =
        cell.querySelector(".se-stat-heading");

      if (button && hockeyNames[key]) {
        button.textContent = key;
        button.title = "Sort by " + hockeyNames[key];
      }
    });

    // Keep real zero values.
    // Display missing values as a dash.

    rows.forEach(row => {
      [...row.cells].slice(1).forEach(cell => {
        const value = cleanHockeyValue(cell.textContent);

        if (cell.textContent !== value) {
          cell.textContent = value;
        }
      });
    });
  }

  // Replace hockey statistic definitions.

  const originalAddDefinitions = addDefinitions;

  addDefinitions = function(header, category) {
    originalAddDefinitions(header, category);

    if (category !== "hockey") return;

    [...header.cells].forEach(cell => {
      const key = hockeyKey(getLabel(cell));

      const definition = hockeyDefinitions[key];

      if (!definition) return;

      cell.querySelectorAll(".se-definition-button")
        .forEach(button => button.remove());

      const help = make(
        "button",
        "se-definition-button",
        "ⓘ"
      );

      help.type = "button";
      help.title = definition;

      help.onclick = () => {
        const wrap = cell.closest(".se-table-wrap");

        const section = cell.closest(".se-section");

        section?.querySelectorAll(".se-v2-definition")
          .forEach(node => node.remove());

        const box = make(
          "div",
          "se-definition se-v2-definition",
          hockeyNames[key] + " — " + definition
        );

        wrap?.before(box);
      };

      cell.appendChild(help);
    });
  };

  // Apply corrections before existing table features.

  const originalEnhanceTable = enhanceTable;

  enhanceTable = function(table, index) {
    if (!table.dataset.seV2) {
      correctHockeyTable(table);
    }

    originalEnhanceTable(table, index);
  };

  // Improve individual player breakdowns.

  const originalEnhanceBreakdown = enhanceBreakdown;

  enhanceBreakdown = function() {
    root.querySelectorAll(".se-player-grid")
      .forEach(grid => {

        if (grid.dataset.seV3) return;

        const cards = [...grid.children];

        const keyFor = card => hockeyKey(
          card.querySelector("span")?.textContent
        );

        const group =
          grid.previousElementSibling?.textContent || "";

        if (!isHockeySkater(group, cards.map(keyFor))) {
          return;
        }

        grid.dataset.seV3 = "true";

        const findCard = key =>
          [...grid.children].find(
            card => keyFor(card) === key
          );

        const shots = findCard("S");
        const sog = findCard("SOG");

        if (shots && sog) {
          const source = shots.querySelector("strong");
          const target = sog.querySelector("strong");

          if (
            source &&
            target &&
            isAvailable(source.textContent)
          ) {
            target.textContent =
              cleanHockeyValue(source.textContent);
          }

          shots.remove();

        } else if (shots) {
          const label = shots.querySelector("span");

          if (label) {
            label.textContent = "Shots on Goal";
          }
        }

        // Remove season-to-date goals.

        findCard("YTDG")?.remove();

        // Calculate points.

        const goals = findCard("G")
          ?.querySelector("strong")?.textContent;

        const assists = findCard("A")
          ?.querySelector("strong")?.textContent;

        const g = numberValue(goals);
        const a = numberValue(assists);

        const points =
          Number.isFinite(g) && Number.isFinite(a)
            ? g + a
            : "—";

        let pointsCard = findCard("PTS");

        if (!pointsCard) {
          pointsCard = make("div", "se-player-stat");

          pointsCard.append(
            make("strong", "", points),
            make("span", "", "Points")
          );

          grid.appendChild(pointsCard);
        }

        // Replace abbreviations with full names.

        [...grid.children].forEach(card => {
          const key = keyFor(card);

          const label = card.querySelector("span");
          const value = card.querySelector("strong");

          if (label && hockeyNames[key]) {
            label.textContent = hockeyNames[key];
          }

          if (value) {
            value.textContent =
              cleanHockeyValue(value.textContent);
          }

          if (hockeyDefinitions[key]) {
            card.title = hockeyDefinitions[key];
          }
        });

        // Arrange individual statistics.

        const sorted = [...grid.children].sort((a, b) => {
          const ai = orders.hockey.indexOf(keyFor(a));
          const bi = orders.hockey.indexOf(keyFor(b));

          return (ai < 0 ? 999 : ai) -
                 (bi < 0 ? 999 : bi);
        });

        sorted.forEach(card => grid.appendChild(card));

        // Prevent the older ordering from overriding V3.

        grid.dataset.seV2 = "true";

        // Add a complete hockey statistics legend.

        const legend = make("details", "se-v3-legend");

        legend.style.marginTop = "15px";
        legend.style.padding = "12px";
        legend.style.border = "1px solid #334155";
        legend.style.borderRadius = "8px";

        const summary = make(
          "summary",
          "",
          "Hockey Statistics Definitions"
        );

        summary.style.cursor = "pointer";
        summary.style.color = "#43a5ff";
        summary.style.fontWeight = "bold";

        legend.appendChild(summary);

        orders.hockey.forEach(key => {
          if (!hockeyDefinitions[key]) return;

          const item = make("div");

          item.style.marginTop = "12px";
          item.style.lineHeight = "1.5";

          item.append(
            make("strong", "", hockeyNames[key]),
            make("p", "", hockeyDefinitions[key])
          );

          legend.appendChild(item);
        });

        grid.after(legend);
      });

    originalEnhanceBreakdown();
  };

  // Update the displayed version.

  const originalEnhance = enhance;

  enhance = function() {
    originalEnhance();

    const version = root.querySelector(".se-v2-version");

    if (
      version &&
      version.textContent !==
        "SPORTS EDGE • GAME CENTRE V3"
    ) {
      version.textContent =
        "SPORTS EDGE • GAME CENTRE V3";
    }
  };

  console.log(
    "Sports Edge V3 hockey corrections enabled."
  );
  let scheduled = false;

  const observer = new MutationObserver(() => {
    if (scheduled) return;

    scheduled = true;

    requestAnimationFrame(() => {
      scheduled = false;
      observer.disconnect();

      try {
        enhance();
      } catch (error) {
        console.warn("Sports Edge V2:", error);
      } finally {
        observer.observe(root, {
          childList: true,
          subtree: true
        });
      }
    });
  });

  observer.observe(root, {
    childList: true,
    subtree: true
  });

  enhance();

  console.log(
    "Sports Edge Game Centre V2 loaded successfully."
  );

})();
