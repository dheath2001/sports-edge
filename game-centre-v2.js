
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
