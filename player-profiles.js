
/* ==========================================
   SPORTS EDGE — PLAYER PROFILES
   Version 1.0
========================================== */

(() => {
  "use strict";

  const paths = {
    "NHL": "hockey/nhl",
    "NFL": "football/nfl",
    "NCAA Football": "football/college-football",
    "NCAA Men's Hockey": "hockey/mens-college-hockey"
  };

  const tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Awards"
  ];

  let currentPlayer = null;
  let athlete = null;
  let overview = null;
  let activeTab = "Overview";
  let requestVersion = 0;
  let loading = false;
  let previousOverflow = "";

  const css = document.createElement("style");

  css.textContent = `
    #se-player-profile {
      position: fixed;
      inset: 0;
      z-index: 2147483646;
      background: #0b1120;
      color: #f1f5f9;
      overflow-y: auto;
      display: none;
      font-family: inherit;
    }

    .spp-container {
      max-width: 1250px;
      margin: auto;
      padding: 24px;
    }

    .spp-topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: #0b1120;
      padding: 12px 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .spp-brand {
      color: #43a5ff;
      font-weight: 900;
      letter-spacing: 2px;
    }

    .spp-back {
      background: #182235;
      border: 1px solid #334155;
      color: white;
      padding: 12px 18px;
      border-radius: 8px;
      cursor: pointer;
    }

    .spp-hero {
      background: linear-gradient(
        115deg,
        var(--player-color, #23466e),
        #111827 65%
      );
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 30px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      min-height: 180px;
    }

    .spp-name {
      font-size: clamp(26px, 4vw, 44px);
      font-weight: 900;
      margin: 10px 0;
    }

    .spp-subtitle {
      color: #cbd5e1;
      line-height: 1.8;
    }

    .spp-headshot {
      width: 200px;
      max-width: 38%;
      object-fit: contain;
    }

    .spp-league {
      font-size: 12px;
      letter-spacing: 2px;
      font-weight: 800;
      color: #cbd5e1;
    }

    .spp-tabs {
      display: flex;
      overflow-x: auto;
      border-bottom: 1px solid #334155;
      margin: 22px 0;
    }

    .spp-tab {
      flex: 1;
      min-width: 105px;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      color: #94a3b8;
      padding: 16px 12px;
      cursor: pointer;
      font-weight: 700;
      white-space: nowrap;
    }

    .spp-tab.active {
      color: #43a5ff;
      border-bottom-color: #43a5ff;
    }

    .spp-section {
      background: #111827;
      border: 1px solid #26344b;
      border-radius: 12px;
      padding: 20px;
      margin: 16px 0;
    }

    .spp-section h3 {
      margin: 0 0 18px;
    }

    .spp-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
    }

    .spp-stat {
      background: #182235;
      border-radius: 8px;
      padding: 18px;
    }

    .spp-stat-label {
      color: #94a3b8;
      font-size: 12px;
      margin-bottom: 8px;
    }

    .spp-stat-value {
      font-size: 20px;
      font-weight: 800;
      overflow-wrap: anywhere;
    }

    .spp-muted {
      color: #94a3b8;
      font-size: 13px;
      line-height: 1.7;
    }

    .spp-feature {
      padding: 14px 0;
      border-bottom: 1px solid #26344b;
      color: #cbd5e1;
    }

    @media(max-width: 600px) {
      .spp-container {
        padding: 12px;
      }

      .spp-hero {
        padding: 18px;
      }

      .spp-headshot {
        width: 110px;
      }

      .spp-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
  `;

  document.head.appendChild(css);

  const root = document.createElement("div");
  root.id = "se-player-profile";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Player Profile");

  document.body.appendChild(root);

  function el(tag, cls, text) {
    const node = document.createElement(tag);

    if (cls) node.className = cls;

    if (text !== undefined) {
      node.textContent = text;
    }

    return node;
  }

  function section(title) {
    const panel = el("div", "spp-section");
    panel.appendChild(el("h3", "", title));
    return panel;
  }

  function available(value) {
    return value !== undefined &&
      value !== null &&
      value !== "";
  }

  function stat(label, value) {
    const box = el("div", "spp-stat");

    box.append(
      el("div", "spp-stat-label", label),
      el(
        "div",
        "spp-stat-value",
        available(value) ? String(value) : "—"
      )
    );

    return box;
  }

  function safeColor(value) {
    const color = String(value || "")
      .replace("#", "");

    return /^[0-9a-f]{6}$/i.test(color)
      ? "#" + color
      : "#23466e";
  }

  function getAge() {
    if (available(athlete?.age)) {
      return athlete.age;
    }

    if (!athlete?.dateOfBirth) return null;

    const birth = new Date(athlete.dateOfBirth);
    const now = new Date();

    if (Number.isNaN(birth.getTime())) {
      return null;
    }

    let age = now.getFullYear() -
      birth.getFullYear();

    const month = now.getMonth() -
      birth.getMonth();

    if (
      month < 0 ||
      (month === 0 &&
        now.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age;
  }

  function birthDate() {
    if (!athlete?.dateOfBirth) return null;

    const date = new Date(athlete.dateOfBirth);

    return Number.isNaN(date.getTime())
      ? null
      : date.toLocaleDateString(
          "en-US",
          {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"
          }
        );
  }

  function birthPlace() {
    const place = athlete?.birthPlace;

    if (!place) return null;

    return [
      place.city,
      place.state,
      place.country
    ].filter(Boolean).join(", ");
  }

  function renderHero(container) {
    const hero = el("div", "spp-hero");

    hero.style.setProperty(
      "--player-color",
      safeColor(
        athlete?.team?.color ||
        currentPlayer.teamColor
      )
    );

    const info = el("div");

    info.appendChild(
      el("div", "spp-league", currentPlayer.league)
    );

    info.appendChild(
      el(
        "div",
        "spp-name",
        athlete?.displayName ||
        athlete?.fullName ||
        currentPlayer.name
      )
    );

    const jersey = available(athlete?.jersey)
      ? "#" + athlete.jersey
      : "";

    const team =
      athlete?.team?.displayName ||
      currentPlayer.teamName;

    const position =
      athlete?.position?.displayName ||
      athlete?.position?.name ||
      athlete?.position?.abbreviation;

    info.appendChild(
      el(
        "div",
        "spp-subtitle",
        [jersey, team, position]
          .filter(Boolean)
          .join(" • ")
      )
    );

    info.appendChild(
      el(
        "div",
        "spp-subtitle",
        [
          athlete?.displayHeight,
          athlete?.displayWeight,
          available(getAge())
            ? "Age " + getAge()
            : ""
        ].filter(Boolean).join(" • ")
      )
    );

    hero.appendChild(info);

    const headshot =
      athlete?.headshot?.href ||
      currentPlayer.headshot;

    if (headshot) {
      const image = el("img", "spp-headshot");

      image.src = headshot;
      image.alt = currentPlayer.name;

      image.onerror = () => image.remove();

      hero.appendChild(image);
    }

    container.appendChild(hero);
  }

  function renderTabs(container) {
    const navigation = el("div", "spp-tabs");

    tabs.forEach(name => {
      const button = el(
        "button",
        "spp-tab" +
          (activeTab === name ? " active" : ""),
        name
      );

      button.onclick = () => {
        activeTab = name;
        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);
  }

  function renderBiography(container) {
    const panel = section("Player Information");
    const grid = el("div", "spp-grid");

    const draft = athlete?.draft;

    const draftInfo = draft
      ? [
          draft.year,
          available(draft.round)
            ? "Round " + draft.round : "",
          available(draft.selection)
            ? "Pick " + draft.selection : ""
        ].filter(Boolean).join(" • ")
      : null;

    const experience =
      athlete?.experience?.years;

    const details = [
      ["Age", getAge()],
      ["Date of Birth", birthDate()],
      ["Birthplace", birthPlace()],
      ["Height", athlete?.displayHeight],
      ["Weight", athlete?.displayWeight],
      [
        "Position",
        athlete?.position?.displayName ||
        athlete?.position?.name
      ],
      ["Jersey Number", athlete?.jersey],
      [
        "College",
        athlete?.college?.name ||
        athlete?.college?.displayName
      ],
      ["Draft", draftInfo],
      ["Experience (Years)", experience],
      ["Status", athlete?.status?.name]
    ];

    details.forEach(([label, value]) => {
      grid.appendChild(stat(label, value));
    });

    panel.appendChild(grid);
    container.appendChild(panel);
  }

  function renderOverviewStats(container) {
    const groups = overview?.statistics;

    if (!Array.isArray(groups) || !groups.length) {
      const panel = section("Statistics Overview");

      panel.appendChild(
        el(
          "p",
          "spp-muted",
          "Overview statistics are not available " +
          "from the current player feed."
        )
      );

      container.appendChild(panel);
      return;
    }

    groups.forEach(group => {
      if (
        !Array.isArray(group.stats) ||
        !group.stats.length
      ) return;

      const panel = section(
        group.displayName ||
        group.name ||
        "Statistics Overview"
      );

      const grid = el("div", "spp-grid");

      group.stats.forEach(item => {
        const value =
          item.displayValue ?? item.value;

        if (
          typeof value !== "string" &&
          typeof value !== "number"
        ) return;

        grid.appendChild(
          stat(
            item.displayName ||
            item.name ||
            item.abbreviation ||
            "Statistic",
            value
          )
        );
      });

      panel.appendChild(grid);
      container.appendChild(panel);
    });
  }

  const upcomingFeatures = {
    "Season Stats": [
      "Season-by-season statistics",
      "Regular season and postseason",
      "Sport-specific advanced statistics",
      "Season selection and comparisons"
    ],

    "Career Stats": [
      "Complete career totals",
      "Career averages",
      "Historical team information",
      "Career milestones and personal bests"
    ],

    "Game Logs": [
      "Individual historical games",
      "Opponent and game date",
      "Game-by-game player statistics",
      "Last 5, 10 and 20 games"
    ],

    "Splits": [
      "Home versus away",
      "Performance against specific opponents",
      "Regular season versus playoffs",
      "Situational performance"
    ],

    "Trends": [
      "Interactive performance charts",
      "Recent form",
      "Rolling statistical averages",
      "Season and career progression"
    ],

    "Awards": [
      "Career awards and achievements",
      "Championships and individual honours",
      "Historical award winners",
      "Finalists and runner-up comparisons",
      "Award voting results",
      "Candidate season statistics"
    ]
  };

  function renderFutureTab(container) {
    const panel = section(activeTab);

    panel.appendChild(
      el(
        "p",
        "spp-muted",
        "Coming in a future Sports Edge update."
      )
    );

    (upcomingFeatures[activeTab] || [])
      .forEach(feature => {
        panel.appendChild(
          el("div", "spp-feature", feature)
        );
      });

    container.appendChild(panel);
  }

  function render() {
    if (!currentPlayer) return;

    const scroll = root.scrollTop;

    root.replaceChildren();

    const container = el("div", "spp-container");
    const topbar = el("div", "spp-topbar");

    const back = el(
      "button",
      "spp-back",
      "← Back to Game"
    );

    back.onclick = closeProfile;

    topbar.append(
      back,
      el("div", "spp-brand", "SPORTS EDGE")
    );

    container.appendChild(topbar);

    renderHero(container);
    renderTabs(container);

    if (loading) {
      container.appendChild(
        el(
          "p",
          "spp-muted",
          "Loading player information..."
        )
      );
    }

    if (activeTab === "Overview") {
      renderBiography(container);

      if (!loading) {
        renderOverviewStats(container);
      }

      if (!loading && !athlete) {
        container.appendChild(
          el(
            "p",
            "spp-muted",
            "The extended player biography is " +
            "currently unavailable. Game information " +
            "is still accessible."
          )
        );
      }

    } else {
      renderFutureTab(container);
    }

    container.appendChild(
      el(
        "p",
        "spp-muted",
        "Source: ESPN player data. Missing values " +
        "are displayed as — and are not estimated."
      )
    );

    root.appendChild(container);
    root.scrollTop = scroll;
  }

  async function fetchJSON(url) {
    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      12000
    );

    try {
      const response = await fetch(url, {
        signal: controller.signal
      });

      if (!response.ok) return null;

      return await response.json();

    } catch (error) {
      console.warn(
        "Sports Edge player profile:",
        error
      );

      return null;

    } finally {
      clearTimeout(timeout);
    }
  }

  async function loadPlayer(version) {
    const path = paths[currentPlayer.league];
    const id = currentPlayer.id;

    if (!path || !id) {
      loading = false;
      render();
      return;
    }

    const base =
      "https://site.web.api.espn.com" +
      "/apis/common/v3/sports/" +
      path +
      "/athletes/" +
      encodeURIComponent(id);

    const [profileData, overviewData] =
      await Promise.all([
        fetchJSON(base),
        fetchJSON(base + "/overview")
      ]);

    if (version !== requestVersion) return;

    overview = overviewData;

    athlete =
      profileData?.athlete ||
      overviewData?.athlete ||
      (profileData?.displayName
        ? profileData
        : null);

    loading = false;

    render();
  }

  function closeProfile() {
    requestVersion++;

    root.style.display = "none";

    document.body.style.overflow =
      previousOverflow;

    currentPlayer = null;
    athlete = null;
    overview = null;
    loading = false;
  }

  window.openSportsEdgePlayerProfile =
    function(player) {
      requestVersion++;

      if (root.style.display !== "block") {
        previousOverflow =
          document.body.style.overflow;
      }

      currentPlayer = { ...player };
      athlete = null;
      overview = null;
      activeTab = "Overview";
      loading = true;

      root.style.display = "block";
      root.scrollTop = 0;

      document.body.style.overflow = "hidden";

      render();

      loadPlayer(requestVersion);
    };

  document.addEventListener("keydown", event => {
    if (
      event.key === "Escape" &&
      root.style.display === "block"
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeProfile();
    }
  }, true);

  console.log(
    "Sports Edge Player Profiles V1 loaded."
  );

})();
