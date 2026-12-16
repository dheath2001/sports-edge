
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

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V2
     Extended biography and career data
  ========================================== */

  let extendedStats = null;
  let extendedLogs = null;
  let nhlPlayer = null;
  let nhlLogs = null;
  let profileSeason = "";
  let profileGameType = 2;

  const originalLoadPlayer = loadPlayer;
  const originalBiography = renderBiography;
  const originalHero = renderHero;
  const originalOverview = renderOverviewStats;
  const originalFutureTab = renderFutureTab;
  const originalOpenProfile =
    window.openSportsEdgePlayerProfile;

  function localText(value) {
    if (typeof value === "string") return value;
    return value?.default || "";
  }

  function normalizeName(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function seasonName(value) {
    const text = String(value || "");

    if (/^\d{8}$/.test(text)) {
      return text.slice(0, 4) +
        "–" + text.slice(6);
    }

    return text || "—";
  }

  function seasonNow() {
    const now = new Date();

    const year = now.getMonth() >= 6
      ? now.getFullYear()
      : now.getFullYear() - 1;

    return String(year) + String(year + 1);
  }

  function note(parent, message) {
    parent.appendChild(
      el("p", "spp-muted", message)
    );
  }

  const extraCSS = document.createElement("style");

  extraCSS.textContent = `
    .spp-table-wrap {
      overflow-x: auto;
      margin-top: 15px;
    }

    .spp-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      white-space: nowrap;
    }

    .spp-table th,
    .spp-table td {
      padding: 13px 12px;
      border-bottom: 1px solid #26344b;
      text-align: right;
    }

    .spp-table th {
      color: #94a3b8;
      background: #182235;
    }

    .spp-table th:first-child,
    .spp-table td:first-child {
      text-align: left;
    }

    .spp-table tbody tr:hover {
      background: #182235;
    }

    .spp-team-logo {
      width: 65px;
      height: 65px;
      object-fit: contain;
      margin-bottom: 8px;
    }

    .spp-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 18px;
    }

    .spp-controls select {
      background: #182235;
      color: white;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 10px;
    }

    .spp-stat-value {
      font-variant-numeric: tabular-nums;
    }

    .spp-award {
      border-bottom: 1px solid #26344b;
      padding: 14px 0;
    }
  `;

  document.head.appendChild(extraCSS);

  function makeTable(parent, headers, rows) {
    const wrap = el("div", "spp-table-wrap");
    const table = el("table", "spp-table");
    const thead = el("thead");
    const tbody = el("tbody");
    const heading = el("tr");

    headers.forEach(label => {
      heading.appendChild(el("th", "", label));
    });

    thead.appendChild(heading);

    rows.forEach(values => {
      const row = el("tr");

      values.forEach(value => {
        row.appendChild(
          el(
            "td",
            "",
            available(value) ? String(value) : "—"
          )
        );
      });

      tbody.appendChild(row);
    });

    table.append(thead, tbody);
    wrap.appendChild(table);
    parent.appendChild(wrap);
  }

  function statGrid(parent, values) {
    const grid = el("div", "spp-grid");

    values.forEach(([label, value]) => {
      grid.appendChild(stat(label, value));
    });

    parent.appendChild(grid);
  }

  function mergeAvailable(target, source) {
    const result = { ...(target || {}) };

    Object.entries(source || {}).forEach(
      ([key, value]) => {
        if (
          available(value) &&
          !available(result[key])
        ) {
          result[key] = value;
        }
      }
    );

    return result;
  }

  async function loadCoreAthlete(player) {
    const path = paths[player.league];

    if (!path || !player.id) return null;

    const url =
      "https://sports.core.api.espn.com" +
      "/v2/sports/" +
      path.replace("/", "/leagues/") +
      "/athletes/" +
      encodeURIComponent(player.id) +
      "?lang=en&region=us";

    return fetchJSON(url);
  }

  async function findNHLPlayer(player) {
    if (player.league !== "NHL") return null;

    const url =
      "https://search.d3.nhle.com/api/v1/" +
      "search/player?culture=en-us&limit=20&q=" +
      encodeURIComponent(player.name);

    const results = await fetchJSON(url);

    if (!Array.isArray(results)) return null;

    const matches = results.filter(item =>
      normalizeName(item.name) ===
      normalizeName(player.name)
    );

    if (matches.length !== 1) return null;

    const id = matches[0].playerId;

    if (!id) return null;

    const data = await fetchJSON(
      "https://api-web.nhle.com/v1/player/" +
      encodeURIComponent(id) +
      "/landing"
    );

    if (!data) return null;

    const fullName = [
      localText(data.firstName),
      localText(data.lastName)
    ].join(" ");

    if (
      normalizeName(fullName) !==
      normalizeName(player.name)
    ) return null;

    return data;
  }

  function mergeNHLBiography(data) {
    if (!data) return;

    athlete = { ...(athlete || {}) };

    athlete.dateOfBirth =
      data.birthDate || athlete.dateOfBirth;

    athlete.birthPlace = mergeAvailable(
      athlete.birthPlace,
      {
        city: localText(data.birthCity),
        state: localText(data.birthStateProvince),
        country: data.birthCountry
      }
    );

    if (data.draftDetails) {
      athlete.draft = mergeAvailable(
        athlete.draft,
        {
          year: data.draftDetails.year,
          round: data.draftDetails.round,
          selection: data.draftDetails.overallPick
        }
      );
    }

    if (!athlete.headshot && data.headshot) {
      athlete.headshot = {
        href: data.headshot
      };
    }

    if (
      !athlete.displayHeight &&
      data.heightInInches
    ) {
      athlete.displayHeight =
        Math.floor(data.heightInInches / 12) +
        "' " +
        (data.heightInInches % 12) +
        '"';
    }

    if (
      !athlete.displayWeight &&
      data.weightInPounds
    ) {
      athlete.displayWeight =
        data.weightInPounds + " lbs";
    }
  }

  window.openSportsEdgePlayerProfile =
    function(player) {
      extendedStats = null;
      extendedLogs = null;
      nhlPlayer = null;
      nhlLogs = null;
      profileSeason = "";
      profileGameType = 2;

      originalOpenProfile(player);
    };

  loadPlayer = async function(version) {
    const player = { ...currentPlayer };
    const path = paths[player.league];

    if (!path || !player.id) {
      return originalLoadPlayer(version);
    }

    const base =
      "https://site.web.api.espn.com" +
      "/apis/common/v3/sports/" +
      path +
      "/athletes/" +
      encodeURIComponent(player.id);

    const extraRequest = Promise.all([
      loadCoreAthlete(player),
      fetchJSON(base + "/stats"),
      fetchJSON(base + "/gamelog"),
      findNHLPlayer(player)
    ]);

    await originalLoadPlayer(version);

    const [core, stats, logs, nhl] =
      await extraRequest;

    if (
      version !== requestVersion ||
      !currentPlayer
    ) return;

    athlete = mergeAvailable(
      athlete,
      core?.athlete || core
    );

    extendedStats = stats;
    extendedLogs = logs;
    nhlPlayer = nhl;

    mergeNHLBiography(nhlPlayer);

    if (nhlPlayer?.playerId) {
      const seasons = (
        nhlPlayer.seasonTotals || []
      ).filter(item =>
        item.leagueAbbrev === "NHL" &&
        item.gameTypeId === 2
      );

      profileSeason = String(
        nhlPlayer.featuredStats?.season ||
        seasons[seasons.length - 1]?.season ||
        seasonNow()
      );

      render();

      nhlLogs = await fetchJSON(
        "https://api-web.nhle.com/v1/player/" +
        nhlPlayer.playerId +
        "/game-log/" +
        profileSeason +
        "/2"
      );

      if (
        version !== requestVersion ||
        !currentPlayer
      ) return;
    }

    render();

    console.log(
      "Sports Edge V2 data sources:",
      {
        biography: Boolean(athlete),
        espnStats: Boolean(extendedStats),
        espnLogs: Boolean(extendedLogs),
        nhlProfile: Boolean(nhlPlayer),
        nhlLogs: Boolean(nhlLogs)
      }
    );
  };

  renderHero = function(container) {
    originalHero(container);

    const hero = container.querySelector(
      ".spp-hero"
    );

    const info = hero?.firstElementChild;

    const logo =
      nhlPlayer?.teamLogo ||
      athlete?.team?.logos?.[0]?.href ||
      athlete?.team?.logo;

    if (
      info &&
      typeof logo === "string"
    ) {
      const image = el(
        "img",
        "spp-team-logo"
      );

      image.src = logo;
      image.alt = "Team logo";
      image.onerror = () => image.remove();

      info.prepend(image);
    }
  };

  renderBiography = function(container) {
    originalBiography(container);

    if (!nhlPlayer) return;

    const panel = section(
      "Additional Hockey Information"
    );

    const hand =
      nhlPlayer.shootsCatches === "L"
        ? "Left"
        : nhlPlayer.shootsCatches === "R"
          ? "Right"
          : null;

    statGrid(panel, [
      [
        nhlPlayer.position === "G"
          ? "Catches"
          : "Shoots",
        hand
      ],
      [
        "Drafted By",
        nhlPlayer.draftDetails?.teamAbbrev
      ],
      [
        "Draft Year",
        nhlPlayer.draftDetails?.year
      ],
      [
        "Overall Draft Pick",
        nhlPlayer.draftDetails?.overallPick
      ],
      [
        "Birth Country",
        nhlPlayer.birthCountry
      ]
    ]);

    note(panel, "Source: NHL player data.");

    container.appendChild(panel);
  };

  function hockeyValues(data) {
    if (!data) return [];

    if (nhlPlayer?.position === "G") {
      return [
        ["Games Played", data.gamesPlayed],
        ["Wins", data.wins],
        ["Losses", data.losses],
        ["Overtime Losses", data.otLosses],
        ["Shutouts", data.shutouts],
        ["Goals Against Average", data.goalsAgainstAvg],
        ["Save Percentage", data.savePctg],
        ["Saves", data.saves]
      ];
    }

    return [
      ["Games Played", data.gamesPlayed],
      ["Goals", data.goals],
      ["Assists", data.assists],
      ["Points", data.points],
      ["Plus/Minus", data.plusMinus],
      ["Shots on Goal", data.shots],
      ["Shooting Percentage", data.shootingPctg],
      ["Power-Play Goals", data.powerPlayGoals],
      ["Power-Play Points", data.powerPlayPoints],
      ["Short-Handed Goals", data.shorthandedGoals],
      ["Game-Winning Goals", data.gameWinningGoals],
      ["Penalty Minutes", data.pim],
      ["Average Time on Ice", data.avgToi],
      [
        "Points Per Game",
        data.gamesPlayed > 0 &&
        available(data.points)
          ? (data.points / data.gamesPlayed)
              .toFixed(2)
          : null
      ]
    ];
  }

  function hockeySummary(parent, title, data) {
    if (!data) return false;

    const panel = section(title);

    statGrid(panel, hockeyValues(data));

    note(panel, "Source: NHL player data.");

    parent.appendChild(panel);

    return true;
  }

  function espnStatGroups(data) {
    const groups = data?.categories ||
      data?.statistics?.categories ||
      data?.statistics;

    return Array.isArray(groups)
      ? groups
      : [];
  }

  function renderESPNOverview(container) {
    const groups = espnStatGroups(overview);

    let shown = false;

    groups.forEach(group => {
      const items = Array.isArray(group.stats)
        ? group.stats
        : [];

      const values = items
        .filter(item =>
          item &&
          typeof item === "object" &&
          !Array.isArray(item) &&
          available(
            item.displayValue ?? item.value
          )
        )
        .map(item => [
          item.displayName ||
          item.name ||
          item.abbreviation ||
          "Statistic",
          item.displayValue ?? item.value
        ])
        .filter(([, value]) =>
          typeof value === "string" ||
          typeof value === "number"
        );

      if (!values.length) return;

      const panel = section(
        group.displayName ||
        group.name ||
        "Statistics Overview"
      );

      statGrid(panel, values);
      container.appendChild(panel);

      shown = true;
    });

    return shown;
  }

  renderOverviewStats = function(container) {
    if (nhlPlayer) {
      const featured =
        nhlPlayer.featuredStats;

      const season =
        featured?.regularSeason?.subSeason;

      const career =
        nhlPlayer.careerTotals?.regularSeason ||
        featured?.regularSeason?.career;

      const seasonShown = hockeySummary(
        container,
        "NHL Season Statistics — " +
          seasonName(featured?.season),
        season
      );

      const careerShown = hockeySummary(
        container,
        "NHL Career Totals",
        career
      );

      if (!seasonShown && !careerShown) {
        originalOverview(container);
      }

      renderNHLRecentGames(container, 5);

    } else if (!renderESPNOverview(container)) {
      originalOverview(container);
    }
  };

  function hockeySeasonRows(container, career) {
    const panel = section(
      career
        ? "Career History — All Available Leagues"
        : "Season-by-Season Statistics"
    );

    let rows = [
      ...(nhlPlayer?.seasonTotals || [])
    ];

    rows = rows.filter(item =>
      item.gameTypeId === profileGameType
    );

    if (!career) {
      rows = rows.filter(item =>
        item.leagueAbbrev === "NHL"
      );
    }

    rows.sort((a, b) =>
      Number(b.season) - Number(a.season)
    );

    const controls = el("div", "spp-controls");
    const selector = el("select");

    [
      [2, "Regular Season"],
      [3, "Playoffs"]
    ].forEach(([value, label]) => {
      const option = el("option", "", label);

      option.value = String(value);
      selector.appendChild(option);
    });

    selector.value = String(profileGameType);

    selector.onchange = () => {
      profileGameType = Number(selector.value);
      render();
    };

    controls.appendChild(selector);
    panel.appendChild(controls);

    if (!rows.length) {
      note(
        panel,
        "No statistics available for this selection."
      );

      container.appendChild(panel);
      return;
    }

    if (nhlPlayer.position === "G") {
      makeTable(
        panel,
        [
          "Season", "Team", "League",
          "GP", "W", "L", "OTL",
          "SO", "GAA", "SV%"
        ],
        rows.map(item => [
          seasonName(item.season),
          localText(item.teamName),
          item.leagueAbbrev,
          item.gamesPlayed,
          item.wins,
          item.losses,
          item.otLosses,
          item.shutouts,
          item.goalsAgainstAvg,
          item.savePctg
        ])
      );

    } else {
      makeTable(
        panel,
        [
          "Season", "Team", "League",
          "GP", "G", "A", "PTS",
          "+/-", "PIM", "SOG", "PPG",
          "AVG TOI"
        ],
        rows.map(item => [
          seasonName(item.season),
          localText(item.teamName),
          item.leagueAbbrev,
          item.gamesPlayed,
          item.goals,
          item.assists,
          item.points,
          item.plusMinus,
          item.pim,
          item.shots,
          item.powerPlayGoals,
          item.avgToi
        ])
      );
    }

    note(
      panel,
      "Source: NHL historical player data. " +
      "Coverage of junior and international " +
      "leagues varies by player."
    );

    container.appendChild(panel);
  }

  function renderESPNCareer(container) {
    const groups = espnStatGroups(extendedStats);

    let shown = false;

    groups.forEach(group => {
      const labels = group.labels ||
        group.names ||
        group.headers ||
        [];

      const seasons = group.statistics ||
        group.seasons ||
        [];

      if (
        !Array.isArray(labels) ||
        !labels.length ||
        !Array.isArray(seasons)
      ) return;

      const rows = seasons
        .filter(item =>
          Array.isArray(item.stats) &&
          item.stats.length === labels.length &&
          item.stats.every(value =>
            value === null ||
            typeof value === "string" ||
            typeof value === "number"
          )
        )
        .map(item => [
          item.season?.displayName ||
          item.season?.year ||
          item.year ||
          "—",
          item.team?.displayName ||
          item.team?.abbreviation ||
          "—",
          ...item.stats
        ]);

      if (!rows.length) return;

      const panel = section(
        group.displayName ||
        group.name ||
        "Historical Statistics"
      );

      makeTable(
        panel,
        ["Season", "Team", ...labels],
        rows
      );

      const totals = group.totals;

      if (
        Array.isArray(totals) &&
        totals.length === labels.length &&
        totals.every(value =>
          value === null ||
          typeof value === "number" ||
          typeof value === "string"
        )
      ) {
        const totalPanel = section(
          "Career Totals"
        );

        statGrid(
          totalPanel,
          labels.map((label, i) => [
            label,
            totals[i]
          ])
        );

        container.appendChild(totalPanel);
      }

      container.appendChild(panel);

      shown = true;
    });

    if (!shown) {
      const panel = section(activeTab);

      note(
        panel,
        "Historical statistics are not available " +
        "in a supported format from the current feed."
      );

      container.appendChild(panel);
    }
  }

  function renderNHLRecentGames(container, limit) {
    const panel = section(
      limit
        ? "Last " + limit + " Games"
        : "Game Logs — " + seasonName(profileSeason)
    );

    let games = [
      ...(nhlLogs?.gameLog || [])
    ];

    games.sort((a, b) =>
      String(b.gameDate).localeCompare(
        String(a.gameDate)
      )
    );

    if (limit) games = games.slice(0, limit);

    if (!games.length) {
      note(
        panel,
        "Recent game logs are not available " +
        "from the current feed."
      );

      container.appendChild(panel);
      return;
    }

    if (nhlPlayer.position === "G") {
      makeTable(
        panel,
        [
          "Date", "Opponent", "H/A",
          "Decision", "SA", "SV",
          "GA", "SV%", "TOI"
        ],
        games.map(game => [
          game.gameDate,
          game.opponentAbbrev,
          game.homeRoadFlag,
          game.decision,
          game.shotsAgainst,
          game.saves,
          game.goalsAgainst,
          game.savePctg,
          game.toi
        ])
      );

    } else {
      makeTable(
        panel,
        [
          "Date", "Opponent", "H/A",
          "G", "A", "PTS", "+/-",
          "SOG", "PIM", "TOI", "SHFT"
        ],
        games.map(game => [
          game.gameDate,
          game.opponentAbbrev,
          game.homeRoadFlag,
          game.goals,
          game.assists,
          game.points,
          game.plusMinus,
          game.shots,
          game.pim,
          game.toi,
          game.shifts
        ])
      );
    }

    note(panel, "Source: NHL game logs.");

    container.appendChild(panel);
  }

  function renderESPNLogs(container) {
    const panel = section("Game Logs");

    const labels = extendedLogs?.labels || [];
    const events = extendedLogs?.events || {};
    const rows = [];

    const seasons =
      extendedLogs?.seasonTypes || [];

    seasons.forEach(season => {
      (season.categories || []).forEach(category => {
        (category.events || []).forEach(game => {
          if (
            !Array.isArray(game.stats) ||
            game.stats.length !== labels.length
          ) return;

          const event =
            events[game.eventId] || {};

          rows.push([
            event.gameDate ||
            event.date ||
            "—",
            event.opponent?.displayName ||
            event.opponent?.abbreviation ||
            "—",
            season.displayName ||
            season.name ||
            "—",
            ...game.stats
          ]);
        });
      });
    });

    if (rows.length && labels.length) {
      makeTable(
        panel,
        [
          "Date",
          "Opponent",
          "Season Type",
          ...labels
        ],
        rows
      );

    } else {
      note(
        panel,
        "Game logs are not available in a " +
        "supported format from the current feed."
      );
    }

    container.appendChild(panel);
  }

  function renderNHLAwards(container) {
    const panel = section(
      "Career Awards & Achievements"
    );

    const awards = nhlPlayer?.awards || [];

    if (!awards.length) {
      note(
        panel,
        "No award records were returned by " +
        "the current NHL feed. This does not " +
        "necessarily mean the player has no awards."
      );
    }

    awards.forEach(award => {
      const item = el("div", "spp-award");

      item.appendChild(
        el(
          "strong",
          "",
          localText(award.trophy) || "Award"
        )
      );

      const seasons = (
        award.seasons || []
      ).map(season =>
        seasonName(season.seasonId)
      );

      note(
        item,
        seasons.filter(Boolean).join(" • ")
      );

      panel.appendChild(item);
    });

    note(
      panel,
      "Historical finalists and award voting " +
      "will be added when reliable free data " +
      "is available."
    );

    container.appendChild(panel);
  }

  renderFutureTab = function(container) {
    if (activeTab === "Season Stats") {
      if (nhlPlayer) {
        hockeySeasonRows(container, false);
      } else {
        renderESPNCareer(container);
      }

      return;
    }

    if (activeTab === "Career Stats") {
      if (nhlPlayer) {
        hockeySummary(
          container,
          "NHL Career Totals — Regular Season",
          nhlPlayer.careerTotals?.regularSeason
        );

        hockeySummary(
          container,
          "NHL Career Totals — Playoffs",
          nhlPlayer.careerTotals?.playoffs
        );

        hockeySeasonRows(container, true);

      } else {
        renderESPNCareer(container);
      }

      return;
    }

    if (activeTab === "Game Logs") {
      if (nhlPlayer) {
        renderNHLRecentGames(container);
      } else {
        renderESPNLogs(container);
      }

      return;
    }

    if (
      activeTab === "Awards" &&
      nhlPlayer
    ) {
      renderNHLAwards(container);
      return;
    }

    originalFutureTab(container);
  };

  const originalRenderV2 = render;

  render = function() {
    originalRenderV2();

    const container = root.querySelector(
      ".spp-container"
    );

    const footer = container?.lastElementChild;

    if (footer && nhlPlayer) {
      footer.textContent =
        "Sources: ESPN and NHL player data. " +
        "Missing values are displayed as — " +
        "and are not estimated.";
    }
  };

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V3
     Recent form and statistics improvements
  ========================================== */

  let recentGameLimit = 5;

  const v3OpenProfile =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      recentGameLimit = 5;
      v3OpenProfile(player);
    };

  const v3Style = document.createElement("style");

  v3Style.textContent = `
    .spp-tabs {
      position: sticky;
      top: 65px;
      z-index: 9;
      background: #0b1120;
    }

    .spp-recent-buttons {
      display: flex;
      gap: 8px;
      margin-bottom: 18px;
      flex-wrap: wrap;
    }

    .spp-recent-button {
      background: #182235;
      color: #94a3b8;
      border: 1px solid #334155;
      padding: 10px 18px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 700;
    }

    .spp-recent-button.active {
      background: #43a5ff;
      color: #07111e;
      border-color: #43a5ff;
    }

    .spp-chart {
      display: flex;
      align-items: flex-end;
      gap: 8px;
      overflow-x: auto;
      margin-top: 20px;
      padding: 12px 0;
    }

    .spp-chart-column {
      flex: 1;
      min-width: 42px;
      text-align: center;
    }

    .spp-chart-track {
      height: 140px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .spp-chart-bar {
      width: 65%;
      background: var(--chart-color, #43a5ff);
      border-radius: 5px 5px 0 0;
      min-height: 2px;
    }

    .spp-chart-value {
      font-weight: 800;
      margin-bottom: 6px;
    }

    .spp-chart-label {
      font-size: 11px;
      color: #94a3b8;
      margin-top: 8px;
    }

    .spp-table tbody tr:hover {
      background: #223047;
    }
  `;

  document.head.appendChild(v3Style);

  function v3Number(value) {
    if (
      value === null ||
      value === undefined ||
      String(value).trim() === "" ||
      String(value).trim() === "—" ||
      String(value).trim() === "-"
    ) return null;

    const number = Number(value);

    return Number.isFinite(number)
      ? number
      : null;
  }

  function v3Date(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "America/New_York"
      }
    );
  }

  function v3Games() {
    const labels = extendedLogs?.labels || [];
    const events = extendedLogs?.events || {};
    const result = [];
    const seen = new Set();

    (extendedLogs?.seasonTypes || [])
      .forEach(season => {
        (season.categories || [])
          .forEach(category => {
            (category.events || [])
              .forEach(game => {

                if (
                  !Array.isArray(game.stats) ||
                  game.stats.length !== labels.length
                ) return;

                const id = String(game.eventId || "");

                if (!id || seen.has(id)) return;

                const event = events[id] || {};

                const date =
                  event.gameDate || event.date;

                if (
                  !date ||
                  Number.isNaN(new Date(date).getTime())
                ) return;

                const stats = {};

                labels.forEach((label, index) => {
                  stats[String(label).toUpperCase()] =
                    game.stats[index];
                });

                seen.add(id);

                result.push({
                  id,
                  date,
                  opponent:
                    event.opponent?.displayName ||
                    event.opponent?.abbreviation ||
                    "Unknown",
                  abbreviation:
                    event.opponent?.abbreviation ||
                    "",
                  season:
                    season.displayName ||
                    season.name ||
                    "",
                  stats
                });
              });
          });
      });

    return result.sort(
      (a, b) =>
        new Date(b.date) - new Date(a.date)
    );
  }

  function v3Total(games, key) {
    const values = games.map(
      game => v3Number(game.stats[key])
    );

    if (
      !values.length ||
      values.some(value => value === null)
    ) return null;

    return values.reduce(
      (sum, value) => sum + value,
      0
    );
  }

  function v3Average(games, key) {
    const total = v3Total(games, key);

    return total === null
      ? null
      : (total / games.length).toFixed(2);
  }

  function v3Chart(parent, games, key, title) {
    const ordered = [...games].reverse();

    const values = ordered.map(
      game => v3Number(game.stats[key])
    );

    if (
      !values.length ||
      values.some(value =>
        value === null || value < 0
      )
    ) return;

    parent.appendChild(el("h3", "", title));

    const chart = el("div", "spp-chart");

    chart.style.setProperty(
      "--chart-color",
      safeColor(
        athlete?.team?.color ||
        currentPlayer.teamColor
      )
    );

    const max = Math.max(1, ...values);

    ordered.forEach((game, index) => {
      const column = el(
        "div",
        "spp-chart-column"
      );

      const track = el(
        "div",
        "spp-chart-track"
      );

      const bar = el(
        "div",
        "spp-chart-bar"
      );

      bar.style.height =
        (values[index] / max * 100) + "%";

      bar.title =
        game.opponent +
        " • " +
        v3Date(game.date) +
        " • " +
        values[index];

      track.appendChild(bar);

      column.append(
        el(
          "div",
          "spp-chart-value",
          String(values[index])
        ),
        track,
        el(
          "div",
          "spp-chart-label",
          game.abbreviation ||
          game.opponent
        )
      );

      chart.appendChild(column);
    });

    parent.appendChild(chart);
  }

  function v3RecentForm(container) {
    if (currentPlayer.league !== "NHL") return;

    const games = v3Games();

    if (!games.length) return;

    // Keep regular season and playoff data separate.
    const latestSeason = games[0].season;

    const seasonGames = games.filter(
      game => game.season === latestSeason
    );

    const selected = seasonGames.slice(
      0,
      recentGameLimit
    );

    if (!selected.length) return;

    // Skater statistics only in this version.
    if (
      !Object.prototype.hasOwnProperty.call(
        selected[0].stats,
        "PTS"
      )
    ) return;

    const panel = section("Recent Form");

    const buttons = el(
      "div",
      "spp-recent-buttons"
    );

    [5, 10, 20].forEach(limit => {
      const button = el(
        "button",
        "spp-recent-button" +
        (recentGameLimit === limit
          ? " active"
          : ""),
        "Last " + limit
      );

      button.onclick = () => {
        recentGameLimit = limit;
        render();
      };

      buttons.appendChild(button);
    });

    panel.appendChild(buttons);

    note(
      panel,
      "Showing " +
      selected.length +
      " available games • " +
      latestSeason
    );

    statGrid(panel, [
      ["Games Played", selected.length],
      ["Goals", v3Total(selected, "G")],
      ["Assists", v3Total(selected, "A")],
      ["Points", v3Total(selected, "PTS")],
      ["Points / Game", v3Average(selected, "PTS")],
      ["Shots on Goal", v3Total(selected, "S")],
      ["Shots / Game", v3Average(selected, "S")],
      ["Plus/Minus", v3Total(selected, "+/-")],
      ["Penalty Minutes", v3Total(selected, "PIM")]
    ]);

    v3Chart(
      panel,
      selected,
      "PTS",
      "Points by Game"
    );

    v3Chart(
      panel,
      selected,
      "S",
      "Shots on Goal by Game"
    );

    makeTable(
      panel,
      [
        "Date", "Opponent",
        "G", "A", "PTS",
        "SOG", "+/-", "TOI"
      ],
      selected.map(game => [
        v3Date(game.date),
        game.opponent,
        game.stats.G,
        game.stats.A,
        game.stats.PTS,
        game.stats.S,
        game.stats["+/-"],
        game.stats["TOI/G"]
      ])
    );

    note(
      panel,
      "Calculated from available ESPN game logs. " +
      "Missing values are not treated as zero."
    );

    container.appendChild(panel);
  }

  const v3PreviousOverview =
    renderOverviewStats;

  renderOverviewStats = function(container) {

    if (
      currentPlayer.league !== "NHL" ||
      nhlPlayer
    ) {
      v3PreviousOverview(container);
      return;
    }

    const groups =
      espnStatGroups(extendedStats);

    const regular = groups.find(group =>
      /regular season/i.test(
        group.displayName ||
        group.name ||
        ""
      )
    );

    const labels = regular?.labels || [];
    const seasons = regular?.statistics ||
      regular?.seasons || [];

    const latest = seasons[seasons.length - 1];

    if (
      latest &&
      Array.isArray(latest.stats) &&
      latest.stats.length === labels.length
    ) {
      const panel = section(
        "Latest Available Season — " +
        (
          latest.season?.displayName ||
          latest.season?.year ||
          latest.year ||
          ""
        )
      );

      const names = {
        "GP": "Games Played",
        "G": "Goals",
        "A": "Assists",
        "PTS": "Points",
        "+/-": "Plus/Minus",
        "PIM": "Penalty Minutes",
        "SPCT": "Shooting Percentage",
        "PPG": "Power-Play Goals",
        "PPA": "Power-Play Assists",
        "SHG": "Short-Handed Goals",
        "SHA": "Short-Handed Assists",
        "GWG": "Game-Winning Goals",
        "TOI/G": "Average Time on Ice"
      };

      const values = labels
        .map((label, index) => [
          label,
          latest.stats[index]
        ])
        .filter(([label]) =>
          Object.prototype.hasOwnProperty.call(
            names,
            label
          )
        )
        .map(([label, value]) => [
          names[label],
          value
        ]);

      if (values.length) {
        statGrid(panel, values);
        container.appendChild(panel);
      }

    } else {
      v3PreviousOverview(container);
    }

    v3RecentForm(container);
  };

  const v3PreviousRender = render;

  render = function() {
    v3PreviousRender();

    if (currentPlayer?.league !== "NHL") return;

    if (
      activeTab === "Career Stats" ||
      activeTab === "Season Stats"
    ) {
      if (!nhlPlayer) {
        root.querySelectorAll(".spp-table")
          .forEach(table => {
            const headers = Array.from(
              table.querySelectorAll("thead th")
            );

            const index = headers.findIndex(
              heading =>
                heading.textContent.trim() === "SOG"
            );

            if (index < 0) return;

            table.querySelectorAll("tr")
              .forEach(row => {
                row.children[index]?.remove();
              });
          });

        root.querySelectorAll(".spp-stat")
          .forEach(card => {
            const label = card.querySelector(
              ".spp-stat-label"
            );

            if (
              label?.textContent.trim() === "SOG"
            ) {
              card.remove();
            }
          });
      }
    }

    if (activeTab === "Game Logs") {
      root.querySelectorAll(".spp-table")
        .forEach(table => {
          table.querySelectorAll("tbody tr")
            .forEach(row => {
              const date = row.children[0];

              if (date) {
                date.textContent =
                  v3Date(date.textContent);
              }
            });

          if (!nhlPlayer) {
            table.querySelectorAll("thead th")
              .forEach(heading => {
                if (
                  heading.textContent.trim() === "S"
                ) {
                  heading.textContent = "SOG";
                }

                if (
                  heading.textContent.trim() === "TOI/G"
                ) {
                  heading.textContent = "TOI";
                }
              });
          }
        });
    }
  };

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V4
     Separate season and career statistics
  ========================================== */

  let selectedSeasonV4 = "";

  const v4OpenProfile =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      selectedSeasonV4 = "";
      v4OpenProfile(player);
    };

  const v4Names = {
    "GP": "Games Played",
    "G": "Goals",
    "A": "Assists",
    "PTS": "Points",
    "+/-": "Plus/Minus",
    "PIM": "Penalty Minutes",
    "SPCT": "Shooting Percentage",
    "PPG": "Power-Play Goals",
    "PPA": "Power-Play Assists",
    "SHG": "Short-Handed Goals",
    "SHA": "Short-Handed Assists",
    "GWG": "Game-Winning Goals",
    "TOI/G": "Average Time on Ice"
  };

  function v4SeasonLabel(row) {
    return String(
      row.season?.displayName ||
      row.season?.year ||
      row.year ||
      ""
    );
  }

  function v4SeasonStats(container) {
    const groups = espnStatGroups(
      extendedStats
    );

    const seasons = new Set();

    groups.forEach(group => {
      const rows = group.statistics ||
        group.seasons || [];

      if (!Array.isArray(rows)) return;

      rows.forEach(row => {
        const year = v4SeasonLabel(row);

        if (year && Array.isArray(row.stats)) {
          seasons.add(year);
        }
      });
    });

    const years = [...seasons].sort(
      (a, b) =>
        b.localeCompare(a, undefined, {
          numeric: true
        })
    );

    if (!years.length) {
      const panel = section("Season Statistics");

      note(
        panel,
        "Season statistics are unavailable."
      );

      container.appendChild(panel);
      return;
    }

    if (!years.includes(selectedSeasonV4)) {
      selectedSeasonV4 = years[0];
    }

    const controls = section("Select Season");
    const controlRow = el("div", "spp-controls");
    const selector = el("select");

    years.forEach(year => {
      const option = el("option", "", year);

      option.value = year;
      selector.appendChild(option);
    });

    selector.value = selectedSeasonV4;

    selector.onchange = () => {
      selectedSeasonV4 = selector.value;
      render();
    };

    controlRow.appendChild(selector);
    controls.appendChild(controlRow);
    container.appendChild(controls);

    let displayed = false;

    groups.forEach(group => {
      const labels = group.labels ||
        group.names ||
        group.headers || [];

      const rows = group.statistics ||
        group.seasons || [];

      if (
        !Array.isArray(labels) ||
        !Array.isArray(rows)
      ) return;

      rows.filter(row =>
        v4SeasonLabel(row) === selectedSeasonV4
      ).forEach(row => {

        if (
          !Array.isArray(row.stats) ||
          row.stats.length !== labels.length
        ) return;

        const panel = section(
          (group.displayName ||
           group.name ||
           "Season Statistics") +
          " — " + selectedSeasonV4
        );

        const values = labels.map(
          (label, index) => [
            label,
            row.stats[index]
          ]
        ).filter(([label]) => {
          if (currentPlayer.league !== "NHL") {
            return true;
          }

          return label !== "SOG";
        }).map(([label, value]) => [
          currentPlayer.league === "NHL"
            ? v4Names[label] || label
            : label,
          value
        ]);

        if (currentPlayer.league === "NHL") {
          const stats = {};

          labels.forEach((label, index) => {
            stats[label] = row.stats[index];
          });

          const gp = v3Number(stats.GP);
          const pts = v3Number(stats.PTS);
          const goals = v3Number(stats.G);
          const assists = v3Number(stats.A);

          if (gp !== null && gp > 0) {

            if (pts !== null) {
              values.push([
                "Points Per Game",
                (pts / gp).toFixed(2)
              ]);
            }

            if (goals !== null) {
              values.push([
                "Goals Per Game",
                (goals / gp).toFixed(2)
              ]);
            }

            if (assists !== null) {
              values.push([
                "Assists Per Game",
                (assists / gp).toFixed(2)
              ]);
            }
          }
        }

        statGrid(panel, values);

        note(
          panel,
          "Statistics for the selected season."
        );

        container.appendChild(panel);

        displayed = true;
      });
    });

    if (!displayed) {
      const panel = section("Season Statistics");

      note(
        panel,
        "No statistics available for this season."
      );

      container.appendChild(panel);
    }
  }

  const v4PreviousFutureTab = renderFutureTab;

  renderFutureTab = function(container) {

    if (
      activeTab === "Season Stats" &&
      !nhlPlayer
    ) {
      v4SeasonStats(container);
      return;
    }

    v4PreviousFutureTab(container);
  };

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V5
     Splits and Performance Trends
  ========================================== */

  let v5Season = "";
  let v5Split = "venue";
  let v5Metric = "PTS";
  let v5Limit = 20;
  let v5Rolling = 5;

  const v5PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      v5Season = "";
      v5Split = "venue";
      v5Metric = "PTS";
      v5Limit = 20;
      v5Rolling = 5;
      v5PreviousOpen(player);
    };

  const v5Metrics = {
    "G": "Goals",
    "A": "Assists",
    "PTS": "Points",
    "S": "Shots on Goal",
    "+/-": "Plus/Minus",
    "PIM": "Penalty Minutes",
    "PPG": "Power-Play Goals",
    "PPA": "Power-Play Assists",
    "SHG": "Short-Handed Goals",
    "SHA": "Short-Handed Assists",
    "GWG": "Game-Winning Goals"
  };

  const v5CSS = document.createElement("style");

  v5CSS.textContent = `
    .spp-v5-chart {
      background: #0b1120;
      border: 1px solid #26344b;
      border-radius: 12px;
      padding: 15px;
      margin: 20px 0;
      overflow-x: auto;
    }

    .spp-v5-chart svg {
      display: block;
      width: 100%;
      min-width: 550px;
    }

    .spp-v5-control {
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex: 1;
      min-width: 150px;
    }

    .spp-v5-control label {
      font-size: 12px;
      color: #94a3b8;
      font-weight: 700;
    }

    .spp-v5-control select {
      width: 100%;
    }

    .spp-v5-legend {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      font-size: 13px;
      color: #cbd5e1;
      margin: 15px 0;
    }

    .spp-v5-legend span {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .spp-v5-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      display: inline-block;
    }
  `;

  document.head.appendChild(v5CSS);

  function v5Games() {
    const events = extendedLogs?.events || {};

    return v3Games().map(game => {
      const event = events[game.id] || {};

      const venueValue = String(
        event.homeAway ||
        event.homeRoadFlag ||
        event.atVs ||
        ""
      ).trim().toLowerCase();

      let venue = "Unknown";

      if (
        ["home", "h", "vs", "vs."]
          .includes(venueValue)
      ) {
        venue = "Home";
      }

      if (
        ["away", "road", "a", "r", "@"]
          .includes(venueValue)
      ) {
        venue = "Away";
      }

      const resultValue = String(
        event.gameResult ||
        event.result ||
        ""
      ).trim().toUpperCase();

      let result = "Unknown";

      if (/^W(?:$|[\s-])/.test(resultValue)) {
        result = "Wins";
      }

      if (/^L(?:$|[\s-])/.test(resultValue)) {
        result = "Losses";
      }

      const date = new Date(game.date);

      const month = date.toLocaleDateString(
        "en-US",
        {
          month: "long",
          year: "numeric",
          timeZone: "America/New_York"
        }
      );

      const monthKey = date.toLocaleDateString(
        "en-CA",
        {
          year: "numeric",
          month: "2-digit",
          timeZone: "America/New_York"
        }
      );

      return {
        ...game,
        venue,
        result,
        month,
        monthKey
      };
    });
  }

  function v5Select(
    parent,
    label,
    options,
    selected,
    onChange
  ) {
    const wrap = el(
      "div",
      "spp-v5-control"
    );

    const selector = el("select");

    selector.setAttribute("aria-label", label);

    options.forEach(([value, name]) => {
      const option = el("option", "", name);

      option.value = String(value);
      selector.appendChild(option);
    });

    selector.value = String(selected);

    selector.onchange = () => {
      onChange(selector.value);
      render();
    };

    wrap.append(
      el("label", "", label),
      selector
    );

    parent.appendChild(wrap);
  }

  function v5SeasonControls(parent, games) {
    const seasons = [
      ...new Set(
        games.map(game => game.season)
      )
    ];

    if (!seasons.includes(v5Season)) {
      v5Season = seasons[0];
    }

    v5Select(
      parent,
      "Season / Game Type",
      seasons.map(season => [
        season,
        season || "Available Game Logs"
      ]),
      v5Season,
      value => {
        v5Season = value;
      }
    );
  }

  function v5Total(games, key) {
    return v3Total(games, key);
  }

  function v5Average(games, key) {
    return v3Average(games, key);
  }

  function v5Format(value) {
    if (value === null ||
        value === undefined) {
      return "—";
    }

    return value;
  }

  function v5SplitRows(games, key) {
    const groups = new Map();

    games.forEach(game => {
      const name = game[key] || "Unknown";

      if (!groups.has(name)) {
        groups.set(name, []);
      }

      groups.get(name).push(game);
    });

    return [...groups.entries()].sort(
      (a, b) => {
        if (a[0] === "Unknown") return 1;
        if (b[0] === "Unknown") return -1;

        if (key === "month") {
          return new Date(b[1][0].date) -
            new Date(a[1][0].date);
        }

        return a[0].localeCompare(b[0]);
      }
    );
  }

  function v5RenderSplits(container) {
    const games = v5Games();

    const panel = section(
      "Situational Performance"
    );

    if (!games.length) {
      note(
        panel,
        "No supported game logs are available."
      );

      container.appendChild(panel);
      return;
    }

    const controls = el(
      "div",
      "spp-controls"
    );

    v5SeasonControls(controls, games);

    v5Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs. Away"],
        ["result", "Wins vs. Losses"],
        ["opponent", "Opponent"],
        ["month", "Month"],
        ["season", "Season / Game Type"]
      ],
      v5Split,
      value => {
        v5Split = value;
      }
    );

    panel.appendChild(controls);

    const selected = v5Split === "season"
      ? games
      : games.filter(
          game => game.season === v5Season
        );

    const groups = v5SplitRows(
      selected,
      v5Split
    );

    const rows = groups.map(
      ([name, group]) => [
        name,
        group.length,
        v5Total(group, "G"),
        v5Total(group, "A"),
        v5Total(group, "PTS"),
        v5Average(group, "PTS"),
        v5Total(group, "S"),
        v5Average(group, "S"),
        v5Total(group, "+/-"),
        v5Total(group, "PIM")
      ]
    );

    rows.push([
      "All Available Games",
      selected.length,
      v5Total(selected, "G"),
      v5Total(selected, "A"),
      v5Total(selected, "PTS"),
      v5Average(selected, "PTS"),
      v5Total(selected, "S"),
      v5Average(selected, "S"),
      v5Total(selected, "+/-"),
      v5Total(selected, "PIM")
    ]);

    makeTable(
      panel,
      [
        "Split",
        "GP",
        "G",
        "A",
        "PTS",
        "PTS/GP",
        "SOG",
        "SOG/GP",
        "+/-",
        "PIM"
      ],
      rows
    );

    note(
      panel,
      "GP = Games Played • G = Goals • " +
      "A = Assists • PTS = Points • " +
      "PTS/GP = Points Per Game • " +
      "SOG = Shots on Goal • " +
      "SOG/GP = Shots Per Game • " +
      "PIM = Penalty Minutes"
    );

    note(
      panel,
      "Calculated from " +
      selected.length +
      " available ESPN game logs. " +
      "Unknown game locations and results " +
      "are not estimated."
    );

    if (
      ["venue", "result"].includes(v5Split) &&
      selected.every(
        game => game[v5Split] === "Unknown"
      )
    ) {
      note(
        panel,
        "The current feed does not provide " +
        "recognizable information for this split."
      );
    }

    container.appendChild(panel);
  }

  function v5SVG(tag, attributes) {
    const node = document.createElementNS(
      "http://www.w3.org/2000/svg",
      tag
    );

    Object.entries(attributes || {})
      .forEach(([key, value]) => {
        node.setAttribute(key, value);
      });

    return node;
  }

  function v5SVGText(svg, x, y, text) {
    const node = v5SVG("text", {
      x,
      y,
      fill: "#94a3b8",
      "font-size": 11,
      "text-anchor": "middle"
    });

    node.textContent = text;
    svg.appendChild(node);
  }

  function v5RollingValues(games, key, windowSize) {
    return games.map((game, index) => {
      if (index + 1 < windowSize) {
        return null;
      }

      const sample = games.slice(
        index + 1 - windowSize,
        index + 1
      );

      const total = v5Total(sample, key);

      return total === null
        ? null
        : total / windowSize;
    });
  }

  function v5TrendChart(
    parent,
    games,
    key,
    rolling
  ) {
    const values = games.map(
      game => v3Number(game.stats[key])
    );

    const known = values.filter(
      value => value !== null
    );

    if (!known.length) return;

    const width = 900;
    const height = 300;
    const left = 55;
    const right = 25;
    const top = 25;
    const bottom = 55;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    const min = Math.min(0, ...known);
    const max = Math.max(1, ...known);
    const range = max - min || 1;

    const step = chartWidth /
      Math.max(1, games.length);

    const x = index =>
      left + step * (index + 0.5);

    const y = value =>
      top + (max - value) /
        range * chartHeight;

    const wrap = el(
      "div",
      "spp-v5-chart"
    );

    const svg = v5SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        v5Metrics[key] + " performance chart"
    });

    const color = safeColor(
      athlete?.team?.color ||
      currentPlayer.teamColor ||
      "43a5ff"
    );

    for (let i = 0; i <= 4; i++) {
      const value = min + range * i / 4;
      const position = y(value);

      svg.appendChild(
        v5SVG("line", {
          x1: left,
          x2: width - right,
          y1: position,
          y2: position,
          stroke: "#26344b"
        })
      );

      v5SVGText(
        svg,
        28,
        position + 4,
        Number(value.toFixed(2))
      );
    }

    svg.appendChild(
      v5SVG("line", {
        x1: left,
        x2: width - right,
        y1: y(0),
        y2: y(0),
        stroke: "#94a3b8"
      })
    );

    games.forEach((game, index) => {
      const value = values[index];

      if (value !== null) {
        const bar = v5SVG("rect", {
          x: x(index) - step * 0.3,
          y: Math.min(y(value), y(0)),
          width: step * 0.6,
          height: Math.max(
            1,
            Math.abs(y(value) - y(0))
          ),
          fill: color,
          stroke: "#94a3b8",
          "stroke-width": 0.5,
          rx: 2
        });

        const tooltip = v5SVG("title");

        tooltip.textContent =
          v3Date(game.date) +
          " vs. " + game.opponent +
          " | " + v5Metrics[key] +
          ": " + value;

        bar.appendChild(tooltip);
        svg.appendChild(bar);
      }

      const interval = Math.max(
        1,
        Math.ceil(games.length / 15)
      );

      if (index % interval === 0) {
        v5SVGText(
          svg,
          x(index),
          height - 30,
          game.abbreviation ||
          String(index + 1)
        );
      }
    });

    let previous = null;

    rolling.forEach((value, index) => {
      if (value === null) {
        previous = null;
        return;
      }

      if (previous !== null) {
        svg.appendChild(
          v5SVG("line", {
            x1: x(previous),
            y1: y(rolling[previous]),
            x2: x(index),
            y2: y(value),
            stroke: "#fbbf24",
            "stroke-width": 3
          })
        );
      }

      const dot = v5SVG("circle", {
        cx: x(index),
        cy: y(value),
        r: 3,
        fill: "#fbbf24"
      });

      const tooltip = v5SVG("title");

      tooltip.textContent =
        "Rolling average: " +
        value.toFixed(2);

      dot.appendChild(tooltip);
      svg.appendChild(dot);

      previous = index;
    });

    wrap.appendChild(svg);
    parent.appendChild(wrap);

    const legend = el(
      "div",
      "spp-v5-legend"
    );

    [
      [color, v5Metrics[key] + " per game"],
      [
        "#fbbf24",
        v5Rolling + "-game rolling average"
      ]
    ].forEach(([shade, name]) => {
      const item = el("span");
      const dot = el("i", "spp-v5-dot");

      dot.style.background = shade;

      item.append(
        dot,
        el("span", "", name)
      );

      legend.appendChild(item);
    });

    parent.appendChild(legend);
  }

  function v5RenderTrends(container) {
    const games = v5Games();

    const panel = section(
      "Performance Trends"
    );

    if (!games.length) {
      note(
        panel,
        "No supported game logs are available."
      );

      container.appendChild(panel);
      return;
    }

    const controls = el(
      "div",
      "spp-controls"
    );

    v5SeasonControls(controls, games);

    const seasonGames = games.filter(
      game => game.season === v5Season
    );

    const metrics = Object.entries(
      v5Metrics
    ).filter(([key]) =>
      seasonGames.some(game =>
        v3Number(game.stats[key]) !== null
      )
    );

    if (!metrics.length) {
      panel.appendChild(controls);

      note(
        panel,
        "No supported statistics are available."
      );

      container.appendChild(panel);
      return;
    }

    if (!metrics.some(
      ([key]) => key === v5Metric
    )) {
      v5Metric = metrics[0][0];
    }

    v5Select(
      controls,
      "Statistic",
      metrics,
      v5Metric,
      value => {
        v5Metric = value;
      }
    );

    v5Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"],
        [0, "All Available Games"]
      ],
      v5Limit,
      value => {
        v5Limit = Number(value);
      }
    );

    v5Select(
      controls,
      "Rolling Average",
      [
        [5, "5 Games"],
        [10, "10 Games"],
        [20, "20 Games"]
      ],
      v5Rolling,
      value => {
        v5Rolling = Number(value);
      }
    );

    panel.appendChild(controls);

    const ordered = [
      ...seasonGames
    ].reverse();

    const allRolling = v5RollingValues(
      ordered,
      v5Metric,
      v5Rolling
    );

    const start = v5Limit
      ? Math.max(
          0,
          ordered.length - v5Limit
        )
      : 0;

    const selected = ordered.slice(start);
    const rolling = allRolling.slice(start);

    const values = selected.map(
      game => v3Number(
        game.stats[v5Metric]
      )
    );

    const known = values.filter(
      value => value !== null
    );

    const complete =
      known.length === selected.length &&
      known.length > 0;

    const average = complete
      ? known.reduce(
          (sum, value) => sum + value,
          0
        ) / known.length
      : null;

    const variance = average === null
      ? null
      : known.reduce(
          (sum, value) =>
            sum + Math.pow(
              value - average,
              2
            ),
          0
        ) / known.length;

    const deviation = variance === null
      ? null
      : Math.sqrt(variance).toFixed(2);

    const latestRolling =
      rolling[rolling.length - 1];

    statGrid(panel, [
      ["Games Displayed", selected.length],
      [
        "Total " + v5Metrics[v5Metric],
        v5Total(selected, v5Metric)
      ],
      [
        "Average Per Game",
        average === null
          ? null
          : average.toFixed(2)
      ],
      [
        "Highest Recorded Game",
        known.length
          ? Math.max(...known)
          : null
      ],
      [
        "Lowest Recorded Game",
        known.length
          ? Math.min(...known)
          : null
      ],
      [
        v5Rolling + "-Game Rolling Average",
        latestRolling === null ||
        latestRolling === undefined
          ? null
          : latestRolling.toFixed(2)
      ],
      [
        "Standard Deviation",
        deviation
      ],
      [
        "Games With Positive Value",
        complete
          ? (
              known.filter(
                value => value > 0
              ).length /
              known.length * 100
            ).toFixed(1) + "%"
          : null
      ]
    ]);

    v5TrendChart(
      panel,
      selected,
      v5Metric,
      rolling
    );

    note(
      panel,
      "Standard deviation measures how much " +
      "performance varies between games. " +
      "Lower values indicate more consistent " +
      "results for the selected statistic."
    );

    note(
      panel,
      "Rolling averages require a complete " +
      v5Rolling +
      "-game sample. Earlier available games " +
      "may be used to calculate the rolling " +
      "average at the beginning of the chart."
    );

    makeTable(
      panel,
      [
        "Date",
        "Opponent",
        "H/A",
        "Result",
        v5Metrics[v5Metric],
        "Rolling Average"
      ],
      selected.map((game, index) => [
        v3Date(game.date),
        game.opponent,
        game.venue,
        game.result,
        v5Format(
          v3Number(game.stats[v5Metric])
        ),
        rolling[index] === null
          ? "—"
          : rolling[index].toFixed(2)
      ]).reverse()
    );

    note(
      panel,
      "Source: ESPN game logs. " +
      "Highs and lows refer only to the " +
      "selected available games, not the " +
      "player's complete career."
    );

    container.appendChild(panel);
  }

  function v5ScoringStreaks(container) {
    const games = v5Games().filter(
      game => game.season === v5Season
    );

    if (!games.length) return;

    const panel = section(
      "Scoring Streaks"
    );

    const metrics = [
      ["G", "Goal"],
      ["A", "Assist"],
      ["PTS", "Point"]
    ];

    const rows = [];

    metrics.forEach(([key, label]) => {
      let current = 0;
      let longest = 0;
      let run = 0;

      const values = games.map(
        game => v3Number(game.stats[key])
      );

      if (values.some(
        value => value === null
      )) {
        rows.push([label, null, null]);
        return;
      }

      for (const value of values) {
        if (value > 0) {
          current++;
        } else {
          break;
        }
      }

      values.forEach(value => {
        if (value > 0) {
          run++;
          longest = Math.max(
            longest,
            run
          );
        } else {
          run = 0;
        }
      });

      rows.push([
        label,
        current,
        longest
      ]);
    });

    makeTable(
      panel,
      [
        "Streak Type",
        "Current",
        "Longest Available"
      ],
      rows
    );

    note(
      panel,
      "Streaks are measured in consecutive " +
      "available player game logs for the " +
      "selected season or game type."
    );

    container.appendChild(panel);
  }

  const v5PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {
    const supported =
      currentPlayer?.league === "NHL" &&
      v3Games().some(game =>
        Object.prototype.hasOwnProperty.call(
          game.stats,
          "PTS"
        )
      );

    if (
      activeTab === "Splits" ||
      activeTab === "Trends"
    ) {
      if (supported) {
        if (activeTab === "Splits") {
          v5RenderSplits(container);
        } else {
          v5RenderTrends(container);
          v5ScoringStreaks(container);
        }

        return;
      }

      const panel = section(activeTab);

      note(
        panel,
        "Extended analytics currently require " +
        "supported NHL skater game logs. " +
        "Additional positions and leagues " +
        "will be supported in future updates."
      );

      container.appendChild(panel);
      return;
    }

    v5PreviousFutureTab(container);
  };

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V6
     Advanced Player Analytics
  ========================================== */

  tabs.splice(tabs.indexOf("Awards"), 0, "Analytics");

  let v6Season = "";
  let v6Metric = "PTS";
  let v6Target = 1;
  let v6Limit = 10;
  let v6Opponent = "all";
  let v6CareerMetric = "PTS/GP";
  let v6CareerGroup = "";

  const v6PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      v6Season = "";
      v6Metric = "PTS";
      v6Target = 1;
      v6Limit = 10;
      v6Opponent = "all";
      v6CareerMetric = "PTS/GP";
      v6CareerGroup = "";
      v6PreviousOpen(player);
    };

  const v6CSS = document.createElement("style");

  v6CSS.textContent = `
    .spp-v6-chart {
      display: flex;
      align-items: flex-end;
      gap: 9px;
      overflow-x: auto;
      padding: 20px 0;
    }

    .spp-v6-column {
      flex: 1;
      min-width: 40px;
      text-align: center;
    }

    .spp-v6-track {
      height: 170px;
      position: relative;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .spp-v6-bar {
      width: 70%;
      min-height: 3px;
      border-radius: 5px 5px 0 0;
    }

    .spp-v6-value {
      font-weight: 800;
      margin-bottom: 8px;
    }

    .spp-v6-label {
      font-size: 11px;
      color: #94a3b8;
      margin-top: 8px;
    }

    .spp-v6-target {
      position: absolute;
      left: 0;
      right: 0;
      border-top: 2px dashed #fbbf24;
      z-index: 2;
      pointer-events: none;
    }

    .spp-v6-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 13px;
      margin: 15px 0;
    }

    .spp-v6-rate {
      font-size: 44px;
      font-weight: 900;
      color: #22c55e;
      margin: 10px 0;
    }

    .spp-v6-progress {
      height: 12px;
      background: #ef4444;
      border-radius: 8px;
      overflow: hidden;
      margin: 15px 0 25px;
    }

    .spp-v6-progress-fill {
      height: 100%;
      background: #22c55e;
      transition: width .2s;
    }

    .spp-v6-number {
      background: #182235;
      color: white;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 10px;
      width: 100%;
      box-sizing: border-box;
    }
  `;

  document.head.appendChild(v6CSS);

  function v6Rate(games, key, target) {
    const values = games.map(
      game => v3Number(game.stats[key])
    ).filter(value => value !== null);

    const hits = values.filter(
      value => value >= target
    ).length;

    return {
      hits,
      known: values.length,
      missing: games.length - values.length,
      rate: values.length
        ? hits / values.length * 100
        : null
    };
  }

  function v6HitChart(parent, games, key, target) {
    const ordered = [...games].reverse();

    const values = ordered.map(
      game => v3Number(game.stats[key])
    );

    const max = Math.max(
      1,
      target,
      ...values.filter(value => value !== null)
    );

    const chart = el("div", "spp-v6-chart");

    ordered.forEach((game, index) => {
      const value = values[index];

      const column = el("div", "spp-v6-column");
      const track = el("div", "spp-v6-track");
      const bar = el("div", "spp-v6-bar");
      const line = el("div", "spp-v6-target");

      line.style.bottom =
        (target / max * 100) + "%";

      bar.style.height = value === null
        ? "3px"
        : Math.max(0, value / max * 100) + "%";

      bar.style.background = value === null
        ? "#64748b"
        : value >= target
          ? "#22c55e"
          : "#ef4444";

      column.title =
        v3Date(game.date) +
        " • " + game.opponent +
        " • " +
        (value === null ? "Unavailable" : value);

      track.append(bar, line);

      column.append(
        el(
          "div",
          "spp-v6-value",
          value === null ? "—" : String(value)
        ),
        track,
        el(
          "div",
          "spp-v6-label",
          game.abbreviation || game.opponent
        )
      );

      chart.appendChild(column);
    });

    parent.appendChild(chart);

    const legend = el("div", "spp-v6-legend");

    [
      ["#22c55e", "Target Hit"],
      ["#ef4444", "Target Missed"],
      ["#fbbf24", "Target Threshold"],
      ["#64748b", "Unavailable"]
    ].forEach(([color, label]) => {
      const item = el("span", "", "● " + label);
      item.style.color = color;
      legend.appendChild(item);
    });

    parent.appendChild(legend);
  }

  function v6HistoricalRates(container, games) {
    const panel = section("Historical Hit Rates");
    const controls = el("div", "spp-controls");

    const seasons = [
      ...new Set(games.map(game => game.season))
    ];

    if (!seasons.includes(v6Season)) {
      v6Season = seasons[0];
    }

    v5Select(
      controls,
      "Season / Game Type",
      seasons.map(season => [
        season,
        season || "Available Games"
      ]),
      v6Season,
      value => {
        v6Season = value;
        v6Opponent = "all";
      }
    );

    const seasonGames = games.filter(
      game => game.season === v6Season
    );

    const opponents = [
      ...new Set(
        seasonGames.map(game => game.opponent)
      )
    ].filter(
      name => name && name !== "Unknown"
    ).sort();

    if (
      v6Opponent !== "all" &&
      !opponents.includes(v6Opponent)
    ) {
      v6Opponent = "all";
    }

    v5Select(
      controls,
      "Opponent",
      [
        ["all", "All Opponents"],
        ...opponents.map(name => [name, name])
      ],
      v6Opponent,
      value => {
        v6Opponent = value;
      }
    );

    const metrics = [
      ["PTS", "Points"],
      ["G", "Goals"],
      ["A", "Assists"],
      ["S", "Shots on Goal"],
      ["PIM", "Penalty Minutes"],
      ["PPG", "Power-Play Goals"],
      ["PPA", "Power-Play Assists"],
      ["SHG", "Short-Handed Goals"],
      ["GWG", "Game-Winning Goals"]
    ].filter(([key]) =>
      seasonGames.some(game =>
        v3Number(game.stats[key]) !== null
      )
    );

    if (!metrics.length) {
      note(panel, "No supported statistics available.");
      container.appendChild(panel);
      return;
    }

    if (!metrics.some(([key]) => key === v6Metric)) {
      v6Metric = metrics[0][0];
    }

    v5Select(
      controls,
      "Statistic",
      metrics,
      v6Metric,
      value => {
        v6Metric = value;
        v6Target = 1;
      }
    );

    v5Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"],
        [0, "All Available Games"]
      ],
      v6Limit,
      value => {
        v6Limit = Number(value);
      }
    );

    const targetWrap = el("div", "spp-v5-control");
    const targetInput = el("input", "spp-v6-number");

    targetInput.type = "number";
    targetInput.min = "1";
    targetInput.max = "100";
    targetInput.step = "1";
    targetInput.value = String(v6Target);

    targetInput.setAttribute(
      "aria-label",
      "Minimum target"
    );

    targetInput.onchange = () => {
      const value = Number(targetInput.value);

      v6Target = Number.isFinite(value)
        ? Math.max(1, Math.min(100, Math.round(value)))
        : 1;

      render();
    };

    targetWrap.append(
      el("label", "", "Minimum Target"),
      targetInput
    );

    controls.appendChild(targetWrap);
    panel.appendChild(controls);

    let selected = seasonGames.filter(game =>
      v6Opponent === "all" ||
      game.opponent === v6Opponent
    );

    if (v6Limit) {
      selected = selected.slice(0, v6Limit);
    }

    const metricName = metrics.find(
      ([key]) => key === v6Metric
    )[1];

    const result = v6Rate(
      selected,
      v6Metric,
      v6Target
    );

    panel.appendChild(
      el(
        "h3",
        "",
        v6Target + "+ " + metricName
      )
    );

    panel.appendChild(
      el(
        "div",
        "spp-v6-rate",
        result.rate === null
          ? "—"
          : result.rate.toFixed(1) + "%"
      )
    );

    if (result.rate !== null) {
      const progress = el("div", "spp-v6-progress");
      const fill = el("div", "spp-v6-progress-fill");

      fill.style.width = result.rate + "%";

      progress.appendChild(fill);
      panel.appendChild(progress);
    }

    statGrid(panel, [
      ["Games Selected", selected.length],
      ["Games With Data", result.known],
      ["Target Hit", result.hits],
      ["Target Missed", result.known - result.hits],
      ["Missing Data", result.missing],
      [
        "Average Per Game",
        v3Average(selected, v6Metric)
      ]
    ]);

    if (selected.length) {
      v6HitChart(
        panel,
        selected,
        v6Metric,
        v6Target
      );
    }

    makeTable(
      panel,
      ["Date", "Opponent", metricName, "Target"],
      selected.map(game => {
        const value = v3Number(
          game.stats[v6Metric]
        );

        return [
          v3Date(game.date),
          game.opponent,
          value,
          value === null
            ? "Unavailable"
            : value >= v6Target
              ? "HIT"
              : "MISS"
        ];
      })
    );

    note(
      panel,
      "Historical hit rates describe recorded " +
      "performance, not predicted probabilities. " +
      "Missing values are excluded from the hit-rate " +
      "denominator. Opponent filters are applied " +
      "before the game range."
    );

    container.appendChild(panel);
  }

  function v6Milestones(container, games) {
    const panel = section("Season Milestones");

    function count(key, threshold) {
      const result = v6Rate(games, key, threshold);

      return result.known === games.length &&
        games.length
          ? result.hits
          : null;
    }

    function high(key) {
      const values = games.map(
        game => v3Number(game.stats[key])
      ).filter(value => value !== null);

      return values.length
        ? Math.max(...values)
        : null;
    }

    statGrid(panel, [
      ["Games Available", games.length],
      ["Games With a Goal", count("G", 1)],
      ["Multi-Goal Games", count("G", 2)],
      ["Hat Tricks", count("G", 3)],
      ["Multi-Assist Games", count("A", 2)],
      ["Multi-Point Games", count("PTS", 2)],
      ["3+ Point Games", count("PTS", 3)],
      ["4+ Point Games", count("PTS", 4)],
      ["Highest Goals", high("G")],
      ["Highest Assists", high("A")],
      ["Highest Points", high("PTS")],
      ["Highest Shots", high("S")]
    ]);

    const bestGames = games.filter(
      game => v3Number(game.stats.PTS) !== null
    ).sort(
      (a, b) =>
        Number(b.stats.PTS) -
        Number(a.stats.PTS)
    ).slice(0, 5);

    panel.appendChild(
      el("h3", "", "Top Available Point Performances")
    );

    makeTable(
      panel,
      ["Date", "Opponent", "G", "A", "PTS", "SOG"],
      bestGames.map(game => [
        v3Date(game.date),
        game.opponent,
        game.stats.G,
        game.stats.A,
        game.stats.PTS,
        game.stats.S
      ])
    );

    note(
      panel,
      "Milestones use all available game logs for " +
      "the selected season and game type. They may " +
      "not represent the complete season."
    );

    container.appendChild(panel);
  }

  function v6CalendarDay(value) {
    const parts = new Intl.DateTimeFormat(
      "en-US",
      {
        timeZone: "America/New_York",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      }
    ).formatToParts(new Date(value));

    const get = type => Number(
      parts.find(part => part.type === type)?.value
    );

    return Date.UTC(
      get("year"),
      get("month") - 1,
      get("day")
    ) / 86400000;
  }

  function v6RestAnalysis(container, games) {
    const panel = section("Days Between Appearances");

    const ordered = [...games].reverse();

    const groups = {
      "Back-to-Back Dates": [],
      "1 Day Between Games": [],
      "2 Days Between Games": [],
      "3+ Days Between Games": []
    };

    for (let i = 1; i < ordered.length; i++) {
      const gap =
        v6CalendarDay(ordered[i].date) -
        v6CalendarDay(ordered[i - 1].date);

      if (!Number.isFinite(gap) || gap < 1) {
        continue;
      }

      const label =
        gap === 1
          ? "Back-to-Back Dates"
          : gap === 2
            ? "1 Day Between Games"
            : gap === 3
              ? "2 Days Between Games"
              : "3+ Days Between Games";

      groups[label].push(ordered[i]);
    }

    makeTable(
      panel,
      [
        "Appearance Interval",
        "GP", "G", "A", "PTS",
        "PTS/GP", "SOG/GP"
      ],
      Object.entries(groups).map(
        ([label, group]) => [
          label,
          group.length,
          v3Total(group, "G"),
          v3Total(group, "A"),
          v3Total(group, "PTS"),
          v3Average(group, "PTS"),
          v3Average(group, "S")
        ]
      )
    );

    note(
      panel,
      "Intervals are calculated between recorded " +
      "player appearances using Eastern Time dates. " +
      "Missing games, injuries and scratches can " +
      "affect these intervals. This is not verified " +
      "team rest or schedule information."
    );

    container.appendChild(panel);
  }

  function v6CareerProgression(container) {
    const panel = section("Career Progression");

    const groups = espnStatGroups(extendedStats)
      .map((group, index) => {
        const labels = group.labels ||
          group.names ||
          group.headers || [];

        const rows = group.statistics ||
          group.seasons || [];

        return {
          id: String(index),
          name: group.displayName ||
            group.name ||
            "Statistics " + (index + 1),
          labels,
          rows
        };
      }).filter(group =>
        Array.isArray(group.labels) &&
        Array.isArray(group.rows) &&
        group.labels.includes("GP") &&
        group.labels.includes("PTS")
      );

    if (!groups.length) {
      note(
        panel,
        "Historical season statistics are unavailable."
      );

      container.appendChild(panel);
      return;
    }

    if (!groups.some(
      group => group.id === v6CareerGroup
    )) {
      v6CareerGroup =
        (
          groups.find(group =>
            /regular season/i.test(group.name)
          ) || groups[0]
        ).id;
    }

    const group = groups.find(
      item => item.id === v6CareerGroup
    );

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Game Type",
      groups.map(item => [item.id, item.name]),
      v6CareerGroup,
      value => {
        v6CareerGroup = value;
      }
    );

    const metrics = [
      ["PTS/GP", "Points Per Game"],
      ["PTS", "Total Points"],
      ["G", "Total Goals"],
      ["A", "Total Assists"],
      ["GP", "Games Played"],
      ["G/GP", "Goals Per Game"],
      ["A/GP", "Assists Per Game"]
    ];

    v5Select(
      controls,
      "Career Statistic",
      metrics,
      v6CareerMetric,
      value => {
        v6CareerMetric = value;
      }
    );

    panel.appendChild(controls);

    const rows = group.rows.filter(row =>
      Array.isArray(row.stats) &&
      row.stats.length === group.labels.length
    ).map(row => {
      const stats = {};

      group.labels.forEach((label, index) => {
        stats[label] = v3Number(row.stats[index]);
      });

      const gp = stats.GP;

      stats["PTS/GP"] =
        gp > 0 && stats.PTS != null
          ? stats.PTS / gp
          : null;

      stats["G/GP"] =
        gp > 0 && stats.G != null
          ? stats.G / gp
          : null;

      stats["A/GP"] =
        gp > 0 && stats.A != null
          ? stats.A / gp
          : null;

      return {
        season: v4SeasonLabel(row),
        team: row.team?.abbreviation ||
          row.team?.displayName || "",
        stats
      };
    }).filter(row => row.season)
      .sort((a, b) =>
        a.season.localeCompare(
          b.season,
          undefined,
          { numeric: true }
        )
      );

    const valid = rows.filter(row =>
      row.stats[v6CareerMetric] != null &&
      row.stats[v6CareerMetric] >= 0
    );

    if (!valid.length) {
      note(panel, "No values for this statistic.");
      container.appendChild(panel);
      return;
    }

    const chart = el("div", "spp-v6-chart");

    const max = Math.max(
      1,
      ...valid.map(row =>
        row.stats[v6CareerMetric]
      )
    );

    valid.forEach(row => {
      const value = row.stats[v6CareerMetric];

      const column = el("div", "spp-v6-column");
      const track = el("div", "spp-v6-track");
      const bar = el("div", "spp-v6-bar");

      bar.style.height =
        (value / max * 100) + "%";

      bar.style.background = safeColor(
        athlete?.team?.color ||
        currentPlayer.teamColor
      );

      bar.style.border = "1px solid #64748b";

      const label = v6CareerMetric.includes("/")
        ? value.toFixed(2)
        : String(value);

      track.appendChild(bar);

      column.append(
        el("div", "spp-v6-value", label),
        track,
        el(
          "div",
          "spp-v6-label",
          [row.season, row.team]
            .filter(Boolean).join(" • ")
        )
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    makeTable(
      panel,
      ["Season", "Team", "GP", "G", "A", "PTS", "PTS/GP"],
      rows.map(row => [
        row.season,
        row.team,
        row.stats.GP,
        row.stats.G,
        row.stats.A,
        row.stats.PTS,
        row.stats["PTS/GP"] == null
          ? null
          : row.stats["PTS/GP"].toFixed(2)
      ])
    );

    note(
      panel,
      "Source: ESPN historical season statistics. " +
      "Regular season and postseason groups are " +
      "displayed separately. Current seasons may " +
      "be incomplete. Multiple team records, when " +
      "provided, remain separate."
    );

    container.appendChild(panel);
  }

  function v6RenderAnalytics(container) {
    if (currentPlayer.league !== "NHL") {
      const panel = section("Advanced Analytics");

      note(
        panel,
        "Advanced analytics currently support NHL " +
        "skaters. Additional leagues and positions " +
        "will be added in future updates."
      );

      container.appendChild(panel);
      return;
    }

    const games = v5Games();

    if (!games.some(game =>
      v3Number(game.stats.PTS) !== null
    )) {
      const panel = section("Advanced Analytics");

      note(
        panel,
        "Supported NHL skater game logs are " +
        "currently unavailable."
      );

      container.appendChild(panel);
      return;
    }

    v6HistoricalRates(container, games);

    const seasonGames = games.filter(
      game => game.season === v6Season
    );

    v6Milestones(container, seasonGames);
    v6RestAnalysis(container, seasonGames);
    v6CareerProgression(container);
  }

  const v6PreviousFutureTab = renderFutureTab;

  renderFutureTab = function(container) {
    if (activeTab === "Analytics") {
      v6RenderAnalytics(container);
      return;
    }

    v6PreviousFutureTab(container);
  };

  
  /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V7
     Player Comparison Centre
  ========================================== */

  tabs.splice(tabs.indexOf("Awards"), 0, "Compare");

  let v7Player = null;
  let v7Stats = null;
  let v7Logs = null;
  let v7Bio = null;
  let v7Teams = [];
  let v7Roster = [];
  let v7Team = "";
  let v7Query = "";
  let v7Season = "";
  let v7Limit = 10;
  let v7Metric = "PTS";
  let v7Target = 1;
  let v7CareerMetric = "PTS/GP";
  let v7Busy = false;
  let v7Message = "";
  let v7Request = 0;

  const v7RosterCache = new Map();

  const v7PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      v7Request++;
      v7Player = null;
      v7Stats = null;
      v7Logs = null;
      v7Bio = null;
      v7Roster = [];
      v7Team = "";
      v7Query = "";
      v7Season = "";
      v7Limit = 10;
      v7Metric = "PTS";
      v7Target = 1;
      v7CareerMetric = "PTS/GP";
      v7Busy = false;
      v7Message = "";
      v7PreviousOpen(player);
    };

  const v7CSS = document.createElement("style");

  v7CSS.textContent = `
    .spp-v7-button {
      background: #43a5ff;
      color: #07111e;
      border: none;
      border-radius: 8px;
      padding: 12px 20px;
      font-weight: 800;
      cursor: pointer;
      margin-top: 16px;
    }

    .spp-v7-input {
      background: #182235;
      color: white;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      box-sizing: border-box;
      width: 100%;
    }

    .spp-v7-results {
      max-height: 340px;
      overflow-y: auto;
      margin-top: 15px;
    }

    .spp-v7-result {
      width: 100%;
      background: #182235;
      color: #f1f5f9;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 14px;
      text-align: left;
      cursor: pointer;
    }

    .spp-v7-result:hover {
      background: #263b54;
    }

    .spp-v7-result img {
      width: 55px;
      height: 42px;
      object-fit: contain;
    }

    .spp-v7-versus {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin: 18px 0;
    }

    .spp-v7-player {
      background: linear-gradient(
        145deg,
        var(--v7-color),
        #111827 80%
      );
      border: 1px solid #334155;
      border-radius: 12px;
      text-align: center;
      padding: 22px 12px;
      overflow: hidden;
    }

    .spp-v7-player img {
      width: 160px;
      max-width: 100%;
      height: 120px;
      object-fit: contain;
    }

    .spp-v7-player h2 {
      margin: 10px 0;
      font-size: clamp(18px, 3vw, 28px);
    }

    .spp-v7-leader {
      color: #4ade80 !important;
      background: rgba(34,197,94,.09);
      font-weight: 900;
    }

    .spp-v7-chart {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding: 20px 0;
    }

    .spp-v7-year {
      flex: 1;
      min-width: 80px;
      text-align: center;
    }

    .spp-v7-pair {
      display: flex;
      justify-content: center;
      align-items: flex-end;
      height: 180px;
      gap: 5px;
    }

    .spp-v7-bar {
      width: 34%;
      border: 1px solid #64748b;
      border-radius: 5px 5px 0 0;
      box-sizing: border-box;
      min-height: 2px;
    }

    .spp-v7-hit {
      height: 12px;
      background: #334155;
      border-radius: 8px;
      overflow: hidden;
      margin: 10px 0 20px;
    }

    .spp-v7-hit-fill {
      height: 100%;
      border-radius: 8px;
    }

    @media(max-width: 600px) {
      .spp-v7-versus {
        gap: 8px;
      }

      .spp-v7-player {
        padding: 12px 8px;
      }
    }
  `;

  document.head.appendChild(v7CSS);

  const v7PreviousHero = renderHero;

  renderHero = function(container) {
    v7PreviousHero(container);

    if (currentPlayer.league !== "NHL") return;

    const hero = container.querySelector(".spp-hero");

    if (!hero?.firstElementChild) return;

    const button = el(
      "button",
      "spp-v7-button",
      "Compare Player"
    );

    button.onclick = () => {
      activeTab = "Compare";
      render();
    };

    hero.firstElementChild.appendChild(button);
  };

  function v7Refresh() {
    if (
      currentPlayer &&
      activeTab === "Compare"
    ) render();
  }

  function v7Valid(request, profile) {
    return currentPlayer &&
      request === v7Request &&
      profile === requestVersion;
  }

  function v7Base(id) {
    return "https://site.web.api.espn.com" +
      "/apis/common/v3/sports/hockey/nhl/athletes/" +
      encodeURIComponent(id);
  }

  async function v7LoadTeams() {
    if (v7Busy || v7Teams.length) return;

    const request = ++v7Request;
    const profile = requestVersion;

    v7Busy = true;
    v7Message = "Loading NHL teams...";
    v7Refresh();

    const data = await fetchJSON(
      "https://site.api.espn.com/apis/site/v2/" +
      "sports/hockey/nhl/teams?limit=100"
    );

    if (!v7Valid(request, profile)) return;

    const teams =
      data?.sports?.[0]?.leagues?.[0]?.teams || [];

    v7Teams = teams.map(item => item.team)
      .filter(team => team?.id)
      .sort((a, b) =>
        String(a.displayName).localeCompare(
          String(b.displayName)
        )
      );

    v7Busy = false;

    v7Message = v7Teams.length
      ? ""
      : "Team directory unavailable. Please retry.";

    v7Refresh();
  }

  async function v7LoadRoster(teamId) {
    const request = ++v7Request;
    const profile = requestVersion;

    v7Team = String(teamId);
    v7Roster = [];
    v7Query = "";
    v7Busy = true;
    v7Message = "Loading team roster...";
    v7Refresh();

    let players = v7RosterCache.get(v7Team);

    if (!players) {
      const data = await fetchJSON(
        "https://site.api.espn.com/apis/site/v2/" +
        "sports/hockey/nhl/teams/" +
        encodeURIComponent(teamId) +
        "/roster"
      );

      if (!v7Valid(request, profile)) return;

      const found = new Map();

      function collect(items) {
        if (!Array.isArray(items)) return;

        items.forEach(item => {
          if (Array.isArray(item?.items)) {
            collect(item.items);
            return;
          }

          const player = item?.athlete || item;

          if (!player?.id) return;

          const name =
            player.displayName ||
            player.fullName ||
            [
              player.firstName,
              player.lastName
            ].filter(Boolean).join(" ");

          if (!name) return;

          const position =
            player.position?.abbreviation ||
            player.position?.name ||
            "";

          if (/^(G|Goalie|Goaltender)$/i.test(position)) {
            return;
          }

          found.set(String(player.id), {
            id: String(player.id),
            name,
            position,
            headshot: player.headshot?.href,
            teamId: String(teamId)
          });
        });
      }

      collect(data?.athletes);
      collect(data?.roster);

      players = [...found.values()].sort(
        (a, b) => a.name.localeCompare(b.name)
      );

      if (players.length) {
        v7RosterCache.set(String(teamId), players);
      }
    }

    if (!v7Valid(request, profile)) return;

    v7Roster = players.filter(player =>
      player.id !== String(currentPlayer.id)
    );

    v7Busy = false;

    v7Message = v7Roster.length
      ? ""
      : "No supported players returned.";

    v7Refresh();
  }

  async function v7SearchPlayers(query) {
    query = query.trim();

    if (query.length < 2) {
      v7Message = "Enter at least two characters.";
      v7Refresh();
      return;
    }

    const request = ++v7Request;
    const profile = requestVersion;

    v7Query = query;
    v7Team = "";
    v7Roster = [];
    v7Busy = true;
    v7Message = "Searching NHL players...";
    v7Refresh();

    const data = await fetchJSON(
      "https://site.api.espn.com/apis/common/v3/search" +
      "?query=" + encodeURIComponent(query) +
      "&limit=30&type=player"
    );

    if (!v7Valid(request, profile)) return;

    const found = new Map();

    (data?.results || []).forEach(group => {
      (group.contents || []).forEach(item => {
        const sport = String(
          item.sport?.slug ||
          item.sport ||
          ""
        ).toLowerCase();

        const league = String(
          item.league?.slug ||
          item.league ||
          ""
        ).toLowerCase();

        const link = String(
          item.link ||
          item.links?.[0]?.href ||
          ""
        );

        const isNHL =
          league === "nhl" ||
          /\/nhl\/player\//i.test(link) ||
          (
            sport === "hockey" &&
            /nhl/i.test(league)
          );

        if (!isNHL) return;

        const match = link.match(/\/id\/(\d+)/);

        const id = String(
          item.athleteId ||
          match?.[1] ||
          item.id ||
          ""
        );

        const name =
          item.displayName ||
          item.fullName ||
          item.name;

        if (
          !/^\d+$/.test(id) ||
          !name ||
          id === String(currentPlayer.id)
        ) return;

        found.set(id, {
          id,
          name,
          position: item.position?.abbreviation || "",
          headshot:
            item.headshot?.href ||
            item.image?.href
        });
      });
    });

    v7Roster = [...found.values()];
    v7Busy = false;

    v7Message = v7Roster.length
      ? ""
      : "No verified NHL search results. " +
        "Use Browse by Team instead.";

    v7Refresh();
  }

  async function v7ChoosePlayer(player) {
    const request = ++v7Request;
    const profile = requestVersion;

    v7Busy = true;
    v7Player = null;
    v7Stats = null;
    v7Logs = null;
    v7Bio = null;
    v7Message = "Loading " + player.name + "...";

    v7Refresh();

    const base = v7Base(player.id);

    const [bio, stats, logs, core] =
      await Promise.all([
        fetchJSON(base),
        fetchJSON(base + "/stats"),
        fetchJSON(base + "/gamelog"),
        loadCoreAthlete({
          id: player.id,
          league: "NHL"
        })
      ]);

    if (!v7Valid(request, profile)) return;

    const biography = mergeAvailable(
      bio?.athlete ||
      (bio?.displayName ? bio : null),
      core?.athlete || core
    );

    const actualName =
      biography.displayName ||
      biography.fullName;

    if (
      actualName &&
      normalizeName(actualName) !==
      normalizeName(player.name)
    ) {
      v7Busy = false;
      v7Message =
        "Player identity could not be verified.";
      v7Refresh();
      return;
    }

    const position =
      biography.position?.abbreviation ||
      biography.position?.name ||
      player.position ||
      "";

    if (
      /^(G|Goalie|Goaltender)$/i.test(position)
    ) {
      v7Busy = false;
      v7Message =
        "Goalie comparisons will be added in V8.";
      v7Refresh();
      return;
    }

    const seasons = v7SeasonRows(stats);
    const games = v7ParseGames(logs);

    if (!seasons.length && !games.length) {
      v7Busy = false;
      v7Message =
        "Supported skater statistics are unavailable.";
      v7Refresh();
      return;
    }

    v7Player = player;
    v7Stats = stats;
    v7Logs = logs;
    v7Bio = biography;
    v7Season = "";
    v7Busy = false;
    v7Message = "";

    v7Refresh();
  }

  function v7ParseGames(data) {
    const labels = data?.labels || [];
    const events = data?.events || {};
    const games = [];
    const seen = new Set();

    (data?.seasonTypes || []).forEach(season => {
      (season.categories || []).forEach(category => {
        (category.events || []).forEach(game => {
          const id = String(game.eventId || "");

          if (
            !id ||
            seen.has(id) ||
            !Array.isArray(game.stats) ||
            game.stats.length !== labels.length
          ) return;

          const event = events[id] || {};
          const date = event.gameDate || event.date;

          if (
            !date ||
            Number.isNaN(new Date(date).getTime())
          ) return;

          const stats = {};

          labels.forEach((label, index) => {
            stats[String(label).toUpperCase()] =
              game.stats[index];
          });

          if (v3Number(stats.PTS) === null) return;

          seen.add(id);

          games.push({
            id,
            date,
            season:
              season.displayName ||
              season.name ||
              "",
            opponent:
              event.opponent?.displayName ||
              event.opponent?.abbreviation ||
              "Unknown",
            abbreviation:
              event.opponent?.abbreviation || "",
            opponentId:
              String(event.opponent?.id || ""),
            stats
          });
        });
      });
    });

    return games.sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }

  function v7SeasonRows(data) {
    const result = [];

    espnStatGroups(data).forEach(group => {
      const name =
        group.displayName || group.name || "";

      if (!/regular.?season/i.test(name)) return;

      const labels =
        group.labels ||
        group.names ||
        group.headers ||
        [];

      const rows =
        group.statistics ||
        group.seasons ||
        [];

      if (
        !Array.isArray(labels) ||
        !Array.isArray(rows) ||
        !labels.includes("PTS") ||
        !labels.includes("GP")
      ) return;

      rows.forEach(row => {
        if (
          !Array.isArray(row.stats) ||
          row.stats.length !== labels.length
        ) return;

        const season = v4SeasonLabel(row);

        if (!season) return;

        const stats = {};

        labels.forEach((label, index) => {
          stats[label] = v3Number(row.stats[index]);
        });

        ["PTS", "G", "A"].forEach(key => {
          stats[key + "/GP"] =
            stats.GP > 0 && stats[key] !== null &&
            stats[key] !== undefined
              ? stats[key] / stats.GP
              : null;
        });

        result.push({
          season,
          team: row.team?.abbreviation || "",
          stats
        });
      });
    });

    return result.sort((a, b) =>
      a.season.localeCompare(
        b.season,
        undefined,
        { numeric: true }
      )
    );
  }

  function v7UniqueSeason(rows, season) {
    const matches = rows.filter(
      row => row.season === season
    );

    if (matches.length === 1) {
      return matches[0];
    }

    const totals = matches.filter(row =>
      /^(TOT|TOTAL|\d+TM)$/i.test(row.team)
    );

    return totals.length === 1
      ? totals[0]
      : null;
  }

  function v7Format(value, digits = 0) {
    const number = v3Number(value);

    return number === null
      ? "—"
      : number.toFixed(digits);
  }

  function v7CompareTable(parent, names, rows) {
    makeTable(
      parent,
      ["Statistic", names[0], names[1]],
      rows.map(row => [
        row.label,
        v7Format(row.a, row.digits || 0) +
          (row.a != null ? row.suffix || "" : ""),
        v7Format(row.b, row.digits || 0) +
          (row.b != null ? row.suffix || "" : "")
      ])
    );

    const tables = parent.querySelectorAll(".spp-table");
    const table = tables[tables.length - 1];

    if (!table) return;

    table.querySelectorAll("tbody tr").forEach(
      (tr, index) => {
        const row = rows[index];

        const a = v3Number(row.a);
        const b = v3Number(row.b);

        if (
          row.highlight === false ||
          a === null ||
          b === null ||
          a === b
        ) return;

        const cell = a > b
          ? tr.children[1]
          : tr.children[2];

        cell?.classList.add("spp-v7-leader");
      }
    );
  }

  function v7PlayerCard(parent, player, bio, color) {
    const card = el("div", "spp-v7-player");

    card.style.setProperty(
      "--v7-color",
      safeColor(color)
    );

    const headshot =
      bio?.headshot?.href ||
      player.headshot;

    if (headshot) {
      const image = el("img");
      image.src = headshot;
      image.alt = player.name;
      image.onerror = () => image.remove();
      card.appendChild(image);
    }

    card.appendChild(
      el(
        "h2",
        "",
        bio?.displayName ||
        bio?.fullName ||
        player.name
      )
    );

    const team = v7Teams.find(item =>
      String(item.id) === String(player.teamId)
    );

    note(
      card,
      bio?.team?.displayName ||
      team?.displayName ||
      player.teamName ||
      "NHL"
    );

    note(
      card,
      [
        bio?.position?.displayName ||
          bio?.position?.abbreviation ||
          player.position,
        bio?.age != null ? "Age " + bio.age : "",
        bio?.displayHeight,
        bio?.displayWeight
      ].filter(Boolean).join(" • ")
    );

    if (bio?.draft?.year) {
      note(
        card,
        [
          "Draft " + bio.draft.year,
          bio.draft.round != null
            ? "Round " + bio.draft.round : "",
          bio.draft.selection != null
            ? "Pick " + bio.draft.selection : ""
        ].filter(Boolean).join(" • ")
      );
    }

    parent.appendChild(card);
  }

  function v7SearchPanel(container) {
    const panel = section("Find a Comparison Player");

    const input = el("input", "spp-v7-input");

    input.type = "search";
    input.placeholder = "Search NHL player name...";
    input.value = v7Query;

    input.setAttribute(
      "aria-label",
      "Search NHL player"
    );

    input.oninput = () => {
      v7Query = input.value;

      if (v7Team) {
        drawResults();
      }
    };

    input.onkeydown = event => {
      if (event.key === "Enter") {
        event.preventDefault();
        v7SearchPlayers(input.value);
      }
    };

    const search = el(
      "button",
      "spp-v7-button",
      "Search NHL"
    );

    search.disabled = v7Busy;
    search.onclick = () => v7SearchPlayers(input.value);

    panel.append(input, search);

    const controls = el("div", "spp-controls");

    controls.style.marginTop = "18px";

    if (v7Teams.length) {
      const select = el("select");

      select.setAttribute(
        "aria-label",
        "Browse NHL teams"
      );

      const placeholder = el(
        "option",
        "",
        "Browse by Team"
      );

      placeholder.value = "";
      select.appendChild(placeholder);

      v7Teams.forEach(team => {
        const option = el(
          "option",
          "",
          team.displayName
        );

        option.value = String(team.id);
        select.appendChild(option);
      });

      select.value = v7Team;
      select.disabled = v7Busy;

      select.onchange = () => {
        if (select.value) {
          v7LoadRoster(select.value);
        }
      };

      controls.appendChild(select);

    } else {
      const browse = el(
        "button",
        "spp-back",
        "Load NHL Team Directory"
      );

      browse.disabled = v7Busy;
      browse.onclick = v7LoadTeams;

      controls.appendChild(browse);
    }

    panel.appendChild(controls);

    if (v7Message) note(panel, v7Message);

    const results = el("div", "spp-v7-results");

    function drawResults() {
      results.replaceChildren();

      const players = v7Roster.filter(player =>
        !v7Team ||
        normalizeName(player.name).includes(
          normalizeName(v7Query)
        )
      );

      players.forEach(player => {
        const button = el("button", "spp-v7-result");

        button.disabled = v7Busy;

        if (player.headshot) {
          const image = el("img");
          image.src = player.headshot;
          image.alt = "";
          image.onerror = () => image.remove();
          button.appendChild(image);
        }

        const info = el("div");

        info.appendChild(
          el("strong", "", player.name)
        );

        if (player.position) {
          note(info, player.position);
        }

        button.appendChild(info);

        button.onclick = () => {
          v7ChoosePlayer(player);
        };

        results.appendChild(button);
      });
    }

    drawResults();

    panel.appendChild(results);
    container.appendChild(panel);
  }

  function v7SeasonComparison(
    container, names, rowsA, rowsB
  ) {
    const panel = section("Regular Season Comparison");

    const seasons = [
      ...new Set([
        ...rowsA.map(row => row.season),
        ...rowsB.map(row => row.season)
      ])
    ].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true })
    );

    if (!seasons.length) {
      note(panel, "Season statistics unavailable.");
      container.appendChild(panel);
      return;
    }

    if (!seasons.includes(v7Season)) {
      v7Season = seasons.find(season =>
        v7UniqueSeason(rowsA, season) &&
        v7UniqueSeason(rowsB, season)
      ) || seasons[0];
    }

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Season",
      seasons.map(season => [season, season]),
      v7Season,
      value => {
        v7Season = value;
      }
    );

    panel.appendChild(controls);

    const a =
      v7UniqueSeason(rowsA, v7Season)?.stats || {};

    const b =
      v7UniqueSeason(rowsB, v7Season)?.stats || {};

    const metrics = [
      ["GP", "Games Played", 0, false],
      ["G", "Goals", 0, true],
      ["A", "Assists", 0, true],
      ["PTS", "Points", 0, true],
      ["PTS/GP", "Points Per Game", 2, true],
      ["G/GP", "Goals Per Game", 2, true],
      ["A/GP", "Assists Per Game", 2, true],
      ["+/-", "Plus/Minus", 0, true],
      ["PPG", "Power-Play Goals", 0, true],
      ["PPA", "Power-Play Assists", 0, true],
      ["GWG", "Game-Winning Goals", 0, true],
      ["SPCT", "Shooting Percentage", 1, true],
      ["PIM", "Penalty Minutes", 0, false]
    ];

    v7CompareTable(
      panel,
      names,
      metrics.map(
        ([key, label, digits, highlight]) => ({
          label,
          a: a[key],
          b: b[key],
          digits,
          highlight
        })
      )
    );

    note(
      panel,
      "Green highlights the higher recorded value, " +
      "not necessarily the better overall player. " +
      "Ambiguous multi-team season records are " +
      "left unavailable rather than double-counted."
    );

    container.appendChild(panel);
  }

  function v7RecentComparison(
    container, names, gamesA, gamesB
  ) {
    const panel = section("Recent Form Comparison");

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v7Limit,
      value => {
        v7Limit = Number(value);
      }
    );

    panel.appendChild(controls);

    const a = gamesA.slice(0, v7Limit);
    const b = gamesB.slice(0, v7Limit);

    const equalSample =
      a.length === b.length &&
      a.length > 0;

    v7CompareTable(panel, names, [
      {
        label: "Available Games",
        a: a.length,
        b: b.length,
        highlight: false
      },
      ...[
        ["G", "Goals"],
        ["A", "Assists"],
        ["PTS", "Points"],
        ["S", "Shots on Goal"]
      ].map(([key, label]) => ({
        label,
        a: v3Total(a, key),
        b: v3Total(b, key),
        highlight: equalSample
      })),
      ...[
        ["PTS", "Points Per Game"],
        ["G", "Goals Per Game"],
        ["A", "Assists Per Game"],
        ["S", "Shots Per Game"]
      ].map(([key, label]) => ({
        label,
        a: v3Average(a, key),
        b: v3Average(b, key),
        digits: 2
      }))
    ]);

    note(
      panel,
      "Uses each player's most recent available " +
      "games in the selected regular season. " +
      "Totals are highlighted only when sample " +
      "sizes match."
    );

    container.appendChild(panel);
  }

  function v7HitComparison(
    container, names, gamesA, gamesB, colors
  ) {
    const panel = section("Historical Hit Rate Comparison");

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Statistic",
      [
        ["PTS", "Points"],
        ["G", "Goals"],
        ["A", "Assists"],
        ["S", "Shots on Goal"],
        ["PPG", "Power-Play Goals"]
      ],
      v7Metric,
      value => {
        v7Metric = value;
      }
    );

    v5Select(
      controls,
      "Minimum Target",
      Array.from(
        { length: 10 },
        (_, i) => [i + 1, (i + 1) + "+"]
      ),
      v7Target,
      value => {
        v7Target = Number(value);
      }
    );

    panel.appendChild(controls);

    const samples = [
      gamesA.slice(0, v7Limit),
      gamesB.slice(0, v7Limit)
    ];

    samples.forEach((games, index) => {
      const result = v6Rate(
        games,
        v7Metric,
        v7Target
      );

      panel.appendChild(
        el("h3", "", names[index])
      );

      const value = el(
        "div",
        "spp-v6-rate",
        result.rate === null
          ? "—"
          : result.rate.toFixed(1) + "%"
      );

      value.style.color = "#f1f5f9";

      panel.appendChild(value);

      const bar = el("div", "spp-v7-hit");
      const fill = el("div", "spp-v7-hit-fill");

      fill.style.background = colors[index];
      fill.style.width = (result.rate ?? 0) + "%";

      bar.appendChild(fill);
      panel.appendChild(bar);

      note(
        panel,
        result.hits + " hits in " +
        result.known + " games with data • " +
        result.missing + " missing values"
      );
    });

    note(
      panel,
      "Uses the recent-form game range above. " +
      "Historical hit rates are not predictions " +
      "of future outcomes."
    );

    container.appendChild(panel);
  }

  function v7CareerComparison(
    container, names, rowsA, rowsB, colors
  ) {
    const panel = section("Career Progression Comparison");

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Statistic",
      [
        ["PTS/GP", "Points Per Game"],
        ["PTS", "Total Points"],
        ["G", "Goals"],
        ["A", "Assists"],
        ["GP", "Games Played"],
        ["G/GP", "Goals Per Game"],
        ["A/GP", "Assists Per Game"]
      ],
      v7CareerMetric,
      value => {
        v7CareerMetric = value;
      }
    );

    panel.appendChild(controls);

    const seasons = [
      ...new Set([
        ...rowsA.map(row => row.season),
        ...rowsB.map(row => row.season)
      ])
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );

    const rows = seasons.map(season => ({
      season,
      a: v7UniqueSeason(
        rowsA, season
      )?.stats?.[v7CareerMetric],
      b: v7UniqueSeason(
        rowsB, season
      )?.stats?.[v7CareerMetric]
    }));

    const values = rows.flatMap(row => [
      row.a, row.b
    ]).filter(value =>
      value != null && value >= 0
    );

    if (!values.length) {
      note(panel, "Career chart data unavailable.");
      container.appendChild(panel);
      return;
    }

    const max = Math.max(...values, 0.01);

    const legend = el("div", "spp-v6-legend");

    names.forEach((name, index) => {
      const label = el("span", "", "● " + name);
      label.style.color = colors[index];
      legend.appendChild(label);
    });

    panel.appendChild(legend);

    const chart = el("div", "spp-v7-chart");

    rows.forEach(row => {
      const column = el("div", "spp-v7-year");
      const pair = el("div", "spp-v7-pair");

      [row.a, row.b].forEach((value, index) => {
        const bar = el("div", "spp-v7-bar");

        bar.style.height = value == null
          ? "0px"
          : (Math.max(0, value) / max * 100) + "%";

        bar.style.background = colors[index];

        if (value == null) {
          bar.style.visibility = "hidden";
        }

        bar.title =
          names[index] + " • " +
          row.season + " • " +
          v7Format(
            value,
            v7CareerMetric.includes("/") ? 2 : 0
          );

        pair.appendChild(bar);
      });

      column.append(
        pair,
        el("div", "spp-v6-label", row.season)
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    makeTable(
      panel,
      ["Season", names[0], names[1]],
      rows.map(row => [
        row.season,
        v7Format(
          row.a,
          v7CareerMetric.includes("/") ? 2 : 0
        ),
        v7Format(
          row.b,
          v7CareerMetric.includes("/") ? 2 : 0
        )
      ])
    );

    note(
      panel,
      "Regular season career records. Missing " +
      "seasons are not treated as zero. Current " +
      "seasons may be incomplete."
    );

    container.appendChild(panel);
  }

  function v7OpponentComparison(
    container, names, gamesA, gamesB
  ) {
    const panel = section(
      "Performance Against Each Other's Teams"
    );

    const teamA = String(
      athlete?.team?.id ||
      currentPlayer.teamId ||
      ""
    );

    const teamB = String(
      v7Bio?.team?.id ||
      v7Player.teamId ||
      ""
    );

    const nameA =
      athlete?.team?.displayName ||
      currentPlayer.teamName ||
      "";

    const nameB =
      v7Bio?.team?.displayName ||
      v7Teams.find(team =>
        String(team.id) === teamB
      )?.displayName ||
      "";

    if (
      (teamA && teamA === teamB) ||
      (
        nameA && nameB &&
        normalizeName(nameA) === normalizeName(nameB)
      )
    ) {
      note(
        panel,
        "Both players are on the same recorded team."
      );

      container.appendChild(panel);
      return;
    }

    function against(games, id, name) {
      return games.filter(game =>
        (id && game.opponentId === id) ||
        (
          name &&
          normalizeName(game.opponent) ===
          normalizeName(name)
        )
      );
    }

    const a = against(gamesA, teamB, nameB);
    const b = against(gamesB, teamA, nameA);

    v7CompareTable(panel, names, [
      {
        label: "Recorded Games",
        a: a.length,
        b: b.length,
        highlight: false
      },
      {
        label: "Goals",
        a: v3Total(a, "G"),
        b: v3Total(b, "G"),
        highlight: false
      },
      {
        label: "Assists",
        a: v3Total(a, "A"),
        b: v3Total(b, "A"),
        highlight: false
      },
      {
        label: "Points",
        a: v3Total(a, "PTS"),
        b: v3Total(b, "PTS"),
        highlight: false
      },
      {
        label: "Points Per Game",
        a: v3Average(a, "PTS"),
        b: v3Average(b, "PTS"),
        digits: 2
      },
      {
        label: "Shots Per Game",
        a: v3Average(a, "S"),
        b: v3Average(b, "S"),
        digits: 2
      }
    ]);

    note(
      panel,
      "Performance against the other player's " +
      "recorded current team. This does not verify " +
      "that both players appeared in the same game. " +
      "Coverage is limited to available logs."
    );

    container.appendChild(panel);
  }

  function v7RenderComparison(container) {
    if (currentPlayer.league !== "NHL") {
      const panel = section("Player Comparisons");

      note(
        panel,
        "Currently available for NHL skaters. " +
        "Additional leagues are planned."
      );

      container.appendChild(panel);
      return;
    }

    if (
      /^(G|Goalie|Goaltender)$/i.test(
        athlete?.position?.abbreviation ||
        athlete?.position?.name ||
        ""
      )
    ) {
      const panel = section("Goalie Comparisons");

      note(panel, "Coming in a future update.");
      container.appendChild(panel);
      return;
    }

    v7SearchPanel(container);

    if (!v7Player) return;

    const names = [
      athlete?.displayName || currentPlayer.name,
      v7Bio?.displayName || v7Player.name
    ];

    const teamB = v7Teams.find(team =>
      String(team.id) === String(v7Player.teamId)
    );

    const colors = [
      safeColor(
        athlete?.team?.color ||
        currentPlayer.teamColor ||
        "43a5ff"
      ),
      safeColor(
        v7Bio?.team?.color ||
        teamB?.color ||
        "f59e0b"
      )
    ];

    if (colors[0] === colors[1]) {
      colors[1] = "#f59e0b";
    }

    const matchup = section("Player vs Player");
    const versus = el("div", "spp-v7-versus");

    v7PlayerCard(
      versus,
      currentPlayer,
      athlete,
      colors[0]
    );

    v7PlayerCard(
      versus,
      v7Player,
      v7Bio,
      colors[1]
    );

    matchup.appendChild(versus);
    container.appendChild(matchup);

    const rowsA = v7SeasonRows(extendedStats);
    const rowsB = v7SeasonRows(v7Stats);

    v7SeasonComparison(
      container, names, rowsA, rowsB
    );

    function selectedGames(data) {
      return v7ParseGames(data).filter(game =>
        /regular.?season/i.test(game.season) &&
        (
          !v7Season ||
          game.season.includes(v7Season)
        )
      );
    }

    const gamesA = selectedGames(extendedLogs);
    const gamesB = selectedGames(v7Logs);

    v7RecentComparison(
      container, names, gamesA, gamesB
    );

    v7HitComparison(
      container, names, gamesA, gamesB, colors
    );

    v7CareerComparison(
      container, names, rowsA, rowsB, colors
    );

    v7OpponentComparison(
      container, names, gamesA, gamesB
    );
  }

  const v7PreviousFutureTab = renderFutureTab;

  renderFutureTab = function(container) {
    if (activeTab === "Compare") {
      v7RenderComparison(container);
      return;
    }

    v7PreviousFutureTab(container);
  };

  
  /* ==========================================
     SPORTS EDGE — V7.1
     Player Comparison Search Test
  ========================================== */

  const v71TestPlayers = [
    {
      id: "3895074",
      name: "Connor McDavid",
      position: "C",
      teamId: "6",
      teamName: "Edmonton Oilers",
      teamColor: "041E42"
    }
  ];

  v7SearchPlayers = async function(query) {
    query = query.trim();

    v7Request++;
    v7Query = query;
    v7Team = "";
    v7Busy = false;

    const search = normalizeName(query);

    v7Roster = v71TestPlayers.filter(player =>
      search.length >= 2 &&
      normalizeName(player.name).includes(search) &&
      player.id !== String(currentPlayer.id)
    );

    v7Message = v7Roster.length
      ? ""
      : "Test directory: search Connor McDavid.";

    v7Refresh();
  };

  
  /* ==========================================
     SPORTS EDGE — V7.2
     Advanced Career Comparisons
  ========================================== */

  let v72Mode = "season";

  const v72PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      v72Mode = "season";
      v72PreviousOpen(player);
    };

  const v72Style = document.createElement("style");

  v72Style.textContent = `
    .spp-v72-modes {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 20px;
    }

    .spp-v72-mode {
      background: #182235;
      color: #cbd5e1;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px 20px;
      font-weight: 700;
      cursor: pointer;
    }

    .spp-v72-mode.active {
      background: #43a5ff;
      color: #07111e;
      border-color: #43a5ff;
    }

    .spp-v72-chart {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding: 20px 0;
      margin-bottom: 15px;
    }

    .spp-v72-column {
      flex: 1;
      min-width: 70px;
      text-align: center;
    }

    .spp-v72-pair {
      height: 220px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      gap: 5px;
      border-bottom: 1px solid #475569;
    }

    .spp-v72-track {
      height: 100%;
      width: 42%;
      display: flex;
      align-items: flex-end;
      position: relative;
    }

    .spp-v72-bar {
      width: 100%;
      border-radius: 5px 5px 0 0;
      position: relative;
    }

    .spp-v72-value {
      position: absolute;
      top: -20px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 11px;
      color: #f1f5f9;
      white-space: nowrap;
    }

    .spp-v72-label {
      font-size: 12px;
      color: #94a3b8;
      margin-top: 10px;
    }

    .spp-v72-legend {
      display: flex;
      gap: 22px;
      flex-wrap: wrap;
      margin: 15px 0;
    }
  `;

  document.head.appendChild(v72Style);

  function v72BrightColor(value) {
    const hex = safeColor(value).slice(1);

    let rgb = [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16)
    ];

    const brightness =
      rgb[0] * 0.299 +
      rgb[1] * 0.587 +
      rgb[2] * 0.114;

    if (brightness < 140) {
      const amount =
        (140 - brightness) /
        (255 - brightness);

      rgb = rgb.map(value =>
        Math.round(
          value + (255 - value) * amount
        )
      );
    }

    return "#" + rgb.map(value =>
      value.toString(16).padStart(2, "0")
    ).join("");
  }

  function v72Colors(colors) {
    const result = colors.map(v72BrightColor);

    const distance = Math.sqrt(
      [1, 3, 5].reduce((sum, index) => {
        const a = parseInt(
          result[0].slice(index, index + 2), 16
        );

        const b = parseInt(
          result[1].slice(index, index + 2), 16
        );

        return sum + Math.pow(a - b, 2);
      }, 0)
    );

    if (distance < 100) {
      result[0] = "#43a5ff";
      result[1] = "#f59e0b";
    }

    return result;
  }

  function v72SeasonYear(value) {
    const text = String(value || "").trim();

    const full = text.match(
      /^(\d{4})[-–/](\d{2}|\d{4})$/
    );

    if (full) return Number(full[1]);

    const short = text.match(
      /^(\d{2})[-–/](\d{2})$/
    );

    if (short) {
      const year = Number(short[1]);

      return year >= 70
        ? 1900 + year
        : 2000 + year;
    }

    if (/^\d{8}$/.test(text)) {
      return Number(text.slice(0, 4));
    }

    return null;
  }

  function v72SeasonAge(bio, year) {
    if (!bio?.dateOfBirth || year === null) {
      return null;
    }

    const birth = new Date(bio.dateOfBirth);

    if (Number.isNaN(birth.getTime())) {
      return null;
    }

    // Age on September 15 of the starting year.
    const reference = new Date(
      Date.UTC(year, 8, 15)
    );

    let age =
      reference.getUTCFullYear() -
      birth.getUTCFullYear();

    if (
      reference.getUTCMonth() <
        birth.getUTCMonth() ||
      (
        reference.getUTCMonth() ===
          birth.getUTCMonth() &&
        reference.getUTCDate() <
          birth.getUTCDate()
      )
    ) {
      age--;
    }

    return age >= 0 ? age : null;
  }

  function v72CareerData(rows, bio) {
    const seasons = [
      ...new Set(rows.map(row => row.season))
    ];

    const records = seasons.map(season => ({
      season,
      year: v72SeasonYear(season),
      row: v7UniqueSeason(rows, season)
    })).filter(item =>
      item.year !== null
    ).sort((a, b) => a.year - b.year);

    const played = records.filter(item =>
      item.row?.stats?.GP > 0
    );

    return played.map((item, index) => ({
      season: item.season,
      year: item.year,
      age: v72SeasonAge(bio, item.year),
      experience: index + 1,
      stats: item.row.stats
    }));
  }

  v7CareerComparison = function(
    container, names, rowsA, rowsB, colors
  ) {
    const panel = section(
      "Career Progression Comparison"
    );

    const palette = v72Colors(colors);

    const modes = el("div", "spp-v72-modes");

    [
      ["season", "By Season"],
      ["age", "By Age"],
      ["experience", "By NHL Experience"]
    ].forEach(([value, label]) => {
      const button = el(
        "button",
        "spp-v72-mode" +
          (v72Mode === value ? " active" : ""),
        label
      );

      button.onclick = () => {
        v72Mode = value;
        render();
      };

      modes.appendChild(button);
    });

    panel.appendChild(modes);

    const controls = el("div", "spp-controls");

    v5Select(
      controls,
      "Statistic",
      [
        ["PTS/GP", "Points Per Game"],
        ["PTS", "Total Points"],
        ["G", "Goals"],
        ["A", "Assists"],
        ["GP", "Games Played"],
        ["G/GP", "Goals Per Game"],
        ["A/GP", "Assists Per Game"]
      ],
      v7CareerMetric,
      value => {
        v7CareerMetric = value;
      }
    );

    panel.appendChild(controls);

    const dataA = v72CareerData(rowsA, athlete);
    const dataB = v72CareerData(rowsB, v7Bio);

    if (
      v72Mode === "age" &&
      (
        !dataA.some(row => row.age !== null) ||
        !dataB.some(row => row.age !== null)
      )
    ) {
      note(
        panel,
        "Verified birth dates and season records " +
        "are required for both players."
      );

      container.appendChild(panel);
      return;
    }

    const key = v72Mode === "season"
      ? "year"
      : v72Mode;

    const keys = [
      ...new Set([
        ...dataA.map(row => row[key]),
        ...dataB.map(row => row[key])
      ])
    ].filter(value =>
      value !== null &&
      value !== undefined
    ).sort((a, b) => a - b);

    function axisLabel(value) {
      if (v72Mode === "age") {
        return "Age " + value;
      }

      if (v72Mode === "experience") {
        return "Year " + value;
      }

      return String(value) + "-" +
        String(value + 1).slice(-2);
    }

    function findRecord(data, value) {
      const matches = data.filter(
        row => row[key] === value
      );

      return matches.length === 1
        ? matches[0]
        : null;
    }

    const rows = keys.map(value => {
      const a = findRecord(dataA, value);
      const b = findRecord(dataB, value);

      return {
        label: axisLabel(value),
        seasonA: a?.season || "—",
        seasonB: b?.season || "—",
        a: v3Number(a?.stats?.[v7CareerMetric]),
        b: v3Number(b?.stats?.[v7CareerMetric])
      };
    });

    const values = rows.flatMap(row => [
      row.a, row.b
    ]).filter(value =>
      value !== null && value >= 0
    );

    if (!values.length) {
      note(panel, "Career data unavailable.");
      container.appendChild(panel);
      return;
    }

    const max = Math.max(...values, 0.01);

    const digits =
      v7CareerMetric.includes("/") ? 2 : 0;

    const legend = el(
      "div",
      "spp-v72-legend"
    );

    names.forEach((name, index) => {
      const label = el(
        "strong",
        "",
        "● " + name
      );

      label.style.color = palette[index];
      legend.appendChild(label);
    });

    panel.appendChild(legend);

    const chart = el("div", "spp-v72-chart");

    rows.forEach(row => {
      const column = el(
        "div",
        "spp-v72-column"
      );

      const pair = el("div", "spp-v72-pair");

      [row.a, row.b].forEach((value, index) => {
        const track = el(
          "div",
          "spp-v72-track"
        );

        if (value !== null && value >= 0) {
          const bar = el(
            "div",
            "spp-v72-bar"
          );

          bar.style.background = palette[index];

          bar.style.height =
            (value / max * 85) + "%";

          const label = el(
            "span",
            "spp-v72-value",
            v7Format(value, digits)
          );

          bar.title =
            names[index] + " • " +
            row.label + " • " +
            v7Format(value, digits);

          bar.appendChild(label);
          track.appendChild(bar);
        }

        pair.appendChild(track);
      });

      column.append(
        pair,
        el("div", "spp-v72-label", row.label)
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    makeTable(
      panel,
      [
        v72Mode === "age"
          ? "Age"
          : v72Mode === "experience"
            ? "NHL Season Number"
            : "Season",
        names[0] + " Season",
        names[0],
        names[1] + " Season",
        names[1]
      ],
      rows.map(row => [
        row.label,
        row.seasonA,
        v7Format(row.a, digits),
        row.seasonB,
        v7Format(row.b, digits)
      ])
    );

    if (v72Mode === "age") {
      note(
        panel,
        "Age is measured on September 15 " +
        "of each season's starting year."
      );
    }

    if (v72Mode === "experience") {
      note(
        panel,
        "Experience counts recorded NHL regular " +
        "seasons with at least one game played. " +
        "Incomplete historical records may affect " +
        "season numbering."
      );
    }

    note(
      panel,
      "Source: ESPN regular season records. " +
      "Missing values are not treated as zero. " +
      "Current seasons may be incomplete."
    );

    container.appendChild(panel);
  };

  const v72PreviousHitComparison =
    v7HitComparison;

  v7HitComparison = function(
    container, names, gamesA, gamesB, colors
  ) {
    v72PreviousHitComparison(
      container,
      names,
      gamesA,
      gamesB,
      v72Colors(colors)
    );
  };

  const v72PreviousChoosePlayer =
    v7ChoosePlayer;

  v7ChoosePlayer = async function(player) {
    const profile = requestVersion;

    const pending =
      v72PreviousChoosePlayer(player);

    const comparisonRequest = v7Request;

    await pending;

    if (
      !currentPlayer ||
      requestVersion !== profile ||
      comparisonRequest !== v7Request ||
      activeTab !== "Compare" ||
      !v7Player ||
      String(v7Player.id) !== String(player.id)
    ) return;

    requestAnimationFrame(() => {
      if (
        requestVersion !== profile ||
        comparisonRequest !== v7Request ||
        activeTab !== "Compare"
      ) return;

      const target = [
        ...root.querySelectorAll(".spp-section")
      ].find(panel =>
        panel.querySelector("h3")?.textContent ===
          "Player vs Player"
      );

      if (!target) return;

      const offset =
        (root.querySelector(".spp-topbar")
          ?.offsetHeight || 65) +
        (root.querySelector(".spp-tabs")
          ?.offsetHeight || 55) + 25;

      root.scrollTo({
        top: root.scrollTop +
          target.getBoundingClientRect().top -
          root.getBoundingClientRect().top -
          offset,
        behavior: "smooth"
      });
    });
  };

    /* ==========================================
     SPORTS EDGE — PLAYER PROFILES V7.3
     League-wide NHL player directory
  ========================================== */

  let v73Directory = [];
  let v73DirectoryTime = 0;
  let v73Pending = null;
  let v73Query = "";
  let v73Team = "";
  let v73Position = "";
  let v73Limit = 40;
  let v73Progress = "";
  let v73Failed = 0;

  const v73CacheKey = "sports-edge-nhl-directory-v73";
  const v73CacheAge = 6 * 60 * 60 * 1000;

  const v73PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {
      v73Query = "";
      v73Team = "";
      v73Position = "";
      v73Limit = 40;

      v73PreviousOpen(player);
    };

  const v73CSS = document.createElement("style");

  v73CSS.textContent = `
    .spp-v73-search {
      width: 100%;
      box-sizing: border-box;
      background: #182235;
      border: 1px solid #334155;
      border-radius: 10px;
      color: #f1f5f9;
      padding: 15px;
      font-size: 16px;
      margin-bottom: 15px;
      outline: none;
    }

    .spp-v73-search:focus {
      border-color: #43a5ff;
    }

    .spp-v73-results {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(240px, 1fr));
      gap: 10px;
      max-height: 480px;
      overflow-y: auto;
      padding: 4px;
    }

    .spp-v73-player {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: #182235;
      border: 1px solid #334155;
      border-left: 4px solid
        var(--v73-color, #43a5ff);
      border-radius: 10px;
      color: #f1f5f9;
      text-align: left;
      cursor: pointer;
      min-height: 80px;
      width: 100%;
    }

    .spp-v73-player:hover {
      background: #263750;
      border-color: #43a5ff;
    }

    .spp-v73-player:disabled {
      opacity: .55;
      cursor: wait;
    }

    .spp-v73-player img {
      width: 65px;
      height: 55px;
      object-fit: contain;
    }

    .spp-v73-player strong {
      display: block;
      font-size: 15px;
      margin-bottom: 5px;
    }

    .spp-v73-player small {
      color: #94a3b8;
      line-height: 1.5;
    }

    .spp-v73-arrow {
      margin-left: auto;
      color: #43a5ff;
      font-size: 22px;
    }

    .spp-v73-status {
      color: #94a3b8;
      font-size: 13px;
      margin: 12px 0;
    }

    .spp-v73-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 15px;
    }

    .spp-v73-progress {
      height: 6px;
      border-radius: 6px;
      background: #334155;
      overflow: hidden;
      margin: 12px 0;
    }

    .spp-v73-progress div {
      height: 100%;
      background: #43a5ff;
      transition: width .25s;
    }

    @media(max-width: 600px) {
      .spp-v73-results {
        grid-template-columns: 1fr;
      }
    }
  `;

  document.head.appendChild(v73CSS);

  function v73PositionName(value) {
    const position = String(value || "")
      .trim().toUpperCase();

    const positions = {
      C: "Center",
      LW: "Left Wing",
      RW: "Right Wing",
      L: "Left Wing",
      R: "Right Wing",
      D: "Defense",
      LD: "Defense",
      RD: "Defense",
      F: "Forward",
      G: "Goalie"
    };

    return positions[position] ||
      value || "Unknown";
  }

  function v73PositionGroup(value) {
    const position = String(value || "")
      .trim().toUpperCase();

    if (/^(D|LD|RD)$/.test(position) ||
        /DEFEN[CS]/.test(position)) {
      return "D";
    }

    if (/^(C|LW|RW|L|R|F|W)$/.test(position) ||
        /CENTER|CENTRE|WING|FORWARD/.test(position)) {
      return "F";
    }

    return "";
  }

  function v73ReadCache() {
    try {
      const saved = JSON.parse(
        localStorage.getItem(v73CacheKey)
      );

      if (
        !saved ||
        !Array.isArray(saved.players) ||
        !Array.isArray(saved.teams) ||
        !saved.players.length ||
        Date.now() - saved.time > v73CacheAge
      ) return;

      v73Directory = saved.players;
      v7Teams = saved.teams;
      v73DirectoryTime = saved.time;
      v73Failed = saved.failed || 0;

    } catch (error) {
      console.warn(
        "Sports Edge directory cache:",
        error
      );
    }
  }

  function v73SaveCache() {
    try {
      localStorage.setItem(
        v73CacheKey,
        JSON.stringify({
          time: v73DirectoryTime,
          players: v73Directory,
          teams: v7Teams,
          failed: v73Failed
        })
      );
    } catch (error) {
      // Search still works without local storage.
    }
  }

  v73ReadCache();

  async function v73GetRoster(team) {
    const teamId = String(team.id);

    const data = await fetchJSON(
      "https://site.api.espn.com/apis/site/v2/" +
      "sports/hockey/nhl/teams/" +
      encodeURIComponent(teamId) +
      "/roster"
    );

    if (!data) return null;

    const found = new Map();

    function collect(items, groupName = "") {
      if (!Array.isArray(items)) return;

      items.forEach(item => {
        if (Array.isArray(item?.items)) {
          collect(
            item.items,
            item.position ||
            item.name ||
            groupName
          );
          return;
        }

        const player = item?.athlete || item;

        if (!player?.id) return;

        const name =
          player.displayName ||
          player.fullName ||
          [
            player.firstName,
            player.lastName
          ].filter(Boolean).join(" ");

        if (!name) return;

        const position =
          player.position?.abbreviation ||
          player.position?.displayName ||
          player.position?.name ||
          "";

        const positionText =
          position + " " + groupName;

        if (
          /^(G|Goalie|Goaltender)$/i.test(position) ||
          /goalie|goaltender/i.test(positionText)
        ) return;

        if (!v73PositionGroup(position)) return;

        found.set(String(player.id), {
          id: String(player.id),
          name,
          position,
          teamId,
          teamName: team.displayName,
          teamColor: team.color,
          headshot:
            player.headshot?.href ||
            "https://a.espncdn.com/i/headshots/" +
            "nhl/players/full/" +
            player.id + ".png"
        });
      });
    }

    collect(data.athletes);
    collect(data.roster);

    return found.size
      ? [...found.values()]
      : null;
  }

  function v73Notify() {
    if (
      currentPlayer &&
      activeTab === "Compare"
    ) {
      root.querySelector(".spp-v73-panel")
        ?.dispatchEvent(
          new Event("directoryupdate")
        );
    }
  }

  async function v73LoadDirectory(force = false) {
    if (v73Pending) return v73Pending;

    if (
      !force &&
      v73Directory.length &&
      Date.now() - v73DirectoryTime < v73CacheAge
    ) return;

    v73Pending = (async () => {
      v73Progress = "Loading NHL teams...";
      v73Notify();

      const data = await fetchJSON(
        "https://site.api.espn.com/apis/site/v2/" +
        "sports/hockey/nhl/teams?limit=100"
      );

      const teams = (
        data?.sports?.[0]?.leagues?.[0]?.teams || []
      ).map(item => item.team)
        .filter(team => team?.id);

      if (teams.length) {
        v7Teams = teams.sort((a, b) =>
          String(a.displayName).localeCompare(
            String(b.displayName)
          )
        );
      }

      if (!v7Teams.length) {
        v73Progress =
          "Team directory unavailable. Please retry.";
        return;
      }

      const found = new Map();
      const successfulTeams = new Set();

      let completed = 0;
      let nextTeam = 0;

      v73Failed = 0;

      async function worker() {
        while (nextTeam < v7Teams.length) {
          const team = v7Teams[nextTeam++];

          let players = null;

          try {
            players = await v73GetRoster(team);
          } catch (error) {
            console.warn(error);
          }

          if (players?.length) {
            successfulTeams.add(String(team.id));

            v7RosterCache.set(
              String(team.id),
              players
            );

            players.forEach(player => {
              found.set(player.id, player);
            });

          } else {
            v73Failed++;
          }

          completed++;

          v73Progress =
            "Loading rosters: " +
            completed + " / " +
            v7Teams.length + " teams";

          v73Notify();
        }
      }

      await Promise.all(
        Array.from(
          {
            length: Math.min(4, v7Teams.length)
          },
          () => worker()
        )
      );

      // Retain previous roster data only
      // for teams whose refresh failed.
      v73Directory.forEach(player => {
        if (
          !successfulTeams.has(
            String(player.teamId)
          ) &&
          !found.has(player.id)
        ) {
          found.set(player.id, player);
        }
      });

      v73Directory = [...found.values()].sort(
        (a, b) => a.name.localeCompare(b.name)
      );

      v73DirectoryTime = Date.now();

      if (v73Directory.length) {
        v73SaveCache();
      }

      v73Progress = "";

    })();

    try {
      await v73Pending;

    } catch (error) {
      v73Progress =
        "Directory loading failed. Please retry.";

    } finally {
      v73Pending = null;
      v73Notify();
    }
  }

  function v73Matches(player) {
    if (
      String(player.id) ===
      String(currentPlayer?.id)
    ) return false;

    if (
      v73Team &&
      String(player.teamId) !== v73Team
    ) return false;

    if (
      v73Position &&
      v73PositionGroup(player.position) !==
        v73Position
    ) return false;

    const name = normalizeName(player.name);

    const words = v73Query
      .trim()
      .split(/\s+/)
      .map(normalizeName)
      .filter(Boolean);

    return words.every(word =>
      name.includes(word)
    );
  }

  function v73Select(
    parent, label, options, value, onChange
  ) {
    const select = el("select");

    select.setAttribute("aria-label", label);

    options.forEach(([key, text]) => {
      const option = el("option", "", text);
      option.value = key;
      select.appendChild(option);
    });

    select.value = value;

    select.onchange = () => {
      onChange(select.value);
    };

    parent.appendChild(select);

    return select;
  }

  v7SearchPanel = function(container) {
    const panel = section(
      "Find a Comparison Player"
    );

    panel.classList.add("spp-v73-panel");

    const input = el(
      "input",
      "spp-v73-search"
    );

    input.type = "search";
    input.placeholder =
      "Search any NHL skater...";
    input.value = v73Query;

    input.setAttribute(
      "aria-label",
      "Search NHL skaters"
    );

    panel.appendChild(input);

    const controls = el("div", "spp-controls");

    panel.appendChild(controls);

    const status = el(
      "div",
      "spp-v73-status"
    );

    panel.appendChild(status);

    const results = el(
      "div",
      "spp-v73-results"
    );

    panel.appendChild(results);

    const actions = el(
      "div",
      "spp-v73-actions"
    );

    panel.appendChild(actions);

    function drawControls() {
      controls.replaceChildren();

      v73Select(
        controls,
        "Filter by NHL team",
        [
          ["", "All NHL Teams"],
          ...v7Teams.map(team => [
            String(team.id),
            team.displayName
          ])
        ],
        v73Team,
        value => {
          v73Team = value;
          v73Limit = 40;
          drawResults();
        }
      );

      v73Select(
        controls,
        "Filter by position",
        [
          ["", "All Skaters"],
          ["F", "Forwards"],
          ["D", "Defensemen"]
        ],
        v73Position,
        value => {
          v73Position = value;
          v73Limit = 40;
          drawResults();
        }
      );
    }

    function drawResults() {
      results.replaceChildren();
      actions.replaceChildren();

      const players =
        v73Directory.filter(v73Matches);

      const messages = [];

      if (v73Progress) {
        messages.push(v73Progress);
      }

      if (v73Directory.length) {
        messages.push(
          players.length + " matching skaters"
        );

        messages.push(
          v73Directory.length +
          " players in directory"
        );
      }

      if (v73Failed && !v73Pending) {
        messages.push(
          v73Failed +
          " team rosters could not be refreshed"
        );
      }

      status.textContent =
        messages.join(" • ");

      if (
        !players.length &&
        !v73Pending &&
        v73Directory.length
      ) {
        note(
          results,
          "No matching players. Try another " +
          "name or change your filters."
        );
      }

      players.slice(0, v73Limit)
        .forEach(player => {
          const button = el(
            "button",
            "spp-v73-player"
          );

          button.type = "button";
          button.disabled = v7Busy;

          button.style.setProperty(
            "--v73-color",
            safeColor(player.teamColor)
          );

          if (player.headshot) {
            const image = el("img");

            image.src = player.headshot;
            image.alt = "";
            image.loading = "lazy";

            image.onerror = () =>
              image.remove();

            button.appendChild(image);
          }

          const info = el("div");

          info.appendChild(
            el("strong", "", player.name)
          );

          info.appendChild(
            el(
              "small",
              "",
              player.teamName + " • " +
              v73PositionName(player.position)
            )
          );

          button.appendChild(info);

          button.appendChild(
            el("span", "spp-v73-arrow", "›")
          );

          button.onclick = () => {
            v7ChoosePlayer(player);
          };

          results.appendChild(button);
        });

      if (players.length > v73Limit) {
        const more = el(
          "button",
          "spp-back",
          "Show More Players"
        );

        more.onclick = () => {
          v73Limit += 40;
          drawResults();
        };

        actions.appendChild(more);
      }

      const refresh = el(
        "button",
        "spp-back",
        v73Pending
          ? "Loading Directory..."
          : v73Directory.length
            ? "Refresh Player Directory"
            : "Load Player Directory"
      );

      refresh.disabled =
        Boolean(v73Pending) || v7Busy;

      refresh.onclick = () => {
        v73LoadDirectory(true);
      };

      actions.appendChild(refresh);

      if (
        v73Query ||
        v73Team ||
        v73Position
      ) {
        const clear = el(
          "button",
          "spp-back",
          "Clear Filters"
        );

        clear.onclick = () => {
          v73Query = "";
          v73Team = "";
          v73Position = "";
          v73Limit = 40;
          input.value = "";

          drawControls();
          drawResults();
        };

        actions.appendChild(clear);
      }
    }

    input.oninput = () => {
      v73Query = input.value;
      v73Limit = 40;
      drawResults();
    };

    panel.addEventListener(
      "directoryupdate",
      () => {
        drawControls();
        drawResults();
      }
    );

    drawControls();
    drawResults();

    if (v7Message) {
      note(panel, v7Message);
    }

    note(
      panel,
      "Source: ESPN NHL team rosters. " +
      "Directory cached for six hours. " +
      "Goalies are excluded from skater comparisons. " +
      "Roster availability may vary."
    );

    container.appendChild(panel);

    if (
      !v73Pending &&
      (
        !v73Directory.length ||
        Date.now() - v73DirectoryTime >
          v73CacheAge
      )
    ) {
      v73LoadDirectory();
    }
  };

    /* ==========================================
     SPORTS EDGE — V7.3.1
     Local NHL Player Directory
  ========================================== */

  v73Directory = [];
  v7Teams = [];
  v73DirectoryTime = 0;
  v73Failed = 0;

  v73LoadDirectory = async function(force = false) {
    if (v73Pending) return v73Pending;

    if (!force && v73Directory.length) return;

    v73Progress = "Loading local player directory...";

    v73Pending = (async () => {
      const data = await fetchJSON(
        "./nhl-players.json?v=1"
      );

      if (
        !data ||
        !Array.isArray(data.players) ||
        !Array.isArray(data.teams)
      ) {
        throw new Error("Invalid player directory");
      }

      const found = new Map();

      data.players.forEach(player => {
        if (
          !player.id ||
          !player.name ||
          !v73PositionGroup(player.position)
        ) return;

        found.set(String(player.id), {
          ...player,
          id: String(player.id),
          teamId: String(player.teamId)
        });
      });

      v73Directory = [...found.values()].sort(
        (a, b) => a.name.localeCompare(b.name)
      );

      v7Teams = data.teams.sort(
        (a, b) => a.displayName.localeCompare(
          b.displayName
        )
      );

      v73DirectoryTime = Date.now();
      v73Failed = 0;

      v73Progress =
        "Local test directory loaded";

    })();

    v73Notify();

    try {
      await v73Pending;

    } catch (error) {
      v73Progress =
        "Local directory unavailable. Please retry.";

      console.warn(error);

    } finally {
      v73Pending = null;
      v73Notify();
    }
  };

  const v731PreviousSearchPanel = v7SearchPanel;

  v7SearchPanel = function(container) {
    v731PreviousSearchPanel(container);

    const panel = container.querySelector(
      ".spp-v73-panel"
    );

    if (!panel) return;

    const input = panel.querySelector(
      ".spp-v73-search"
    );

    if (input) {
      input.placeholder = "Search test players...";
    }

    panel.querySelectorAll(".spp-muted")
      .forEach(item => {
        if (
          item.textContent.startsWith(
            "Source: ESPN NHL team rosters."
          )
        ) {
          item.textContent =
            "Source: Local Sports Edge test directory. " +
            "Player statistics provided by ESPN. " +
            "Full roster coverage pending.";
        }
      });
  };

  
  /* =========================================
     SPORTS EDGE V8.1
     GOALIE ANALYTICS - TEST MODE
  ========================================= */

  let v81Limit = 5;

  // Fictional statistics for development only.
  const v81Games = [
    { opponent: "TOR", shots: 34, saves: 32, minutes: 60, result: "W" },
    { opponent: "BOS", shots: 29, saves: 26, minutes: 60, result: "L" },
    { opponent: "MTL", shots: 31, saves: 31, minutes: 60, result: "W" },
    { opponent: "OTT", shots: 38, saves: 35, minutes: 60, result: "W" },
    { opponent: "BUF", shots: 27, saves: 25, minutes: 60, result: "W" },
    { opponent: "DET", shots: 33, saves: 29, minutes: 60, result: "L" },
    { opponent: "FLA", shots: 36, saves: 34, minutes: 60, result: "W" },
    { opponent: "TBL", shots: 30, saves: 27, minutes: 60, result: "L" },
    { opponent: "NYR", shots: 32, saves: 30, minutes: 60, result: "W" },
    { opponent: "NJD", shots: 28, saves: 28, minutes: 60, result: "W" },
    { opponent: "CAR", shots: 35, saves: 32, minutes: 60, result: "W" },
    { opponent: "WSH", shots: 26, saves: 22, minutes: 60, result: "L" },
    { opponent: "PIT", shots: 29, saves: 27, minutes: 60, result: "W" },
    { opponent: "PHI", shots: 31, saves: 28, minutes: 60, result: "L" },
    { opponent: "NYI", shots: 25, saves: 24, minutes: 60, result: "W" },
    { opponent: "EDM", shots: 40, saves: 36, minutes: 60, result: "L" },
    { opponent: "CGY", shots: 28, saves: 26, minutes: 60, result: "W" },
    { opponent: "VAN", shots: 33, saves: 33, minutes: 60, result: "W" },
    { opponent: "WPG", shots: 37, saves: 34, minutes: 60, result: "W" },
    { opponent: "COL", shots: 39, saves: 35, minutes: 60, result: "L" }
  ];

  function v81Calculate(games) {

    const total = key => games.reduce(
      (sum, game) => sum + game[key], 0
    );

    const shots = total("shots");
    const saves = total("saves");
    const minutes = total("minutes");
    const goals = shots - saves;

    return {
      gp: games.length,
      wins: games.filter(g => g.result === "W").length,
      losses: games.filter(g => g.result === "L").length,
      shutouts: games.filter(g => g.shots === g.saves).length,
      shots,
      saves,
      goals,
      minutes,
      savePercentage: shots
        ? (saves / shots).toFixed(3)
        : "—",
      gaa: minutes
        ? (goals * 60 / minutes).toFixed(2)
        : "—",
      savesPerGame: games.length
        ? (saves / games.length).toFixed(2)
        : "—"
    };
  }

  function v81StatCards(parent, games) {

    const data = v81Calculate(games);

    statGrid(parent, [
      ["Games Played", data.gp],
      ["Wins", data.wins],
      ["Losses", data.losses],
      ["Save Percentage", data.savePercentage],
      ["Goals Against Average", data.gaa],
      ["Shutouts", data.shutouts],
      ["Shots Against", data.shots],
      ["Saves", data.saves],
      ["Goals Against", data.goals],
      ["Saves Per Game", data.savesPerGame],
      ["Minutes Played", data.minutes]
    ]);
  }

  function v81Chart(parent, games) {

    const chart = el("div", "");

    chart.style.display = "flex";
    chart.style.alignItems = "flex-end";
    chart.style.gap = "10px";
    chart.style.height = "210px";
    chart.style.overflowX = "auto";
    chart.style.padding = "16px 0";

    const maximum = Math.max(
      1, ...games.map(game => game.shots)
    );

    [...games].reverse().forEach(game => {

      const column = el("div", "");

      column.style.flex = "1";
      column.style.minWidth = "32px";
      column.style.textAlign = "center";

      const value = el("div", "", game.saves);

      value.style.fontSize = "12px";
      value.style.marginBottom = "5px";

      const bar = el("div", "");

      bar.style.height =
        (game.saves / maximum * 145) + "px";

      bar.style.background = "#38bdf8";
      bar.style.borderRadius = "5px 5px 0 0";

      bar.title =
        game.opponent + ": " +
        game.saves + " saves on " +
        game.shots + " shots";

      const label = el(
        "div", "", game.opponent
      );

      label.style.fontSize = "11px";
      label.style.marginTop = "7px";

      column.append(value, bar, label);
      chart.appendChild(column);
    });

    parent.appendChild(chart);
  }

  function v81RenderGoalie(container) {

    const intro = section("Goalie Analytics Lab");

    const warning = el(
      "p",
      "spp-muted",
      "DEMO MODE — Fictional test statistics. " +
      "These numbers do not represent any real player."
    );

    warning.style.color = "#fbbf24";

    intro.appendChild(warning);
    container.appendChild(intro);

    const season = section("Sample Season Statistics");

    v81StatCards(season, v81Games);

    container.appendChild(season);

    const recent = section("Recent Form");

    const controls = el("div", "");

    controls.style.display = "flex";
    controls.style.gap = "8px";
    controls.style.marginBottom = "16px";

    [5, 10, 20].forEach(limit => {

      const button = el(
        "button",
        "spp-tab" +
        (v81Limit === limit ? " active" : ""),
        "Last " + limit
      );

      button.onclick = () => {
        v81Limit = limit;
        render();
      };

      controls.appendChild(button);
    });

    recent.appendChild(controls);

    const games = v81Games.slice(0, v81Limit);

    v81StatCards(recent, games);

    container.appendChild(recent);

    const chart = section("Saves Per Game");

    v81Chart(chart, games);

    container.appendChild(chart);

    const logs = section("Goalie Game Logs");

    makeTable(
      logs,
      [
        "Opponent",
        "Result",
        "SA",
        "SV",
        "GA",
        "SV%",
        "TOI"
      ],
      games.map(game => [
        game.opponent,
        game.result,
        game.shots,
        game.saves,
        game.shots - game.saves,
        game.shots
          ? (game.saves / game.shots).toFixed(3)
          : "—",
        game.minutes + ":00"
      ])
    );

    logs.appendChild(
      el(
        "p",
        "spp-muted",
        "SA: Shots Against | SV: Saves | " +
        "GA: Goals Against | SV%: Save Percentage | " +
        "TOI: Time on Ice"
      )
    );

    container.appendChild(logs);
  }

  const v81PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v81PreviousTabs(container);

    if (currentPlayer?.league !== "NHL") return;

    const navigation =
      container.querySelector(".spp-tabs");

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "Goalie Lab" ? " active" : ""),
      "Goalie Lab"
    );

    button.onclick = () => {
      activeTab = "Goalie Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v81PreviousFutureTab = renderFutureTab;

  renderFutureTab = function(container) {

    if (activeTab === "Goalie Lab") {
      v81RenderGoalie(container);
      return;
    }

    v81PreviousFutureTab(container);
  };

  
  /* =========================================
     SPORTS EDGE V8.2
     GOALIE SPLITS AND TRENDS
  ========================================= */

  let v82Split = "venue";
  let v82Metric = "saves";
  let v82Range = 20;
  let v82Rolling = 5;

  const v82Metrics = {
    saves: "Saves",
    shots: "Shots Against",
    percentage: "Save Percentage",
    goals: "Goals Against"
  };

  // Additional fictional game information.
  const v82Games = v81Games.map((game, index) => {

    const date = new Date(
      Date.UTC(2026, 11, 14 - index * 3)
    );

    return {
      ...game,
      date: date.toISOString(),
      venue: index % 2 === 0 ? "Home" : "Away",
      month: date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
      }),
      goals: game.shots - game.saves,
      percentage: game.shots
        ? game.saves / game.shots
        : null
    };
  });

  const v82Style = el("style");

  v82Style.textContent = `
    .spp-v82-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 18px;
    }

    .spp-v82-control {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
      min-width: 130px;
    }

    .spp-v82-control select {
      background: #17212e;
      color: #fff;
      border: 1px solid #344154;
      border-radius: 7px;
      padding: 10px;
      width: 100%;
    }

    .spp-v82-chart {
      background: #101923;
      border-radius: 10px;
      padding: 12px;
      overflow-x: auto;
      margin: 14px 0;
    }

    .spp-v82-chart svg {
      display: block;
      width: 100%;
      min-width: 560px;
    }

    .spp-v82-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 12px;
      color: #aab6c5;
      margin-top: 12px;
    }
  `;

  document.head.appendChild(v82Style);

  function v82Select(
    parent, label, options, selected, callback
  ) {

    const wrapper = el("div", "spp-v82-control");

    wrapper.appendChild(
      el("span", "spp-muted", label)
    );

    const select = el("select");

    select.setAttribute("aria-label", label);

    options.forEach(([value, name]) => {

      const option = el("option", "", name);

      option.value = value;
      option.selected =
        String(value) === String(selected);

      select.appendChild(option);
    });

    select.onchange = () => {
      callback(select.value);
      render();
    };

    wrapper.appendChild(select);
    parent.appendChild(wrapper);
  }

  function v82RenderSplits(container) {

    const panel = section("Goalie Performance Splits");

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home / Away"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["month", "Month"]
      ],
      v82Split,
      value => v82Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v82Games.forEach(game => {

      let key = game[v82Split];

      if (v82Split === "result") {
        key = key === "W" ? "Wins" : "Losses";
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    const rows = [];

    groups.forEach((games, name) => {

      const stats = v81Calculate(games);

      rows.push([
        name,
        stats.gp,
        stats.wins,
        stats.losses,
        stats.shots,
        stats.saves,
        stats.goals,
        stats.savePercentage,
        stats.gaa,
        stats.savesPerGame,
        stats.shutouts
      ]);
    });

    const total = v81Calculate(v82Games);

    rows.push([
      "Overall",
      total.gp,
      total.wins,
      total.losses,
      total.shots,
      total.saves,
      total.goals,
      total.savePercentage,
      total.gaa,
      total.savesPerGame,
      total.shutouts
    ]);

    makeTable(
      panel,
      [
        "Split", "GP", "W", "L",
        "SA", "SV", "GA", "SV%",
        "GAA", "SV/GP", "SO"
      ],
      rows
    );

    panel.appendChild(
      el(
        "p",
        "spp-muted",
        "Save percentage is calculated using total " +
        "saves divided by total shots against. " +
        "GAA is calculated per 60 minutes played."
      )
    );

    container.appendChild(panel);
  }

  function v82Format(value, metric) {

    if (value === null ||
        value === undefined ||
        !Number.isFinite(value)) {
      return "—";
    }

    return metric === "percentage"
      ? value.toFixed(3)
      : value.toFixed(2);
  }

  function v82MetricValue(games, metric) {

    if (!games.length) return null;

    if (metric === "percentage") {

      const shots = games.reduce(
        (sum, game) => sum + game.shots, 0
      );

      const saves = games.reduce(
        (sum, game) => sum + game.saves, 0
      );

      return shots ? saves / shots : null;
    }

    return games.reduce(
      (sum, game) => sum + game[metric], 0
    ) / games.length;
  }

  function v82RollingValues(games, metric, size) {

    return games.map((game, index) => {

      if (index + 1 < size) return null;

      const window = games.slice(
        index - size + 1,
        index + 1
      );

      return v82MetricValue(window, metric);
    });
  }

  function v82SVG(tag, attributes = {}) {

    const node = document.createElementNS(
      "http://www.w3.org/2000/svg",
      tag
    );

    Object.entries(attributes).forEach(
      ([key, value]) => {
        node.setAttribute(key, value);
      }
    );

    return node;
  }

  function v82Text(svg, x, y, text, anchor = "middle") {

    const node = v82SVG("text", {
      x,
      y,
      fill: "#aab6c5",
      "font-size": 11,
      "text-anchor": anchor
    });

    node.textContent = text;

    svg.appendChild(node);
  }

  function v82TrendChart(
    parent, games, rolling, metric
  ) {

    const wrapper = el("div", "spp-v82-chart");

    const width = 900;
    const height = 320;

    const left = 58;
    const right = 20;
    const top = 25;
    const bottom = 45;

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const values = games.map(game => game[metric]);

    const valid = [
      ...values,
      ...rolling.filter(value => value !== null)
    ].filter(Number.isFinite);

    let minimum = metric === "percentage"
      ? Math.max(0, Math.floor(
          (Math.min(...valid) - 0.02) * 20
        ) / 20)
      : 0;

    let maximum = metric === "percentage"
      ? 1
      : Math.max(1, Math.ceil(
          Math.max(...valid) * 1.15
        ));

    if (maximum <= minimum) {
      maximum = minimum + 1;
    }

    const y = value =>
      top + plotHeight -
      ((value - minimum) /
        (maximum - minimum)) * plotHeight;

    const step = plotWidth / games.length;

    const x = index =>
      left + step * index + step / 2;

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": v82Metrics[metric] +
        " and rolling average"
    });

    for (let i = 0; i <= 4; i++) {

      const value = minimum +
        (maximum - minimum) * i / 4;

      const lineY = y(value);

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - right,
          y1: lineY,
          y2: lineY,
          stroke: "#293646",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        lineY + 4,
        metric === "percentage"
          ? value.toFixed(3)
          : value.toFixed(1),
        "end"
      );
    }

    games.forEach((game, index) => {

      const value = game[metric];

      if (!Number.isFinite(value)) return;

      const bar = v82SVG("rect", {
        x: x(index) - step * 0.3,
        y: y(value),
        width: step * 0.6,
        height: Math.max(
          0, y(minimum) - y(value)
        ),
        rx: 3,
        fill: "#38bdf8",
        opacity: 0.85
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + ": " +
        v82Format(value, metric);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      v82Text(
        svg,
        x(index),
        height - 20,
        game.opponent
      );
    });

    let path = "";
    let started = false;

    rolling.forEach((value, index) => {

      if (!Number.isFinite(value)) {
        started = false;
        return;
      }

      path +=
        (started ? " L " : " M ") +
        x(index) + " " + y(value);

      started = true;
    });

    if (path) {

      svg.appendChild(
        v82SVG("path", {
          d: path,
          fill: "none",
          stroke: "#fbbf24",
          "stroke-width": 3,
          "stroke-linejoin": "round"
        })
      );
    }

    rolling.forEach((value, index) => {

      if (!Number.isFinite(value)) return;

      const dot = v82SVG("circle", {
        cx: x(index),
        cy: y(value),
        r: 4,
        fill: "#fbbf24"
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        v82Rolling + "-game rolling: " +
        v82Format(value, metric);

      dot.appendChild(tooltip);
      svg.appendChild(dot);
    });

    wrapper.appendChild(svg);

    const legend = el("div", "spp-v82-legend");

    const bars = el(
      "span", "", "■ " + v82Metrics[metric]
    );

    bars.style.color = "#38bdf8";

    const line = el(
      "span", "",
      "━ " + v82Rolling + "-Game Rolling Average"
    );

    line.style.color = "#fbbf24";

    legend.append(bars, line);
    wrapper.appendChild(legend);

    parent.appendChild(wrapper);
  }

  function v82RenderTrends(container) {

    const panel = section("Goalie Performance Trends");

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v82Metrics),
      v82Metric,
      value => v82Metric = value
    );

    v82Select(
      controls,
      "Games Displayed",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v82Range,
      value => v82Range = Number(value)
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [5, "5 Games"],
        [10, "10 Games"],
        [20, "20 Games"]
      ],
      v82Rolling,
      value => v82Rolling = Number(value)
    );

    panel.appendChild(controls);

    const chronological = [...v82Games].reverse();

    const allRolling = v82RollingValues(
      chronological,
      v82Metric,
      v82Rolling
    );

    const games = chronological.slice(-v82Range);
    const rolling = allRolling.slice(-v82Range);

    const values = games.map(
      game => game[v82Metric]
    ).filter(Number.isFinite);

    const average = v82MetricValue(
      games, v82Metric
    );

    const arithmeticMean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + Math.pow(
            value - arithmeticMean, 2
          ),
        0
      ) / values.length
    );

    statGrid(panel, [
      ["Games Displayed", games.length],
      [
        "Average",
        v82Format(average, v82Metric)
      ],
      [
        "Highest Recorded",
        v82Format(Math.max(...values), v82Metric)
      ],
      [
        "Lowest Recorded",
        v82Format(Math.min(...values), v82Metric)
      ],
      [
        "Latest Rolling Average",
        v82Format(
          rolling[rolling.length - 1],
          v82Metric
        )
      ],
      [
        "Standard Deviation",
        v82Format(deviation, v82Metric)
      ]
    ]);

    v82TrendChart(
      panel,
      games,
      rolling,
      v82Metric
    );

    panel.appendChild(
      el(
        "p",
        "spp-muted",
        "Lower standard deviation indicates less " +
        "game-to-game variation. For save percentage, " +
        "rolling averages are weighted by shots faced. " +
        "The chart may use a shortened vertical scale."
      )
    );

    const rows = games.map((game, index) => [
      new Date(game.date).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC"
        }
      ),
      game.opponent,
      game.venue,
      game.result,
      v82Format(game[v82Metric], v82Metric),
      v82Format(rolling[index], v82Metric)
    ]).reverse();

    makeTable(
      panel,
      [
        "Date",
        "Opponent",
        "Venue",
        "Result",
        v82Metrics[v82Metric],
        "Rolling Average"
      ],
      rows
    );

    container.appendChild(panel);
  }

  function v82RenderConsistency(container) {

    const panel = section("Goalie Consistency");

    const games = v82Games.slice(0, v82Range);

    const thresholds = [
      [".900+ Save Percentage", 0.900],
      [".910+ Save Percentage", 0.910],
      [".920+ Save Percentage", 0.920],
      [".930+ Save Percentage", 0.930],
      [".950+ Save Percentage", 0.950]
    ];

    const rows = thresholds.map(
      ([label, target]) => {

        const hits = games.filter(
          game => game.percentage >= target
        ).length;

        return [
          label,
          hits,
          games.length,
          (hits / games.length * 100)
            .toFixed(1) + "%"
        ];
      }
    );

    makeTable(
      panel,
      ["Performance Threshold", "Hits", "GP", "Rate"],
      rows
    );

    panel.appendChild(
      el(
        "p",
        "spp-muted",
        "Based on the selected game range. " +
        "These are fictional historical frequencies, " +
        "not predictions of future performance."
      )
    );

    container.appendChild(panel);
  }

  const v82PreviousGoalie = v81RenderGoalie;

  v81RenderGoalie = function(container) {

    v82PreviousGoalie(container);

    v82RenderSplits(container);
    v82RenderTrends(container);
    v82RenderConsistency(container);
  };

  
  /* =========================================
     SPORTS EDGE V8.3
     ADVANCED GOALIE ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v83Metric = "saves";
  let v83Target = 30;
  let v83Range = 20;
  let v83Baseline = 0.905;
  let v83CareerMetric = "percentage";

  const v83Metrics = {
    saves: "Saves",
    shots: "Shots Against",
    percentage: "Save Percentage",
    goals: "Goals Against"
  };

  function v83FormatPercentage(value) {
    return Number.isFinite(value)
      ? value.toFixed(3)
      : "—";
  }

  function v83GSAA(games, baseline) {

    return games.reduce(
      (total, game) =>
        total + game.saves -
        game.shots * baseline,
      0
    );
  }

  function v83QualityStart(game) {

    return game.percentage >= v83Baseline ||
      (
        game.goals <= 2 &&
        game.percentage >= 0.885
      );
  }

  function v83RenderHitRates(container) {

    const panel = section(
      "Historical Performance Hit Rates"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v83Metrics),
      v83Metric,
      value => {

        v83Metric = value;

        v83Target =
          value === "percentage" ? 0.920 :
          value === "goals" ? 2 : 30;
      }
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v83Range,
      value => v83Range = Number(value)
    );

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.appendChild(
      el("span", "spp-muted", "Custom Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.max =
      v83Metric === "percentage" ? "1" : "100";

    input.step =
      v83Metric === "percentage" ? "0.005" : "1";

    input.value = v83Target;

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #344154;" +
      "border-radius:7px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v83Target = value;
      render();
    };

    targetControl.appendChild(input);
    controls.appendChild(targetControl);
    panel.appendChild(controls);

    const games = v82Games.slice(0, v83Range);

    const hits = games.filter(
      game => game[v83Metric] >= v83Target
    ).length;

    const rate = hits / games.length * 100;

    statGrid(panel, [
      ["Threshold", v83Target + "+"],
      ["Games Hit", hits],
      ["Games Missed", games.length - hits],
      ["Games Evaluated", games.length],
      ["Historical Hit Rate", rate.toFixed(1) + "%"]
    ]);

    const progress = el("div");

    progress.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:10px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + rate + "%;";

    progress.appendChild(fill);
    panel.appendChild(progress);

    const thresholds =
      v83Metric === "percentage"
        ? [0.900, 0.910, 0.920, 0.930, 0.950]
        : v83Metric === "goals"
          ? [1, 2, 3, 4, 5]
          : [20, 25, 30, 35, 40];

    makeTable(
      panel,
      ["Threshold", "Hits", "GP", "Hit Rate"],
      thresholds.map(target => {

        const count = games.filter(
          game => game[v83Metric] >= target
        ).length;

        return [
          (
            v83Metric === "percentage"
              ? target.toFixed(3)
              : target
          ) + "+",
          count,
          games.length,
          (count / games.length * 100)
            .toFixed(1) + "%"
        ];
      })
    );

    makeTable(
      panel,
      ["Opponent", v83Metrics[v83Metric], "Outcome"],
      games.map(game => [
        game.opponent,
        v83Metric === "percentage"
          ? game.percentage.toFixed(3)
          : game[v83Metric],
        game[v83Metric] >= v83Target
          ? "HIT"
          : "MISS"
      ])
    );

    note(
      panel,
      "Fictional historical frequencies. " +
      "These are not betting probabilities " +
      "or predictions."
    );

    container.appendChild(panel);
  }

  function v83RenderAdvanced(container) {

    const panel = section(
      "Advanced Goaltending Metrics"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Reference Save Percentage",
      [
        [0.895, ".895"],
        [0.900, ".900"],
        [0.905, ".905"],
        [0.910, ".910"],
        [0.915, ".915"]
      ],
      v83Baseline,
      value => v83Baseline = Number(value)
    );

    panel.appendChild(controls);

    const games = v82Games;
    const stats = v81Calculate(games);

    const gsaa = v83GSAA(
      games, v83Baseline
    );

    const expectedGoals =
      stats.shots * (1 - v83Baseline);

    const qualityStarts = games.filter(
      v83QualityStart
    ).length;

    const poorStarts = games.filter(
      game => game.percentage < 0.850
    ).length;

    statGrid(panel, [
      [
        "Reference SV%",
        v83Baseline.toFixed(3)
      ],
      [
        "Goals Saved Above Average",
        gsaa.toFixed(2)
      ],
      [
        "GSAA Per Game",
        (gsaa / games.length).toFixed(2)
      ],
      [
        "Reference Goals Against",
        expectedGoals.toFixed(2)
      ],
      [
        "Actual Goals Against",
        stats.goals
      ],
      [
        "Quality Starts",
        qualityStarts
      ],
      [
        "Quality Start Percentage",
        (qualityStarts / games.length * 100)
          .toFixed(1) + "%"
      ],
      [
        "Really Bad Starts",
        poorStarts
      ],
      [
        "Really Bad Start Percentage",
        (poorStarts / games.length * 100)
          .toFixed(1) + "%"
      ]
    ]);

    note(
      panel,
      "GSAA = saves minus shots against multiplied " +
      "by the selected reference save percentage."
    );

    note(
      panel,
      "The reference save percentage is fictional, " +
      "not a verified NHL league average. " +
      "GSAA does not account for shot quality " +
      "and is not Goals Saved Above Expected."
    );

    note(
      panel,
      "Quality starts use the selected reference " +
      "save percentage, or two or fewer goals " +
      "against with at least a .885 save percentage. " +
      "Really bad starts are below .850. " +
      "All fictional appearances are treated as starts."
    );

    container.appendChild(panel);
  }

  function v83GroupRow(name, games) {

    const stats = v81Calculate(games);

    return [
      name,
      stats.gp,
      stats.wins,
      stats.losses,
      stats.savePercentage,
      stats.gaa,
      stats.savesPerGame,
      v83GSAA(games, v83Baseline).toFixed(2)
    ];
  }

  function v83RenderWorkload(container) {

    const panel = section(
      "Shot Volume & Workload Analysis"
    );

    const groups = [
      [
        "Under 25 Shots",
        game => game.shots < 25
      ],
      [
        "25–29 Shots",
        game => game.shots >= 25 &&
          game.shots < 30
      ],
      [
        "30–34 Shots",
        game => game.shots >= 30 &&
          game.shots < 35
      ],
      [
        "35–39 Shots",
        game => game.shots >= 35 &&
          game.shots < 40
      ],
      [
        "40+ Shots",
        game => game.shots >= 40
      ]
    ];

    const rows = groups.map(
      ([name, filter]) => {

        const games = v82Games.filter(filter);

        return games.length
          ? v83GroupRow(name, games)
          : [name, 0, "—", "—", "—",
             "—", "—", "—"];
      }
    );

    makeTable(
      panel,
      [
        "Workload", "GP", "W", "L",
        "SV%", "GAA", "SV/GP", "GSAA"
      ],
      rows
    );

    note(
      panel,
      "Workload groups are based on total shots " +
      "faced during each appearance. " +
      "Shot volume alone does not measure shot quality."
    );

    container.appendChild(panel);
  }

  function v83RenderRest(container) {

    const panel = section(
      "Rest Days & Recovery Analysis"
    );

    // Separate fictional schedule to test
    // different rest-day categories.

    const intervals = [
      1, 2, 3, 4, 2, 1, 5, 3, 2, 4,
      1, 3, 2, 5, 4, 1, 2, 3, 4
    ];

    let day = Date.UTC(2026, 11, 14);

    const games = v82Games.map(
      (game, index) => {

        if (index > 0) {
          day -= intervals[index - 1] *
            86400000;
        }

        return {
          ...game,
          restDate: day
        };
      }
    );

    const groups = new Map([
      ["0 Days — Back-to-Back", []],
      ["1 Day", []],
      ["2 Days", []],
      ["3+ Days", []],
      ["Unknown", []]
    ]);

    games.forEach((game, index) => {

      const previous = games[index + 1];

      if (!previous) {

        groups.get("Unknown").push(game);
        return;
      }

      const rest = Math.max(
        0,
        Math.round(
          (game.restDate - previous.restDate) /
          86400000
        ) - 1
      );

      const label =
        rest === 0 ? "0 Days — Back-to-Back" :
        rest === 1 ? "1 Day" :
        rest === 2 ? "2 Days" :
        "3+ Days";

      groups.get(label).push(game);
    });

    const rows = [];

    groups.forEach((games, name) => {

      rows.push(
        games.length
          ? v83GroupRow(name, games)
          : [name, 0, "—", "—", "—",
             "—", "—", "—"]
      );
    });

    makeTable(
      panel,
      [
        "Rest", "GP", "W", "L",
        "SV%", "GAA", "SV/GP", "GSAA"
      ],
      rows
    );

    note(
      panel,
      "Uses a separate fictional schedule to test " +
      "different recovery periods. Rest represents " +
      "calendar days between goalie appearances, " +
      "not verified team rest or physical recovery."
    );

    container.appendChild(panel);
  }

  function v83Streak(games, condition) {

    let current = 0;
    let longest = 0;
    let running = 0;

    for (const game of games) {

      if (!condition(game)) break;

      current++;
    }

    games.forEach(game => {

      if (condition(game)) {

        running++;
        longest = Math.max(longest, running);

      } else {

        running = 0;
      }
    });

    return [current, longest];
  }

  function v83RenderStreaks(container) {

    const panel = section(
      "Goaltending Performance Streaks"
    );

    const conditions = [
      ["Wins", game => game.result === "W"],
      [
        ".900+ Save Percentage",
        game => game.percentage >= 0.900
      ],
      [
        ".920+ Save Percentage",
        game => game.percentage >= 0.920
      ],
      [
        "Quality Starts",
        v83QualityStart
      ],
      [
        "30+ Saves",
        game => game.saves >= 30
      ],
      [
        "Two or Fewer Goals Against",
        game => game.goals <= 2
      ],
      [
        "Shutouts",
        game => game.goals === 0
      ]
    ];

    makeTable(
      panel,
      ["Streak", "Current", "Longest"],
      conditions.map(([name, condition]) => [
        name,
        ...v83Streak(v82Games, condition)
      ])
    );

    note(
      panel,
      "Streaks are measured across consecutive " +
      "fictional goalie appearances."
    );

    container.appendChild(panel);
  }

  const v83CurrentSeason =
    v81Calculate(v82Games);

  // Entirely fictional career totals.

  const v83Career = [
    {
      season: "2022–23",
      gp: 24, wins: 12, losses: 12,
      shots: 740, saves: 665,
      minutes: 1440, shutouts: 2
    },
    {
      season: "2023–24",
      gp: 38, wins: 21, losses: 17,
      shots: 1150, saves: 1042,
      minutes: 2280, shutouts: 3
    },
    {
      season: "2024–25",
      gp: 52, wins: 31, losses: 21,
      shots: 1600, saves: 1465,
      minutes: 3120, shutouts: 5
    },
    {
      season: "2025–26",
      gp: 58, wins: 36, losses: 22,
      shots: 1780, saves: 1640,
      minutes: 3480, shutouts: 6
    },
    {
      season: "2026–27",
      gp: v83CurrentSeason.gp,
      wins: v83CurrentSeason.wins,
      losses: v83CurrentSeason.losses,
      shots: v83CurrentSeason.shots,
      saves: v83CurrentSeason.saves,
      minutes: v83CurrentSeason.minutes,
      shutouts: v83CurrentSeason.shutouts
    }
  ].map(row => ({
    ...row,
    percentage: row.saves / row.shots,
    gaa: (row.shots - row.saves) *
      60 / row.minutes,
    savesPerGame: row.saves / row.gp
  }));

  function v83RenderCareer(container) {

    const panel = section(
      "Goalie Career Progression"
    );

    const metrics = {
      percentage: "Save Percentage",
      gaa: "Goals Against Average",
      wins: "Wins",
      saves: "Saves",
      savesPerGame: "Saves Per Game",
      shutouts: "Shutouts",
      gp: "Games Played"
    };

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      Object.entries(metrics),
      v83CareerMetric,
      value => v83CareerMetric = value
    );

    panel.appendChild(controls);

    const values = v83Career.map(
      row => row[v83CareerMetric]
    );

    const minimum =
      v83CareerMetric === "percentage"
        ? Math.floor(
            (Math.min(...values) - 0.01) * 100
          ) / 100
        : 0;

    const maximum =
      v83CareerMetric === "percentage"
        ? 1
        : Math.max(...values) * 1.15;

    const chart = el("div");

    chart.style.cssText =
      "display:flex;align-items:flex-end;" +
      "gap:16px;height:250px;" +
      "overflow-x:auto;padding:20px 0;";

    v83Career.forEach(row => {

      const value = row[v83CareerMetric];

      const column = el("div");

      column.style.cssText =
        "flex:1;min-width:65px;text-align:center;";

      const formatted =
        v83CareerMetric === "percentage"
          ? value.toFixed(3)
          : Number.isInteger(value)
            ? value
            : value.toFixed(2);

      const label = el(
        "div", "", formatted
      );

      label.style.marginBottom = "8px";

      const bar = el("div");

      bar.style.cssText =
        "background:#38bdf8;" +
        "border-radius:6px 6px 0 0;" +
        "height:" +
        (
          (value - minimum) /
          (maximum - minimum) * 170
        ) + "px;";

      bar.title =
        row.season + ": " + formatted;

      const season = el(
        "div", "", row.season
      );

      season.style.cssText =
        "font-size:12px;margin-top:8px;";

      column.append(label, bar, season);
      chart.appendChild(column);
    });

    panel.appendChild(chart);

    makeTable(
      panel,
      [
        "Season", "GP", "W", "L",
        "SV%", "GAA", "SV", "SO"
      ],
      v83Career.map(row => [
        row.season,
        row.gp,
        row.wins,
        row.losses,
        row.percentage.toFixed(3),
        row.gaa.toFixed(2),
        row.saves,
        row.shutouts
      ])
    );

    note(
      panel,
      "All seasons are fictional. The save " +
      "percentage chart uses a shortened scale. " +
      "The final season is an in-progress sample " +
      "and should not be compared directly with " +
      "completed seasons using counting totals."
    );

    container.appendChild(panel);
  }

  function v83RenderMilestones(container) {

    const panel = section(
      "Career Milestone Tracker"
    );

    const total = key => v83Career.reduce(
      (sum, row) => sum + row[key], 0
    );

    const milestones = [
      ["Games Played", total("gp"), 200],
      ["Career Wins", total("wins"), 125],
      ["Career Saves", total("saves"), 6000],
      ["Career Shutouts", total("shutouts"), 20]
    ];

    milestones.forEach(
      ([name, current, target]) => {

        const wrapper = el("div");

        wrapper.style.marginBottom = "22px";

        const header = el("div");

        header.style.cssText =
          "display:flex;justify-content:space-between;" +
          "gap:10px;margin-bottom:8px;";

        header.append(
          el("strong", "", name),
          el(
            "span", "",
            current.toLocaleString() + " / " +
            target.toLocaleString()
          )
        );

        wrapper.appendChild(header);

        const progress = el("div");

        progress.style.cssText =
          "height:12px;background:#293646;" +
          "border-radius:8px;overflow:hidden;";

        const fill = el("div");

        const percentage = Math.min(
          100, current / target * 100
        );

        fill.style.cssText =
          "height:100%;background:#38bdf8;" +
          "width:" + percentage + "%;";

        progress.appendChild(fill);
        wrapper.appendChild(progress);

        const remaining = Math.max(
          0, target - current
        );

        const detail = el(
          "p", "spp-muted",
          remaining === 0
            ? "Milestone achieved"
            : remaining.toLocaleString() +
              " remaining"
        );

        wrapper.appendChild(detail);
        panel.appendChild(wrapper);
      }
    );

    note(
      panel,
      "Milestones use fictional career totals. " +
      "No achievement dates or future projections " +
      "are inferred."
    );

    container.appendChild(panel);
  }

  const v83PreviousGoalie = v81RenderGoalie;

  v81RenderGoalie = function(container) {

    v83PreviousGoalie(container);

    v83RenderHitRates(container);
    v83RenderAdvanced(container);
    v83RenderWorkload(container);
    v83RenderRest(container);
    v83RenderStreaks(container);
    v83RenderCareer(container);
    v83RenderMilestones(container);
  };

  
  /* =========================================
     SPORTS EDGE V8.4
     GOALIE VS GOALIE COMPARISONS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v84Range = 10;
  let v84Metric = "saves";
  let v84Target = 30;
  let v84CareerMetric = "percentage";

  const v84Colors = [
    "#38bdf8",
    "#fb923c"
  ];

  const v84Names = [
    "Demo Goalie A",
    "Demo Goalie B"
  ];

  const v84GamesA = v82Games;

  // Independent fictional statistics
  // for the second sample goalie.

  const v84SampleB = [
    [28, 27, "W"],
    [35, 32, "W"],
    [30, 26, "L"],
    [41, 39, "W"],
    [25, 23, "W"],
    [32, 30, "W"],
    [29, 25, "L"],
    [38, 35, "W"],
    [34, 31, "L"],
    [27, 27, "W"],
    [31, 29, "W"],
    [36, 33, "W"],
    [28, 24, "L"],
    [33, 31, "W"],
    [39, 36, "W"],
    [26, 23, "L"],
    [30, 28, "W"],
    [42, 40, "W"],
    [35, 31, "L"],
    [29, 29, "W"]
  ];

  const v84GamesB = v84SampleB.map(
    ([shots, saves, result], index) => ({
      ...v82Games[index],
      shots,
      saves,
      result,
      goals: shots - saves,
      percentage: saves / shots,
      minutes: 60
    })
  );

  const v84SeasonB = v81Calculate(
    v84GamesB
  );

  const v84CareerB = [
    {
      season: "2022–23",
      gp: 30, wins: 16, losses: 14,
      shots: 920, saves: 834,
      minutes: 1800, shutouts: 2
    },
    {
      season: "2023–24",
      gp: 45, wins: 26, losses: 19,
      shots: 1400, saves: 1285,
      minutes: 2700, shutouts: 4
    },
    {
      season: "2024–25",
      gp: 56, wins: 34, losses: 22,
      shots: 1750, saves: 1600,
      minutes: 3360, shutouts: 5
    },
    {
      season: "2025–26",
      gp: 61, wins: 39, losses: 22,
      shots: 1900, saves: 1755,
      minutes: 3660, shutouts: 7
    },
    {
      season: "2026–27",
      gp: v84SeasonB.gp,
      wins: v84SeasonB.wins,
      losses: v84SeasonB.losses,
      shots: v84SeasonB.shots,
      saves: v84SeasonB.saves,
      minutes: v84SeasonB.minutes,
      shutouts: v84SeasonB.shutouts
    }
  ].map(row => ({
    ...row,
    percentage: row.saves / row.shots,
    gaa: (row.shots - row.saves) *
      60 / row.minutes,
    savesPerGame: row.saves / row.gp
  }));

  const v84Style = el("style");

  v84Style.textContent = `
    .spp-v84-players {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin: 18px 0;
    }

    .spp-v84-player {
      padding: 24px 16px;
      border: 1px solid #344154;
      border-radius: 12px;
      text-align: center;
      background: #101923;
    }

    .spp-v84-avatar {
      width: 70px;
      height: 70px;
      margin: 0 auto 15px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 30px;
      font-weight: 800;
    }

    .spp-v84-bars {
      margin: 22px 0;
    }

    .spp-v84-bar-row {
      margin-bottom: 20px;
    }

    .spp-v84-bar-label {
      text-align: center;
      font-size: 13px;
      color: #aab6c5;
      margin-bottom: 8px;
    }

    .spp-v84-bar-values {
      display: flex;
      justify-content: space-between;
      font-size: 17px;
      font-weight: 700;
      margin-bottom: 6px;
    }

    .spp-v84-bar-track {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      height: 13px;
    }

    .spp-v84-bar-half {
      background: #293646;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
    }

    .spp-v84-career {
      overflow-x: auto;
      background: #101923;
      padding: 18px;
      border-radius: 10px;
      margin: 18px 0;
    }

    .spp-v84-career svg {
      display: block;
      width: 100%;
      min-width: 560px;
    }
  `;

  document.head.appendChild(v84Style);

  function v84PlayerCards(parent) {

    const grid = el(
      "div", "spp-v84-players"
    );

    v84Names.forEach((name, index) => {

      const card = el(
        "div", "spp-v84-player"
      );

      card.style.borderTop =
        "4px solid " + v84Colors[index];

      const avatar = el(
        "div",
        "spp-v84-avatar",
        index === 0 ? "A" : "B"
      );

      avatar.style.color = v84Colors[index];

      avatar.style.background =
        v84Colors[index] + "22";

      const title = el("h3", "", name);

      title.style.color = v84Colors[index];

      card.append(
        avatar,
        title,
        el("p", "spp-muted", "Goaltender"),
        el("p", "spp-muted", "Fictional test profile")
      );

      grid.appendChild(card);
    });

    parent.appendChild(grid);
  }

  function v84CompareTable(parent, rows) {

    makeTable(
      parent,
      [
        "Statistic",
        v84Names[0],
        v84Names[1]
      ],
      rows
    );
  }

  function v84ComparisonBars(parent, rows) {

    const wrapper = el(
      "div", "spp-v84-bars"
    );

    rows.forEach(([label, a, b]) => {

      const row = el(
        "div", "spp-v84-bar-row"
      );

      row.appendChild(
        el(
          "div",
          "spp-v84-bar-label",
          label
        )
      );

      const values = el(
        "div", "spp-v84-bar-values"
      );

      const leftValue = el(
        "span", "", String(a)
      );

      const rightValue = el(
        "span", "", String(b)
      );

      leftValue.style.color = v84Colors[0];
      rightValue.style.color = v84Colors[1];

      values.append(leftValue, rightValue);
      row.appendChild(values);

      const numberA = Number(a);
      const numberB = Number(b);

      const maximum = Math.max(
        0.001, numberA, numberB
      );

      const track = el(
        "div", "spp-v84-bar-track"
      );

      [numberA, numberB].forEach(
        (value, index) => {

          const half = el(
            "div", "spp-v84-bar-half"
          );

          half.style.justifyContent =
            index === 0
              ? "flex-end"
              : "flex-start";

          const fill = el("div");

          fill.style.height = "100%";

          fill.style.width =
            Math.max(
              0, value / maximum * 100
            ) + "%";

          fill.style.background =
            v84Colors[index];

          half.appendChild(fill);
          track.appendChild(half);
        }
      );

      row.appendChild(track);
      wrapper.appendChild(row);
    });

    parent.appendChild(wrapper);
  }

  function v84StatRows(gamesA, gamesB) {

    const a = v81Calculate(gamesA);
    const b = v81Calculate(gamesB);

    return [
      ["Games Played", a.gp, b.gp],
      ["Wins", a.wins, b.wins],
      ["Losses", a.losses, b.losses],
      [
        "Win Percentage",
        (a.wins / a.gp * 100).toFixed(1) + "%",
        (b.wins / b.gp * 100).toFixed(1) + "%"
      ],
      [
        "Save Percentage",
        a.savePercentage,
        b.savePercentage
      ],
      [
        "Goals Against Average",
        a.gaa,
        b.gaa
      ],
      ["Shots Against", a.shots, b.shots],
      ["Total Saves", a.saves, b.saves],
      ["Goals Against", a.goals, b.goals],
      [
        "Saves Per Game",
        a.savesPerGame,
        b.savesPerGame
      ],
      [
        "Shutouts",
        a.shutouts,
        b.shutouts
      ]
    ];
  }

  function v84RenderSeason(container) {

    const panel = section(
      "Goalie vs Goalie — Season Comparison"
    );

    v84PlayerCards(panel);

    note(
      panel,
      "DEMO MODE: Both goalies and all " +
      "statistics are fictional. These are " +
      "not statistics for the selected NHL player."
    );

    v84CompareTable(
      panel,
      v84StatRows(
        v84GamesA,
        v84GamesB
      )
    );

    const a = v81Calculate(v84GamesA);
    const b = v81Calculate(v84GamesB);

    v84ComparisonBars(panel, [
      ["Wins", a.wins, b.wins],
      [
        "Save Percentage",
        a.savePercentage,
        b.savePercentage
      ],
      [
        "Goals Against Average",
        a.gaa,
        b.gaa
      ],
      [
        "Saves Per Game",
        a.savesPerGame,
        b.savesPerGame
      ],
      [
        "Shutouts",
        a.shutouts,
        b.shutouts
      ]
    ]);

    note(
      panel,
      "Bar lengths represent statistical magnitude, " +
      "not an overall player rating. " +
      "Lower GAA is generally preferable."
    );

    container.appendChild(panel);
  }

  function v84RenderRecent(container) {

    const panel = section(
      "Recent Form Comparison"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Recent Games",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v84Range,
      value => v84Range = Number(value)
    );

    panel.appendChild(controls);

    const a = v84GamesA.slice(
      0, v84Range
    );

    const b = v84GamesB.slice(
      0, v84Range
    );

    v84CompareTable(
      panel,
      v84StatRows(a, b)
    );

    const statsA = v81Calculate(a);
    const statsB = v81Calculate(b);

    v84ComparisonBars(panel, [
      ["Wins", statsA.wins, statsB.wins],
      [
        "Saves Per Game",
        statsA.savesPerGame,
        statsB.savesPerGame
      ],
      [
        "Save Percentage",
        statsA.savePercentage,
        statsB.savePercentage
      ],
      [
        "Goals Against Average",
        statsA.gaa,
        statsB.gaa
      ]
    ]);

    note(
      panel,
      "Compares each fictional goalie's most " +
      "recent appearances, not necessarily " +
      "games played against one another."
    );

    container.appendChild(panel);
  }

  function v84RenderHitRates(container) {

    const panel = section(
      "Historical Hit Rate Comparison"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      [
        ["saves", "Saves"],
        ["percentage", "Save Percentage"],
        ["shots", "Shots Against"],
        ["goals", "Goals Against"]
      ],
      v84Metric,
      value => {

        v84Metric = value;

        v84Target =
          value === "percentage" ? 0.920 :
          value === "goals" ? 2 : 30;
      }
    );

    const wrapper = el(
      "div", "spp-v82-control"
    );

    wrapper.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";

    input.max =
      v84Metric === "percentage"
        ? "1" : "100";

    input.step =
      v84Metric === "percentage"
        ? "0.005" : "1";

    input.value = v84Target;

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #344154;" +
      "border-radius:7px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v84Target = value;
      render();
    };

    wrapper.appendChild(input);
    controls.appendChild(wrapper);
    panel.appendChild(controls);

    const a = v84GamesA.slice(
      0, v84Range
    );

    const b = v84GamesB.slice(
      0, v84Range
    );

    const hits = (games, target) =>
      games.filter(
        game => game[v84Metric] >= target
      ).length;

    const rate = (games, target) =>
      hits(games, target) /
      games.length * 100;

    const rateA = rate(a, v84Target);
    const rateB = rate(b, v84Target);

    v84CompareTable(panel, [
      ["Games Evaluated", a.length, b.length],
      [
        "Hits",
        hits(a, v84Target),
        hits(b, v84Target)
      ],
      [
        "Misses",
        a.length - hits(a, v84Target),
        b.length - hits(b, v84Target)
      ],
      [
        "Historical Hit Rate",
        rateA.toFixed(1) + "%",
        rateB.toFixed(1) + "%"
      ]
    ]);

    const thresholds =
      v84Metric === "percentage"
        ? [0.900, 0.910, 0.920, 0.930, 0.950]
        : v84Metric === "goals"
          ? [1, 2, 3, 4, 5]
          : [20, 25, 30, 35, 40];

    makeTable(
      panel,
      [
        "Threshold",
        "Goalie A Hits",
        "Goalie A Rate",
        "Goalie B Hits",
        "Goalie B Rate"
      ],
      thresholds.map(target => [
        (
          v84Metric === "percentage"
            ? target.toFixed(3)
            : target
        ) + "+",
        hits(a, target) + "/" + a.length,
        rate(a, target).toFixed(1) + "%",
        hits(b, target) + "/" + b.length,
        rate(b, target).toFixed(1) + "%"
      ])
    );

    v84ComparisonBars(panel, [
      [
        "Historical Hit Rate (%)",
        rateA.toFixed(1),
        rateB.toFixed(1)
      ]
    ]);

    note(
      panel,
      "Uses the recent game range selected above. " +
      "Thresholds are inclusive. Fictional historical " +
      "frequencies are not future probabilities."
    );

    container.appendChild(panel);
  }

  function v84Deviation(games, metric) {

    const values = games.map(
      game => game[metric]
    );

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    return Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + Math.pow(value - mean, 2),
        0
      ) / values.length
    );
  }

  function v84RenderAdvanced(container) {

    const panel = section(
      "Advanced Goaltending Comparison"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Reference Save Percentage",
      [
        [0.895, ".895"],
        [0.900, ".900"],
        [0.905, ".905"],
        [0.910, ".910"],
        [0.915, ".915"]
      ],
      v83Baseline,
      value => v83Baseline = Number(value)
    );

    panel.appendChild(controls);

    const a = v84GamesA.slice(
      0, v84Range
    );

    const b = v84GamesB.slice(
      0, v84Range
    );

    const quality = games =>
      games.filter(v83QualityStart).length;

    const poor = games =>
      games.filter(
        game => game.percentage < 0.850
      ).length;

    const gsaaA = v83GSAA(
      a, v83Baseline
    );

    const gsaaB = v83GSAA(
      b, v83Baseline
    );

    v84CompareTable(panel, [
      [
        "Goals Saved Above Average",
        gsaaA.toFixed(2),
        gsaaB.toFixed(2)
      ],
      [
        "GSAA Per Game",
        (gsaaA / a.length).toFixed(2),
        (gsaaB / b.length).toFixed(2)
      ],
      [
        "Quality Starts",
        quality(a),
        quality(b)
      ],
      [
        "Quality Start Percentage",
        (quality(a) / a.length * 100)
          .toFixed(1) + "%",
        (quality(b) / b.length * 100)
          .toFixed(1) + "%"
      ],
      [
        "Really Bad Starts",
        poor(a),
        poor(b)
      ],
      [
        "SV% Standard Deviation",
        v84Deviation(a, "percentage")
          .toFixed(3),
        v84Deviation(b, "percentage")
          .toFixed(3)
      ],
      [
        "Saves Standard Deviation",
        v84Deviation(a, "saves")
          .toFixed(2),
        v84Deviation(b, "saves")
          .toFixed(2)
      ],
      [
        "Goals Against Standard Deviation",
        v84Deviation(a, "goals")
          .toFixed(2),
        v84Deviation(b, "goals")
          .toFixed(2)
      ]
    ]);

    note(
      panel,
      "Both goalies use the same fictional " +
      "reference save percentage of " +
      v83Baseline.toFixed(3) + ". " +
      "Lower standard deviation means less " +
      "game-to-game variation. GSAA does not " +
      "account for shot quality."
    );

    container.appendChild(panel);
  }

  function v84RenderWorkload(container) {

    const panel = section(
      "Goalie Workload Comparison"
    );

    const groups = [
      ["Under 25", 0, 24],
      ["25–29", 25, 29],
      ["30–34", 30, 34],
      ["35–39", 35, 39],
      ["40+", 40, Infinity]
    ];

    const rows = groups.map(
      ([label, min, max]) => {

        const filter = game =>
          game.shots >= min &&
          game.shots <= max;

        const a = v84GamesA.filter(filter);
        const b = v84GamesB.filter(filter);

        const statsA = v81Calculate(a);
        const statsB = v81Calculate(b);

        return [
          label,
          a.length,
          statsA.savePercentage,
          statsA.gaa,
          b.length,
          statsB.savePercentage,
          statsB.gaa
        ];
      }
    );

    makeTable(
      panel,
      [
        "Shots Faced",
        "A GP", "A SV%", "A GAA",
        "B GP", "B SV%", "B GAA"
      ],
      rows
    );

    note(
      panel,
      "Uses all 20 fictional appearances per goalie. " +
      "Small sample sizes should not be interpreted " +
      "as reliable evidence of superior performance."
    );

    container.appendChild(panel);
  }

  function v84RenderStreaks(container) {

    const panel = section(
      "Performance Streak Comparison"
    );

    const conditions = [
      [
        "Consecutive Wins",
        game => game.result === "W"
      ],
      [
        ".900+ SV%",
        game => game.percentage >= 0.900
      ],
      [
        ".920+ SV%",
        game => game.percentage >= 0.920
      ],
      [
        "Quality Starts",
        v83QualityStart
      ],
      [
        "30+ Saves",
        game => game.saves >= 30
      ],
      [
        "Two or Fewer Goals Against",
        game => game.goals <= 2
      ],
      [
        "Shutouts",
        game => game.goals === 0
      ]
    ];

    makeTable(
      panel,
      [
        "Streak",
        "A Current",
        "A Longest",
        "B Current",
        "B Longest"
      ],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(
            v84GamesA, condition
          ),
          ...v83Streak(
            v84GamesB, condition
          )
        ]
      )
    );

    note(
      panel,
      "Uses all available fictional appearances."
    );

    container.appendChild(panel);
  }

  function v84RenderCareer(container) {

    const panel = section(
      "Goalie Career Progression Comparison"
    );

    const metrics = {
      percentage: "Save Percentage",
      gaa: "Goals Against Average",
      wins: "Wins",
      saves: "Saves",
      savesPerGame: "Saves Per Game",
      shutouts: "Shutouts",
      gp: "Games Played"
    };

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      Object.entries(metrics),
      v84CareerMetric,
      value => v84CareerMetric = value
    );

    panel.appendChild(controls);

    const a = v83Career;
    const b = v84CareerB;

    const values = [
      ...a.map(row => row[v84CareerMetric]),
      ...b.map(row => row[v84CareerMetric])
    ];

    const minimum =
      v84CareerMetric === "percentage"
        ? Math.max(
            0,
            Math.floor(
              (Math.min(...values) - 0.01) *
              100
            ) / 100
          )
        : 0;

    const maximum =
      v84CareerMetric === "percentage"
        ? 1
        : Math.max(...values) * 1.18;

    const width = 900;
    const height = 310;
    const left = 55;
    const bottom = 255;
    const plotHeight = 220;
    const step = (width - left - 20) /
      a.length;

    const y = value =>
      bottom -
      (value - minimum) /
      (maximum - minimum) *
      plotHeight;

    const format = value =>
      v84CareerMetric === "percentage"
        ? value.toFixed(3)
        : Number.isInteger(value)
          ? String(value)
          : value.toFixed(2);

    const wrapper = el(
      "div", "spp-v84-career"
    );

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        "Fictional goalie career comparison"
    });

    for (let i = 0; i <= 4; i++) {

      const value =
        minimum +
        (maximum - minimum) * i / 4;

      const lineY = y(value);

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - 15,
          y1: lineY,
          y2: lineY,
          stroke: "#293646",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        lineY + 4,
        v84CareerMetric === "percentage"
          ? value.toFixed(3)
          : value.toFixed(1),
        "end"
      );
    }

    a.forEach((row, index) => {

      const centre =
        left + step * index + step / 2;

      const barWidth = step * 0.30;

      [
        row[v84CareerMetric],
        b[index][v84CareerMetric]
      ].forEach((value, player) => {

        const x = player === 0
          ? centre - barWidth - 3
          : centre + 3;

        const bar = v82SVG("rect", {
          x,
          y: y(value),
          width: barWidth,
          height: Math.max(
            0, bottom - y(value)
          ),
          rx: 4,
          fill: v84Colors[player]
        });

        const tooltip = v82SVG("title");

        tooltip.textContent =
          v84Names[player] + " — " +
          row.season + ": " +
          format(value);

        bar.appendChild(tooltip);
        svg.appendChild(bar);

        v82Text(
          svg,
          x + barWidth / 2,
          y(value) - 8,
          format(value)
        );
      });

      v82Text(
        svg,
        centre,
        bottom + 25,
        row.season
      );
    });

    wrapper.appendChild(svg);

    const legend = el(
      "div", "spp-v82-legend"
    );

    v84Names.forEach((name, index) => {

      const item = el(
        "span", "", "■ " + name
      );

      item.style.color = v84Colors[index];

      legend.appendChild(item);
    });

    wrapper.appendChild(legend);
    panel.appendChild(wrapper);

    makeTable(
      panel,
      [
        "Season",
        v84Names[0],
        v84Names[1]
      ],
      a.map((row, index) => [
        row.season,
        format(row[v84CareerMetric]),
        format(b[index][v84CareerMetric])
      ])
    );

    note(
      panel,
      "All career seasons are fictional. " +
      "Save percentage uses a shortened vertical " +
      "scale. The final season is an incomplete " +
      "sample season."
    );

    container.appendChild(panel);
  }

  const v84PreviousGoalie = v81RenderGoalie;

  v81RenderGoalie = function(container) {

    v84PreviousGoalie(container);

    v84RenderSeason(container);
    v84RenderRecent(container);
    v84RenderHitRates(container);
    v84RenderAdvanced(container);
    v84RenderWorkload(container);
    v84RenderStreaks(container);
    v84RenderCareer(container);
  };

  
  /* =========================================
     SPORTS EDGE V8.5
     POSITION-SPECIFIC PROFILE INTEGRATION
  ========================================= */

  let v85DemoTab = "Overview";

  const v85DemoTabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Compare",
    "Awards"
  ];

  function v85Position() {

    if (currentPlayer?.league !== "NHL") {
      return "other";
    }

    const positions = [
      nhlPlayer?.position,
      athlete?.position?.abbreviation,
      athlete?.position?.displayName,
      athlete?.position?.name,
      currentPlayer?.position?.abbreviation,
      currentPlayer?.position
    ].filter(value => typeof value === "string")
      .map(value => value.trim().toUpperCase());

    if (positions.some(value =>
      ["G", "GOALIE", "GOALTENDER", "GOALKEEPER"]
        .includes(value)
    )) {
      return "goalie";
    }

    if (positions.some(value =>
      [
        "C", "LW", "RW", "D", "F", "W",
        "CENTER", "CENTRE", "LEFT WING",
        "RIGHT WING", "FORWARD", "DEFENSE",
        "DEFENSEMAN", "DEFENCEMAN", "DEFENCE"
      ].includes(value)
    )) {
      return "skater";
    }

    return "unknown";
  }

  const v85Style = el("style");

  v85Style.textContent = `
    .spp-v85-banner {
      border: 1px solid #785b27;
      background: #292318;
      border-radius: 10px;
      padding: 18px;
      margin: 16px 0;
      color: #fbbf24;
      line-height: 1.7;
    }

    .spp-v85-tabs {
      display: flex;
      overflow-x: auto;
      background: #111827;
      border: 1px solid #334155;
      border-radius: 10px;
      margin: 16px 0;
    }

    .spp-v85-position {
      display: inline-block;
      padding: 6px 12px;
      border: 1px solid #475569;
      background: #17212e;
      border-radius: 6px;
      color: #cbd5e1;
      font-size: 12px;
      font-weight: 700;
      margin-top: 12px;
    }

    .spp-v85-demo-button {
      background: #182235;
      color: #38bdf8;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 12px 18px;
      cursor: pointer;
      font-weight: 700;
      margin-top: 12px;
    }
  `;

  document.head.appendChild(v85Style);

  const v85PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v85DemoTab = "Overview";

      v85PreviousOpen(player);
    };

  function v85OpenDemo(tab = "Overview") {

    v85DemoTab = tab;
    activeTab = "Goalie Lab";

    render();

    const navigation = root.querySelector(
      ".spp-v85-tabs"
    );

    navigation?.scrollIntoView({
      block: "nearest"
    });
  }

  const v85PreviousHero = renderHero;

  renderHero = function(container) {

    v85PreviousHero(container);

    const position = v85Position();

    if (
      position !== "goalie" &&
      position !== "skater"
    ) return;

    const hero = container.querySelector(
      ".spp-hero"
    );

    const info = hero?.firstElementChild;

    if (!info) return;

    info.appendChild(
      el(
        "div",
        "spp-v85-position",
        position === "goalie"
          ? "GOALTENDER PROFILE"
          : "SKATER PROFILE"
      )
    );
  };

  function v85PendingPanel(container, title) {

    const panel = section(title);

    note(
      panel,
      "Advanced live goaltending analytics " +
      "are pending supported data access. " +
      "Fictional statistics are never used " +
      "as this player's actual statistics."
    );

    const button = el(
      "button",
      "spp-v85-demo-button",
      "Explore Goalie Analytics Demo"
    );

    button.onclick = () =>
      v85OpenDemo(activeTab);

    panel.appendChild(button);

    container.appendChild(panel);
  }

  const v85PreviousOverview =
    renderOverviewStats;

  renderOverviewStats = function(container) {

    if (v85Position() !== "goalie") {

      v85PreviousOverview(container);
      return;
    }

    if (nhlPlayer) {

      const featured =
        nhlPlayer.featuredStats;

      hockeySummary(
        container,
        "Goalie Season Statistics",
        featured?.regularSeason?.subSeason
      );

      hockeySummary(
        container,
        "Goalie Career Totals",
        nhlPlayer.careerTotals?.regularSeason
      );

    } else {

      renderESPNOverview(container);
    }

    v85PendingPanel(
      container,
      "Advanced Goaltending Overview"
    );
  };

  function v85DemoOverview(container) {

    const panel = section(
      "Demo Goalie A — Overview"
    );

    v81StatCards(panel, v81Games);

    container.appendChild(panel);

    const recent = section(
      "Recent Form — Last 5 Games"
    );

    v81StatCards(
      recent,
      v81Games.slice(0, 5)
    );

    v81Chart(
      recent,
      v81Games.slice(0, 5)
    );

    container.appendChild(recent);
  }

  function v85DemoSeason(container) {

    const panel = section(
      "2026–27 Sample Season"
    );

    v81StatCards(panel, v81Games);

    note(
      panel,
      "Incomplete fictional season containing " +
      v81Games.length + " appearances."
    );

    container.appendChild(panel);

    v83RenderWorkload(container);
  }

  function v85DemoLogs(container) {

    const panel = section(
      "Fictional Goalie Game Logs"
    );

    const controls = el(
      "div",
      "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v81Limit,
      value => v81Limit = Number(value)
    );

    panel.appendChild(controls);

    const games = v82Games.slice(
      0, v81Limit
    );

    v81StatCards(panel, games);

    makeTable(
      panel,
      [
        "Date",
        "Opponent",
        "Venue",
        "Result",
        "SA",
        "SV",
        "GA",
        "SV%",
        "TOI"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        game.venue,
        game.result,
        game.shots,
        game.saves,
        game.goals,
        game.percentage.toFixed(3),
        game.minutes + ":00"
      ])
    );

    v81Chart(panel, games);

    note(
      panel,
      "All dates, opponents and results " +
      "are fictional development examples."
    );

    container.appendChild(panel);
  }

  function v85DemoAwards(container) {

    const panel = section(
      "Goalie Awards & Achievements"
    );

    [
      [
        "Vezina Trophy",
        "Outstanding NHL goaltender"
      ],
      [
        "William M. Jennings Trophy",
        "Eligible goalies on the team " +
        "allowing the fewest goals"
      ],
      [
        "Conn Smythe Trophy",
        "Most valuable playoff player"
      ],
      [
        "Calder Memorial Trophy",
        "Outstanding rookie"
      ],
      [
        "Hart Memorial Trophy",
        "Most valuable player to his team"
      ]
    ].forEach(([name, description]) => {

      const item = el(
        "div",
        "spp-award"
      );

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);

      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners, finalists, voting " +
      "results and candidate comparisons " +
      "are planned for a future update. " +
      "No fictional awards have been assigned."
    );

    container.appendChild(panel);
  }

  v81RenderGoalie = function(container) {

    const banner = el(
      "div",
      "spp-v85-banner"
    );

    banner.appendChild(
      el("strong", "", "GOALIE ANALYTICS — DEMO")
    );

    banner.appendChild(
      el(
        "div",
        "",
        "You are viewing fictional goalie " +
        "statistics, independent of the " +
        "real player profile above."
      )
    );

    container.appendChild(banner);

    const navigation = el(
      "div",
      "spp-v85-tabs"
    );

    v85DemoTabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v85DemoTab === name ? " active" : ""),
        name
      );

      button.onclick = () => {
        v85OpenDemo(name);
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v85DemoTab) {

      case "Overview":

        v85DemoOverview(container);
        break;

      case "Season Stats":

        v85DemoSeason(container);
        break;

      case "Career Stats":

        v83RenderCareer(container);
        v83RenderMilestones(container);
        break;

      case "Game Logs":

        v85DemoLogs(container);
        break;

      case "Splits":

        v82RenderSplits(container);
        v83RenderWorkload(container);
        v83RenderRest(container);
        break;

      case "Trends":

        v82RenderTrends(container);
        v82RenderConsistency(container);
        v83RenderStreaks(container);
        break;

      case "Analytics":

        v83RenderAdvanced(container);
        v83RenderHitRates(container);
        v83RenderWorkload(container);
        v83RenderRest(container);
        break;

      case "Compare":

        v84RenderSeason(container);
        v84RenderRecent(container);
        v84RenderHitRates(container);
        v84RenderAdvanced(container);
        v84RenderWorkload(container);
        v84RenderStreaks(container);
        v84RenderCareer(container);
        break;

      case "Awards":

        v85DemoAwards(container);
        break;
    }

    note(
      container,
      "Goalie Lab source: fictional Sports Edge " +
      "development data. Not live NHL statistics."
    );
  };

  const v85PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (activeTab === "Goalie Lab") {

      v81RenderGoalie(container);
      return;
    }

    if (v85Position() === "goalie") {

      if ([
        "Splits",
        "Trends",
        "Analytics",
        "Compare"
      ].includes(activeTab)) {

        v85PendingPanel(container, activeTab);
        return;
      }

      if (activeTab === "Season Stats") {

        if (nhlPlayer) {
          hockeySeasonRows(container, false);
        } else {
          renderESPNCareer(container);
        }

        return;
      }

      if (activeTab === "Career Stats") {

        if (nhlPlayer) {

          hockeySummary(
            container,
            "Goalie Career Totals",
            nhlPlayer.careerTotals?.regularSeason
          );

          hockeySeasonRows(container, true);

        } else {

          renderESPNCareer(container);
        }

        return;
      }

      if (activeTab === "Game Logs") {

        if (nhlPlayer) {
          renderNHLRecentGames(container);
        } else {
          renderESPNLogs(container);
        }

        return;
      }
    }

    v85PreviousFutureTab(container);
  };

  
  /* =========================================
     SPORTS EDGE V9.1
     NFL QUARTERBACK ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v91Tab = "Overview";
  let v91Range = 10;
  let v91Metric = "yards";
  let v91Target = 250;
  let v91Rolling = 5;
  let v91Split = "venue";
  let v91CareerMetric = "yards";
  let v91Direction = "over";

  const v91Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v91Metrics = {
    yards: "Passing Yards",
    touchdowns: "Passing Touchdowns",
    interceptions: "Interceptions",
    completions: "Completions",
    attempts: "Passing Attempts",
    completionPct: "Completion Percentage",
    rating: "Passer Rating",
    ypa: "Yards Per Attempt",
    rushYards: "Rushing Yards",
    rushTD: "Rushing Touchdowns"
  };

  // NFL passer rating formula.
  // This is not ESPN Total QBR.

  function v91Rating(cmp, att, yds, td, int) {

    if (!att) return null;

    const clamp = value =>
      Math.max(0, Math.min(2.375, value));

    const a = clamp((cmp / att - 0.3) * 5);
    const b = clamp((yds / att - 3) * 0.25);
    const c = clamp(td / att * 20);
    const d = clamp(2.375 - int / att * 25);

    return (a + b + c + d) / 6 * 100;
  }

  // Opponent, completions, attempts,
  // passing yards, passing TD, INT,
  // rushing attempts, rushing yards,
  // rushing TD, result.

  const v91Sample = [
    ["BUF",25,34,302,3,0,5,32,1,"W"],
    ["MIA",22,31,264,2,1,4,18,0,"W"],
    ["NYJ",19,33,218,1,2,6,41,0,"L"],
    ["KC",28,39,345,3,1,3,14,0,"W"],
    ["BAL",24,36,286,2,0,7,53,1,"W"],
    ["CIN",21,35,243,1,1,5,27,0,"L"],
    ["PIT",26,37,310,3,0,4,22,0,"W"],
    ["CLE",18,28,195,1,0,8,62,1,"W"],
    ["HOU",29,41,367,4,1,3,11,0,"W"],
    ["IND",23,34,278,2,0,5,35,0,"W"],
    ["TEN",20,32,231,1,2,6,44,0,"L"],
    ["JAX",27,38,324,3,0,4,19,1,"W"],
    ["DEN",22,35,252,2,1,7,48,0,"L"],
    ["LV",26,33,315,3,0,3,12,0,"W"],
    ["LAC",24,37,289,2,1,5,30,0,"W"],
    ["BUF",21,34,247,1,1,6,38,1,"L"],
    ["MIA",30,42,381,4,0,4,24,0,"W"],
    ["NYJ",23,32,268,2,0,5,33,0,"W"],
    ["KC",25,40,296,2,2,4,21,0,"L"],
    ["BAL",28,39,338,3,1,7,56,1,"W"]
  ];

  const v91Games = v91Sample.map(
    (row, index) => {

      const [
        opponent, completions, attempts,
        yards, touchdowns, interceptions,
        rushAttempts, rushYards, rushTD,
        result
      ] = row;

      // Fictional schedule spanning two seasons.

      const year = index < 13 ? 2026 : 2025;
      const week = index < 13
        ? index : index - 13;

      const date = new Date(
        Date.UTC(year, 11, 13 - week * 7, 18)
      );

      return {
        opponent,
        completions,
        attempts,
        yards,
        touchdowns,
        interceptions,
        rushAttempts,
        rushYards,
        rushTD,
        result,
        date: date.toISOString(),
        season: year,
        venue: index % 2 === 0
          ? "Home" : "Away",
        completionPct:
          completions / attempts * 100,
        ypa: yards / attempts,
        rating: v91Rating(
          completions,
          attempts,
          yards,
          touchdowns,
          interceptions
        )
      };
    }
  );

  const v91CurrentGames = v91Games.filter(
    game => game.season === 2026
  );

  function v91Total(games, key) {

    return games.reduce(
      (sum, game) => sum + game[key],
      0
    );
  }

  function v91Calculate(games) {

    const gp = games.length;

    const completions = v91Total(
      games, "completions"
    );

    const attempts = v91Total(
      games, "attempts"
    );

    const yards = v91Total(
      games, "yards"
    );

    const touchdowns = v91Total(
      games, "touchdowns"
    );

    const interceptions = v91Total(
      games, "interceptions"
    );

    const rushAttempts = v91Total(
      games, "rushAttempts"
    );

    const rushYards = v91Total(
      games, "rushYards"
    );

    const rushTD = v91Total(
      games, "rushTD"
    );

    return {
      gp,
      wins: games.filter(
        game => game.result === "W"
      ).length,
      losses: games.filter(
        game => game.result === "L"
      ).length,
      completions,
      attempts,
      yards,
      touchdowns,
      interceptions,
      rushAttempts,
      rushYards,
      rushTD,
      completionPct: attempts
        ? completions / attempts * 100
        : null,
      ypa: attempts
        ? yards / attempts : null,
      rating: v91Rating(
        completions,
        attempts,
        yards,
        touchdowns,
        interceptions
      ),
      yardsPerGame: gp ? yards / gp : null,
      rushPerGame: gp ? rushYards / gp : null,
      totalYards: yards + rushYards,
      totalTD: touchdowns + rushTD
    };
  }

  function v91Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v91Cards(parent, games) {

    const s = v91Calculate(games);

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Record", s.wins + "–" + s.losses],
      ["Passing Yards", s.yards],
      ["Passing Touchdowns", s.touchdowns],
      ["Interceptions", s.interceptions],
      ["Completions", s.completions],
      ["Attempts", s.attempts],
      [
        "Completion Percentage",
        v91Format(s.completionPct) + "%"
      ],
      ["Passer Rating", v91Format(s.rating)],
      ["Yards Per Attempt", v91Format(s.ypa, 2)],
      ["Passing Yards / Game",
        v91Format(s.yardsPerGame)],
      ["Rushing Yards", s.rushYards],
      ["Rushing Touchdowns", s.rushTD],
      ["Total Passing + Rushing Yards",
        s.totalYards],
      ["Total Touchdowns", s.totalTD]
    ]);
  }

  function v91RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v91Range,
      value => v91Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v91GameTable(parent, games) {

    makeTable(
      parent,
      [
        "Date", "Season", "OPP", "H/A", "W/L",
        "CMP", "ATT", "CMP%", "YDS",
        "TD", "INT", "Y/A", "RTG",
        "RUSH ATT", "RUSH YDS", "RUSH TD"
      ],
      games.map(game => [
        v3Date(game.date),
        game.season,
        game.opponent,
        game.venue,
        game.result,
        game.completions,
        game.attempts,
        v91Format(game.completionPct) + "%",
        game.yards,
        game.touchdowns,
        game.interceptions,
        v91Format(game.ypa, 2),
        v91Format(game.rating),
        game.rushAttempts,
        game.rushYards,
        game.rushTD
      ])
    );
  }

  function v91Overview(container) {

    const panel = section(
      "Demo Quarterback — Season Overview"
    );

    v91Cards(panel, v91CurrentGames);

    note(
      panel,
      "2026 fictional partial season."
    );

    container.appendChild(panel);

    const recent = section("Recent Form");

    v91RangeControls(recent);

    const games = v91Games.slice(
      0, v91Range
    );

    v91Cards(recent, games);

    v91Chart(
      recent, games, "yards", 5
    );

    container.appendChild(recent);
  }

  function v91Season(container) {

    const panel = section(
      "2026 Sample Season Statistics"
    );

    v91Cards(panel, v91CurrentGames);

    v91GameTable(panel, v91CurrentGames);

    note(
      panel,
      "Passing percentages and passer rating " +
      "are calculated from combined season totals."
    );

    container.appendChild(panel);
  }

  function v91Logs(container) {

    const panel = section(
      "Quarterback Game Logs"
    );

    v91RangeControls(panel);

    const games = v91Games.slice(
      0, v91Range
    );

    v91Cards(panel, games);
    v91GameTable(panel, games);

    note(
      panel,
      "Last 20 appearances include games " +
      "from two fictional seasons."
    );

    container.appendChild(panel);
  }

  function v91Splits(container) {

    const panel = section(
      "Quarterback Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs Away"],
        ["result", "Wins vs Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["month", "Month"]
      ],
      v91Split,
      value => v91Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v91Games.forEach(game => {

      let key = game[v91Split];

      if (v91Split === "month") {

        key = new Date(game.date)
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC"
          });
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    makeTable(
      panel,
      [
        "Split", "GP", "W", "L",
        "CMP%", "YDS", "YDS/G",
        "TD", "INT", "Y/A", "RTG",
        "RUSH YDS/G"
      ],
      Array.from(groups.entries())
        .map(([key, games]) => {

          const s = v91Calculate(games);

          return [
            key,
            s.gp,
            s.wins,
            s.losses,
            v91Format(s.completionPct) + "%",
            s.yards,
            v91Format(s.yardsPerGame),
            s.touchdowns,
            s.interceptions,
            v91Format(s.ypa, 2),
            v91Format(s.rating),
            v91Format(s.rushPerGame)
          ];
        })
    );

    note(
      panel,
      "All 20 fictional games are included. " +
      "Small opponent samples may be misleading."
    );

    container.appendChild(panel);
  }

  function v91MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v91Calculate(games);

    if ([
      "completionPct",
      "rating",
      "ypa"
    ].includes(metric)) {

      return s[metric];
    }

    return v91Total(games, metric) /
      games.length;
  }

  function v91Chart(
    parent, games, metric, rollingSize
  ) {

    const ordered = [...games].reverse();

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map(
      (game, index) => {

        if (index + 1 < rollingSize) {
          return null;
        }

        return v91MetricValue(
          ordered.slice(
            index + 1 - rollingSize,
            index + 1
          ),
          metric
        );
      }
    );

    const width = 900;
    const height = 330;
    const left = 60;
    const bottom = 270;
    const plotHeight = 230;

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(
        value => value !== null
      )
    ) * 1.15;

    const step = (width - left - 20) /
      ordered.length;

    const x = index =>
      left + step * index + step / 2;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const wrapper = el(
      "div", "spp-v82-chart"
    );

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        "Fictional quarterback performance"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;
      const lineY = y(value);

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - 15,
          y1: lineY,
          y2: lineY,
          stroke: "#334155",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        lineY + 4,
        v91Format(value),
        "end"
      );
    }

    ordered.forEach((game, index) => {

      const value = values[index];

      const bar = v82SVG("rect", {
        x: x(index) - step * 0.32,
        y: y(value),
        width: step * 0.64,
        height: bottom - y(value),
        fill: "#38bdf8",
        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " — " +
        v3Date(game.date) + ": " +
        v91Format(value);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      v82Text(
        svg,
        x(index),
        bottom + 22,
        game.opponent
      );

      if (ordered.length <= 10) {

        v82Text(
          svg,
          x(index),
          y(value) - 8,
          v91Format(value)
        );
      }
    });

    const points = rolling
      .map((value, index) =>
        value === null
          ? null
          : `${x(index)},${y(value)}`
      )
      .filter(Boolean)
      .join(" ");

    if (points) {

      svg.appendChild(
        v82SVG("polyline", {
          points,
          fill: "none",
          stroke: "#fbbf24",
          "stroke-width": 3,
          "stroke-linejoin": "round"
        })
      );

      rolling.forEach((value, index) => {

        if (value === null) return;

        svg.appendChild(
          v82SVG("circle", {
            cx: x(index),
            cy: y(value),
            r: 4,
            fill: "#fbbf24"
          })
        );
      });
    }

    wrapper.appendChild(svg);

    parent.appendChild(wrapper);

    const legend = el(
      "div", "spp-v82-legend"
    );

    const bars = el(
      "span", "", "■ Individual Games"
    );

    bars.style.color = "#38bdf8";

    const line = el(
      "span",
      "",
      "● " + rollingSize + "-Game Rolling"
    );

    line.style.color = "#fbbf24";

    legend.append(bars, line);

    parent.appendChild(legend);
  }

  function v91Trends(container) {

    const panel = section(
      "Quarterback Performance Trends"
    );

    v91RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v91Metrics),
      v91Metric,
      value => {

        v91Metric = value;
        v91Target = v91DefaultTarget(value);
      }
    );

    v82Select(
      controls,
      "Rolling Window",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v91Rolling,
      value => v91Rolling = Number(value)
    );

    panel.appendChild(controls);

    const games = v91Games.slice(
      0, v91Range
    );

    const values = games.map(
      game => game[v91Metric]
    );

    statGrid(panel, [
      [
        "Combined Rate / Average",
        v91Format(
          v91MetricValue(games, v91Metric)
        )
      ],
      ["Highest", v91Format(Math.max(...values))],
      ["Lowest", v91Format(Math.min(...values))],
      ["Latest", v91Format(values[0])]
    ]);

    v91Chart(
      panel,
      games,
      v91Metric,
      v91Rolling
    );

    note(
      panel,
      "Rolling completion percentage, yards " +
      "per attempt and passer rating use " +
      "combined attempts and passing totals. " +
      "Rolling windows begin within the " +
      "selected game range."
    );

    container.appendChild(panel);
  }

  function v91DefaultTarget(metric) {

    const defaults = {
      yards: 250,
      touchdowns: 2,
      interceptions: 1,
      completions: 20,
      attempts: 30,
      completionPct: 65,
      rating: 100,
      ypa: 7.5,
      rushYards: 25,
      rushTD: 1
    };

    return defaults[metric] ?? 1;
  }

  function v91Thresholds(metric) {

    const thresholds = {
      yards: [200,225,250,275,300,350],
      touchdowns: [1,2,3,4],
      interceptions: [0,1,2,3],
      completions: [15,20,25,30],
      attempts: [25,30,35,40],
      completionPct: [55,60,65,70,75],
      rating: [80,90,100,110,120],
      ypa: [5,6,7,8,9,10],
      rushYards: [10,20,30,40,50],
      rushTD: [0,1,2]
    };

    return thresholds[metric] || [1,2,3];
  }

  function v91Analytics(container) {

    const panel = section(
      "Historical Hit Rate Analysis"
    );

    v91RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v91Metrics),
      v91Metric,
      value => {

        v91Metric = value;
        v91Target = v91DefaultTarget(value);
      }
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v91Direction,
      value => v91Direction = value
    );

    const targetBox = el(
      "div", "spp-v82-control"
    );

    targetBox.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v91Target;

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v91Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);

    panel.appendChild(controls);

    const games = v91Games.slice(
      0, v91Range
    );

    const qualifies = (game, target) =>
      v91Direction === "over"
        ? game[v91Metric] >= target
        : game[v91Metric] <= target;

    const hits = games.filter(
      game => qualifies(game, v91Target)
    ).length;

    const rate = hits / games.length * 100;

    statGrid(panel, [
      ["Games Evaluated", games.length],
      ["Hits", hits],
      ["Misses", games.length - hits],
      ["Historical Hit Rate",
        v91Format(rate) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + rate + "%;";

    track.appendChild(fill);
    panel.appendChild(track);

    makeTable(
      panel,
      ["Threshold", "Hits", "Hit Rate"],
      v91Thresholds(v91Metric)
        .map(target => {

          const count = games.filter(
            game => qualifies(game, target)
          ).length;

          return [
            (v91Direction === "over"
              ? "≥ " : "≤ ") + target,
            count + "/" + games.length,
            v91Format(
              count / games.length * 100
            ) + "%"
          ];
        })
    );

    makeTable(
      panel,
      [
        "Date", "Opponent",
        v91Metrics[v91Metric], "Outcome"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        v91Format(game[v91Metric]),
        qualifies(game, v91Target)
          ? "HIT" : "MISS"
      ])
    );

    note(
      panel,
      "Thresholds are inclusive. These fictional " +
      "historical frequencies are not predictions " +
      "or betting probabilities."
    );

    container.appendChild(panel);

    v91Consistency(container, games);
  }

  function v91Consistency(container, games) {

    const panel = section(
      "Quarterback Consistency Analysis"
    );

    const metrics = [
      "yards",
      "touchdowns",
      "interceptions",
      "rating",
      "rushYards"
    ];

    makeTable(
      panel,
      [
        "Statistic", "Average",
        "Minimum", "Maximum",
        "Standard Deviation"
      ],
      metrics.map(metric => {

        const values = games.map(
          game => game[metric]
        );

        const mean = values.reduce(
          (sum, value) => sum + value, 0
        ) / values.length;

        const deviation = Math.sqrt(
          values.reduce(
            (sum, value) =>
              sum + (value - mean) ** 2,
            0
          ) / values.length
        );

        return [
          v91Metrics[metric],
          v91Format(mean, 2),
          v91Format(Math.min(...values)),
          v91Format(Math.max(...values)),
          v91Format(deviation, 2)
        ];
      })
    );

    note(
      panel,
      "Lower standard deviation indicates less " +
      "game-to-game variation. The consistency " +
      "table uses individual game averages."
    );

    container.appendChild(panel);

    const streaks = section(
      "Quarterback Performance Streaks"
    );

    const conditions = [
      ["250+ Passing Yards",
        game => game.yards >= 250],
      ["300+ Passing Yards",
        game => game.yards >= 300],
      ["2+ Passing Touchdowns",
        game => game.touchdowns >= 2],
      ["Zero Interceptions",
        game => game.interceptions === 0],
      ["100+ Passer Rating",
        game => game.rating >= 100],
      ["25+ Rushing Yards",
        game => game.rushYards >= 25],
      ["Consecutive Wins",
        game => game.result === "W"]
    ];

    makeTable(
      streaks,
      ["Streak", "Current", "Longest"],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(games, condition)
        ]
      )
    );

    container.appendChild(streaks);
  }

  const v91CurrentSeason =
    v91Calculate(v91CurrentGames);

  const v91Career = [
    {
      season: 2022,
      gp: 10,
      completions: 198,
      attempts: 315,
      yards: 2310,
      touchdowns: 15,
      interceptions: 9,
      rushYards: 245,
      rushTD: 3
    },
    {
      season: 2023,
      gp: 17,
      completions: 350,
      attempts: 535,
      yards: 3980,
      touchdowns: 27,
      interceptions: 12,
      rushYards: 410,
      rushTD: 5
    },
    {
      season: 2024,
      gp: 17,
      completions: 379,
      attempts: 560,
      yards: 4320,
      touchdowns: 32,
      interceptions: 10,
      rushYards: 475,
      rushTD: 6
    },
    {
      season: 2025,
      gp: 17,
      completions: 398,
      attempts: 580,
      yards: 4610,
      touchdowns: 36,
      interceptions: 9,
      rushYards: 520,
      rushTD: 7
    },
    {
      season: 2026,
      ...v91CurrentSeason
    }
  ].map(row => ({
    ...row,
    completionPct:
      row.completions / row.attempts * 100,
    ypa: row.yards / row.attempts,
    rating: v91Rating(
      row.completions,
      row.attempts,
      row.yards,
      row.touchdowns,
      row.interceptions
    ),
    yardsPerGame: row.yards / row.gp
  }));

  function v91CareerStats(container) {

    const panel = section(
      "Quarterback Career Statistics"
    );

    const totals = {};

    [
      "gp", "completions", "attempts",
      "yards", "touchdowns", "interceptions",
      "rushYards", "rushTD"
    ].forEach(key => {

      totals[key] = v91Career.reduce(
        (sum, row) => sum + row[key], 0
      );
    });

    statGrid(panel, [
      ["Career Games", totals.gp],
      ["Passing Yards", totals.yards],
      ["Passing Touchdowns", totals.touchdowns],
      ["Interceptions", totals.interceptions],
      [
        "Career Completion %",
        v91Format(
          totals.completions /
          totals.attempts * 100
        ) + "%"
      ],
      [
        "Career Passer Rating",
        v91Format(v91Rating(
          totals.completions,
          totals.attempts,
          totals.yards,
          totals.touchdowns,
          totals.interceptions
        ))
      ],
      ["Rushing Yards", totals.rushYards],
      ["Rushing Touchdowns", totals.rushTD]
    ]);

    makeTable(
      panel,
      [
        "Season", "GP", "CMP", "ATT",
        "CMP%", "YDS", "TD", "INT",
        "Y/A", "RTG", "RUSH YDS", "RUSH TD"
      ],
      v91Career.map(row => [
        row.season,
        row.gp,
        row.completions,
        row.attempts,
        v91Format(row.completionPct) + "%",
        row.yards,
        row.touchdowns,
        row.interceptions,
        v91Format(row.ypa, 2),
        v91Format(row.rating),
        row.rushYards,
        row.rushTD
      ])
    );

    container.appendChild(panel);

    const chartPanel = section(
      "Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      [
        ["yards", "Passing Yards"],
        ["yardsPerGame", "Passing Yards / Game"],
        ["touchdowns", "Passing Touchdowns"],
        ["interceptions", "Interceptions"],
        ["completionPct", "Completion %"],
        ["rating", "Passer Rating"],
        ["ypa", "Yards Per Attempt"],
        ["rushYards", "Rushing Yards"],
        ["rushTD", "Rushing Touchdowns"]
      ],
      v91CareerMetric,
      value => v91CareerMetric = value
    );

    chartPanel.appendChild(controls);

    const maximum = Math.max(
      1,
      ...v91Career.map(
        row => row[v91CareerMetric]
      )
    );

    const chart = el("div", "spp-chart");

    v91Career.forEach(row => {

      const value = row[v91CareerMetric];

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        value / maximum * 100 + "%";

      bar.style.background = "#38bdf8";

      track.appendChild(bar);

      column.append(
        el(
          "div",
          "spp-chart-value",
          Number.isInteger(value)
            ? value.toLocaleString()
            : v91Format(value)
        ),
        track,
        el(
          "div",
          "spp-chart-label",
          String(row.season)
        )
      );

      chart.appendChild(column);
    });

    chartPanel.appendChild(chart);

    note(
      chartPanel,
      "All career seasons are fictional. " +
      "The 2026 season is incomplete. " +
      "Historical game logs are partial samples."
    );

    container.appendChild(chartPanel);

    const milestones = section(
      "Career Milestone Tracker"
    );

    [
      ["20,000 Passing Yards", totals.yards, 20000],
      ["150 Passing TD", totals.touchdowns, 150],
      ["2,000 Rushing Yards", totals.rushYards, 2000],
      ["100 Career Games", totals.gp, 100]
    ].forEach(([label, value, target]) => {

      const percent = Math.min(
        100, value / target * 100
      );

      const row = el("div");

      row.style.marginBottom = "20px";

      row.appendChild(
        el("strong", "", label)
      );

      note(
        row,
        value.toLocaleString() + " / " +
        target.toLocaleString() + " — " +
        percent.toFixed(1) + "%"
      );

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#293646;" +
        "border-radius:8px;overflow:hidden;";

      const fill = el("div");

      fill.style.cssText =
        "height:100%;background:#38bdf8;" +
        "width:" + percent + "%;";

      track.appendChild(fill);
      row.appendChild(track);
      milestones.appendChild(row);
    });

    container.appendChild(milestones);
  }

  function v91Awards(container) {

    const panel = section(
      "Quarterback Awards & Achievements"
    );

    [
      ["NFL MVP", "Most Valuable Player"],
      ["Super Bowl MVP", "Super Bowl Most Valuable Player"],
      ["Offensive Player of the Year",
        "Outstanding offensive performance"],
      ["Offensive Rookie of the Year",
        "Outstanding offensive rookie"],
      ["Comeback Player of the Year",
        "Recognized comeback performance"],
      ["First-Team All-Pro",
        "First-team positional recognition"],
      ["Pro Bowl",
        "Selected all-star recognition"]
    ].forEach(([name, description]) => {

      const item = el("div", "spp-award");

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);
      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners, voting results and " +
      "finalist comparisons are pending. " +
      "No awards are assigned to the demo player."
    );

    container.appendChild(panel);
  }

  function v91RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.append(
      el("strong", "", "NFL QB ANALYTICS — DEMO"),
      el(
        "div",
        "",
        "All statistics belong to a fictional " +
        "quarterback, not the real player above."
      )
    );

    container.appendChild(banner);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v91Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v91Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v91Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block: "nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v91Tab) {

      case "Overview":
        v91Overview(container);
        break;

      case "Season Stats":
        v91Season(container);
        break;

      case "Career Stats":
        v91CareerStats(container);
        break;

      case "Game Logs":
        v91Logs(container);
        break;

      case "Splits":
        v91Splits(container);
        break;

      case "Trends":
        v91Trends(container);
        break;

      case "Analytics":
        v91Analytics(container);
        break;

      case "Awards":
        v91Awards(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. No live NFL " +
      "statistics are represented in this lab."
    );
  }

  const v91PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v91PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "QB Lab" ? " active" : ""),
      "QB Lab"
    );

    button.onclick = () => {

      activeTab = "QB Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v91PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "QB Lab"
    ) {

      v91RenderLab(container);
      return;
    }

    v91PreviousFutureTab(container);
  };

  const v91PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v91Tab = "Overview";
      v91Range = 10;

      v91PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.2
     NFL RUNNING BACK ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v92Tab = "Overview";
  let v92Range = 10;
  let v92Metric = "rushYards";
  let v92Target = 75;
  let v92Direction = "over";
  let v92Rolling = 5;
  let v92Split = "venue";
  let v92CareerMetric = "rushYards";

  const v92Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v92Metrics = {
    rushYards: "Rushing Yards",
    carries: "Rushing Attempts",
    rushTD: "Rushing Touchdowns",
    ypc: "Yards Per Carry",
    receptions: "Receptions",
    targets: "Receiving Targets",
    recYards: "Receiving Yards",
    recTD: "Receiving Touchdowns",
    catchPct: "Catch Percentage",
    scrimmage: "Scrimmage Yards",
    touches: "Total Touches",
    totalTD: "Total Touchdowns",
    yardsPerTouch: "Yards Per Touch"
  };

  // Fictional game data:
  // Opponent, carries, rushing yards, rushing TD,
  // targets, receptions, receiving yards,
  // receiving TD, team result.

  const v92Sample = [
    ["BUF",22,118,2,5,4,32,0,"W"],
    ["MIA",18,87,1,6,5,46,1,"W"],
    ["NYJ",15,54,0,4,3,21,0,"L"],
    ["KC",24,142,2,3,2,18,0,"W"],
    ["BAL",19,96,1,7,6,58,0,"W"],
    ["CIN",16,63,0,5,4,35,0,"L"],
    ["PIT",25,151,2,4,3,27,0,"W"],
    ["CLE",21,105,1,3,2,14,0,"W"],
    ["HOU",17,78,1,8,7,62,1,"W"],
    ["IND",23,132,2,5,4,39,0,"W"],
    ["TEN",14,48,0,6,4,29,0,"L"],
    ["JAX",20,112,1,4,3,25,0,"W"],
    ["DEN",18,72,0,7,5,44,0,"L"],
    ["LV",26,164,2,3,2,16,0,"W"],
    ["LAC",19,91,1,6,5,51,1,"W"],
    ["BUF",16,59,0,4,3,24,0,"L"],
    ["MIA",27,178,3,5,4,37,0,"W"],
    ["NYJ",22,124,1,4,3,28,0,"W"],
    ["KC",13,42,0,8,6,49,0,"L"],
    ["BAL",24,139,2,5,4,33,1,"W"]
  ];

  const v92Games = v92Sample.map(
    (row, index) => {

      const [
        opponent, carries, rushYards,
        rushTD, targets, receptions,
        recYards, recTD, result
      ] = row;

      const season = index < 13
        ? 2026 : 2025;

      const week = index < 13
        ? index : index - 13;

      const date = new Date(
        Date.UTC(
          season, 11, 13 - week * 7, 18
        )
      );

      const touches = carries + receptions;
      const scrimmage = rushYards + recYards;

      return {
        opponent,
        carries,
        rushYards,
        rushTD,
        targets,
        receptions,
        recYards,
        recTD,
        result,
        season,
        date: date.toISOString(),
        venue: index % 2 === 0
          ? "Home" : "Away",
        touches,
        scrimmage,
        totalTD: rushTD + recTD,
        ypc: rushYards / carries,
        catchPct: receptions / targets * 100,
        yardsPerTouch: scrimmage / touches
      };
    }
  );

  const v92CurrentGames = v92Games.filter(
    game => game.season === 2026
  );

  function v92Total(games, key) {

    return games.reduce(
      (sum, game) => sum + game[key], 0
    );
  }

  function v92Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v92Calculate(games) {

    const totals = {};

    [
      "carries",
      "rushYards",
      "rushTD",
      "targets",
      "receptions",
      "recYards",
      "recTD",
      "touches",
      "scrimmage",
      "totalTD"
    ].forEach(key => {

      totals[key] = v92Total(games, key);
    });

    const gp = games.length;

    return {
      ...totals,
      gp,
      wins: games.filter(
        game => game.result === "W"
      ).length,
      losses: games.filter(
        game => game.result === "L"
      ).length,
      ypc: totals.carries
        ? totals.rushYards / totals.carries
        : null,
      catchPct: totals.targets
        ? totals.receptions /
          totals.targets * 100
        : null,
      yardsPerTouch: totals.touches
        ? totals.scrimmage / totals.touches
        : null,
      rushPerGame: gp
        ? totals.rushYards / gp : null,
      recPerGame: gp
        ? totals.recYards / gp : null,
      touchesPerGame: gp
        ? totals.touches / gp : null,
      scrimmagePerGame: gp
        ? totals.scrimmage / gp : null
    };
  }

  function v92Cards(parent, games) {

    const s = v92Calculate(games);

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Team Record", s.wins + "–" + s.losses],
      ["Rushing Yards", s.rushYards],
      ["Rushing Attempts", s.carries],
      ["Rushing Touchdowns", s.rushTD],
      ["Yards Per Carry", v92Format(s.ypc, 2)],
      ["Receiving Targets", s.targets],
      ["Receptions", s.receptions],
      ["Receiving Yards", s.recYards],
      ["Receiving Touchdowns", s.recTD],
      ["Catch Percentage",
        v92Format(s.catchPct) + "%"],
      ["Scrimmage Yards", s.scrimmage],
      ["Total Touchdowns", s.totalTD],
      ["Total Touches", s.touches],
      ["Yards Per Touch",
        v92Format(s.yardsPerTouch, 2)],
      ["Rushing Yards / Game",
        v92Format(s.rushPerGame)],
      ["Scrimmage Yards / Game",
        v92Format(s.scrimmagePerGame)],
      ["Touches / Game",
        v92Format(s.touchesPerGame)]
    ]);
  }

  function v92RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v92Range,
      value => v92Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v92GameTable(parent, games) {

    makeTable(
      parent,
      [
        "Date", "Season", "OPP", "H/A", "W/L",
        "CAR", "RUSH YDS", "Y/C", "RUSH TD",
        "TGT", "REC", "REC YDS", "REC TD",
        "SCRIM YDS", "TOUCHES", "TOTAL TD"
      ],
      games.map(game => [
        v3Date(game.date),
        game.season,
        game.opponent,
        game.venue,
        game.result,
        game.carries,
        game.rushYards,
        v92Format(game.ypc, 2),
        game.rushTD,
        game.targets,
        game.receptions,
        game.recYards,
        game.recTD,
        game.scrimmage,
        game.touches,
        game.totalTD
      ])
    );
  }

  function v92Overview(container) {

    const panel = section(
      "Demo Running Back — Season Overview"
    );

    v92Cards(panel, v92CurrentGames);

    note(
      panel,
      "2026 fictional partial season."
    );

    container.appendChild(panel);

    const recent = section("Recent Form");

    v92RangeControls(recent);

    const games = v92Games.slice(
      0, v92Range
    );

    v92Cards(recent, games);

    recent.appendChild(
      el("h3", "", "Recent Rushing Yards")
    );

    v92Chart(
      recent, games, "rushYards", 5
    );

    recent.appendChild(
      el("h3", "", "Recent Scrimmage Yards")
    );

    v92Chart(
      recent, games, "scrimmage", 5
    );

    container.appendChild(recent);
  }

  function v92Season(container) {

    const panel = section(
      "2026 Sample Season Statistics"
    );

    v92Cards(panel, v92CurrentGames);

    v92GameTable(panel, v92CurrentGames);

    note(
      panel,
      "Efficiency statistics use combined " +
      "season totals rather than averaging " +
      "individual game percentages."
    );

    container.appendChild(panel);
  }

  function v92Logs(container) {

    const panel = section(
      "Running Back Game Logs"
    );

    v92RangeControls(panel);

    const games = v92Games.slice(
      0, v92Range
    );

    v92Cards(panel, games);
    v92GameTable(panel, games);

    note(
      panel,
      "The last 20 appearances include " +
      "two fictional seasons."
    );

    container.appendChild(panel);
  }

  function v92SplitTable(parent, groups) {

    makeTable(
      parent,
      [
        "Split", "GP", "CAR/G",
        "RUSH YDS/G", "Y/C",
        "REC/G", "REC YDS/G",
        "SCRIM YDS/G", "TOUCH/G",
        "TOTAL TD"
      ],
      Array.from(groups.entries())
        .map(([name, games]) => {

          const s = v92Calculate(games);

          return [
            name,
            s.gp,
            v92Format(s.carries / s.gp),
            v92Format(s.rushPerGame),
            v92Format(s.ypc, 2),
            v92Format(s.receptions / s.gp),
            v92Format(s.recPerGame),
            v92Format(s.scrimmagePerGame),
            v92Format(s.touchesPerGame),
            s.totalTD
          ];
        })
    );
  }

  function v92Splits(container) {

    const panel = section(
      "Running Back Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs Away"],
        ["result", "Wins vs Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["month", "Month"]
      ],
      v92Split,
      value => v92Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v92Games.forEach(game => {

      let key = game[v92Split];

      if (v92Split === "month") {

        key = new Date(game.date)
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC"
          });
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    v92SplitTable(panel, groups);

    note(
      panel,
      "Includes all 20 fictional appearances. " +
      "Small samples should be interpreted " +
      "with caution."
    );

    container.appendChild(panel);
  }

  function v92MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v92Calculate(games);

    if ([
      "ypc",
      "catchPct",
      "yardsPerTouch"
    ].includes(metric)) {

      return s[metric];
    }

    return v92Total(games, metric) /
      games.length;
  }

  function v92Chart(
    parent, games, metric, rollingSize
  ) {

    const ordered = [...games].reverse();

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map(
      (game, index) => {

        if (index + 1 < rollingSize) {
          return null;
        }

        return v92MetricValue(
          ordered.slice(
            index + 1 - rollingSize,
            index + 1
          ),
          metric
        );
      }
    );

    const width = 900;
    const height = 330;
    const left = 60;
    const bottom = 270;
    const plotHeight = 230;

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(
        value => value !== null
      )
    ) * 1.15;

    const step = (width - left - 20) /
      ordered.length;

    const x = index =>
      left + step * index + step / 2;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const wrapper = el(
      "div", "spp-v82-chart"
    );

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        "Fictional running back performance"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;
      const lineY = y(value);

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - 15,
          y1: lineY,
          y2: lineY,
          stroke: "#334155",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        lineY + 4,
        v92Format(value),
        "end"
      );
    }

    ordered.forEach((game, index) => {

      const value = values[index];

      const bar = v82SVG("rect", {
        x: x(index) - step * 0.32,
        y: y(value),
        width: step * 0.64,
        height: bottom - y(value),
        fill: "#38bdf8",
        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " — " +
        v3Date(game.date) + ": " +
        v92Format(value);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      v82Text(
        svg,
        x(index),
        bottom + 22,
        game.opponent
      );

      if (ordered.length <= 10) {

        v82Text(
          svg,
          x(index),
          y(value) - 8,
          v92Format(value)
        );
      }
    });

    const points = rolling
      .map((value, index) =>
        value === null
          ? null
          : `${x(index)},${y(value)}`
      )
      .filter(Boolean)
      .join(" ");

    if (points) {

      svg.appendChild(
        v82SVG("polyline", {
          points,
          fill: "none",
          stroke: "#fbbf24",
          "stroke-width": 3,
          "stroke-linejoin": "round"
        })
      );

      rolling.forEach((value, index) => {

        if (value === null) return;

        svg.appendChild(
          v82SVG("circle", {
            cx: x(index),
            cy: y(value),
            r: 4,
            fill: "#fbbf24"
          })
        );
      });
    }

    wrapper.appendChild(svg);
    parent.appendChild(wrapper);

    const legend = el(
      "div", "spp-v82-legend"
    );

    const bars = el(
      "span", "", "■ Individual Games"
    );

    bars.style.color = "#38bdf8";

    const line = el(
      "span", "",
      "● " + rollingSize + "-Game Rolling"
    );

    line.style.color = "#fbbf24";

    legend.append(bars, line);
    parent.appendChild(legend);
  }

  function v92DefaultTarget(metric) {

    return ({
      rushYards: 75,
      carries: 15,
      rushTD: 1,
      ypc: 4.5,
      receptions: 3,
      targets: 5,
      recYards: 25,
      recTD: 1,
      catchPct: 75,
      scrimmage: 100,
      touches: 20,
      totalTD: 1,
      yardsPerTouch: 5
    })[metric] ?? 1;
  }

  function v92MetricControls(parent) {

    v82Select(
      parent,
      "Statistic",
      Object.entries(v92Metrics),
      v92Metric,
      value => {

        v92Metric = value;
        v92Target = v92DefaultTarget(value);
      }
    );
  }

  function v92Trends(container) {

    const panel = section(
      "Running Back Performance Trends"
    );

    v92RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v92MetricControls(controls);

    v82Select(
      controls,
      "Rolling Window",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v92Rolling,
      value => v92Rolling = Number(value)
    );

    panel.appendChild(controls);

    const games = v92Games.slice(
      0, v92Range
    );

    const values = games.map(
      game => game[v92Metric]
    );

    statGrid(panel, [
      [
        "Combined Rate / Average",
        v92Format(
          v92MetricValue(games, v92Metric)
        )
      ],
      ["Highest",
        v92Format(Math.max(...values))],
      ["Lowest",
        v92Format(Math.min(...values))],
      ["Latest", v92Format(values[0])]
    ]);

    v92Chart(
      panel,
      games,
      v92Metric,
      v92Rolling
    );

    note(
      panel,
      "Efficiency rolling averages are " +
      "weighted by the relevant attempts, " +
      "targets or touches. Rolling windows " +
      "begin within the selected range."
    );

    container.appendChild(panel);
  }

  function v92Thresholds(metric) {

    return ({
      rushYards: [25,50,75,100,125,150],
      carries: [10,15,20,25,30],
      rushTD: [1,2,3],
      ypc: [3,4,4.5,5,6],
      receptions: [1,2,3,4,5,6],
      targets: [2,4,6,8],
      recYards: [10,20,25,40,50],
      recTD: [1,2],
      catchPct: [50,60,70,80,90],
      scrimmage: [50,75,100,125,150,200],
      touches: [10,15,20,25,30],
      totalTD: [1,2,3],
      yardsPerTouch: [3,4,5,6,7]
    })[metric] || [1,2,3];
  }

  function v92HitRates(container) {

    const panel = section(
      "Running Back Historical Hit Rates"
    );

    v92RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v92MetricControls(controls);

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v92Direction,
      value => v92Direction = value
    );

    const targetBox = el(
      "div", "spp-v82-control"
    );

    targetBox.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v92Target;

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v92Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);
    panel.appendChild(controls);

    const games = v92Games.slice(
      0, v92Range
    );

    const qualifies = (game, target) =>
      v92Direction === "over"
        ? game[v92Metric] >= target
        : game[v92Metric] <= target;

    const hits = games.filter(
      game => qualifies(game, v92Target)
    ).length;

    const rate = hits / games.length * 100;

    statGrid(panel, [
      ["Games Evaluated", games.length],
      ["Hits", hits],
      ["Misses", games.length - hits],
      ["Historical Hit Rate",
        v92Format(rate) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + rate + "%;";

    track.appendChild(fill);
    panel.appendChild(track);

    makeTable(
      panel,
      ["Threshold", "Hits", "Hit Rate"],
      v92Thresholds(v92Metric)
        .map(target => {

          const count = games.filter(
            game => qualifies(game, target)
          ).length;

          return [
            (v92Direction === "over"
              ? "≥ " : "≤ ") + target,
            count + "/" + games.length,
            v92Format(
              count / games.length * 100
            ) + "%"
          ];
        })
    );

    makeTable(
      panel,
      [
        "Date", "Opponent",
        v92Metrics[v92Metric], "Outcome"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        v92Format(game[v92Metric], 2),
        qualifies(game, v92Target)
          ? "HIT" : "MISS"
      ])
    );

    note(
      panel,
      "Thresholds are inclusive. Fictional " +
      "historical frequencies are not " +
      "predictions or betting probabilities."
    );

    container.appendChild(panel);
  }

  function v92Workload(container) {

    const panel = section(
      "Running Back Workload Analysis"
    );

    const groups = new Map();

    [
      ["Under 15 Carries",
        game => game.carries < 15],
      ["15–19 Carries",
        game => game.carries >= 15 &&
          game.carries < 20],
      ["20–24 Carries",
        game => game.carries >= 20 &&
          game.carries < 25],
      ["25+ Carries",
        game => game.carries >= 25]
    ].forEach(([label, condition]) => {

      const games = v92Games.filter(
        condition
      );

      if (games.length) {
        groups.set(label, games);
      }
    });

    v92SplitTable(panel, groups);

    note(
      panel,
      "Workload groups describe historical " +
      "associations, not the causal effect " +
      "of additional carries."
    );

    container.appendChild(panel);

    const usage = section(
      "Rushing vs Receiving Usage"
    );

    const s = v92Calculate(
      v92Games.slice(0, v92Range)
    );

    const rushShare =
      s.carries / s.touches * 100;

    const recShare =
      s.receptions / s.touches * 100;

    statGrid(usage, [
      ["Rushing Touch Share",
        v92Format(rushShare) + "%"],
      ["Receiving Touch Share",
        v92Format(recShare) + "%"],
      ["Rushing Yards Share",
        v92Format(
          s.rushYards / s.scrimmage * 100
        ) + "%"],
      ["Receiving Yards Share",
        v92Format(
          s.recYards / s.scrimmage * 100
        ) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const rush = el("div");
    const receiving = el("div");

    rush.style.cssText =
      "background:#38bdf8;width:" +
      rushShare + "%;";

    receiving.style.cssText =
      "background:#fb923c;width:" +
      recShare + "%;";

    track.append(rush, receiving);
    usage.appendChild(track);

    note(
      usage,
      "Blue: rushing attempts. " +
      "Orange: receptions. " +
      "These are shares of the player's own " +
      "touches, not team opportunity shares."
    );

    container.appendChild(usage);
  }

  function v92Consistency(container) {

    const games = v92Games.slice(
      0, v92Range
    );

    const panel = section(
      "Running Back Consistency Analysis"
    );

    makeTable(
      panel,
      [
        "Statistic", "Average",
        "Minimum", "Maximum",
        "Standard Deviation"
      ],
      [
        "rushYards",
        "carries",
        "receptions",
        "recYards",
        "scrimmage",
        "totalTD",
        "ypc"
      ].map(metric => {

        const values = games.map(
          game => game[metric]
        );

        const mean = values.reduce(
          (sum, value) => sum + value, 0
        ) / values.length;

        const deviation = Math.sqrt(
          values.reduce(
            (sum, value) =>
              sum + (value - mean) ** 2,
            0
          ) / values.length
        );

        return [
          v92Metrics[metric],
          v92Format(mean, 2),
          v92Format(Math.min(...values)),
          v92Format(Math.max(...values)),
          v92Format(deviation, 2)
        ];
      })
    );

    note(
      panel,
      "Lower standard deviation indicates " +
      "less variation within the same metric."
    );

    container.appendChild(panel);

    const streaks = section(
      "Running Back Performance Streaks"
    );

    const conditions = [
      ["50+ Rushing Yards",
        game => game.rushYards >= 50],
      ["100+ Rushing Yards",
        game => game.rushYards >= 100],
      ["100+ Scrimmage Yards",
        game => game.scrimmage >= 100],
      ["150+ Scrimmage Yards",
        game => game.scrimmage >= 150],
      ["1+ Total Touchdowns",
        game => game.totalTD >= 1],
      ["3+ Receptions",
        game => game.receptions >= 3],
      ["20+ Touches",
        game => game.touches >= 20],
      ["5+ Yards Per Carry",
        game => game.ypc >= 5]
    ];

    makeTable(
      streaks,
      ["Streak", "Current", "Longest"],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(games, condition)
        ]
      )
    );

    note(
      streaks,
      "Streaks are limited to the selected " +
      "game range."
    );

    container.appendChild(streaks);
  }

  const v92Career = [
    {
      season: 2022,
      gp: 12,
      carries: 145,
      rushYards: 680,
      rushTD: 5,
      targets: 44,
      receptions: 35,
      recYards: 270,
      recTD: 1
    },
    {
      season: 2023,
      gp: 17,
      carries: 248,
      rushYards: 1195,
      rushTD: 9,
      targets: 62,
      receptions: 51,
      recYards: 410,
      recTD: 3
    },
    {
      season: 2024,
      gp: 16,
      carries: 276,
      rushYards: 1380,
      rushTD: 12,
      targets: 72,
      receptions: 60,
      recYards: 485,
      recTD: 4
    },
    {
      season: 2025,
      gp: 17,
      carries: 310,
      rushYards: 1580,
      rushTD: 14,
      targets: 81,
      receptions: 68,
      recYards: 560,
      recTD: 5
    },
    {
      season: 2026,
      ...v92Calculate(v92CurrentGames)
    }
  ].map(row => ({
    ...row,
    scrimmage: row.rushYards + row.recYards,
    touches: row.carries + row.receptions,
    totalTD: row.rushTD + row.recTD,
    ypc: row.rushYards / row.carries,
    rushPerGame: row.rushYards / row.gp,
    scrimmagePerGame:
      (row.rushYards + row.recYards) / row.gp,
    yardsPerTouch:
      (row.rushYards + row.recYards) /
      (row.carries + row.receptions)
  }));

  function v92CareerStats(container) {

    const panel = section(
      "Running Back Career Statistics"
    );

    const totals = {};

    [
      "gp", "carries", "rushYards",
      "rushTD", "receptions", "recYards",
      "recTD", "scrimmage", "totalTD",
      "touches"
    ].forEach(key => {

      totals[key] = v92Career.reduce(
        (sum, row) => sum + row[key], 0
      );
    });

    statGrid(panel, [
      ["Career Games", totals.gp],
      ["Career Rushing Yards",
        totals.rushYards],
      ["Career Rushing TD", totals.rushTD],
      ["Career Receiving Yards",
        totals.recYards],
      ["Career Receptions", totals.receptions],
      ["Career Scrimmage Yards",
        totals.scrimmage],
      ["Career Touchdowns", totals.totalTD],
      ["Career Yards Per Carry",
        v92Format(
          totals.rushYards / totals.carries, 2
        )],
      ["Career Yards Per Touch",
        v92Format(
          totals.scrimmage / totals.touches, 2
        )]
    ]);

    makeTable(
      panel,
      [
        "Season", "GP", "CAR",
        "RUSH YDS", "Y/C", "RUSH TD",
        "REC", "REC YDS", "REC TD",
        "SCRIM YDS", "TOTAL TD"
      ],
      v92Career.map(row => [
        row.season,
        row.gp,
        row.carries,
        row.rushYards,
        v92Format(row.ypc, 2),
        row.rushTD,
        row.receptions,
        row.recYards,
        row.recTD,
        row.scrimmage,
        row.totalTD
      ])
    );

    container.appendChild(panel);

    const chartPanel = section(
      "Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      [
        ["rushYards", "Rushing Yards"],
        ["rushPerGame", "Rushing Yards / Game"],
        ["rushTD", "Rushing Touchdowns"],
        ["carries", "Rushing Attempts"],
        ["ypc", "Yards Per Carry"],
        ["recYards", "Receiving Yards"],
        ["receptions", "Receptions"],
        ["scrimmage", "Scrimmage Yards"],
        ["scrimmagePerGame",
          "Scrimmage Yards / Game"],
        ["totalTD", "Total Touchdowns"],
        ["yardsPerTouch", "Yards Per Touch"]
      ],
      v92CareerMetric,
      value => v92CareerMetric = value
    );

    chartPanel.appendChild(controls);

    const maximum = Math.max(
      1,
      ...v92Career.map(
        row => row[v92CareerMetric]
      )
    );

    const chart = el("div", "spp-chart");

    v92Career.forEach(row => {

      const value = row[v92CareerMetric];

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        value / maximum * 100 + "%";

      bar.style.background = "#38bdf8";

      track.appendChild(bar);

      column.append(
        el(
          "div", "spp-chart-value",
          Number.isInteger(value)
            ? value.toLocaleString()
            : v92Format(value)
        ),
        track,
        el(
          "div", "spp-chart-label",
          String(row.season)
        )
      );

      chart.appendChild(column);
    });

    chartPanel.appendChild(chart);

    note(
      chartPanel,
      "2026 is an incomplete fictional " +
      "season. Earlier game logs are " +
      "partial samples."
    );

    container.appendChild(chartPanel);

    const milestones = section(
      "Career Milestone Tracker"
    );

    [
      ["10,000 Rushing Yards",
        totals.rushYards, 10000],
      ["15,000 Scrimmage Yards",
        totals.scrimmage, 15000],
      ["100 Total Touchdowns",
        totals.totalTD, 100],
      ["500 Receptions",
        totals.receptions, 500],
      ["100 Career Games",
        totals.gp, 100]
    ].forEach(([label, value, target]) => {

      const percent = Math.min(
        100, value / target * 100
      );

      const row = el("div");

      row.style.marginBottom = "20px";

      row.appendChild(
        el("strong", "", label)
      );

      note(
        row,
        value.toLocaleString() + " / " +
        target.toLocaleString() + " — " +
        percent.toFixed(1) + "%"
      );

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#293646;" +
        "border-radius:8px;overflow:hidden;";

      const fill = el("div");

      fill.style.cssText =
        "height:100%;background:#38bdf8;" +
        "width:" + percent + "%;";

      track.appendChild(fill);
      row.appendChild(track);
      milestones.appendChild(row);
    });

    container.appendChild(milestones);
  }

  function v92Awards(container) {

    const panel = section(
      "Running Back Awards & Achievements"
    );

    [
      ["NFL MVP", "Most Valuable Player"],
      ["Offensive Player of the Year",
        "Outstanding offensive performance"],
      ["Offensive Rookie of the Year",
        "Outstanding offensive rookie"],
      ["Super Bowl MVP",
        "Super Bowl Most Valuable Player"],
      ["First-Team All-Pro",
        "First-team positional recognition"],
      ["Pro Bowl",
        "All-star recognition"],
      ["NFL Rushing Leader",
        "Season rushing yards leader"],
      ["NFL Scrimmage Yards Leader",
        "Season scrimmage yards leader"]
    ].forEach(([name, description]) => {

      const item = el("div", "spp-award");

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);
      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners, finalists and " +
      "voting results remain pending. " +
      "Statistical leaders are achievements, " +
      "not necessarily formal awards. " +
      "No awards are assigned to this demo."
    );

    container.appendChild(panel);
  }

  function v92RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.append(
      el(
        "strong", "",
        "NFL RUNNING BACK ANALYTICS — DEMO"
      ),
      el(
        "div", "",
        "All statistics belong to a fictional " +
        "running back, not the real player above."
      )
    );

    container.appendChild(banner);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v92Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v92Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v92Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block: "nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v92Tab) {

      case "Overview":
        v92Overview(container);
        break;

      case "Season Stats":
        v92Season(container);
        break;

      case "Career Stats":
        v92CareerStats(container);
        break;

      case "Game Logs":
        v92Logs(container);
        break;

      case "Splits":
        v92Splits(container);
        break;

      case "Trends":
        v92Trends(container);
        break;

      case "Analytics":
        v92HitRates(container);
        v92Workload(container);
        v92Consistency(container);
        break;

      case "Awards":
        v92Awards(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. No live NFL " +
      "statistics are represented in this lab."
    );
  }

  const v92PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v92PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "RB Lab" ? " active" : ""),
      "RB Lab"
    );

    button.onclick = () => {

      activeTab = "RB Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v92PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "RB Lab"
    ) {

      v92RenderLab(container);
      return;
    }

    v92PreviousFutureTab(container);
  };

  const v92PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v92Tab = "Overview";
      v92Range = 10;

      v92PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.3
     WIDE RECEIVER & TIGHT END ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v93Tab = "Overview";
  let v93Position = "WR";
  let v93Range = 10;
  let v93Metric = "recYards";
  let v93Target = 75;
  let v93Direction = "over";
  let v93Rolling = 5;
  let v93Split = "venue";
  let v93CareerMetric = "recYards";

  const v93Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v93Metrics = {
    targets: "Targets",
    receptions: "Receptions",
    recYards: "Receiving Yards",
    recTD: "Receiving Touchdowns",
    catchPct: "Catch Percentage",
    ypr: "Yards Per Reception",
    ypt: "Yards Per Target",
    longest: "Longest Reception",
    firstDowns: "Receiving First Downs"
  };

  // Fictional data:
  // Opponent, targets, receptions,
  // receiving yards, touchdowns,
  // longest reception, first downs, result.

  const v93SampleWR = [
    ["BUF",12,9,128,2,42,6,"W"],
    ["MIA",10,7,96,1,31,5,"W"],
    ["NYJ",8,4,48,0,19,2,"L"],
    ["KC",14,11,162,2,54,8,"W"],
    ["BAL",9,6,83,1,28,4,"W"],
    ["CIN",11,5,67,0,24,3,"L"],
    ["PIT",13,10,145,1,48,7,"W"],
    ["CLE",7,5,62,0,22,3,"W"],
    ["HOU",15,12,184,2,61,9,"W"],
    ["IND",10,8,112,1,35,6,"W"],
    ["TEN",6,3,39,0,18,2,"L"],
    ["JAX",12,9,137,1,46,7,"W"],
    ["DEN",9,5,71,0,27,3,"L"],
    ["LV",11,8,119,2,39,6,"W"],
    ["LAC",10,7,92,1,30,5,"W"],
    ["BUF",8,4,56,0,21,3,"L"],
    ["MIA",14,12,176,2,58,9,"W"],
    ["NYJ",9,7,101,1,33,5,"W"],
    ["KC",12,6,78,0,26,4,"L"],
    ["BAL",13,10,153,2,49,8,"W"]
  ];

  const v93SampleTE = [
    ["BUF",9,7,86,1,28,5,"W"],
    ["MIA",7,5,61,1,22,3,"W"],
    ["NYJ",6,3,32,0,14,2,"L"],
    ["KC",11,9,118,2,37,6,"W"],
    ["BAL",8,6,74,1,25,4,"W"],
    ["CIN",7,4,43,0,17,2,"L"],
    ["PIT",10,8,102,1,34,6,"W"],
    ["CLE",5,4,38,0,15,2,"W"],
    ["HOU",12,10,134,2,42,7,"W"],
    ["IND",8,6,79,1,26,4,"W"],
    ["TEN",5,3,29,0,12,1,"L"],
    ["JAX",9,7,94,1,31,5,"W"],
    ["DEN",6,4,47,0,19,3,"L"],
    ["LV",10,8,106,2,35,6,"W"],
    ["LAC",8,6,72,1,24,4,"W"],
    ["BUF",6,3,35,0,16,2,"L"],
    ["MIA",11,9,121,2,39,7,"W"],
    ["NYJ",7,5,64,1,23,3,"W"],
    ["KC",9,5,58,0,21,3,"L"],
    ["BAL",10,8,109,1,36,6,"W"]
  ];

  function v93BuildGames(sample) {

    return sample.map((row, index) => {

      const [
        opponent, targets, receptions,
        recYards, recTD, longest,
        firstDowns, result
      ] = row;

      const season = index < 13
        ? 2026 : 2025;

      const week = index < 13
        ? index : index - 13;

      const date = new Date(
        Date.UTC(
          season, 11, 13 - week * 7, 18
        )
      );

      return {
        opponent,
        targets,
        receptions,
        recYards,
        recTD,
        longest,
        firstDowns,
        result,
        season,
        date: date.toISOString(),
        venue: index % 2 === 0
          ? "Home" : "Away",
        catchPct: targets
          ? receptions / targets * 100
          : null,
        ypr: receptions
          ? recYards / receptions : null,
        ypt: targets
          ? recYards / targets : null
      };
    });
  }

  const v93Datasets = {
    WR: v93BuildGames(v93SampleWR),
    TE: v93BuildGames(v93SampleTE)
  };

  function v93Games() {

    return v93Datasets[v93Position];
  }

  function v93Selected() {

    return v93Games().slice(0, v93Range);
  }

  function v93Current() {

    return v93Games().filter(
      game => game.season === 2026
    );
  }

  function v93Name() {

    return v93Position === "WR"
      ? "Wide Receiver" : "Tight End";
  }

  function v93Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v93Calculate(games) {

    const totals = {};

    [
      "targets",
      "receptions",
      "recYards",
      "recTD",
      "firstDowns"
    ].forEach(key => {

      totals[key] = games.reduce(
        (sum, game) => sum + game[key], 0
      );
    });

    const gp = games.length;

    return {
      ...totals,
      gp,
      wins: games.filter(
        game => game.result === "W"
      ).length,
      losses: games.filter(
        game => game.result === "L"
      ).length,
      longest: gp
        ? Math.max(...games.map(
          game => game.longest
        )) : null,
      catchPct: totals.targets
        ? totals.receptions /
          totals.targets * 100
        : null,
      ypr: totals.receptions
        ? totals.recYards /
          totals.receptions
        : null,
      ypt: totals.targets
        ? totals.recYards /
          totals.targets
        : null,
      yardsPerGame: gp
        ? totals.recYards / gp : null,
      targetsPerGame: gp
        ? totals.targets / gp : null,
      receptionsPerGame: gp
        ? totals.receptions / gp : null,
      tdPerGame: gp
        ? totals.recTD / gp : null,
      firstDownPct: totals.receptions
        ? totals.firstDowns /
          totals.receptions * 100
        : null
    };
  }

  function v93Cards(parent, games) {

    const s = v93Calculate(games);

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Team Record", s.wins + "–" + s.losses],
      ["Targets", s.targets],
      ["Receptions", s.receptions],
      ["Receiving Yards", s.recYards],
      ["Receiving Touchdowns", s.recTD],
      ["Catch Percentage",
        v93Format(s.catchPct) + "%"],
      ["Yards Per Reception",
        v93Format(s.ypr, 2)],
      ["Yards Per Target",
        v93Format(s.ypt, 2)],
      ["Receiving Yards / Game",
        v93Format(s.yardsPerGame)],
      ["Targets / Game",
        v93Format(s.targetsPerGame)],
      ["Receptions / Game",
        v93Format(s.receptionsPerGame)],
      ["Touchdowns / Game",
        v93Format(s.tdPerGame, 2)],
      ["Longest Reception", s.longest],
      ["Receiving First Downs", s.firstDowns],
      ["First Downs / Reception",
        v93Format(s.firstDownPct) + "%"]
    ]);
  }

  function v93RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v93Range,
      value => v93Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v93GameTable(parent, games) {

    makeTable(
      parent,
      [
        "Date", "Season", "OPP", "H/A",
        "W/L", "TGT", "REC", "YDS",
        "TD", "CATCH%", "Y/R", "Y/T",
        "LNG", "1D"
      ],
      games.map(game => [
        v3Date(game.date),
        game.season,
        game.opponent,
        game.venue,
        game.result,
        game.targets,
        game.receptions,
        game.recYards,
        game.recTD,
        v93Format(game.catchPct) + "%",
        v93Format(game.ypr, 2),
        v93Format(game.ypt, 2),
        game.longest,
        game.firstDowns
      ])
    );
  }

  function v93MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v93Calculate(games);

    if ([
      "catchPct", "ypr", "ypt"
    ].includes(metric)) {

      return s[metric];
    }

    return games.reduce(
      (sum, game) => sum + game[metric], 0
    ) / games.length;
  }

  function v93Chart(
    parent, games, metric, rollingSize
  ) {

    const ordered = [...games].reverse();

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map(
      (game, index) => {

        if (index + 1 < rollingSize) {
          return null;
        }

        return v93MetricValue(
          ordered.slice(
            index + 1 - rollingSize,
            index + 1
          ),
          metric
        );
      }
    );

    const width = 900;
    const height = 330;
    const left = 60;
    const bottom = 270;
    const plotHeight = 230;

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(
        value => value !== null
      )
    ) * 1.15;

    const step = (width - left - 20) /
      ordered.length;

    const x = index =>
      left + step * index + step / 2;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const wrapper = el(
      "div", "spp-v82-chart"
    );

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        "Fictional receiver performance"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;
      const lineY = y(value);

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - 15,
          y1: lineY,
          y2: lineY,
          stroke: "#334155",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        lineY + 4,
        v93Format(value),
        "end"
      );
    }

    ordered.forEach((game, index) => {

      const value = values[index];

      const bar = v82SVG("rect", {
        x: x(index) - step * 0.32,
        y: y(value),
        width: step * 0.64,
        height: bottom - y(value),
        fill: "#38bdf8",
        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " — " +
        v3Date(game.date) + ": " +
        v93Format(value);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      v82Text(
        svg,
        x(index),
        bottom + 22,
        game.opponent
      );

      if (ordered.length <= 10) {

        v82Text(
          svg,
          x(index),
          y(value) - 8,
          v93Format(value)
        );
      }
    });

    const points = rolling
      .map((value, index) =>
        value === null
          ? null
          : `${x(index)},${y(value)}`
      )
      .filter(Boolean)
      .join(" ");

    if (points) {

      svg.appendChild(
        v82SVG("polyline", {
          points,
          fill: "none",
          stroke: "#fbbf24",
          "stroke-width": 3,
          "stroke-linejoin": "round"
        })
      );

      rolling.forEach((value, index) => {

        if (value === null) return;

        svg.appendChild(
          v82SVG("circle", {
            cx: x(index),
            cy: y(value),
            r: 4,
            fill: "#fbbf24"
          })
        );
      });
    }

    wrapper.appendChild(svg);
    parent.appendChild(wrapper);

    const legend = el(
      "div", "spp-v82-legend"
    );

    const bars = el(
      "span", "", "■ Individual Games"
    );

    bars.style.color = "#38bdf8";

    const line = el(
      "span",
      "",
      "● " + rollingSize + "-Game Rolling"
    );

    line.style.color = "#fbbf24";

    legend.append(bars, line);
    parent.appendChild(legend);
  }

  function v93Overview(container) {

    const panel = section(
      "Demo " + v93Name() +
      " — Season Overview"
    );

    v93Cards(panel, v93Current());

    note(panel, "2026 fictional partial season.");

    container.appendChild(panel);

    const recent = section("Recent Form");

    v93RangeControls(recent);
    v93Cards(recent, v93Selected());

    recent.appendChild(
      el("h3", "", "Recent Receiving Yards")
    );

    v93Chart(
      recent, v93Selected(), "recYards", 5
    );

    recent.appendChild(
      el("h3", "", "Recent Receptions")
    );

    v93Chart(
      recent, v93Selected(), "receptions", 5
    );

    container.appendChild(recent);
  }

  function v93Season(container) {

    const panel = section(
      "2026 Sample Season Statistics"
    );

    v93Cards(panel, v93Current());
    v93GameTable(panel, v93Current());

    note(
      panel,
      "Receiving efficiency is calculated " +
      "from combined season totals."
    );

    container.appendChild(panel);
  }

  function v93Logs(container) {

    const panel = section(
      v93Name() + " Game Logs"
    );

    v93RangeControls(panel);
    v93Cards(panel, v93Selected());
    v93GameTable(panel, v93Selected());

    note(
      panel,
      "The last 20 appearances span " +
      "two fictional seasons."
    );

    container.appendChild(panel);
  }

  function v93GroupTable(parent, groups) {

    makeTable(
      parent,
      [
        "Split", "GP", "TGT/G", "REC/G",
        "YDS/G", "TD", "CATCH%",
        "Y/R", "Y/T", "1D"
      ],
      Array.from(groups.entries())
        .map(([name, games]) => {

          const s = v93Calculate(games);

          return [
            name,
            s.gp,
            v93Format(s.targetsPerGame),
            v93Format(s.receptionsPerGame),
            v93Format(s.yardsPerGame),
            s.recTD,
            v93Format(s.catchPct) + "%",
            v93Format(s.ypr, 2),
            v93Format(s.ypt, 2),
            s.firstDowns
          ];
        })
    );
  }

  function v93Splits(container) {

    const panel = section(
      v93Name() + " Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs Away"],
        ["result", "Wins vs Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["month", "Month"]
      ],
      v93Split,
      value => v93Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v93Games().forEach(game => {

      let key = game[v93Split];

      if (v93Split === "month") {

        key = new Date(game.date)
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC"
          });
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    v93GroupTable(panel, groups);

    note(
      panel,
      "Includes all 20 fictional games. " +
      "Small samples may be misleading."
    );

    container.appendChild(panel);
  }

  function v93DefaultTarget(metric) {

    const isWR = v93Position === "WR";

    return ({
      targets: isWR ? 8 : 6,
      receptions: isWR ? 6 : 4,
      recYards: isWR ? 75 : 50,
      recTD: 1,
      catchPct: 70,
      ypr: 12,
      ypt: 8,
      longest: 25,
      firstDowns: 4
    })[metric] ?? 1;
  }

  function v93MetricControls(parent) {

    v82Select(
      parent,
      "Statistic",
      Object.entries(v93Metrics),
      v93Metric,
      value => {

        v93Metric = value;
        v93Target = v93DefaultTarget(value);
      }
    );
  }

  function v93Trends(container) {

    const panel = section(
      v93Name() + " Performance Trends"
    );

    v93RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v93MetricControls(controls);

    v82Select(
      controls,
      "Rolling Window",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v93Rolling,
      value => v93Rolling = Number(value)
    );

    panel.appendChild(controls);

    const games = v93Selected();

    const values = games.map(
      game => game[v93Metric]
    );

    statGrid(panel, [
      [
        "Combined Rate / Average",
        v93Format(
          v93MetricValue(games, v93Metric)
        )
      ],
      ["Highest",
        v93Format(Math.max(...values))],
      ["Lowest",
        v93Format(Math.min(...values))],
      ["Latest", v93Format(values[0])]
    ]);

    v93Chart(
      panel, games, v93Metric, v93Rolling
    );

    note(
      panel,
      "Efficiency trends use combined " +
      "targets and receptions. Rolling " +
      "windows begin within the selected range."
    );

    container.appendChild(panel);
  }

  function v93Thresholds(metric) {

    return ({
      targets: [4,6,8,10,12,15],
      receptions: [3,4,5,6,8,10],
      recYards: [25,50,75,100,125,150],
      recTD: [0,1,2,3],
      catchPct: [50,60,70,80,90],
      ypr: [8,10,12,15,20],
      ypt: [5,7,9,11,13],
      longest: [15,20,25,30,40,50],
      firstDowns: [2,3,4,5,6,8]
    })[metric] || [1,2,3];
  }

  function v93HitRates(container) {

    const panel = section(
      "Historical Hit Rate Analysis"
    );

    v93RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v93MetricControls(controls);

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v93Direction,
      value => v93Direction = value
    );

    const targetBox = el(
      "div", "spp-v82-control"
    );

    targetBox.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v93Target;

    if (v93Metric === "catchPct") {
      input.max = "100";
    }

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v93Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);
    panel.appendChild(controls);

    const games = v93Selected();

    const qualifies = (game, target) =>
      v93Direction === "over"
        ? game[v93Metric] >= target
        : game[v93Metric] <= target;

    const hits = games.filter(
      game => qualifies(game, v93Target)
    ).length;

    const rate = hits / games.length * 100;

    statGrid(panel, [
      ["Games Evaluated", games.length],
      ["Hits", hits],
      ["Misses", games.length - hits],
      ["Historical Hit Rate",
        v93Format(rate) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + rate + "%;";

    track.appendChild(fill);
    panel.appendChild(track);

    makeTable(
      panel,
      ["Threshold", "Hits", "Hit Rate"],
      v93Thresholds(v93Metric)
        .map(target => {

          const count = games.filter(
            game => qualifies(game, target)
          ).length;

          return [
            (v93Direction === "over"
              ? "≥ " : "≤ ") + target,
            count + "/" + games.length,
            v93Format(
              count / games.length * 100
            ) + "%"
          ];
        })
    );

    makeTable(
      panel,
      [
        "Date", "Opponent",
        v93Metrics[v93Metric], "Outcome"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        v93Format(game[v93Metric], 2),
        qualifies(game, v93Target)
          ? "HIT" : "MISS"
      ])
    );

    note(
      panel,
      "Thresholds are inclusive. Fictional " +
      "historical frequencies are not " +
      "predictions or betting probabilities."
    );

    container.appendChild(panel);
  }

  function v93Workload(container) {

    const panel = section(
      "Target Workload Analysis"
    );

    const groups = new Map();

    [
      ["Under 5 Targets",
        game => game.targets < 5],
      ["5–7 Targets",
        game => game.targets >= 5 &&
          game.targets < 8],
      ["8–10 Targets",
        game => game.targets >= 8 &&
          game.targets < 11],
      ["11+ Targets",
        game => game.targets >= 11]
    ].forEach(([label, condition]) => {

      const games = v93Selected().filter(
        condition
      );

      if (games.length) {
        groups.set(label, games);
      }
    });

    v93GroupTable(panel, groups);

    note(
      panel,
      "Workload groups describe historical " +
      "associations within the selected range."
    );

    container.appendChild(panel);

    const efficiency = section(
      "Receiving Efficiency"
    );

    const s = v93Calculate(v93Selected());

    statGrid(efficiency, [
      ["Total Targets", s.targets],
      ["Completed Receptions", s.receptions],
      ["Incomplete Targets",
        s.targets - s.receptions],
      ["Catch Percentage",
        v93Format(s.catchPct) + "%"],
      ["Yards Per Target",
        v93Format(s.ypt, 2)],
      ["Yards Per Reception",
        v93Format(s.ypr, 2)],
      ["TD Per Target",
        v93Format(
          s.recTD / s.targets * 100
        ) + "%"],
      ["First Down Conversion",
        v93Format(s.firstDownPct) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const caught = el("div");
    const incomplete = el("div");

    caught.style.cssText =
      "background:#38bdf8;width:" +
      s.catchPct + "%;";

    incomplete.style.cssText =
      "background:#fb923c;width:" +
      (100 - s.catchPct) + "%;";

    track.append(caught, incomplete);
    efficiency.appendChild(track);

    note(
      efficiency,
      "Blue: receptions. Orange: incomplete " +
      "targets. Incomplete targets are not " +
      "necessarily dropped passes."
    );

    container.appendChild(efficiency);
  }

  function v93Consistency(container) {

    const games = v93Selected();

    const panel = section(
      "Receiving Consistency Analysis"
    );

    makeTable(
      panel,
      [
        "Statistic", "Average",
        "Minimum", "Maximum",
        "Standard Deviation"
      ],
      [
        "targets",
        "receptions",
        "recYards",
        "recTD",
        "catchPct",
        "ypt"
      ].map(metric => {

        const values = games.map(
          game => game[metric]
        );

        const mean = values.reduce(
          (sum, value) => sum + value, 0
        ) / values.length;

        const deviation = Math.sqrt(
          values.reduce(
            (sum, value) =>
              sum + (value - mean) ** 2,
            0
          ) / values.length
        );

        return [
          v93Metrics[metric],
          v93Format(mean, 2),
          v93Format(Math.min(...values)),
          v93Format(Math.max(...values)),
          v93Format(deviation, 2)
        ];
      })
    );

    note(
      panel,
      "Consistency uses individual game " +
      "averages. Lower standard deviation " +
      "means less variation in that metric."
    );

    container.appendChild(panel);

    const streaks = section(
      "Receiving Performance Streaks"
    );

    const conditions = [
      ["50+ Receiving Yards",
        game => game.recYards >= 50],
      ["75+ Receiving Yards",
        game => game.recYards >= 75],
      ["100+ Receiving Yards",
        game => game.recYards >= 100],
      ["5+ Receptions",
        game => game.receptions >= 5],
      ["8+ Targets",
        game => game.targets >= 8],
      ["1+ Receiving Touchdowns",
        game => game.recTD >= 1],
      ["70%+ Catch Percentage",
        game => game.catchPct >= 70],
      ["25+ Yard Reception",
        game => game.longest >= 25]
    ];

    makeTable(
      streaks,
      ["Streak", "Current", "Longest"],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(games, condition)
        ]
      )
    );

    note(
      streaks,
      "Streaks are limited to the selected " +
      "game range."
    );

    container.appendChild(streaks);
  }

  // Fictional historical season totals.
  // Season, GP, targets, receptions,
  // receiving yards, touchdowns, first downs.

  const v93CareerWR = [
    [2022,12,85,58,740,5,36],
    [2023,17,132,91,1240,9,61],
    [2024,16,148,104,1435,11,73],
    [2025,17,165,119,1620,14,84]
  ];

  const v93CareerTE = [
    [2022,13,61,43,480,4,28],
    [2023,17,91,66,810,7,44],
    [2024,16,110,81,1015,9,56],
    [2025,17,128,96,1190,11,68]
  ];

  function v93CareerData() {

    const source = v93Position === "WR"
      ? v93CareerWR : v93CareerTE;

    const rows = source.map(row => {

      const [
        season, gp, targets, receptions,
        recYards, recTD, firstDowns
      ] = row;

      return {
        season,
        gp,
        targets,
        receptions,
        recYards,
        recTD,
        firstDowns
      };
    });

    rows.push({
      season: 2026,
      ...v93Calculate(v93Current())
    });

    return rows.map(row => ({
      ...row,
      catchPct:
        row.receptions / row.targets * 100,
      ypr:
        row.recYards / row.receptions,
      ypt:
        row.recYards / row.targets,
      yardsPerGame:
        row.recYards / row.gp,
      receptionsPerGame:
        row.receptions / row.gp
    }));
  }

  function v93CareerStats(container) {

    const career = v93CareerData();

    const panel = section(
      v93Name() + " Career Statistics"
    );

    const totals = {};

    [
      "gp", "targets", "receptions",
      "recYards", "recTD", "firstDowns"
    ].forEach(key => {

      totals[key] = career.reduce(
        (sum, row) => sum + row[key], 0
      );
    });

    statGrid(panel, [
      ["Career Games", totals.gp],
      ["Career Targets", totals.targets],
      ["Career Receptions", totals.receptions],
      ["Career Receiving Yards", totals.recYards],
      ["Career Receiving TD", totals.recTD],
      ["Career First Downs", totals.firstDowns],
      ["Career Catch Percentage",
        v93Format(
          totals.receptions /
          totals.targets * 100
        ) + "%"],
      ["Career Yards Per Reception",
        v93Format(
          totals.recYards /
          totals.receptions, 2
        )],
      ["Career Yards Per Target",
        v93Format(
          totals.recYards /
          totals.targets, 2
        )]
    ]);

    makeTable(
      panel,
      [
        "Season", "GP", "TGT", "REC",
        "YDS", "TD", "CATCH%",
        "Y/R", "Y/T", "1D"
      ],
      career.map(row => [
        row.season,
        row.gp,
        row.targets,
        row.receptions,
        row.recYards,
        row.recTD,
        v93Format(row.catchPct) + "%",
        v93Format(row.ypr, 2),
        v93Format(row.ypt, 2),
        row.firstDowns
      ])
    );

    container.appendChild(panel);

    const chartPanel = section(
      "Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      [
        ["recYards", "Receiving Yards"],
        ["yardsPerGame", "Yards / Game"],
        ["receptions", "Receptions"],
        ["receptionsPerGame", "Receptions / Game"],
        ["targets", "Targets"],
        ["recTD", "Receiving Touchdowns"],
        ["catchPct", "Catch Percentage"],
        ["ypr", "Yards Per Reception"],
        ["ypt", "Yards Per Target"],
        ["firstDowns", "First Downs"]
      ],
      v93CareerMetric,
      value => v93CareerMetric = value
    );

    chartPanel.appendChild(controls);

    const maximum = Math.max(
      1,
      ...career.map(
        row => row[v93CareerMetric]
      )
    );

    const chart = el("div", "spp-chart");

    career.forEach(row => {

      const value = row[v93CareerMetric];

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        value / maximum * 100 + "%";

      bar.style.background = "#38bdf8";

      track.appendChild(bar);

      column.append(
        el(
          "div",
          "spp-chart-value",
          Number.isInteger(value)
            ? value.toLocaleString()
            : v93Format(value)
        ),
        track,
        el(
          "div",
          "spp-chart-label",
          String(row.season)
        )
      );

      chart.appendChild(column);
    });

    chartPanel.appendChild(chart);

    note(
      chartPanel,
      "All seasons are fictional. " +
      "2026 is incomplete. Historical " +
      "game logs are partial samples."
    );

    container.appendChild(chartPanel);

    const milestones = section(
      "Career Milestone Tracker"
    );

    [
      ["10,000 Receiving Yards",
        totals.recYards, 10000],
      ["500 Receptions",
        totals.receptions, 500],
      ["1,000 Receptions",
        totals.receptions, 1000],
      ["100 Receiving Touchdowns",
        totals.recTD, 100],
      ["100 Career Games",
        totals.gp, 100]
    ].forEach(([label, value, target]) => {

      const percent = Math.min(
        100, value / target * 100
      );

      const row = el("div");

      row.style.marginBottom = "20px";

      row.appendChild(
        el("strong", "", label)
      );

      note(
        row,
        value.toLocaleString() + " / " +
        target.toLocaleString() + " — " +
        percent.toFixed(1) + "%"
      );

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#293646;" +
        "border-radius:8px;overflow:hidden;";

      const fill = el("div");

      fill.style.cssText =
        "height:100%;background:#38bdf8;" +
        "width:" + percent + "%;";

      track.appendChild(fill);
      row.appendChild(track);
      milestones.appendChild(row);
    });

    container.appendChild(milestones);
  }

  function v93Awards(container) {

    const panel = section(
      v93Name() + " Awards & Achievements"
    );

    [
      ["NFL MVP",
        "Most Valuable Player"],
      ["Offensive Player of the Year",
        "Outstanding offensive performance"],
      ["Offensive Rookie of the Year",
        "Outstanding offensive rookie"],
      ["Super Bowl MVP",
        "Super Bowl Most Valuable Player"],
      ["First-Team All-Pro",
        "First-team positional recognition"],
      ["Pro Bowl",
        "All-star recognition"],
      ["NFL Receiving Yards Leader",
        "Season receiving yards leader"],
      ["NFL Receptions Leader",
        "Season receptions leader"],
      ["NFL Receiving Touchdowns Leader",
        "Season receiving touchdowns leader"]
    ].forEach(([name, description]) => {

      const item = el("div", "spp-award");

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);
      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners, finalists and " +
      "voting results remain pending. " +
      "Statistical leaders are achievements, " +
      "not necessarily formal awards. " +
      "No awards are assigned to this demo."
    );

    container.appendChild(panel);
  }

  function v93RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.append(
      el(
        "strong", "",
        "NFL RECEIVER ANALYTICS — DEMO"
      ),
      el(
        "div", "",
        "All statistics belong to fictional " +
        "players, not the real player above."
      )
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Demo Player Position",
      [
        ["WR", "Wide Receiver"],
        ["TE", "Tight End"]
      ],
      v93Position,
      value => {

        v93Position = value;
        v93Target =
          v93DefaultTarget(v93Metric);
      }
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v93Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v93Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v93Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block: "nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v93Tab) {

      case "Overview":
        v93Overview(container);
        break;

      case "Season Stats":
        v93Season(container);
        break;

      case "Career Stats":
        v93CareerStats(container);
        break;

      case "Game Logs":
        v93Logs(container);
        break;

      case "Splits":
        v93Splits(container);
        break;

      case "Trends":
        v93Trends(container);
        break;

      case "Analytics":
        v93HitRates(container);
        v93Workload(container);
        v93Consistency(container);
        break;

      case "Awards":
        v93Awards(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. No live NFL " +
      "statistics are represented in this lab."
    );
  }

  const v93PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v93PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "WR/TE Lab"
        ? " active" : ""),
      "WR/TE Lab"
    );

    button.onclick = () => {

      activeTab = "WR/TE Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v93PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "WR/TE Lab"
    ) {

      v93RenderLab(container);
      return;
    }

    v93PreviousFutureTab(container);
  };

  const v93PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v93Tab = "Overview";
      v93Position = "WR";
      v93Range = 10;
      v93Metric = "recYards";
      v93Target = 75;

      v93PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.4
     NFL DEFENSIVE PLAYER ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v94Tab = "Overview";
  let v94Position = "LB";
  let v94Range = 10;
  let v94Metric = "tackles";
  let v94Target = 8;
  let v94Direction = "over";
  let v94Rolling = 5;
  let v94Split = "venue";
  let v94CareerMetric = "tackles";

  const v94Positions = {
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety"
  };

  const v94Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v94Metrics = {
    tackles: "Total Tackles",
    solo: "Solo Tackles",
    assisted: "Assisted Tackles",
    sacks: "Sacks",
    tfl: "Tackles For Loss",
    qbHits: "Quarterback Hits",
    interceptions: "Interceptions",
    passesDefended: "Passes Defended",
    forcedFumbles: "Forced Fumbles",
    recoveries: "Fumble Recoveries",
    touchdowns: "Defensive Touchdowns"
  };

  const v94Keys = Object.keys(v94Metrics);

  /*
    Fictional game data:
    Solo tackles, assisted tackles, sacks,
    tackles for loss, QB hits, interceptions,
    passes defended, forced fumbles,
    fumble recoveries, defensive touchdowns.
  */

  const v94Samples = {

    DL: [
      [4,2,2,3,4,0,0,1,0,0],
      [3,1,1,2,3,0,1,0,0,0],
      [2,2,0,1,1,0,0,0,0,0],
      [5,2,2.5,3,5,0,0,1,1,0],
      [4,1,1,2,3,0,0,0,0,0],
      [2,1,0,0,1,0,0,0,0,0],
      [6,2,3,4,6,0,1,1,0,0],
      [3,2,1,2,2,0,0,0,0,0],
      [4,3,1.5,2,4,0,0,1,0,0],
      [5,1,2,3,4,0,1,0,1,0],
      [1,2,0,0,1,0,0,0,0,0],
      [4,2,1,2,3,0,0,0,0,0],
      [3,1,0.5,1,2,0,0,0,0,0],
      [5,3,2,3,5,0,0,1,0,0],
      [4,2,1,2,3,0,1,0,0,0],
      [2,2,0,1,1,0,0,0,0,0],
      [6,1,3,4,6,0,0,1,1,1],
      [4,2,1.5,2,4,0,0,0,0,0],
      [2,1,0,0,1,0,0,0,0,0],
      [5,2,2,3,5,0,1,1,0,0]
    ],

    LB: [
      [8,4,1,2,2,0,1,1,0,0],
      [7,3,0,1,1,1,2,0,0,0],
      [5,3,0,0,0,0,0,0,0,0],
      [10,5,2,3,3,0,1,1,1,0],
      [8,4,0.5,1,2,0,1,0,0,0],
      [6,2,0,1,0,0,0,0,0,0],
      [11,4,1,2,2,1,2,0,0,0],
      [7,3,0,1,1,0,1,0,0,0],
      [9,5,1,2,3,0,1,1,0,0],
      [8,4,1.5,2,2,0,0,0,1,0],
      [4,3,0,0,0,0,0,0,0,0],
      [9,3,1,2,2,1,2,0,0,0],
      [6,4,0,1,1,0,1,0,0,0],
      [10,4,2,3,3,0,1,1,0,0],
      [8,3,0.5,1,1,0,0,0,0,0],
      [5,4,0,0,0,0,1,0,0,0],
      [12,5,1,2,2,1,3,1,1,1],
      [9,4,0,1,1,0,1,0,0,0],
      [6,2,0,0,0,0,0,0,0,0],
      [10,5,1.5,3,3,0,2,1,0,0]
    ],

    CB: [
      [5,1,0,0,0,1,3,0,0,0],
      [4,2,0,1,0,0,2,1,0,0],
      [3,1,0,0,0,0,1,0,0,0],
      [6,2,0,1,0,2,4,0,0,1],
      [4,1,0,0,0,0,2,0,0,0],
      [3,2,0,0,0,0,0,0,0,0],
      [7,1,0,1,0,1,3,1,0,0],
      [4,1,0,0,0,0,1,0,0,0],
      [5,2,1,1,1,0,2,0,0,0],
      [6,1,0,0,0,1,3,0,0,0],
      [2,1,0,0,0,0,0,0,0,0],
      [5,2,0,1,0,1,2,0,0,0],
      [3,2,0,0,0,0,1,0,0,0],
      [6,2,0,0,0,1,3,1,1,0],
      [4,1,0,0,0,0,2,0,0,0],
      [3,1,0,0,0,0,1,0,0,0],
      [7,2,0,1,0,2,4,0,0,1],
      [5,1,0,0,0,0,2,0,0,0],
      [2,2,0,0,0,0,0,0,0,0],
      [6,1,0,1,0,1,3,0,0,0]
    ],

    S: [
      [7,3,0,1,0,1,2,1,0,0],
      [6,2,0,0,0,0,1,0,0,0],
      [4,3,0,0,0,0,0,0,0,0],
      [9,3,1,2,1,1,3,1,1,0],
      [7,2,0,1,0,0,2,0,0,0],
      [5,2,0,0,0,0,1,0,0,0],
      [8,4,0,1,0,2,3,0,0,1],
      [6,3,0,0,0,0,1,0,0,0],
      [7,4,0.5,1,1,0,2,1,0,0],
      [8,2,0,1,0,1,2,0,0,0],
      [3,3,0,0,0,0,0,0,0,0],
      [7,3,1,2,1,0,1,0,0,0],
      [5,2,0,0,0,0,1,0,0,0],
      [9,4,0,1,0,1,3,1,0,0],
      [6,3,0,0,0,0,2,0,0,0],
      [4,2,0,0,0,0,0,0,0,0],
      [10,4,1,2,2,2,4,1,1,1],
      [8,3,0,1,0,0,1,0,0,0],
      [5,2,0,0,0,0,0,0,0,0],
      [9,3,0.5,1,1,1,3,1,0,0]
    ]
  };

  const v94Opponents = [
    "BUF","MIA","NYJ","KC","BAL",
    "CIN","PIT","CLE","HOU","IND",
    "TEN","JAX","DEN","LV","LAC",
    "BUF","MIA","NYJ","KC","BAL"
  ];

  const v94Results = [
    "W","W","L","W","W",
    "L","W","W","W","W",
    "L","W","L","W","W",
    "L","W","W","L","W"
  ];

  function v94BuildGames(sample) {

    return sample.map((row, index) => {

      const [
        solo, assisted, sacks, tfl,
        qbHits, interceptions,
        passesDefended, forcedFumbles,
        recoveries, touchdowns
      ] = row;

      const season = index < 13
        ? 2026 : 2025;

      const week = index < 13
        ? index : index - 13;

      return {
        solo,
        assisted,
        tackles: solo + assisted,
        sacks,
        tfl,
        qbHits,
        interceptions,
        passesDefended,
        forcedFumbles,
        recoveries,
        touchdowns,
        opponent: v94Opponents[index],
        result: v94Results[index],
        venue: index % 2 === 0
          ? "Home" : "Away",
        season,
        date: new Date(
          Date.UTC(
            season, 11, 13 - week * 7, 18
          )
        ).toISOString()
      };
    });
  }

  const v94Datasets = {};

  Object.entries(v94Samples).forEach(
    ([position, sample]) => {

      v94Datasets[position] =
        v94BuildGames(sample);
    }
  );

  function v94Games() {
    return v94Datasets[v94Position];
  }

  function v94Selected() {
    return v94Games().slice(0, v94Range);
  }

  function v94Current() {
    return v94Games().filter(
      game => game.season === 2026
    );
  }

  function v94Name() {
    return v94Positions[v94Position];
  }

  function v94Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? Number(value.toFixed(decimals))
        .toLocaleString()
      : "—";
  }

  function v94Calculate(games) {

    const totals = {};

    v94Keys.forEach(key => {

      totals[key] = games.reduce(
        (sum, game) => sum + game[key], 0
      );
    });

    return {
      ...totals,
      gp: games.length,
      wins: games.filter(
        game => game.result === "W"
      ).length,
      losses: games.filter(
        game => game.result === "L"
      ).length
    };
  }

  function v94PriorityMetrics() {

    return ({
      DL: [
        "sacks","tfl","qbHits",
        "tackles","forcedFumbles"
      ],
      LB: [
        "tackles","solo","assisted",
        "tfl","sacks"
      ],
      CB: [
        "interceptions","passesDefended",
        "tackles","solo","forcedFumbles"
      ],
      S: [
        "tackles","interceptions",
        "passesDefended","forcedFumbles",
        "solo"
      ]
    })[v94Position];
  }

  function v94Cards(parent, games) {

    const s = v94Calculate(games);

    const ordered = [
      ...new Set([
        ...v94PriorityMetrics(),
        ...v94Keys
      ])
    ];

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Team Record", s.wins + "–" + s.losses],
      ...ordered.map(key => [
        v94Metrics[key],
        v94Format(s[key])
      ]),
      ["Tackles / Game",
        v94Format(s.tackles / s.gp, 2)],
      ["Sacks / Game",
        v94Format(s.sacks / s.gp, 2)],
      ["Passes Defended / Game",
        v94Format(
          s.passesDefended / s.gp, 2
        )]
    ]);
  }

  function v94RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v94Range,
      value => v94Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v94GameTable(parent, games) {

    makeTable(
      parent,
      [
        "Date","Season","OPP","H/A","W/L",
        "TOT","SOLO","AST","SACK","TFL",
        "QB HIT","INT","PD","FF","FR","TD"
      ],
      games.map(game => [
        v3Date(game.date),
        game.season,
        game.opponent,
        game.venue,
        game.result,
        ...v94Keys.map(
          key => v94Format(game[key])
        )
      ])
    );
  }

  function v94Overview(container) {

    const panel = section(
      "Demo " + v94Name() +
      " — Season Overview"
    );

    v94Cards(panel, v94Current());

    note(
      panel,
      "2026 fictional partial season."
    );

    container.appendChild(panel);

    const recent = section("Recent Form");

    v94RangeControls(recent);
    v94Cards(recent, v94Selected());

    v94PriorityMetrics()
      .slice(0, 2)
      .forEach(metric => {

        recent.appendChild(
          el("h3", "", v94Metrics[metric])
        );

        v93Chart(
          recent,
          v94Selected(),
          metric,
          5
        );
      });

    container.appendChild(recent);
  }

  function v94Season(container) {

    const panel = section(
      "2026 Defensive Season Statistics"
    );

    v94Cards(panel, v94Current());
    v94GameTable(panel, v94Current());

    note(
      panel,
      "Sacks and tackles for loss can " +
      "overlap with other defensive stats. " +
      "They should not be added together " +
      "to calculate total tackles."
    );

    container.appendChild(panel);
  }

  function v94Logs(container) {

    const panel = section(
      v94Name() + " Game Logs"
    );

    v94RangeControls(panel);
    v94Cards(panel, v94Selected());
    v94GameTable(panel, v94Selected());

    note(
      panel,
      "The 20-game sample includes " +
      "appearances from two fictional seasons."
    );

    container.appendChild(panel);
  }

  function v94GroupTable(parent, groups) {

    makeTable(
      parent,
      [
        "Split","GP","TKL/G","SOLO/G",
        "SACK","TFL","QB HIT",
        "INT","PD","FF","FR"
      ],
      Array.from(groups.entries())
        .map(([name, games]) => {

          const s = v94Calculate(games);

          return [
            name,
            s.gp,
            v94Format(s.tackles / s.gp, 2),
            v94Format(s.solo / s.gp, 2),
            s.sacks,
            s.tfl,
            s.qbHits,
            s.interceptions,
            s.passesDefended,
            s.forcedFumbles,
            s.recoveries
          ];
        })
    );
  }

  function v94Splits(container) {

    const panel = section(
      v94Name() + " Performance Splits"
    );

    v94RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs Away"],
        ["result", "Wins vs Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["month", "Month"]
      ],
      v94Split,
      value => v94Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v94Selected().forEach(game => {

      let key = game[v94Split];

      if (v94Split === "month") {

        key = new Date(game.date)
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC"
          });
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    v94GroupTable(panel, groups);

    note(
      panel,
      "Totals and per-game averages " +
      "are based on the selected range. " +
      "Small samples may be misleading."
    );

    container.appendChild(panel);
  }

  function v94DefaultTarget(metric) {

    return ({
      tackles: v94Position === "LB" ? 8 : 5,
      solo: 4,
      assisted: 3,
      sacks: 1,
      tfl: 1,
      qbHits: 2,
      interceptions: 1,
      passesDefended: 1,
      forcedFumbles: 1,
      recoveries: 1,
      touchdowns: 1
    })[metric] ?? 1;
  }

  function v94MetricControls(parent) {

    v82Select(
      parent,
      "Statistic",
      Object.entries(v94Metrics),
      v94Metric,
      value => {

        v94Metric = value;
        v94Target = v94DefaultTarget(value);
      }
    );
  }

  function v94Trends(container) {

    const panel = section(
      v94Name() + " Performance Trends"
    );

    v94RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v94MetricControls(controls);

    v82Select(
      controls,
      "Rolling Window",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v94Rolling,
      value => v94Rolling = Number(value)
    );

    panel.appendChild(controls);

    const games = v94Selected();

    const values = games.map(
      game => game[v94Metric]
    );

    const average = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    statGrid(panel, [
      ["Average", v94Format(average, 2)],
      ["Highest",
        v94Format(Math.max(...values))],
      ["Lowest",
        v94Format(Math.min(...values))],
      ["Latest", v94Format(values[0])]
    ]);

    v93Chart(
      panel,
      games,
      v94Metric,
      v94Rolling
    );

    note(
      panel,
      "Blue bars show individual games. " +
      "The yellow line shows the rolling " +
      "average within the selected range."
    );

    container.appendChild(panel);
  }

  function v94Thresholds(metric) {

    return ({
      tackles: [3,5,7,8,10,12,15],
      solo: [2,4,6,8,10],
      assisted: [1,2,3,4,5],
      sacks: [0.5,1,1.5,2,3],
      tfl: [1,2,3,4],
      qbHits: [1,2,3,4,5],
      interceptions: [1,2,3],
      passesDefended: [1,2,3,4],
      forcedFumbles: [1,2],
      recoveries: [1,2],
      touchdowns: [1,2]
    })[metric] || [1,2,3];
  }

  function v94HitRates(container) {

    const panel = section(
      "Defensive Historical Hit Rates"
    );

    v94RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v94MetricControls(controls);

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v94Direction,
      value => v94Direction = value
    );

    const targetBox = el(
      "div", "spp-v82-control"
    );

    targetBox.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v94Target;

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v94Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);
    panel.appendChild(controls);

    const games = v94Selected();

    const qualifies = (game, target) =>
      v94Direction === "over"
        ? game[v94Metric] >= target
        : game[v94Metric] <= target;

    const hits = games.filter(
      game => qualifies(game, v94Target)
    ).length;

    const rate = hits / games.length * 100;

    statGrid(panel, [
      ["Games Evaluated", games.length],
      ["Hits", hits],
      ["Misses", games.length - hits],
      ["Historical Hit Rate",
        v94Format(rate) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + rate + "%;";

    track.appendChild(fill);
    panel.appendChild(track);

    makeTable(
      panel,
      ["Threshold","Hits","Hit Rate"],
      v94Thresholds(v94Metric)
        .map(target => {

          const count = games.filter(
            game => qualifies(game, target)
          ).length;

          return [
            (v94Direction === "over"
              ? "≥ " : "≤ ") + target,
            count + "/" + games.length,
            v94Format(
              count / games.length * 100
            ) + "%"
          ];
        })
    );

    makeTable(
      panel,
      [
        "Date","Opponent",
        v94Metrics[v94Metric],"Outcome"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        v94Format(game[v94Metric]),
        qualifies(game, v94Target)
          ? "HIT" : "MISS"
      ])
    );

    note(
      panel,
      "Thresholds are inclusive. Fictional " +
      "historical frequencies are not " +
      "future probabilities."
    );

    container.appendChild(panel);
  }

  function v94Impact(container) {

    const games = v94Selected();
    const s = v94Calculate(games);

    const panel = section(
      "Defensive Impact Analysis"
    );

    const takeaways =
      s.interceptions + s.recoveries;

    const takeawayGames = games.filter(
      game =>
        game.interceptions +
        game.recoveries > 0
    ).length;

    statGrid(panel, [
      ["Total Tackles", s.tackles],
      ["Solo Tackle Share",
        v94Format(
          s.solo / s.tackles * 100
        ) + "%"],
      ["Assisted Tackle Share",
        v94Format(
          s.assisted / s.tackles * 100
        ) + "%"],
      ["Sacks", s.sacks],
      ["Quarterback Hits", s.qbHits],
      ["Tackles For Loss", s.tfl],
      ["Interceptions", s.interceptions],
      ["Forced Fumbles", s.forcedFumbles],
      ["Fumble Recoveries", s.recoveries],
      ["Individual Takeaways", takeaways],
      ["Games With a Takeaway",
        takeawayGames],
      ["Takeaway Game Rate",
        v94Format(
          takeawayGames / s.gp * 100
        ) + "%"],
      ["Defensive Touchdowns",
        s.touchdowns]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const solo = el("div");
    const assisted = el("div");

    solo.style.cssText =
      "background:#38bdf8;width:" +
      s.solo / s.tackles * 100 + "%;";

    assisted.style.cssText =
      "background:#fb923c;width:" +
      s.assisted / s.tackles * 100 + "%;";

    track.append(solo, assisted);
    panel.appendChild(track);

    note(
      panel,
      "Blue: solo tackles. Orange: assisted " +
      "tackles. Individual takeaways count " +
      "interceptions and opponent fumble " +
      "recoveries. Forced fumbles alone " +
      "do not necessarily create turnovers."
    );

    container.appendChild(panel);
  }

  function v94Workload(container) {

    const panel = section(
      "Tackle Volume Analysis"
    );

    const groups = new Map();

    [
      ["Under 5 Tackles",
        game => game.tackles < 5],
      ["5–7 Tackles",
        game => game.tackles >= 5 &&
          game.tackles < 8],
      ["8–10 Tackles",
        game => game.tackles >= 8 &&
          game.tackles < 11],
      ["11+ Tackles",
        game => game.tackles >= 11]
    ].forEach(([label, condition]) => {

      const games = v94Selected().filter(
        condition
      );

      if (games.length) {
        groups.set(label, games);
      }
    });

    v94GroupTable(panel, groups);

    note(
      panel,
      "Tackle volume is an observed outcome, " +
      "not a measure of defensive snap count " +
      "or total playing opportunities."
    );

    container.appendChild(panel);
  }

  function v94Consistency(container) {

    const games = v94Selected();

    const panel = section(
      "Defensive Consistency Analysis"
    );

    makeTable(
      panel,
      [
        "Statistic","Average","Minimum",
        "Maximum","Standard Deviation"
      ],
      v94Keys.map(metric => {

        const values = games.map(
          game => game[metric]
        );

        const mean = values.reduce(
          (sum, value) => sum + value, 0
        ) / values.length;

        const deviation = Math.sqrt(
          values.reduce(
            (sum, value) =>
              sum + (value - mean) ** 2,
            0
          ) / values.length
        );

        return [
          v94Metrics[metric],
          v94Format(mean, 2),
          v94Format(Math.min(...values)),
          v94Format(Math.max(...values)),
          v94Format(deviation, 2)
        ];
      })
    );

    note(
      panel,
      "Standard deviation measures variation " +
      "within each statistic. It is not " +
      "an overall defensive player rating."
    );

    container.appendChild(panel);

    const streaks = section(
      "Defensive Performance Streaks"
    );

    const conditions = [
      ["5+ Total Tackles",
        game => game.tackles >= 5],
      ["8+ Total Tackles",
        game => game.tackles >= 8],
      ["10+ Total Tackles",
        game => game.tackles >= 10],
      ["1+ Sacks",
        game => game.sacks >= 1],
      ["1+ Tackles For Loss",
        game => game.tfl >= 1],
      ["2+ QB Hits",
        game => game.qbHits >= 2],
      ["1+ Interceptions",
        game => game.interceptions >= 1],
      ["1+ Passes Defended",
        game => game.passesDefended >= 1],
      ["1+ Forced Fumbles",
        game => game.forcedFumbles >= 1],
      ["1+ Takeaways",
        game =>
          game.interceptions +
          game.recoveries >= 1]
    ];

    makeTable(
      streaks,
      ["Streak","Current","Longest"],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(games, condition)
        ]
      )
    );

    note(
      streaks,
      "Streaks are limited to the selected " +
      "game range."
    );

    container.appendChild(streaks);
  }

  /*
    Fictional career season totals:
    Season, GP, solo, assisted, sacks,
    TFL, QB hits, INT, PD, FF, FR, TD.
  */

  const v94CareerSamples = {

    DL: [
      [2022,12,32,16,6,10,15,0,2,2,1,0],
      [2023,17,45,23,11,17,25,0,3,3,1,0],
      [2024,16,51,25,14,21,31,0,4,4,2,0],
      [2025,17,58,30,17.5,26,39,0,5,5,3,1]
    ],

    LB: [
      [2022,12,65,32,3,7,8,1,4,1,1,0],
      [2023,17,91,47,5,10,12,2,7,2,1,0],
      [2024,16,105,54,7,14,16,3,9,3,2,1],
      [2025,17,118,61,9,18,21,4,13,4,3,1]
    ],

    CB: [
      [2022,12,34,11,0,1,0,2,9,1,0,0],
      [2023,17,49,17,1,3,1,4,14,1,1,0],
      [2024,16,57,19,0,4,0,5,18,2,1,1],
      [2025,17,65,22,1,5,2,7,23,3,2,2]
    ],

    S: [
      [2022,13,49,22,1,3,2,2,6,1,1,0],
      [2023,17,72,32,2,5,3,3,10,2,1,0],
      [2024,16,84,39,3,7,5,5,14,3,2,1],
      [2025,17,99,45,4,9,7,6,17,4,3,1]
    ]
  };

  function v94CareerData() {

    const rows =
      v94CareerSamples[v94Position]
        .map(row => {

          const [
            season,gp,solo,assisted,
            sacks,tfl,qbHits,
            interceptions,passesDefended,
            forcedFumbles,recoveries,
            touchdowns
          ] = row;

          return {
            season,
            gp,
            solo,
            assisted,
            tackles: solo + assisted,
            sacks,
            tfl,
            qbHits,
            interceptions,
            passesDefended,
            forcedFumbles,
            recoveries,
            touchdowns
          };
        });

    rows.push({
      season: 2026,
      ...v94Calculate(v94Current())
    });

    return rows.map(row => ({
      ...row,
      tacklesPerGame: row.tackles / row.gp,
      sacksPerGame: row.sacks / row.gp,
      takeaways:
        row.interceptions + row.recoveries
    }));
  }

  function v94CareerStats(container) {

    const career = v94CareerData();

    const panel = section(
      v94Name() + " Career Statistics"
    );

    const totals = {};

    ["gp", ...v94Keys].forEach(key => {

      totals[key] = career.reduce(
        (sum, row) => sum + row[key], 0
      );
    });

    statGrid(panel, [
      ["Career Games", totals.gp],
      ...v94Keys.map(key => [
        "Career " + v94Metrics[key],
        v94Format(totals[key])
      ]),
      ["Career Tackles / Game",
        v94Format(
          totals.tackles / totals.gp, 2
        )],
      ["Career Sacks / Game",
        v94Format(
          totals.sacks / totals.gp, 2
        )]
    ]);

    makeTable(
      panel,
      [
        "Season","GP","TOT","SOLO","AST",
        "SACK","TFL","QB HIT","INT",
        "PD","FF","FR","TD"
      ],
      career.map(row => [
        row.season,
        row.gp,
        ...v94Keys.map(
          key => v94Format(row[key])
        )
      ])
    );

    container.appendChild(panel);

    const chartPanel = section(
      "Defensive Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      [
        ...Object.entries(v94Metrics),
        ["tacklesPerGame", "Tackles / Game"],
        ["sacksPerGame", "Sacks / Game"],
        ["takeaways", "Takeaways"]
      ],
      v94CareerMetric,
      value => v94CareerMetric = value
    );

    chartPanel.appendChild(controls);

    const maximum = Math.max(
      1,
      ...career.map(
        row => row[v94CareerMetric]
      )
    );

    const chart = el("div", "spp-chart");

    career.forEach(row => {

      const value = row[v94CareerMetric];

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        value / maximum * 100 + "%";

      bar.style.background = "#38bdf8";

      track.appendChild(bar);

      column.append(
        el(
          "div", "spp-chart-value",
          v94Format(value, 2)
        ),
        track,
        el(
          "div", "spp-chart-label",
          String(row.season)
        )
      );

      chart.appendChild(column);
    });

    chartPanel.appendChild(chart);

    note(
      chartPanel,
      "All career seasons are fictional. " +
      "2026 is an incomplete season."
    );

    container.appendChild(chartPanel);

    const milestones = section(
      "Defensive Career Milestones"
    );

    const targets = ({
      DL: [
        ["100 Career Sacks","sacks",100],
        ["150 Tackles For Loss","tfl",150],
        ["250 QB Hits","qbHits",250],
        ["500 Tackles","tackles",500]
      ],
      LB: [
        ["1,000 Tackles","tackles",1000],
        ["500 Solo Tackles","solo",500],
        ["50 Sacks","sacks",50],
        ["25 Forced Fumbles","forcedFumbles",25]
      ],
      CB: [
        ["30 Interceptions","interceptions",30],
        ["100 Passes Defended","passesDefended",100],
        ["500 Tackles","tackles",500],
        ["10 Defensive TD","touchdowns",10]
      ],
      S: [
        ["750 Tackles","tackles",750],
        ["30 Interceptions","interceptions",30],
        ["100 Passes Defended","passesDefended",100],
        ["20 Forced Fumbles","forcedFumbles",20]
      ]
    })[v94Position];

    [
      ...targets,
      ["100 Career Games","gp",100]
    ].forEach(([label, key, target]) => {

      const value = totals[key];

      const percent = Math.min(
        100, value / target * 100
      );

      const row = el("div");

      row.style.marginBottom = "20px";

      row.appendChild(
        el("strong", "", label)
      );

      note(
        row,
        v94Format(value) + " / " +
        target.toLocaleString() + " — " +
        percent.toFixed(1) + "%"
      );

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#293646;" +
        "border-radius:8px;overflow:hidden;";

      const fill = el("div");

      fill.style.cssText =
        "height:100%;background:#38bdf8;" +
        "width:" + percent + "%;";

      track.appendChild(fill);
      row.appendChild(track);
      milestones.appendChild(row);
    });

    container.appendChild(milestones);
  }

  function v94Awards(container) {

    const panel = section(
      "Defensive Awards & Achievements"
    );

    [
      ["NFL MVP",
        "Most Valuable Player"],
      ["Defensive Player of the Year",
        "Outstanding defensive performance"],
      ["Defensive Rookie of the Year",
        "Outstanding defensive rookie"],
      ["Super Bowl MVP",
        "Super Bowl Most Valuable Player"],
      ["First-Team All-Pro",
        "First-team positional recognition"],
      ["Pro Bowl",
        "All-star recognition"],
      ["NFL Sack Leader",
        "Season sacks leader"],
      ["NFL Interception Leader",
        "Season interceptions leader"],
      ["NFL Tackle Leader",
        "Season total tackles leader"]
    ].forEach(([name, description]) => {

      const item = el("div", "spp-award");

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);
      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners, finalists and " +
      "voting results remain pending. " +
      "Statistical leaders are achievements, " +
      "not necessarily formal awards. " +
      "No awards are assigned to this demo."
    );

    container.appendChild(panel);
  }

  function v94RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.append(
      el(
        "strong", "",
        "NFL DEFENSIVE ANALYTICS — DEMO"
      ),
      el(
        "div", "",
        "All statistics belong to fictional " +
        "players, not the real player above."
      )
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Demo Player Position",
      Object.entries(v94Positions),
      v94Position,
      value => {

        v94Position = value;

        v94Metric =
          v94PriorityMetrics()[0];

        v94CareerMetric = v94Metric;

        v94Target =
          v94DefaultTarget(v94Metric);
      }
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v94Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v94Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v94Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block: "nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v94Tab) {

      case "Overview":
        v94Overview(container);
        break;

      case "Season Stats":
        v94Season(container);
        break;

      case "Career Stats":
        v94CareerStats(container);
        break;

      case "Game Logs":
        v94Logs(container);
        break;

      case "Splits":
        v94Splits(container);
        break;

      case "Trends":
        v94Trends(container);
        break;

      case "Analytics":
        v94HitRates(container);
        v94Impact(container);
        v94Workload(container);
        v94Consistency(container);
        break;

      case "Awards":
        v94Awards(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. No live NFL " +
      "statistics are represented in this lab."
    );
  }

  const v94PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v94PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "Defense Lab"
        ? " active" : ""),
      "Defense Lab"
    );

    button.onclick = () => {

      activeTab = "Defense Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v94PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "Defense Lab"
    ) {

      v94RenderLab(container);
      return;
    }

    v94PreviousFutureTab(container);
  };

  const v94PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v94Tab = "Overview";
      v94Position = "LB";
      v94Range = 10;
      v94Metric = "tackles";
      v94Target = 8;
      v94Direction = "over";
      v94Rolling = 5;
      v94Split = "venue";
      v94CareerMetric = "tackles";

      v94PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.5
     KICKER & PUNTER ANALYTICS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v95Tab = "Overview";
  let v95Position = "K";
  let v95Range = 10;
  let v95Metric = "fgMade";
  let v95Target = 2;
  let v95Direction = "over";
  let v95Rolling = 5;
  let v95Split = "venue";
  let v95CareerMetric = "fgMade";

  const v95Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v95KMetrics = {
    fgMade: "Field Goals Made",
    fgAttempts: "Field Goal Attempts",
    fgPct: "Field Goal Percentage",
    xpMade: "Extra Points Made",
    xpAttempts: "Extra Point Attempts",
    xpPct: "Extra Point Percentage",
    longest: "Longest Field Goal",
    points: "Kicking Points"
  };

  const v95PMetrics = {
    punts: "Punts",
    yards: "Punting Yards",
    average: "Gross Punt Average",
    netAverage: "Net Punt Average",
    longest: "Longest Punt",
    inside20: "Punts Inside 20",
    inside20Pct: "Inside-20 Percentage",
    touchbacks: "Touchbacks",
    touchbackPct: "Touchback Percentage"
  };

  const v95Opponents = [
    "BUF","MIA","NYJ","KC","BAL",
    "CIN","PIT","CLE","HOU","IND",
    "TEN","JAX","DEN","LV","LAC",
    "BUF","MIA","NYJ","KC","BAL"
  ];

  const v95Results = [
    "W","W","L","W","W",
    "L","W","W","W","W",
    "L","W","L","W","W",
    "L","W","W","L","W"
  ];

  /*
    Fictional kicking data:
    Field goal attempts by distance.
    Each attempt: [distance, made].
    Extra points made, extra points attempted.
  */

  const v95KSample = [
    [[[28,1],[43,1],[54,1]],3,3],
    [[[32,1],[47,1]],4,4],
    [[[39,1],[52,0]],1,1],
    [[[24,1],[38,1],[49,1],[57,1]],3,3],
    [[[35,1],[44,1]],2,2],
    [[[41,1],[55,0]],2,2],
    [[[29,1],[46,1],[51,1]],4,4],
    [[[33,1]],3,3],
    [[[26,1],[42,1],[58,1]],4,4],
    [[[37,1],[48,1]],3,3],
    [[[45,0],[31,1]],1,2],
    [[[23,1],[39,1],[53,1]],3,3],
    [[[36,1],[50,0]],2,2],
    [[[27,1],[44,1],[56,1]],4,4],
    [[[34,1],[49,1]],3,3],
    [[[40,1],[59,0]],1,1],
    [[[25,1],[38,1],[52,1],[61,1]],4,4],
    [[[31,1],[45,1]],3,3],
    [[[42,0],[48,1]],2,2],
    [[[29,1],[47,1],[55,1]],3,3]
  ];

  /*
    Fictional punting data:
    Punts, gross yards, net yards,
    longest punt, inside 20, touchbacks.
  */

  const v95PSample = [
    [4,196,176,58,2,0],
    [5,242,215,61,3,0],
    [6,282,239,55,2,1],
    [3,153,141,62,2,0],
    [5,250,226,64,3,0],
    [6,276,230,53,2,1],
    [4,208,192,65,3,0],
    [3,144,131,54,1,0],
    [5,260,239,67,3,0],
    [4,192,174,57,2,0],
    [7,322,274,56,3,1],
    [4,204,188,63,2,0],
    [6,288,249,59,2,1],
    [5,255,235,66,4,0],
    [4,188,169,54,2,0],
    [6,270,226,52,2,1],
    [3,162,153,68,2,0],
    [5,245,224,60,3,0],
    [7,329,280,58,3,1],
    [4,212,197,65,3,0]
  ];

  function v95Base(index) {

    const season = index < 13
      ? 2026 : 2025;

    const week = index < 13
      ? index : index - 13;

    return {
      opponent: v95Opponents[index],
      result: v95Results[index],
      venue: index % 2 === 0
        ? "Home" : "Away",
      season,
      date: new Date(
        Date.UTC(
          season, 11, 13 - week * 7, 18
        )
      ).toISOString()
    };
  }

  const v95KGames = v95KSample.map(
    (row, index) => {

      const [
        attempts, xpMade, xpAttempts
      ] = row;

      const made = attempts.filter(
        attempt => attempt[1] === 1
      );

      return {
        ...v95Base(index),
        attempts,
        fgMade: made.length,
        fgAttempts: attempts.length,
        fgPct: attempts.length
          ? made.length /
            attempts.length * 100
          : null,
        xpMade,
        xpAttempts,
        xpPct: xpAttempts
          ? xpMade / xpAttempts * 100
          : null,
        longest: made.length
          ? Math.max(...made.map(
            attempt => attempt[0]
          ))
          : 0,
        points: made.length * 3 + xpMade
      };
    }
  );

  const v95PGames = v95PSample.map(
    (row, index) => {

      const [
        punts, yards, netYards,
        longest, inside20, touchbacks
      ] = row;

      return {
        ...v95Base(index),
        punts,
        yards,
        netYards,
        longest,
        inside20,
        touchbacks,
        average: yards / punts,
        netAverage: netYards / punts,
        inside20Pct: inside20 / punts * 100,
        touchbackPct: touchbacks / punts * 100
      };
    }
  );

  function v95Games() {

    return v95Position === "K"
      ? v95KGames : v95PGames;
  }

  function v95Metrics() {

    return v95Position === "K"
      ? v95KMetrics : v95PMetrics;
  }

  function v95Name() {

    return v95Position === "K"
      ? "Kicker" : "Punter";
  }

  function v95Selected() {

    return v95Games().slice(0, v95Range);
  }

  function v95Current() {

    return v95Games().filter(
      game => game.season === 2026
    );
  }

  function v95Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? Number(value.toFixed(decimals))
        .toLocaleString()
      : "—";
  }

  function v95Total(games, key) {

    return games.reduce(
      (sum, game) => sum + game[key], 0
    );
  }

  function v95Ratio(a, b, multiplier = 1) {

    return b ? a / b * multiplier : null;
  }

  function v95Calculate(games) {

    const base = {
      gp: games.length,
      wins: games.filter(
        game => game.result === "W"
      ).length,
      losses: games.filter(
        game => game.result === "L"
      ).length,
      longest: games.length
        ? Math.max(...games.map(
          game => game.longest
        ))
        : null
    };

    if (v95Position === "K") {

      const fgMade =
        v95Total(games, "fgMade");

      const fgAttempts =
        v95Total(games, "fgAttempts");

      const xpMade =
        v95Total(games, "xpMade");

      const xpAttempts =
        v95Total(games, "xpAttempts");

      return {
        ...base,
        fgMade,
        fgAttempts,
        fgPct: v95Ratio(
          fgMade, fgAttempts, 100
        ),
        xpMade,
        xpAttempts,
        xpPct: v95Ratio(
          xpMade, xpAttempts, 100
        ),
        points: fgMade * 3 + xpMade
      };
    }

    const punts = v95Total(games, "punts");
    const yards = v95Total(games, "yards");
    const netYards =
      v95Total(games, "netYards");

    const inside20 =
      v95Total(games, "inside20");

    const touchbacks =
      v95Total(games, "touchbacks");

    return {
      ...base,
      punts,
      yards,
      netYards,
      inside20,
      touchbacks,
      average: v95Ratio(yards, punts),
      netAverage: v95Ratio(netYards, punts),
      inside20Pct: v95Ratio(
        inside20, punts, 100
      ),
      touchbackPct: v95Ratio(
        touchbacks, punts, 100
      )
    };
  }

  function v95Display(key, value) {

    if (!Number.isFinite(value)) {
      return "—";
    }

    return v95Format(value, 2) +
      (key.endsWith("Pct") ? "%" : "");
  }

  function v95Cards(parent, games) {

    const s = v95Calculate(games);

    const metrics = v95Metrics();

    const cards = [
      ["Games Played", s.gp],
      ["Team Record", s.wins + "–" + s.losses],
      ...Object.entries(metrics).map(
        ([key, label]) => [
          label,
          v95Display(key, s[key])
        ]
      )
    ];

    if (v95Position === "K") {

      cards.push(
        ["Missed Field Goals",
          s.fgAttempts - s.fgMade],
        ["Points / Game",
          v95Format(s.points / s.gp, 2)]
      );

    } else {

      cards.push(
        ["Net Punting Yards", s.netYards],
        ["Punts / Game",
          v95Format(s.punts / s.gp, 2)]
      );
    }

    statGrid(parent, cards);
  }

  function v95RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v95Range,
      value => v95Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v95GameTable(parent, games) {

    const metrics = Object.entries(
      v95Metrics()
    );

    makeTable(
      parent,
      [
        "Date","Season","OPP","H/A","W/L",
        ...metrics.map(entry => entry[1])
      ],
      games.map(game => [
        v3Date(game.date),
        game.season,
        game.opponent,
        game.venue,
        game.result,
        ...metrics.map(([key]) =>
          v95Display(key, game[key])
        )
      ])
    );
  }

  function v95MetricValue(games, metric) {

    if (!games.length) return null;

    const rates = [
      "fgPct",
      "xpPct",
      "average",
      "netAverage",
      "inside20Pct",
      "touchbackPct"
    ];

    if (rates.includes(metric)) {

      return v95Calculate(games)[metric];
    }

    return v95Total(games, metric) /
      games.length;
  }

  function v95Chart(
    parent, games, metric, rollingSize
  ) {

    const ordered = [...games].reverse();

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map(
      (game, index) => {

        if (index + 1 < rollingSize) {
          return null;
        }

        return v95MetricValue(
          ordered.slice(
            index + 1 - rollingSize,
            index + 1
          ),
          metric
        );
      }
    );

    const width = 900;
    const height = 330;
    const left = 60;
    const bottom = 270;
    const plotHeight = 230;

    const maximum = Math.max(
      1,
      ...values.filter(Number.isFinite),
      ...rolling.filter(Number.isFinite)
    ) * 1.15;

    const step =
      (width - left - 20) / ordered.length;

    const x = index =>
      left + step * index + step / 2;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const wrapper = el(
      "div", "spp-v82-chart"
    );

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label":
        "Fictional special teams performance"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(
        v82SVG("line", {
          x1: left,
          x2: width - 15,
          y1: y(value),
          y2: y(value),
          stroke: "#334155",
          "stroke-dasharray": "4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        y(value) + 4,
        v95Format(value),
        "end"
      );
    }

    ordered.forEach((game, index) => {

      const value = values[index];

      if (Number.isFinite(value)) {

        const bar = v82SVG("rect", {
          x: x(index) - step * 0.32,
          y: y(value),
          width: step * 0.64,
          height: bottom - y(value),
          fill: "#38bdf8",
          rx: 3
        });

        const tooltip = v82SVG("title");

        tooltip.textContent =
          game.opponent + ": " +
          v95Display(metric, value);

        bar.appendChild(tooltip);
        svg.appendChild(bar);

        if (ordered.length <= 10) {

          v82Text(
            svg,
            x(index),
            y(value) - 8,
            v95Display(metric, value)
          );
        }
      }

      v82Text(
        svg,
        x(index),
        bottom + 22,
        game.opponent
      );
    });

    rolling.forEach((value, index) => {

      if (!Number.isFinite(value)) return;

      if (
        index > 0 &&
        Number.isFinite(rolling[index - 1])
      ) {

        svg.appendChild(
          v82SVG("line", {
            x1: x(index - 1),
            y1: y(rolling[index - 1]),
            x2: x(index),
            y2: y(value),
            stroke: "#fbbf24",
            "stroke-width": 3
          })
        );
      }

      svg.appendChild(
        v82SVG("circle", {
          cx: x(index),
          cy: y(value),
          r: 4,
          fill: "#fbbf24"
        })
      );
    });

    wrapper.appendChild(svg);
    parent.appendChild(wrapper);

    note(
      parent,
      "Blue: individual games. Yellow: " +
      rollingSize + "-game rolling average."
    );
  }

  function v95DistanceAnalysis(parent, games) {

    const attempts = games.flatMap(
      game => game.attempts
    );

    const groups = [
      ["Under 20", 0, 20],
      ["20–29", 20, 30],
      ["30–39", 30, 40],
      ["40–49", 40, 50],
      ["50–59", 50, 60],
      ["60+", 60, Infinity]
    ];

    makeTable(
      parent,
      [
        "Distance","Made","Attempts",
        "Missed","Accuracy"
      ],
      groups.map(([label, min, max]) => {

        const selected = attempts.filter(
          attempt =>
            attempt[0] >= min &&
            attempt[0] < max
        );

        const made = selected.filter(
          attempt => attempt[1] === 1
        ).length;

        return [
          label,
          made,
          selected.length,
          selected.length - made,
          v95Display(
            "fgPct",
            v95Ratio(
              made, selected.length, 100
            )
          )
        ];
      })
    );

    groups.forEach(([label, min, max]) => {

      const selected = attempts.filter(
        attempt =>
          attempt[0] >= min &&
          attempt[0] < max
      );

      if (!selected.length) return;

      const made = selected.filter(
        attempt => attempt[1] === 1
      ).length;

      const percent =
        made / selected.length * 100;

      const row = el("div");

      row.style.marginBottom = "16px";

      row.appendChild(
        el(
          "strong", "",
          label + " yards — " +
          made + "/" + selected.length +
          " (" + percent.toFixed(1) + "%)"
        )
      );

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#293646;" +
        "border-radius:8px;overflow:hidden;" +
        "margin-top:8px;";

      const fill = el("div");

      fill.style.cssText =
        "height:100%;background:#38bdf8;" +
        "width:" + percent + "%;";

      track.appendChild(fill);
      row.appendChild(track);
      parent.appendChild(row);
    });

    note(
      parent,
      "Accuracy uses actual fictional " +
      "attempt distances. Empty distance " +
      "groups have no calculated percentage."
    );
  }

  function v95PuntPlacement(parent, games) {

    const s = v95Calculate(games);

    const other =
      s.punts - s.inside20 - s.touchbacks;

    statGrid(parent, [
      ["Punts Inside 20", s.inside20],
      ["Touchbacks", s.touchbacks],
      ["Other Punts", other],
      ["Inside-20 Percentage",
        v95Display(
          "inside20Pct", s.inside20Pct
        )],
      ["Touchback Percentage",
        v95Display(
          "touchbackPct", s.touchbackPct
        )],
      ["Gross Average",
        v95Format(s.average, 2)],
      ["Net Average",
        v95Format(s.netAverage, 2)],
      ["Gross-to-Net Difference",
        v95Format(
          s.average - s.netAverage, 2
        )]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    [
      [s.inside20, "#38bdf8"],
      [s.touchbacks, "#fb923c"],
      [other, "#64748b"]
    ].forEach(([value, color]) => {

      const part = el("div");

      part.style.cssText =
        "background:" + color + ";" +
        "width:" +
        value / s.punts * 100 + "%;";

      track.appendChild(part);
    });

    parent.appendChild(track);

    note(
      parent,
      "Blue: inside 20. Orange: touchbacks. " +
      "Grey: other punts. Net average is " +
      "based on supplied net yardage, not " +
      "estimated from gross distance."
    );
  }

  function v95Overview(container) {

    const panel = section(
      "Demo " + v95Name() +
      " — Season Overview"
    );

    v95Cards(panel, v95Current());

    note(panel, "2026 fictional partial season.");

    container.appendChild(panel);

    const recent = section("Recent Form");

    v95RangeControls(recent);
    v95Cards(recent, v95Selected());

    const metrics = v95Position === "K"
      ? ["fgMade", "points"]
      : ["netAverage", "inside20"];

    metrics.forEach(metric => {

      recent.appendChild(
        el("h3", "", v95Metrics()[metric])
      );

      v95Chart(
        recent, v95Selected(), metric, 5
      );
    });

    container.appendChild(recent);
  }

  function v95Season(container) {

    const panel = section(
      "2026 Sample Season Statistics"
    );

    v95Cards(panel, v95Current());

    if (v95Position === "K") {

      panel.appendChild(
        el("h3", "", "Accuracy by Distance")
      );

      v95DistanceAnalysis(
        panel, v95Current()
      );

    } else {

      panel.appendChild(
        el("h3", "", "Punt Placement")
      );

      v95PuntPlacement(
        panel, v95Current()
      );
    }

    v95GameTable(panel, v95Current());

    container.appendChild(panel);
  }

  function v95Logs(container) {

    const panel = section(
      v95Name() + " Game Logs"
    );

    v95RangeControls(panel);
    v95Cards(panel, v95Selected());
    v95GameTable(panel, v95Selected());

    if (v95Position === "K") {

      const attempts = section(
        "Individual Field Goal Attempts"
      );

      makeTable(
        attempts,
        ["Date","Opponent","Distance","Result"],
        v95Selected().flatMap(game =>
          game.attempts.map(attempt => [
            v3Date(game.date),
            game.opponent,
            attempt[0] + " yards",
            attempt[1] ? "MADE" : "MISSED"
          ])
        )
      );

      container.appendChild(panel);
      container.appendChild(attempts);

    } else {

      container.appendChild(panel);
    }
  }

  function v95Splits(container) {

    const panel = section(
      v95Name() + " Performance Splits"
    );

    v95RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["venue", "Home vs Away"],
        ["result", "Wins vs Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["month", "Month"]
      ],
      v95Split,
      value => v95Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v95Selected().forEach(game => {

      let key = game[v95Split];

      if (v95Split === "month") {

        key = new Date(game.date)
          .toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
            timeZone: "UTC"
          });
      }

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    const metrics = Object.entries(
      v95Metrics()
    );

    makeTable(
      panel,
      [
        "Split","GP",
        ...metrics.map(entry => entry[1])
      ],
      Array.from(groups.entries()).map(
        ([name, games]) => {

          const s = v95Calculate(games);

          return [
            name,
            s.gp,
            ...metrics.map(([key]) =>
              v95Display(key, s[key])
            )
          ];
        }
      )
    );

    note(
      panel,
      "Percentages and distance averages " +
      "are weighted by attempts or punts."
    );

    container.appendChild(panel);
  }

  function v95DefaultTarget(metric) {

    return ({
      fgMade: 2,
      fgAttempts: 3,
      fgPct: 90,
      xpMade: 3,
      xpAttempts: 3,
      xpPct: 100,
      longest: v95Position === "K"
        ? 50 : 60,
      points: 8,
      punts: 4,
      yards: 200,
      average: 48,
      netAverage: 43,
      inside20: 2,
      inside20Pct: 50,
      touchbacks: 1,
      touchbackPct: 20
    })[metric] ?? 1;
  }

  function v95MetricControls(parent) {

    v82Select(
      parent,
      "Statistic",
      Object.entries(v95Metrics()),
      v95Metric,
      value => {

        v95Metric = value;
        v95Target = v95DefaultTarget(value);
      }
    );
  }

  function v95Trends(container) {

    const panel = section(
      v95Name() + " Performance Trends"
    );

    v95RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v95MetricControls(controls);

    v82Select(
      controls,
      "Rolling Window",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v95Rolling,
      value => v95Rolling = Number(value)
    );

    panel.appendChild(controls);

    const games = v95Selected();

    const values = games.map(
      game => game[v95Metric]
    ).filter(Number.isFinite);

    statGrid(panel, [
      ["Combined Rate / Average",
        v95Display(
          v95Metric,
          v95MetricValue(games, v95Metric)
        )],
      ["Highest",
        v95Display(
          v95Metric, Math.max(...values)
        )],
      ["Lowest",
        v95Display(
          v95Metric, Math.min(...values)
        )],
      ["Latest",
        v95Display(
          v95Metric, games[0][v95Metric]
        )]
    ]);

    v95Chart(
      panel,
      games,
      v95Metric,
      v95Rolling
    );

    note(
      panel,
      "Rolling accuracy and punting averages " +
      "use combined attempts or punts, " +
      "rather than averaging game rates."
    );

    container.appendChild(panel);
  }

  function v95Thresholds(metric) {

    return ({
      fgMade: [1,2,3,4],
      fgAttempts: [1,2,3,4,5],
      fgPct: [50,75,80,90,100],
      xpMade: [1,2,3,4,5],
      xpAttempts: [1,2,3,4,5],
      xpPct: [75,90,100],
      longest: v95Position === "K"
        ? [30,40,45,50,55,60]
        : [40,50,55,60,65,70],
      points: [3,6,8,10,12,15],
      punts: [2,3,4,5,6,7],
      yards: [100,150,200,250,300],
      average: [40,45,48,50,55],
      netAverage: [35,40,43,45,50],
      inside20: [1,2,3,4],
      inside20Pct: [25,40,50,60,75],
      touchbacks: [0,1,2],
      touchbackPct: [0,10,20,25]
    })[metric] || [1,2,3];
  }

  function v95HitRates(container) {

    const panel = section(
      "Historical Hit Rate Analysis"
    );

    v95RangeControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v95MetricControls(controls);

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v95Direction,
      value => v95Direction = value
    );

    const targetBox = el(
      "div", "spp-v82-control"
    );

    targetBox.appendChild(
      el("span", "spp-muted", "Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v95Target;

    if (v95Metric.endsWith("Pct")) {
      input.max = "100";
    }

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v95Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);
    panel.appendChild(controls);

    const selected = v95Selected();

    const games = selected.filter(
      game => Number.isFinite(
        game[v95Metric]
      )
    );

    const qualifies = (game, target) =>
      v95Direction === "over"
        ? game[v95Metric] >= target
        : game[v95Metric] <= target;

    const hits = games.filter(
      game => qualifies(game, v95Target)
    ).length;

    const rate = v95Ratio(
      hits, games.length, 100
    );

    statGrid(panel, [
      ["Games Evaluated", games.length],
      ["Unavailable Games",
        selected.length - games.length],
      ["Hits", hits],
      ["Misses", games.length - hits],
      ["Historical Hit Rate",
        v95Display("ratePct", rate)]
    ]);

    const track = el("div");

    track.style.cssText =
      "height:14px;background:#293646;" +
      "border-radius:8px;overflow:hidden;" +
      "margin:20px 0;";

    const fill = el("div");

    fill.style.cssText =
      "height:100%;background:#38bdf8;" +
      "width:" + (rate ?? 0) + "%;";

    track.appendChild(fill);
    panel.appendChild(track);

    makeTable(
      panel,
      ["Threshold","Hits","Hit Rate"],
      v95Thresholds(v95Metric).map(target => {

        const count = games.filter(
          game => qualifies(game, target)
        ).length;

        return [
          (v95Direction === "over"
            ? "≥ " : "≤ ") + target,
          count + "/" + games.length,
          v95Display(
            "ratePct",
            v95Ratio(count, games.length, 100)
          )
        ];
      })
    );

    makeTable(
      panel,
      [
        "Date","Opponent",
        v95Metrics()[v95Metric],"Outcome"
      ],
      games.map(game => [
        v3Date(game.date),
        game.opponent,
        v95Display(
          v95Metric, game[v95Metric]
        ),
        qualifies(game, v95Target)
          ? "HIT" : "MISS"
      ])
    );

    note(
      panel,
      "Thresholds are inclusive. Missing " +
      "statistics are excluded. Fictional " +
      "hit rates are not future probabilities."
    );

    container.appendChild(panel);
  }

  function v95Consistency(container) {

    const games = v95Selected();

    const panel = section(
      "Special Teams Consistency"
    );

    makeTable(
      panel,
      [
        "Statistic","Game Average",
        "Minimum","Maximum",
        "Standard Deviation"
      ],
      Object.entries(v95Metrics()).map(
        ([metric, label]) => {

          const values = games.map(
            game => game[metric]
          ).filter(Number.isFinite);

          if (!values.length) {

            return [
              label,"—","—","—","—"
            ];
          }

          const mean = values.reduce(
            (sum, value) => sum + value, 0
          ) / values.length;

          const deviation = Math.sqrt(
            values.reduce(
              (sum, value) =>
                sum + (value - mean) ** 2,
              0
            ) / values.length
          );

          return [
            label,
            v95Display(metric, mean),
            v95Display(
              metric, Math.min(...values)
            ),
            v95Display(
              metric, Math.max(...values)
            ),
            v95Format(deviation, 2)
          ];
        }
      )
    );

    note(
      panel,
      "Consistency uses individual game " +
      "values. Percentage deviations are " +
      "measured in percentage points."
    );

    container.appendChild(panel);

    const streaks = section(
      "Performance Streaks"
    );

    const conditions = v95Position === "K"
      ? [
        ["Perfect Field Goal Game",
          g => g.fgAttempts > 0 &&
            g.fgMade === g.fgAttempts],
        ["Perfect Extra Point Game",
          g => g.xpAttempts > 0 &&
            g.xpMade === g.xpAttempts],
        ["2+ Field Goals",
          g => g.fgMade >= 2],
        ["50+ Yard Field Goal",
          g => g.longest >= 50],
        ["10+ Kicking Points",
          g => g.points >= 10]
      ]
      : [
        ["45+ Gross Average",
          g => g.average >= 45],
        ["43+ Net Average",
          g => g.netAverage >= 43],
        ["2+ Punts Inside 20",
          g => g.inside20 >= 2],
        ["Zero Touchbacks",
          g => g.touchbacks === 0],
        ["60+ Yard Punt",
          g => g.longest >= 60]
      ];

    makeTable(
      streaks,
      ["Streak","Current","Longest"],
      conditions.map(
        ([label, condition]) => [
          label,
          ...v83Streak(games, condition)
        ]
      )
    );

    note(
      streaks,
      "Streaks are limited to the selected " +
      "game range."
    );

    container.appendChild(streaks);
  }

  function v95Analytics(container) {

    v95HitRates(container);

    const panel = section(
      v95Position === "K"
        ? "Field Goal Accuracy by Distance"
        : "Punting Efficiency & Placement"
    );

    if (v95Position === "K") {

      v95DistanceAnalysis(
        panel, v95Selected()
      );

    } else {

      v95PuntPlacement(
        panel, v95Selected()
      );
    }

    container.appendChild(panel);

    v95Consistency(container);
  }

  /*
    Fictional career totals.

    Kickers:
    Season, GP, FGM, FGA, XPM, XPA, LNG.

    Punters:
    Season, GP, punts, gross yards,
    net yards, longest, inside20, TB.
  */

  const v95KCareer = [
    [2022,12,20,24,28,29,54],
    [2023,17,30,34,42,44,57],
    [2024,17,34,37,45,46,59],
    [2025,17,37,40,49,50,61]
  ];

  const v95PCareer = [
    [2022,12,54,2430,2160,61,20,4],
    [2023,17,78,3666,3276,65,32,5],
    [2024,17,82,3936,3526,68,37,5],
    [2025,17,76,3800,3420,70,39,4]
  ];

  function v95CareerData() {

    let rows;

    if (v95Position === "K") {

      rows = v95KCareer.map(row => {

        const [
          season,gp,fgMade,fgAttempts,
          xpMade,xpAttempts,longest
        ] = row;

        return {
          season,gp,fgMade,fgAttempts,
          xpMade,xpAttempts,longest,
          fgPct: fgMade / fgAttempts * 100,
          xpPct: xpMade / xpAttempts * 100,
          points: fgMade * 3 + xpMade
        };
      });

    } else {

      rows = v95PCareer.map(row => {

        const [
          season,gp,punts,yards,netYards,
          longest,inside20,touchbacks
        ] = row;

        return {
          season,gp,punts,yards,netYards,
          longest,inside20,touchbacks,
          average: yards / punts,
          netAverage: netYards / punts,
          inside20Pct: inside20 / punts * 100,
          touchbackPct: touchbacks / punts * 100
        };
      });
    }

    rows.push({
      season: 2026,
      ...v95Calculate(v95Current())
    });

    return rows;
  }

  function v95CareerStats(container) {

    const career = v95CareerData();

    const panel = section(
      v95Name() + " Career Statistics"
    );

    const metrics = Object.entries(
      v95Metrics()
    );

    const totals = v95Calculate(career);

    statGrid(panel, [
      ["Career Games",
        v95Total(career, "gp")],
      ...metrics.map(([key, label]) => [
        "Career " + label,
        v95Display(key, totals[key])
      ])
    ]);

    makeTable(
      panel,
      [
        "Season","GP",
        ...metrics.map(entry => entry[1])
      ],
      career.map(row => [
        row.season,
        row.gp,
        ...metrics.map(([key]) =>
          v95Display(key, row[key])
        )
      ])
    );

    container.appendChild(panel);

    const chartPanel = section(
      "Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      metrics,
      v95CareerMetric,
      value => v95CareerMetric = value
    );

    chartPanel.appendChild(controls);

    const maximum = Math.max(
      1,
      ...career.map(
        row => row[v95CareerMetric]
      )
    );

    const chart = el("div", "spp-chart");

    career.forEach(row => {

      const value = row[v95CareerMetric];

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        value / maximum * 100 + "%";

      bar.style.background = "#38bdf8";

      track.appendChild(bar);

      column.append(
        el(
          "div", "spp-chart-value",
          v95Display(v95CareerMetric, value)
        ),
        track,
        el(
          "div", "spp-chart-label",
          String(row.season)
        )
      );

      chart.appendChild(column);
    });

    chartPanel.appendChild(chart);

    note(
      chartPanel,
      "All seasons are fictional. " +
      "2026 is an incomplete season."
    );

    container.appendChild(chartPanel);

    const milestones = section(
      "Career Milestone Tracker"
    );

    const targets = v95Position === "K"
      ? [
        ["200 Field Goals",totals.fgMade,200],
        ["300 Field Goals",totals.fgMade,300],
        ["1,000 Kicking Points",totals.points,1000],
        ["300 Extra Points",totals.xpMade,300]
      ]
      : [
        ["500 Punts",totals.punts,500],
        ["25,000 Punting Yards",totals.yards,25000],
        ["200 Punts Inside 20",totals.inside20,200],
        ["400 Punts Inside 20",totals.inside20,400]
      ];

    targets.push([
      "100 Career Games",
      v95Total(career, "gp"),
      100
    ]);

    targets.forEach(
      ([label, value, target]) => {

        const percent = Math.min(
          100, value / target * 100
        );

        const row = el("div");

        row.style.marginBottom = "20px";

        row.appendChild(
          el("strong", "", label)
        );

        note(
          row,
          v95Format(value) + " / " +
          target.toLocaleString() + " — " +
          percent.toFixed(1) + "%"
        );

        const track = el("div");

        track.style.cssText =
          "height:12px;background:#293646;" +
          "border-radius:8px;overflow:hidden;";

        const fill = el("div");

        fill.style.cssText =
          "height:100%;background:#38bdf8;" +
          "width:" + percent + "%;";

        track.appendChild(fill);
        row.appendChild(track);
        milestones.appendChild(row);
      }
    );

    container.appendChild(milestones);
  }

  function v95Awards(container) {

    const panel = section(
      "Special Teams Awards & Achievements"
    );

    const awards = [
      ["NFL MVP",
        "Most Valuable Player"],
      ["First-Team All-Pro",
        "First-team positional recognition"],
      ["Pro Bowl",
        "All-star recognition"],
      ["Special Teams Player of the Week",
        "Conference weekly recognition"],
      ["Special Teams Player of the Month",
        "Conference monthly recognition"]
    ];

    if (v95Position === "K") {

      awards.push(
        ["NFL Scoring Leader",
          "Season points leader"],
        ["NFL Field Goal Leader",
          "Season field goals made leader"]
      );

    } else {

      awards.push(
        ["NFL Punting Average Leader",
          "Season gross average leader"],
        ["NFL Net Punting Leader",
          "Season net average leader"]
      );
    }

    awards.forEach(([name, description]) => {

      const item = el("div", "spp-award");

      item.appendChild(
        el("strong", "", name)
      );

      note(item, description);
      panel.appendChild(item);
    });

    note(
      panel,
      "Historical winners and voting remain " +
      "pending. Statistical leaders are " +
      "achievements, not necessarily awards. " +
      "No awards are assigned to this demo."
    );

    container.appendChild(panel);
  }

  function v95RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.append(
      el(
        "strong", "",
        "NFL SPECIAL TEAMS ANALYTICS — DEMO"
      ),
      el(
        "div", "",
        "All statistics belong to fictional " +
        "players, not the real player above."
      )
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Demo Player Position",
      [
        ["K", "Kicker"],
        ["P", "Punter"]
      ],
      v95Position,
      value => {

        v95Position = value;

        v95Metric = value === "K"
          ? "fgMade" : "netAverage";

        v95CareerMetric = v95Metric;

        v95Target =
          v95DefaultTarget(v95Metric);
      }
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v95Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
        (v95Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v95Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block: "nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v95Tab) {

      case "Overview":
        v95Overview(container);
        break;

      case "Season Stats":
        v95Season(container);
        break;

      case "Career Stats":
        v95CareerStats(container);
        break;

      case "Game Logs":
        v95Logs(container);
        break;

      case "Splits":
        v95Splits(container);
        break;

      case "Trends":
        v95Trends(container);
        break;

      case "Analytics":
        v95Analytics(container);
        break;

      case "Awards":
        v95Awards(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. No live NFL " +
      "statistics are represented in this lab."
    );
  }

  const v95PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v95PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
      (activeTab === "Special Teams Lab"
        ? " active" : ""),
      "Special Teams Lab"
    );

    button.onclick = () => {

      activeTab = "Special Teams Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v95PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "Special Teams Lab"
    ) {

      v95RenderLab(container);
      return;
    }

    v95PreviousFutureTab(container);
  };

  const v95PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v95Tab = "Overview";
      v95Position = "K";
      v95Range = 10;
      v95Metric = "fgMade";
      v95Target = 2;
      v95Direction = "over";
      v95Rolling = 5;
      v95Split = "venue";
      v95CareerMetric = "fgMade";

      v95PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.6
     NFL PLAYER COMPARISONS
     FICTIONAL DEVELOPMENT DATA
  ========================================= */

  let v96Position = "QB";
  let v96Tab = "Overview";
  let v96Range = 10;
  let v96Metric = "yards";
  let v96Target = 250;
  let v96Direction = "over";
  let v96CareerMode = "season";
  let v96Opponent = "BUF";

  const v96Colors = [
    "#38bdf8",
    "#fb923c"
  ];

  const v96Positions = {
    QB: "Quarterback",
    RB: "Running Back",
    WR: "Wide Receiver / Tight End",
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety",
    K: "Kicker",
    P: "Punter"
  };

  const v96Tabs = [
    "Overview",
    "Season Stats",
    "Recent Form",
    "Hit Rates",
    "Career Progression",
    "Splits",
    "Opponent History",
    "Consistency"
  ];

  const v96Definitions = {

    QB: {
      yards: "Passing Yards",
      touchdowns: "Passing TD",
      interceptions: "Interceptions",
      completions: "Completions",
      attempts: "Passing Attempts",
      completionPct: "Completion %",
      rating: "Passer Rating",
      ypa: "Yards / Attempt",
      rushYards: "Rushing Yards",
      rushTD: "Rushing TD"
    },

    RB: {
      rushYards: "Rushing Yards",
      carries: "Carries",
      rushTD: "Rushing TD",
      ypc: "Yards / Carry",
      receptions: "Receptions",
      targets: "Targets",
      recYards: "Receiving Yards",
      recTD: "Receiving TD",
      scrimmage: "Scrimmage Yards",
      touches: "Touches",
      totalTD: "Total TD",
      yardsPerTouch: "Yards / Touch"
    },

    WR: {
      receptions: "Receptions",
      targets: "Targets",
      recYards: "Receiving Yards",
      recTD: "Receiving TD",
      catchPct: "Catch %",
      yardsPerTarget: "Yards / Target",
      yardsPerReception: "Yards / Reception"
    },

    DL: {
      sacks: "Sacks",
      tfl: "Tackles For Loss",
      qbHits: "QB Hits",
      tackles: "Total Tackles",
      forcedFumbles: "Forced Fumbles",
      recoveries: "Fumble Recoveries"
    },

    LB: {
      tackles: "Total Tackles",
      solo: "Solo Tackles",
      assisted: "Assisted Tackles",
      sacks: "Sacks",
      tfl: "Tackles For Loss",
      interceptions: "Interceptions",
      forcedFumbles: "Forced Fumbles"
    },

    CB: {
      interceptions: "Interceptions",
      passesDefended: "Passes Defended",
      tackles: "Total Tackles",
      solo: "Solo Tackles",
      forcedFumbles: "Forced Fumbles",
      touchdowns: "Defensive TD"
    },

    S: {
      tackles: "Total Tackles",
      interceptions: "Interceptions",
      passesDefended: "Passes Defended",
      forcedFumbles: "Forced Fumbles",
      solo: "Solo Tackles",
      touchdowns: "Defensive TD"
    },

    K: {
      fgMade: "Field Goals Made",
      fgAttempts: "Field Goal Attempts",
      fgPct: "Field Goal %",
      xpMade: "Extra Points Made",
      xpAttempts: "Extra Point Attempts",
      xpPct: "Extra Point %",
      longest: "Longest Field Goal",
      points: "Kicking Points"
    },

    P: {
      punts: "Punts",
      yards: "Punting Yards",
      average: "Gross Average",
      netAverage: "Net Average",
      longest: "Longest Punt",
      inside20: "Punts Inside 20",
      inside20Pct: "Inside-20 %",
      touchbacks: "Touchbacks",
      touchbackPct: "Touchback %"
    }
  };

  const v96Style = el("style");

  v96Style.textContent = `
    .spp-v96-players {
      display:grid;
      grid-template-columns:1fr 1fr;
      gap:14px;
      margin:18px 0;
    }

    .spp-v96-player {
      padding:22px 12px;
      border:1px solid #334155;
      border-radius:14px;
      text-align:center;
      background:#17212e;
    }

    .spp-v96-avatar {
      width:76px;
      height:76px;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:26px;
      font-weight:800;
      margin:0 auto 12px;
    }

    .spp-v96-row {
      margin:20px 0;
    }

    .spp-v96-label {
      text-align:center;
      font-weight:600;
      color:#cbd5e1;
      margin-bottom:8px;
    }

    .spp-v96-values {
      display:flex;
      justify-content:space-between;
      font-size:19px;
      font-weight:700;
      margin-bottom:7px;
    }

    .spp-v96-bars {
      display:flex;
      gap:5px;
      height:14px;
    }

    .spp-v96-half {
      flex:1;
      background:#293646;
      border-radius:5px;
      overflow:hidden;
      display:flex;
    }

    .spp-v96-fill {
      height:100%;
      border-radius:4px;
    }

    .spp-v96-chart {
      overflow-x:auto;
      background:#101923;
      border-radius:12px;
      padding:10px;
      margin-top:16px;
    }

    .spp-v96-chart svg {
      width:100%;
      min-width:550px;
    }
  `;

  document.head.appendChild(v96Style);

  function v96Format(value, decimals = 2) {

    return Number.isFinite(value)
      ? Number(value.toFixed(decimals))
        .toLocaleString()
      : "—";
  }

  function v96Metrics() {

    return v96Definitions[v96Position];
  }

  function v96Total(games, key) {

    if (
      !games.length ||
      games.some(
        game => !Number.isFinite(game[key])
      )
    ) return null;

    return games.reduce(
      (sum, game) => sum + game[key], 0
    );
  }

  function v96Ratio(a, b, scale = 1) {

    return Number.isFinite(a) &&
      Number.isFinite(b) && b > 0
      ? a / b * scale
      : null;
  }

  function v96Display(key, value) {

    if (!Number.isFinite(value)) return "—";

    return v96Format(value) +
      (key.endsWith("Pct") ? "%" : "");
  }

  function v96ReceiverGames() {

    return v92Games.map((game, index) => {

      const targets = 6 + index % 8;

      const receptions = Math.min(
        targets,
        4 + index % 6
      );

      const recYards =
        receptions * (11 + index % 7);

      return {
        ...game,
        targets,
        receptions,
        recYards,
        recTD: index % 3 === 0 ? 1 : 0,
        catchPct:
          receptions / targets * 100,
        yardsPerTarget:
          recYards / targets,
        yardsPerReception:
          recYards / receptions
      };
    });
  }

  function v96SourceGames() {

    switch (v96Position) {

      case "QB":
        return v91Games;

      case "RB":
        return v92Games;

      case "WR":
        return v96ReceiverGames();

      case "K":
        return v95KGames;

      case "P":
        return v95PGames;

      default:
        return v94Datasets[v96Position];
    }
  }

  function v96SecondPlayer(game, index) {

    const g = { ...game };

    const factor = [
      0.82, 1.12, 0.95, 1.20,
      0.76, 1.05, 0.88, 1.16
    ][index % 8];

    const adjust = key => {

      if (Number.isFinite(g[key])) {

        g[key] = Math.max(
          0,
          Math.round(g[key] * factor)
        );
      }
    };

    if (v96Position === "QB") {

      [
        "attempts","completions",
        "yards","touchdowns",
        "interceptions","rushYards",
        "rushTD"
      ].forEach(adjust);

      g.completions = Math.min(
        g.completions, g.attempts
      );

      g.completionPct = v96Ratio(
        g.completions, g.attempts, 100
      );

      g.ypa = v96Ratio(
        g.yards, g.attempts
      );

      g.rating = v91Rating(
        g.completions,
        g.attempts,
        g.yards,
        g.touchdowns,
        g.interceptions
      );

    } else if (
      v96Position === "RB" ||
      v96Position === "WR"
    ) {

      [
        "carries","rushYards","rushTD",
        "targets","receptions",
        "recYards","recTD"
      ].forEach(adjust);

      g.receptions = Math.min(
        g.receptions, g.targets
      );

      if (g.receptions === 0) {
        g.recYards = 0;
        g.recTD = 0;
      }

      g.recTD = Math.min(
        g.recTD, g.receptions
      );

      g.catchPct = v96Ratio(
        g.receptions, g.targets, 100
      );

      g.yardsPerTarget = v96Ratio(
        g.recYards, g.targets
      );

      g.yardsPerReception = v96Ratio(
        g.recYards, g.receptions
      );

      if (v96Position === "RB") {

        g.touches =
          g.carries + g.receptions;

        g.scrimmage =
          g.rushYards + g.recYards;

        g.totalTD =
          g.rushTD + g.recTD;

        g.ypc = v96Ratio(
          g.rushYards, g.carries
        );

        g.yardsPerTouch = v96Ratio(
          g.scrimmage, g.touches
        );
      }

    } else if (v96Position === "K") {

      g.attempts = game.attempts.map(
        ([distance, made], attemptIndex) => [

          distance,

          (index + attemptIndex) % 7 === 0
            ? 1 - made
            : made
        ]
      );

      const made = g.attempts.filter(
        attempt => attempt[1] === 1
      );

      g.fgMade = made.length;
      g.fgAttempts = g.attempts.length;

      g.fgPct = v96Ratio(
        g.fgMade, g.fgAttempts, 100
      );

      g.xpMade = Math.max(
        0,
        g.xpAttempts -
          (index % 9 === 0 ? 1 : 0)
      );

      g.xpPct = v96Ratio(
        g.xpMade, g.xpAttempts, 100
      );

      g.longest = made.length
        ? Math.max(
          ...made.map(attempt => attempt[0])
        )
        : 0;

      g.points = g.fgMade * 3 + g.xpMade;

    } else if (v96Position === "P") {

      g.punts = Math.max(
        1, Math.round(g.punts * factor)
      );

      g.average = Math.max(
        35,
        game.average + (index % 7) - 3
      );

      g.yards = Math.round(
        g.average * g.punts
      );

      g.average = g.yards / g.punts;

      g.touchbacks = Math.min(
        g.punts,
        index % 5 === 0 ? 1 : 0
      );

      g.inside20 = Math.min(
        g.punts - g.touchbacks,
        Math.round(game.inside20 * factor)
      );

      g.netYards = Math.max(
        0,
        g.yards -
          g.touchbacks * 20 -
          g.punts * (2 + index % 4)
      );

      g.netAverage =
        g.netYards / g.punts;

      g.longest = Math.min(
        g.yards,
        Math.max(
          Math.ceil(g.average),
          game.longest + index % 5 - 2
        )
      );

      g.inside20Pct = v96Ratio(
        g.inside20, g.punts, 100
      );

      g.touchbackPct = v96Ratio(
        g.touchbacks, g.punts, 100
      );

    } else {

      [
        "solo","assisted","tfl",
        "qbHits","interceptions",
        "passesDefended",
        "forcedFumbles","recoveries",
        "touchdowns"
      ].forEach(adjust);

      g.sacks = Math.round(
        game.sacks * factor * 2
      ) / 2;

      g.tackles = g.solo + g.assisted;

      g.passesDefended = Math.max(
        g.interceptions, g.passesDefended
      );
    }

    return g;
  }

  function v96Players() {

    const a = v96SourceGames().map(
      game => ({ ...game })
    );

    const b = a.map(v96SecondPlayer);

    return [a, b];
  }

  function v96Selected() {

    return v96Players().map(
      games => games.slice(0, v96Range)
    );
  }

  function v96SeasonGames() {

    return v96Players().map(
      games => games.filter(
        game => game.season === 2026
      )
    );
  }

  function v96Aggregate(
    games, key, perGame = false
  ) {

    if (!games.length) return null;

    const total = k => v96Total(games, k);

    const ratios = {

      completionPct:
        ["completions","attempts",100],

      ypa:
        ["yards","attempts",1],

      ypc:
        ["rushYards","carries",1],

      catchPct:
        ["receptions","targets",100],

      yardsPerTarget:
        ["recYards","targets",1],

      yardsPerReception:
        ["recYards","receptions",1],

      yardsPerTouch:
        ["scrimmage","touches",1],

      fgPct:
        ["fgMade","fgAttempts",100],

      xpPct:
        ["xpMade","xpAttempts",100],

      average:
        ["yards","punts",1],

      netAverage:
        ["netYards","punts",1],

      inside20Pct:
        ["inside20","punts",100],

      touchbackPct:
        ["touchbacks","punts",100]
    };

    if (ratios[key]) {

      const [a,b,scale] = ratios[key];

      return v96Ratio(
        total(a), total(b), scale
      );
    }

    if (key === "rating") {

      const values = [
        total("completions"),
        total("attempts"),
        total("yards"),
        total("touchdowns"),
        total("interceptions")
      ];

      return values.every(Number.isFinite)
        ? v91Rating(...values)
        : null;
    }

    if (key === "longest") {

      const values = games.map(
        game => game[key]
      ).filter(Number.isFinite);

      return values.length
        ? Math.max(...values)
        : null;
    }

    const value = total(key);

    if (!Number.isFinite(value)) return null;

    return perGame
      ? value / games.length
      : value;
  }

  function v96PlayerCards(parent) {

    const cards = el(
      "div", "spp-v96-players"
    );

    ["Demo Player A","Demo Player B"]
      .forEach((name, index) => {

        const card = el(
          "div", "spp-v96-player"
        );

        card.style.borderTop =
          "4px solid " + v96Colors[index];

        const avatar = el(
          "div",
          "spp-v96-avatar",
          v96Position
        );

        avatar.style.background =
          v96Colors[index] + "22";

        avatar.style.color =
          v96Colors[index];

        card.appendChild(avatar);

        const title = el("h3", "", name);

        title.style.color =
          v96Colors[index];

        card.appendChild(title);

        note(card, v96Positions[v96Position]);

        note(
          card,
          index === 0
            ? "Demo Blue • Age 27"
            : "Demo Orange • Age 29"
        );

        cards.appendChild(card);
      });

    parent.appendChild(cards);
  }

  function v96RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5,"Last 5 Games"],
        [10,"Last 10 Games"],
        [20,"Last 20 Games"]
      ],
      v96Range,
      value => v96Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v96DefaultTarget(metric) {

    return ({
      yards: v96Position === "P" ? 200 : 250,
      touchdowns: 2,
      interceptions: 1,
      completions: 20,
      attempts: 30,
      completionPct: 65,
      rating: 100,
      ypa: 7,
      rushYards: 75,
      carries: 15,
      rushTD: 1,
      ypc: 4.5,
      receptions: 5,
      targets: 8,
      recYards: 60,
      recTD: 1,
      catchPct: 70,
      scrimmage: 100,
      touches: 20,
      totalTD: 1,
      tackles: 8,
      solo: 5,
      assisted: 3,
      sacks: 1,
      tfl: 1,
      qbHits: 2,
      passesDefended: 1,
      forcedFumbles: 1,
      fgMade: 2,
      fgPct: 90,
      points: 8,
      punts: 4,
      average: 48,
      netAverage: 43,
      inside20: 2,
      inside20Pct: 50,
      longest: 50
    })[metric] ?? 1;
  }

  function v96MetricControl(parent) {

    v82Select(
      parent,
      "Statistic",
      Object.entries(v96Metrics()),
      v96Metric,
      value => {

        v96Metric = value;

        v96Target =
          v96DefaultTarget(value);
      }
    );
  }

  function v96Bars(parent, rows) {

    rows.forEach(([label,a,b,key]) => {

      const row = el(
        "div", "spp-v96-row"
      );

      row.appendChild(
        el("div","spp-v96-label",label)
      );

      const values = el(
        "div","spp-v96-values"
      );

      const left = el(
        "span","",v96Display(key,a)
      );

      const right = el(
        "span","",v96Display(key,b)
      );

      left.style.color = v96Colors[0];
      right.style.color = v96Colors[1];

      values.append(left,right);
      row.appendChild(values);

      const bars = el(
        "div","spp-v96-bars"
      );

      const maximum = Math.max(
        1,
        Number.isFinite(a) ? a : 0,
        Number.isFinite(b) ? b : 0
      );

      [a,b].forEach((value,index) => {

        const half = el(
          "div","spp-v96-half"
        );

        half.style.justifyContent =
          index === 0
            ? "flex-end" : "flex-start";

        const fill = el(
          "div","spp-v96-fill"
        );

        fill.style.background =
          v96Colors[index];

        fill.style.width =
          (Number.isFinite(value)
            ? value / maximum * 100
            : 0) + "%";

        half.appendChild(fill);
        bars.appendChild(half);
      });

      row.appendChild(bars);
      parent.appendChild(row);
    });

    note(
      parent,
      "Bar lengths represent statistical " +
      "magnitude, not which player is better."
    );
  }

  function v96ComparisonRows(
    players, perGame = false
  ) {

    return Object.entries(v96Metrics())
      .map(([key,label]) => [

        label,

        v96Aggregate(
          players[0],key,perGame
        ),

        v96Aggregate(
          players[1],key,perGame
        ),

        key
      ]);
  }

  function v96Table(parent, rows) {

    makeTable(
      parent,
      [
        "Statistic",
        "Demo Player A",
        "Demo Player B"
      ],
      rows.map(([label,a,b,key]) => [
        label,
        v96Display(key,a),
        v96Display(key,b)
      ])
    );
  }

  function v96Overview(container) {

    const panel = section(
      "Head-to-Head Season Comparison"
    );

    const players = v96SeasonGames();

    v96Bars(
      panel,
      v96ComparisonRows(players)
        .slice(0,6)
    );

    note(
      panel,
      "2026 fictional partial season."
    );

    container.appendChild(panel);

    const recent = section(
      "Recent Performance Comparison"
    );

    v96RangeControls(recent);

    v96Bars(
      recent,
      v96ComparisonRows(
        v96Selected(),true
      ).slice(0,6)
    );

    note(
      recent,
      "Counting statistics are per-game " +
      "averages. Efficiency statistics " +
      "use combined opportunities."
    );

    container.appendChild(recent);
  }

  function v96Season(container) {

    const panel = section(
      "2026 Season Statistics"
    );

    const players = v96SeasonGames();

    makeTable(
      panel,
      ["Statistic","Player A","Player B"],
      [[
        "Games Played",
        players[0].length,
        players[1].length
      ]]
    );

    v96Table(
      panel,
      v96ComparisonRows(players)
    );

    v96Bars(
      panel,
      v96ComparisonRows(players)
    );

    container.appendChild(panel);
  }

  function v96Chart(
    parent, labels, a, b, metric
  ) {

    const width = 900;
    const height = 330;
    const left = 65;
    const bottom = 270;
    const plotHeight = 225;

    const maximum = Math.max(
      1,
      ...a.filter(Number.isFinite),
      ...b.filter(Number.isFinite)
    ) * 1.15;

    const step =
      (width - left - 20) / labels.length;

    const x = i =>
      left + step * i + step / 2;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const wrapper = el(
      "div","spp-v96-chart"
    );

    const svg = v82SVG("svg", {
      viewBox:`0 0 ${width} ${height}`,
      role:"img",
      "aria-label":
        "Fictional NFL player comparison"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(
        v82SVG("line", {
          x1:left,
          x2:width - 15,
          y1:y(value),
          y2:y(value),
          stroke:"#334155",
          "stroke-dasharray":"4 4"
        })
      );

      v82Text(
        svg,
        left - 8,
        y(value) + 4,
        v96Format(value,1),
        "end"
      );
    }

    labels.forEach((label,index) => {

      v82Text(
        svg,
        x(index),
        bottom + 22,
        String(label)
      );

      [a[index],b[index]].forEach(
        (value,player) => {

          if (!Number.isFinite(value)) return;

          const bar = v82SVG("rect", {
            x:x(index) +
              (player === 0
                ? -step * 0.34
                : step * 0.03),
            y:y(value),
            width:step * 0.31,
            height:bottom - y(value),
            fill:v96Colors[player],
            rx:3
          });

          const tooltip = v82SVG("title");

          tooltip.textContent =
            "Player " +
            (player === 0 ? "A" : "B") +
            " — " + label + ": " +
            v96Display(metric,value);

          bar.appendChild(tooltip);
          svg.appendChild(bar);

          if (labels.length <= 5) {

            v82Text(
              svg,
              x(index) +
                (player === 0
                  ? -step * 0.18
                  : step * 0.18),
              y(value) - 7,
              v96Format(value,1)
            );
          }
        }
      );
    });

    wrapper.appendChild(svg);
    parent.appendChild(wrapper);

    note(
      parent,
      "Blue: Demo Player A. " +
      "Orange: Demo Player B."
    );
  }

  function v96Recent(container) {

    const panel = section(
      "Recent Form Comparison"
    );

    v96RangeControls(panel);

    const controls = el(
      "div","spp-v82-controls"
    );

    v96MetricControl(controls);
    panel.appendChild(controls);

    const players = v96Selected();

    v96Bars(
      panel,
      v96ComparisonRows(players,true)
    );

    const a = [...players[0]].reverse();
    const b = [...players[1]].reverse();

    v96Chart(
      panel,
      a.map(game => game.opponent),
      a.map(game => game[v96Metric]),
      b.map(game => game[v96Metric]),
      v96Metric
    );

    makeTable(
      panel,
      [
        "Opponent",
        "Date",
        "Player A",
        "Player B"
      ],
      players[0].map((game,index) => [
        game.opponent,
        v3Date(game.date),
        v96Display(
          v96Metric,game[v96Metric]
        ),
        v96Display(
          v96Metric,
          players[1][index][v96Metric]
        )
      ])
    );

    note(
      panel,
      "The demo players use a shared " +
      "fictional schedule for testing."
    );

    container.appendChild(panel);
  }

  function v96HitSummary(games,target) {

    const valid = games.filter(
      game => Number.isFinite(
        game[v96Metric]
      )
    );

    const hits = valid.filter(game =>
      v96Direction === "over"
        ? game[v96Metric] >= target
        : game[v96Metric] <= target
    ).length;

    return {
      hits,
      gp:valid.length,
      misses:valid.length - hits,
      rate:v96Ratio(
        hits,valid.length,100
      )
    };
  }

  function v96HitRates(container) {

    const panel = section(
      "Historical Hit Rate Comparison"
    );

    v96RangeControls(panel);

    const controls = el(
      "div","spp-v82-controls"
    );

    v96MetricControl(controls);

    v82Select(
      controls,
      "Direction",
      [
        ["over","At or Above"],
        ["under","At or Below"]
      ],
      v96Direction,
      value => v96Direction = value
    );

    const targetBox = el(
      "div","spp-v82-control"
    );

    targetBox.appendChild(
      el("span","spp-muted","Threshold")
    );

    const input = el("input");

    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.value = v96Target;

    if (v96Metric.endsWith("Pct")) {
      input.max = "100";
    }

    input.style.cssText =
      "background:#17212e;color:white;" +
      "border:1px solid #334155;" +
      "border-radius:8px;padding:10px;";

    input.onchange = () => {

      if (
        input.value === "" ||
        !input.checkValidity()
      ) return;

      const value = Number(input.value);

      if (!Number.isFinite(value)) return;

      v96Target = value;
      render();
    };

    targetBox.appendChild(input);
    controls.appendChild(targetBox);
    panel.appendChild(controls);

    const players = v96Selected();

    const a = v96HitSummary(
      players[0],v96Target
    );

    const b = v96HitSummary(
      players[1],v96Target
    );

    v96Bars(panel,[
      [
        "Historical Hit Rate",
        a.rate,b.rate,"hitPct"
      ],
      ["Hits",a.hits,b.hits,"hits"],
      ["Misses",a.misses,b.misses,"misses"]
    ]);

    const targets = [
      ...new Set([
        v96Target * 0.5,
        v96Target * 0.75,
        v96Target,
        v96Target * 1.25,
        v96Target * 1.5
      ].map(value =>
        Number(value.toFixed(2))
      ).filter(value =>
        !v96Metric.endsWith("Pct") ||
        value <= 100
      ))
    ];

    makeTable(
      panel,
      [
        "Threshold",
        "Player A Hits",
        "Player A Rate",
        "Player B Hits",
        "Player B Rate"
      ],
      targets.map(target => {

        const first = v96HitSummary(
          players[0],target
        );

        const second = v96HitSummary(
          players[1],target
        );

        return [
          (v96Direction === "over"
            ? "≥ " : "≤ ") +
            v96Format(target),

          first.hits + "/" + first.gp,

          v96Display("hitPct",first.rate),

          second.hits + "/" + second.gp,

          v96Display("hitPct",second.rate)
        ];
      })
    );

    note(
      panel,
      "Thresholds are inclusive. Missing " +
      "statistics are excluded. Fictional " +
      "hit rates are not predictions."
    );

    container.appendChild(panel);
  }

  function v96CareerSeries(games,player) {

    const current = games.filter(
      game => game.season === 2026
    );

    const debut = player === 0
      ? 2022 : 2020;

    const age2026 = player === 0
      ? 27 : 29;

    const rows = [];

    for (
      let season = debut;
      season <= 2026;
      season++
    ) {

      let sample;

      if (season === 2026) {

        sample = current;

      } else {

        const gp = 12 +
          (season - debut + player) % 6;

        sample = Array.from(
          {length:gp},
          (_,index) => {

            const offset =
              (season - debut) * 3;

            return games[
              (index + offset) %
              games.length
            ];
          }
        );
      }

      rows.push({
        season,
        age:age2026 - (2026 - season),
        experience:season - debut + 1,
        gp:sample.length,
        value:v96Aggregate(
          sample,v96Metric
        )
      });
    }

    return rows;
  }

  function v96Career(container) {

    const panel = section(
      "Career Progression Comparison"
    );

    const controls = el(
      "div","spp-v82-controls"
    );

    v96MetricControl(controls);

    v82Select(
      controls,
      "Compare By",
      [
        ["season","Season"],
        ["age","Age"],
        ["experience","NFL Experience"]
      ],
      v96CareerMode,
      value => v96CareerMode = value
    );

    panel.appendChild(controls);

    const players = v96Players();

    const career = players.map(
      (games,index) =>
        v96CareerSeries(games,index)
    );

    const labels = [
      ...new Set(
        career.flatMap(rows =>
          rows.map(
            row => row[v96CareerMode]
          )
        )
      )
    ].sort((a,b) => a - b);

    const getRow = (player,label) =>
      career[player].find(
        row => row[v96CareerMode] === label
      );

    v96Chart(
      panel,
      labels,
      labels.map(
        label => getRow(0,label)?.value
      ),
      labels.map(
        label => getRow(1,label)?.value
      ),
      v96Metric
    );

    makeTable(
      panel,
      [
        v96CareerMode === "season"
          ? "Season"
          : v96CareerMode === "age"
            ? "Age" : "NFL Year",
        "A Games",
        "Player A",
        "B Games",
        "Player B"
      ],
      labels.map(label => {

        const a = getRow(0,label);
        const b = getRow(1,label);

        return [
          label,
          a?.gp ?? "—",
          v96Display(v96Metric,a?.value),
          b?.gp ?? "—",
          v96Display(v96Metric,b?.value)
        ];
      })
    );

    note(
      panel,
      "Career seasons are synthetic samples " +
      "constructed for comparison testing. " +
      "2026 is incomplete. Missing seasons " +
      "are not treated as zero."
    );

    container.appendChild(panel);
  }

  function v96Splits(container) {

    const panel = section(
      "Home & Away Comparison"
    );

    v96RangeControls(panel);

    const players = v96Selected();

    ["Home","Away"].forEach(venue => {

      panel.appendChild(
        el("h3","",venue + " Games")
      );

      const selected = players.map(
        games => games.filter(
          game => game.venue === venue
        )
      );

      note(
        panel,
        "Player A: " +
        selected[0].length +
        " games • Player B: " +
        selected[1].length + " games"
      );

      v96Table(
        panel,
        v96ComparisonRows(selected,true)
      );
    });

    note(
      panel,
      "Counting statistics are per-game " +
      "averages. Small samples may be " +
      "misleading."
    );

    container.appendChild(panel);

    const results = section(
      "Wins vs Losses Comparison"
    );

    ["W","L"].forEach(result => {

      results.appendChild(
        el(
          "h3","",
          result === "W"
            ? "Team Wins" : "Team Losses"
        )
      );

      const selected = players.map(
        games => games.filter(
          game => game.result === result
        )
      );

      note(
        results,
        "Player A: " +
        selected[0].length +
        " games • Player B: " +
        selected[1].length + " games"
      );

      v96Table(
        results,
        v96ComparisonRows(selected,true)
      );
    });

    container.appendChild(results);
  }

  function v96OpponentHistory(container) {

    const panel = section(
      "Opponent Performance Comparison"
    );

    const players = v96Players();

    const opponents = [
      ...new Set(
        players.flatMap(games =>
          games.map(game => game.opponent)
        )
      )
    ].sort();

    if (!opponents.includes(v96Opponent)) {
      v96Opponent = opponents[0];
    }

    const controls = el(
      "div","spp-v82-controls"
    );

    v82Select(
      controls,
      "Opponent",
      opponents.map(
        opponent => [opponent,opponent]
      ),
      v96Opponent,
      value => v96Opponent = value
    );

    panel.appendChild(controls);

    const selected = players.map(
      games => games.filter(
        game => game.opponent === v96Opponent
      )
    );

    statGrid(panel,[
      ["Player A Games",selected[0].length],
      ["Player B Games",selected[1].length]
    ]);

    v96Bars(
      panel,
      v96ComparisonRows(selected,true)
    );

    note(
      panel,
      "Uses the complete 20-game fictional " +
      "sample. Opponent history does not " +
      "account for opponent defensive strength."
    );

    container.appendChild(panel);
  }

  function v96Deviation(games,key) {

    const values = games.map(
      game => game[key]
    ).filter(Number.isFinite);

    if (!values.length) return null;

    const mean = values.reduce(
      (sum,value) => sum + value,0
    ) / values.length;

    return Math.sqrt(
      values.reduce(
        (sum,value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );
  }

  function v96Consistency(container) {

    const panel = section(
      "Player Consistency Comparison"
    );

    v96RangeControls(panel);

    const players = v96Selected();

    makeTable(
      panel,
      [
        "Statistic",
        "A Average",
        "A Std Dev",
        "B Average",
        "B Std Dev"
      ],
      Object.entries(v96Metrics()).map(
        ([key,label]) => [

          label,

          v96Display(
            key,
            v96Aggregate(players[0],key,true)
          ),

          v96Format(
            v96Deviation(players[0],key)
          ),

          v96Display(
            key,
            v96Aggregate(players[1],key,true)
          ),

          v96Format(
            v96Deviation(players[1],key)
          )
        ]
      )
    );

    note(
      panel,
      "Standard deviation measures game-to-game " +
      "variation. Lower variation does not " +
      "necessarily mean better performance. " +
      "Percentage deviations are percentage points."
    );

    container.appendChild(panel);

    const streaks = section(
      "Performance Streak Comparison"
    );

    makeTable(
      streaks,
      [
        "Threshold",
        "A Current",
        "A Longest",
        "B Current",
        "B Longest"
      ],
      Object.entries(v96Metrics()).map(
        ([key,label]) => {

          const target = v96DefaultTarget(key);

          const condition = game =>
            Number.isFinite(game[key]) &&
            game[key] >= target;

          return [
            label + " ≥ " + target,
            ...v83Streak(
              players[0],condition
            ),
            ...v83Streak(
              players[1],condition
            )
          ];
        }
      )
    );

    note(
      streaks,
      "Streaks are limited to the selected " +
      "game range. Thresholds are illustrative."
    );

    container.appendChild(streaks);
  }

  function v96RenderLab(container) {

    const banner = el(
      "div","spp-v85-banner"
    );

    banner.append(
      el(
        "strong","",
        "NFL PLAYER COMPARISONS — DEMO"
      ),
      el(
        "div","",
        "Both players are fictional. " +
        "These statistics do not represent " +
        "the real player shown above."
      )
    );

    container.appendChild(banner);

    const controls = el(
      "div","spp-v82-controls"
    );

    v82Select(
      controls,
      "Position Group",
      Object.entries(v96Positions),
      v96Position,
      value => {

        v96Position = value;

        v96Metric = Object.keys(
          v96Metrics()
        )[0];

        v96Target =
          v96DefaultTarget(v96Metric);
      }
    );

    container.appendChild(controls);

    v96PlayerCards(container);

    const navigation = el(
      "div","spp-v85-tabs"
    );

    v96Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
          (v96Tab === name
            ? " active" : ""),
        name
      );

      button.onclick = () => {

        v96Tab = name;
        render();

        root.querySelector(".spp-v85-tabs")
          ?.scrollIntoView({
            block:"nearest"
          });
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v96Tab) {

      case "Overview":
        v96Overview(container);
        break;

      case "Season Stats":
        v96Season(container);
        break;

      case "Recent Form":
        v96Recent(container);
        break;

      case "Hit Rates":
        v96HitRates(container);
        break;

      case "Career Progression":
        v96Career(container);
        break;

      case "Splits":
        v96Splits(container);
        break;

      case "Opponent History":
        v96OpponentHistory(container);
        break;

      case "Consistency":
        v96Consistency(container);
        break;
    }

    note(
      container,
      "Source: fictional Sports Edge " +
      "development data. Real-player " +
      "comparison directory pending."
    );
  }

  const v96PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v96PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
        (activeTab === "NFL Compare Lab"
          ? " active" : ""),
      "NFL Compare Lab"
    );

    button.onclick = () => {

      activeTab = "NFL Compare Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v96PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NFL" &&
      activeTab === "NFL Compare Lab"
    ) {

      v96RenderLab(container);
      return;
    }

    v96PreviousFutureTab(container);
  };

  const v96PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v96Position = "QB";
      v96Tab = "Overview";
      v96Range = 10;
      v96Metric = "yards";
      v96Target = 250;
      v96Direction = "over";
      v96CareerMode = "season";
      v96Opponent = "BUF";

      v96PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V9.7
     NFL POSITION INTEGRATION
  ========================================= */

  const v97Positions = {
    QB: "Quarterback",
    RB: "Running Back",
    WR: "Wide Receiver",
    TE: "Tight End",
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety",
    K: "Kicker",
    P: "Punter"
  };

  function v97Position() {

    const positions = [
      athlete?.position?.abbreviation,
      athlete?.position?.displayName,
      athlete?.position?.name,
      athlete?.position,
      currentPlayer?.position?.abbreviation,
      currentPlayer?.position
    ].filter(value =>
      typeof value === "string"
    ).map(value =>
      value.trim().toUpperCase()
    );

    const groups = {

      QB: ["QB","QUARTERBACK"],

      RB: [
        "RB","HB","FB",
        "RUNNING BACK","HALFBACK","FULLBACK"
      ],

      WR: ["WR","WIDE RECEIVER"],

      TE: ["TE","TIGHT END"],

      DL: [
        "DL","DE","DT","NT",
        "DEFENSIVE END",
        "DEFENSIVE TACKLE",
        "DEFENSIVE LINE",
        "NOSE TACKLE"
      ],

      LB: [
        "LB","OLB","ILB","MLB",
        "LINEBACKER",
        "OUTSIDE LINEBACKER",
        "INSIDE LINEBACKER",
        "MIDDLE LINEBACKER"
      ],

      CB: ["CB","CORNERBACK"],

      S: [
        "S","FS","SS",
        "SAFETY","FREE SAFETY","STRONG SAFETY"
      ],

      K: ["K","PK","KICKER","PLACEKICKER"],

      P: ["P","PUNTER"]
    };

    for (const position of positions) {

      for (const [group, names] of
        Object.entries(groups)) {

        if (names.includes(position)) {
          return group;
        }
      }
    }

    return null;
  }

  const v97Style = el("style");

  v97Style.textContent = `
    .spp-v97-position {
      display:inline-block;
      padding:7px 12px;
      margin-top:12px;
      border-radius:8px;
      background:#19334a;
      color:#38bdf8;
      font-size:13px;
      font-weight:700;
    }

    .spp-v97-notice {
      background:#17212e;
      border:1px solid #334155;
      border-radius:12px;
      padding:18px;
      margin:18px 0;
      line-height:1.6;
    }

    .spp-v97-button {
      display:inline-block;
      background:#38bdf8;
      color:#07111e;
      border:0;
      border-radius:8px;
      padding:12px 18px;
      margin-top:12px;
      font-weight:700;
      cursor:pointer;
    }
  `;

  document.head.appendChild(v97Style);

  let v97LastPosition = null;

  function v97SyncPosition(position) {

    if (v97LastPosition === position) {
      return;
    }

    v97LastPosition = position;

    if (position === "WR" ||
        position === "TE") {

      v93Position = position;
      v93Metric = "recYards";
      v93Target = position === "WR"
        ? 75 : 50;
      v93CareerMetric = "recYards";
    }

    if (["DL","LB","CB","S"]
        .includes(position)) {

      if (typeof v94Position !== "undefined") {
        v94Position = position;
      }
    }

    if (position === "K" ||
        position === "P") {

      v95Position = position;

      v95Metric = position === "K"
        ? "fgMade" : "netAverage";

      v95CareerMetric = v95Metric;

      v95Target =
        v95DefaultTarget(v95Metric);
    }

    if (position) {

      v96Position = position === "TE"
        ? "WR" : position;

      if (v96Definitions[v96Position]) {

        v96Metric = Object.keys(
          v96Definitions[v96Position]
        )[0];

        v96Target =
          v96DefaultTarget(v96Metric);
      }
    }
  }

  function v97Notice(container) {

    const panel = section(
      "Position-Specific Analytics"
    );

    const position = v97Position();

    if (!position) {

      note(
        panel,
        "This player's position is unavailable " +
        "or is not currently supported. Existing " +
        "player statistics remain accessible."
      );

      container.appendChild(panel);
      return;
    }

    const notice = el(
      "div","spp-v97-notice"
    );

    notice.appendChild(
      el(
        "strong","",
        v97Positions[position] +
        " Analytics Framework"
      )
    );

    note(
      notice,
      "The position-specific analytics " +
      "framework is available in demo mode. " +
      "All demonstration statistics are " +
      "fictional and are not attributed " +
      "to this player."
    );

    const button = el(
      "button",
      "spp-v97-button",
      "Explore " +
        v97Positions[position] +
        " Analytics Demo"
    );

    button.onclick = () => {

      activeTab = "Analytics Lab";
      render();
    };

    notice.appendChild(button);
    panel.appendChild(notice);
    container.appendChild(panel);
  }

  const v97PreviousHero = renderHero;

  renderHero = function(container) {

    v97PreviousHero(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const position = v97Position();

    if (!position) return;

    const hero = container.querySelector(
      ".spp-hero"
    );

    if (!hero) return;

    hero.appendChild(
      el(
        "div",
        "spp-v97-position",
        v97Positions[position]
      )
    );
  };

  const v97PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v97PreviousTabs(container);

    if (currentPlayer?.league !== "NFL") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    navigation.querySelectorAll(
      ".spp-tab"
    ).forEach(button => {

      if (button.textContent.trim()
          .endsWith("Lab")) {

        button.remove();
      }
    });

    const position = v97Position();

    if (!position) return;

    const button = el(
      "button",
      "spp-tab" +
        (activeTab === "Analytics Lab"
          ? " active" : ""),
      "Analytics Lab"
    );

    button.onclick = () => {

      activeTab = "Analytics Lab";
      render();
    };

    navigation.appendChild(button);
  };

  function v97RenderPositionLab(container) {

    const position = v97Position();

    if (!position) {

      v97Notice(container);
      return;
    }

    v97SyncPosition(position);

    switch (position) {

      case "QB":
        v91RenderLab(container);
        break;

      case "RB":
        v92RenderLab(container);
        break;

      case "WR":
      case "TE":
        v93RenderLab(container);
        break;

      case "DL":
      case "LB":
      case "CB":
      case "S":

        if (typeof v94RenderLab === "function") {

          v94RenderLab(container);

        } else {

          note(
            container,
            "Defensive demo renderer " +
            "could not be located."
          );
        }

        break;

      case "K":
      case "P":
        v95RenderLab(container);
        break;
    }
  }

  const v97PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (currentPlayer?.league !== "NFL") {

      v97PreviousFutureTab(container);
      return;
    }

    const position = v97Position();

    if (activeTab === "Analytics Lab") {

      v97RenderPositionLab(container);
      return;
    }

    if (activeTab === "Compare") {

      if (!position) {

        v97Notice(container);
        return;
      }

      v97SyncPosition(position);

      v96RenderLab(container);
      return;
    }

    if ([
      "Analytics","Splits","Trends"
    ].includes(activeTab)) {

      v97Notice(container);
      return;
    }

    v97PreviousFutureTab(container);
  };

  const v97PreviousOverview =
    renderOverviewStats;

  renderOverviewStats = function(container) {

    v97PreviousOverview(container);

    if (currentPlayer?.league === "NFL") {

      v97Notice(container);
    }
  };

  const v97PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v97LastPosition = null;

      v97PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.1
     NCAA FOOTBALL QUARTERBACK ANALYTICS
  ========================================= */

  let v101Tab = "Overview";
  let v101Division = "FBS";
  let v101Range = 10;
  let v101Metric = "yards";
  let v101Target = 250;
  let v101Direction = "over";
  let v101Rolling = 5;
  let v101Split = "conference";

  const v101Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v101Metrics = {
    yards: "Passing Yards",
    touchdowns: "Passing Touchdowns",
    interceptions: "Interceptions",
    completions: "Completions",
    attempts: "Passing Attempts",
    completionPct: "Completion Percentage",
    efficiency: "NCAA Passer Efficiency",
    ypa: "Yards Per Attempt",
    rushYards: "Rushing Yards",
    rushTD: "Rushing Touchdowns",
    totalYards: "Total Offensive Yards",
    totalTD: "Total Touchdowns"
  };

  // NCAA passing efficiency formula.

  function v101Efficiency(cmp, att, yds, td, int) {

    if (!att) return null;

    return (
      8.4 * yds +
      330 * td +
      100 * cmp -
      200 * int
    ) / att;
  }

  // Entirely fictional demonstration statistics.
  // CMP, ATT, YDS, TD, INT, RUSH ATT, RUSH YDS, RUSH TD

  const v101Sample = [
    [25,32,342,4,0,8,48,1],
    [22,31,286,3,1,7,32,0],
    [19,29,241,2,0,10,65,1],
    [28,38,367,4,1,6,24,0],
    [17,27,198,1,2,9,42,1],
    [24,34,312,3,0,8,56,0],
    [21,30,275,2,1,12,84,2],
    [26,35,348,4,0,5,18,0],
    [18,28,219,2,1,7,37,1],
    [23,33,298,3,0,9,62,0],
    [20,31,254,2,1,6,28,0],
    [27,36,356,4,0,8,46,1],
    [21,32,267,2,1,10,53,1],
    [18,29,225,2,0,7,35,0],
    [24,35,310,3,1,9,47,1],
    [16,26,184,1,1,8,41,0],
    [22,32,278,3,0,6,29,1],
    [19,30,237,2,2,11,73,0],
    [23,34,291,3,1,7,38,1],
    [20,28,260,2,0,8,45,0]
  ];

  function v101BuildGames(division) {

    return v101Sample.map((row, index) => {

      let [
        completions,
        attempts,
        yards,
        touchdowns,
        interceptions,
        rushAttempts,
        rushYards,
        rushTD
      ] = row;

      if (division === "FCS") {

        completions -= index % 3;
        yards -= 15 + index % 5 * 4;
        rushYards += 10;
      }

      const season = index < 12 ? 2026 : 2025;

      const week = index < 12
        ? index : index - 12;

      const date = new Date(
        Date.UTC(season, 11, 5 - week * 7)
      );

      return {
        date: date.toISOString(),
        season,
        classYear: season === 2026
          ? "Junior" : "Sophomore",
        opponent: "Demo Team " + (index % 10 + 1),
        abbreviation: "T" + (index % 10 + 1),
        venue: index === 12
          ? "Neutral"
          : index % 2 === 0
            ? "Home" : "Away",
        conference: index % 4 === 0
          ? "Non-Conference"
          : "Conference",
        stage: index === 12
          ? "Postseason"
          : "Regular Season",
        result: index % 5 === 4 ? "L" : "W",
        completions,
        attempts,
        yards,
        touchdowns,
        interceptions,
        rushAttempts,
        rushYards,
        rushTD,
        completionPct: completions / attempts * 100,
        efficiency: v101Efficiency(
          completions,
          attempts,
          yards,
          touchdowns,
          interceptions
        ),
        ypa: yards / attempts,
        totalYards: yards + rushYards,
        totalTD: touchdowns + rushTD
      };
    });
  }

  const v101Datasets = {
    FBS: v101BuildGames("FBS"),
    FCS: v101BuildGames("FCS")
  };

  function v101Games() {
    return v101Datasets[v101Division];
  }

  function v101Selected() {
    return v101Games().slice(0, v101Range);
  }

  function v101Current() {
    return v101Games().filter(
      game => game.season === 2026
    );
  }

  function v101Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v101Calculate(games) {

    const keys = [
      "completions",
      "attempts",
      "yards",
      "touchdowns",
      "interceptions",
      "rushAttempts",
      "rushYards",
      "rushTD",
      "totalYards",
      "totalTD"
    ];

    const totals = {};

    keys.forEach(key => {

      totals[key] = games.reduce(
        (sum, game) => sum + game[key], 0
      );
    });

    totals.gp = games.length;

    totals.completionPct = totals.attempts
      ? totals.completions / totals.attempts * 100
      : null;

    totals.efficiency = v101Efficiency(
      totals.completions,
      totals.attempts,
      totals.yards,
      totals.touchdowns,
      totals.interceptions
    );

    totals.ypa = totals.attempts
      ? totals.yards / totals.attempts
      : null;

    totals.yardsPerGame = totals.gp
      ? totals.yards / totals.gp
      : null;

    totals.totalPerGame = totals.gp
      ? totals.totalYards / totals.gp
      : null;

    return totals;
  }

  function v101Cards(parent, games) {

    const s = v101Calculate(games);

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Passing Yards", s.yards],
      ["Passing Touchdowns", s.touchdowns],
      ["Interceptions", s.interceptions],
      ["Completions", s.completions],
      ["Attempts", s.attempts],
      ["Completion %", v101Format(s.completionPct) + "%"],
      ["NCAA Passer Efficiency", v101Format(s.efficiency)],
      ["Yards Per Attempt", v101Format(s.ypa, 2)],
      ["Passing Yards / Game", v101Format(s.yardsPerGame)],
      ["Rushing Attempts", s.rushAttempts],
      ["Rushing Yards", s.rushYards],
      ["Rushing Touchdowns", s.rushTD],
      ["Total Offensive Yards", s.totalYards],
      ["Total Touchdowns", s.totalTD],
      ["Total Yards / Game", v101Format(s.totalPerGame)]
    ]);
  }

  function v101RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v101Range,
      value => v101Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v101GameTable(parent, games) {

    makeTable(parent, [
      "Date", "Season", "Opponent", "Venue",
      "Conference", "Stage", "Result",
      "CMP", "ATT", "CMP%", "YDS",
      "TD", "INT", "EFF", "Y/A",
      "RUSH ATT", "RUSH YDS", "RUSH TD",
      "TOTAL YDS"
    ], games.map(g => [
      v3Date(g.date),
      g.season,
      g.opponent,
      g.venue,
      g.conference,
      g.stage,
      g.result,
      g.completions,
      g.attempts,
      v101Format(g.completionPct),
      g.yards,
      g.touchdowns,
      g.interceptions,
      v101Format(g.efficiency),
      v101Format(g.ypa, 2),
      g.rushAttempts,
      g.rushYards,
      g.rushTD,
      g.totalYards
    ]));
  }

  function v101MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v101Calculate(games);

    if ([
      "completionPct",
      "efficiency",
      "ypa"
    ].includes(metric)) {

      return s[metric];
    }

    return s[metric] / games.length;
  }

  function v101Chart(parent, games, metric, windowSize) {

    const ordered = [...games].reverse();

    const values = ordered.map(g => g[metric]);

    const rolling = ordered.map((g, i) => {

      if (i + 1 < windowSize) return null;

      return v101MetricValue(
        ordered.slice(i + 1 - windowSize, i + 1),
        metric
      );
    });

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(v => v !== null)
    ) * 1.15;

    const width = 900;
    const height = 330;
    const left = 60;
    const bottom = 270;
    const plotHeight = 230;
    const spacing = 810 / ordered.length;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const svg = v82SVG("svg", {
      viewBox: `0 0 ${width} ${height}`,
      width: "100%",
      role: "img",
      "aria-label": v101Metrics[metric] + " chart"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(v82SVG("line", {
        x1: left,
        x2: 880,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg, 50, y(value) + 4,
        v101Format(value, 0), "end"
      );
    }

    ordered.forEach((game, i) => {

      const x = left + i * spacing;

      const bar = v82SVG("rect", {
        x: x + spacing * 0.15,
        y: y(values[i]),
        width: spacing * 0.7,
        height: bottom - y(values[i]),
        fill: "#38bdf8",
        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " • " +
        v3Date(game.date) + " • " +
        v101Format(values[i]);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      v82Text(
        svg,
        x + spacing / 2,
        bottom + 20,
        game.abbreviation
      );
    });

    const points = rolling
      .map((value, i) => value === null
        ? null
        : `${left + i * spacing + spacing / 2},${y(value)}`
      )
      .filter(Boolean);

    if (points.length > 1) {

      svg.appendChild(v82SVG("polyline", {
        points: points.join(" "),
        fill: "none",
        stroke: "#fbbf24",
        "stroke-width": 3
      }));
    }

    const wrap = el("div", "spp-v82-chart");

    wrap.appendChild(svg);
    parent.appendChild(wrap);

    note(
      parent,
      "Blue: individual games • Yellow: " +
      windowSize + "-game rolling average"
    );
  }

  function v101Overview(container) {

    const season = section("2026 Demo Season");

    statGrid(season, [
      ["Subdivision", v101Division],
      ["Sample Class", "Junior"],
      ["Position", "Quarterback"],
      ["Season", "2026"]
    ]);

    v101Cards(season, v101Current());
    container.appendChild(season);

    const recent = section("Recent Form");

    v101RangeControls(recent);
    v101Cards(recent, v101Selected());

    recent.appendChild(
      el("h3", "", "Passing Yards")
    );

    v101Chart(recent, v101Selected(), "yards", 5);

    recent.appendChild(
      el("h3", "", "NCAA Passer Efficiency")
    );

    v101Chart(
      recent, v101Selected(), "efficiency", 5
    );

    container.appendChild(recent);
  }

  function v101Season(container) {

    [2026, 2025].forEach(year => {

      const games = v101Games().filter(
        g => g.season === year
      );

      const panel = section(
        year + " Sample Season"
      );

      v101Cards(panel, games);

      note(
        panel,
        "Totals reflect only the fictional games " +
        "included in this demonstration."
      );

      container.appendChild(panel);
    });
  }

  function v101Career(container) {

    const panel = section(
      "College Career Progression"
    );

    const games = v101Games();

    v101Cards(panel, games);

    const rows = [2025, 2026].map(year => {

      const selected = games.filter(
        g => g.season === year
      );

      const s = v101Calculate(selected);

      return [
        year,
        selected[0].classYear,
        v101Division,
        s.gp,
        s.yards,
        s.touchdowns,
        s.interceptions,
        v101Format(s.completionPct),
        v101Format(s.efficiency),
        s.rushYards,
        s.totalYards
      ];
    });

    makeTable(panel, [
      "Season", "Class", "Division", "GP",
      "PASS YDS", "TD", "INT", "CMP%",
      "EFF", "RUSH YDS", "TOTAL YDS"
    ], rows);

    const chart = el("div", "spp-chart");

    const max = Math.max(
      1, ...rows.map(row => row[4])
    );

    rows.forEach(row => {

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        row[4] / max * 100 + "%";

      track.appendChild(bar);

      column.append(
        el("div", "spp-chart-value", row[4]),
        track,
        el("div", "spp-chart-label", row[0])
      );

      chart.appendChild(column);
    });

    panel.appendChild(
      el("h3", "", "Sample Passing Yard Progression")
    );

    panel.appendChild(chart);

    note(
      panel,
      "Class years are fictional. Actual eligibility, " +
      "redshirt status, transfers and NFL draft history " +
      "require verified player records."
    );

    container.appendChild(panel);
  }

  function v101Logs(container) {

    const panel = section("College Game Logs");

    v101RangeControls(panel);
    v101GameTable(panel, v101Selected());

    container.appendChild(panel);
  }

  function v101Splits(container) {

    const panel = section("Performance Splits");

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["stage", "Regular Season / Postseason"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["classYear", "Class Year"]
      ],
      v101Split,
      value => v101Split = value
    );

    panel.appendChild(controls);
    v101RangeControls(panel);

    const groups = new Map();

    v101Selected().forEach(game => {

      const key = game[v101Split];

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    makeTable(panel, [
      "Split", "GP", "PASS YDS",
      "YDS/G", "TD", "INT",
      "CMP%", "EFF", "Y/A",
      "RUSH YDS", "TOTAL YDS"
    ], [...groups].map(([name, games]) => {

      const s = v101Calculate(games);

      return [
        name,
        s.gp,
        s.yards,
        v101Format(s.yardsPerGame),
        s.touchdowns,
        s.interceptions,
        v101Format(s.completionPct),
        v101Format(s.efficiency),
        v101Format(s.ypa, 2),
        s.rushYards,
        s.totalYards
      ];
    }));

    note(
      panel,
      "Efficiency statistics are calculated from " +
      "combined attempts and totals, rather than " +
      "averaging individual game percentages."
    );

    container.appendChild(panel);
  }

  function v101DefaultTarget(metric) {

    return ({
      yards: 250,
      touchdowns: 2,
      interceptions: 1,
      completions: 20,
      attempts: 30,
      completionPct: 65,
      efficiency: 150,
      ypa: 8,
      rushYards: 40,
      rushTD: 1,
      totalYards: 300,
      totalTD: 3
    })[metric] ?? 1;
  }

  function v101MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v101Metrics),
      v101Metric,
      value => {
        v101Metric = value;
        v101Target = v101DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v101Trends(container) {

    const panel = section("Performance Trends");

    v101RangeControls(panel);
    v101MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v101Rolling,
      value => v101Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v101Metrics[v101Metric])
    );

    v101Chart(
      panel,
      v101Selected(),
      v101Metric,
      v101Rolling
    );

    container.appendChild(panel);
  }

  function v101Analytics(container) {

    const panel = section("Historical Hit Rates");

    v101MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v101Direction,
      value => v101Direction = value
    );

    const input = el("input");

    input.type = "number";
    input.step = "any";
    input.value = v101Target;
    input.setAttribute("aria-label", "Target");

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.append(
      el("span", "spp-muted", "Target"),
      input
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {
        v101Target = Number(input.value);
      }

      render();
    };

    controls.appendChild(targetControl);
    panel.appendChild(controls);

    const condition = game =>
      v101Direction === "over"
        ? game[v101Metric] >= v101Target
        : game[v101Metric] <= v101Target;

    makeTable(panel, [
      "Sample", "Hits", "Games", "Hit Rate"
    ], [
      ["Last 5", v101Games().slice(0, 5)],
      ["Last 10", v101Games().slice(0, 10)],
      ["Last 20", v101Games().slice(0, 20)],
      ["2026 Season", v101Current()]
    ].map(([name, games]) => {

      const hits = games.filter(condition).length;

      return [
        name,
        hits,
        games.length,
        v101Format(hits / games.length * 100) + "%"
      ];
    }));

    note(
      panel,
      "Historical demo hit rates are not predictions " +
      "or probabilities of future performance."
    );

    container.appendChild(panel);

    const consistency = section(
      "Consistency & Performance Distribution"
    );

    v101RangeControls(consistency);

    const games = v101Selected();

    const values = games.map(
      g => g[v101Metric]
    );

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(sorted.length / 2);

    const median = sorted.length % 2
      ? sorted[middle]
      : (sorted[middle - 1] + sorted[middle]) / 2;

    statGrid(consistency, [
      ["Statistic", v101Metrics[v101Metric]],
      ["Games", values.length],
      ["Game Average", v101Format(mean)],
      ["Median", v101Format(median)],
      ["Minimum", v101Format(Math.min(...values))],
      ["Maximum", v101Format(Math.max(...values))],
      ["Standard Deviation", v101Format(deviation)]
    ]);

    v101Chart(
      consistency,
      games,
      v101Metric,
      5
    );

    container.appendChild(consistency);

    const workload = section(
      "Passing Volume & Efficiency"
    );

    const groups = [
      ["Under 30 Attempts", g => g.attempts < 30],
      ["30–34 Attempts", g =>
        g.attempts >= 30 && g.attempts < 35],
      ["35+ Attempts", g => g.attempts >= 35]
    ];

    makeTable(workload, [
      "Workload", "GP", "YDS/G",
      "CMP%", "EFF", "Y/A"
    ], groups.map(([name, filter]) => {

      const selected = games.filter(filter);
      const s = v101Calculate(selected);

      return [
        name,
        s.gp,
        v101Format(s.yardsPerGame),
        v101Format(s.completionPct),
        v101Format(s.efficiency),
        v101Format(s.ypa, 2)
      ];
    }));

    container.appendChild(workload);
  }

  function v101Awards(container) {

    const panel = section(
      "College Awards & Achievements"
    );

    [
      "Heisman Trophy",
      "Davey O'Brien Award",
      "Maxwell Award",
      "Walter Payton Award — FCS",
      "Conference Player of the Year",
      "All-American Selections",
      "Conference Championships",
      "National Championships",
      "Bowl & Playoff Awards"
    ].forEach(name => {

      panel.appendChild(
        el("div", "spp-feature", name)
      );
    });

    note(
      panel,
      "Award tracking framework only. No awards " +
      "are attributed to the current player. " +
      "Historical winners, finalists and voting " +
      "will require verified records."
    );

    container.appendChild(panel);
  }

  function v101RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el("h3", "", "NCAA QB ANALYTICS — DEMO")
    );

    note(
      banner,
      "All statistics below are fictional. " +
      "They do not represent the real player " +
      "shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "NCAA Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v101Division,
      value => v101Division = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v101Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
          (v101Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {
        v101Tab = name;
        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v101Tab) {

      case "Overview":
        v101Overview(container);
        break;

      case "Season Stats":
        v101Season(container);
        break;

      case "Career Stats":
        v101Career(container);
        break;

      case "Game Logs":
        v101Logs(container);
        break;

      case "Splits":
        v101Splits(container);
        break;

      case "Trends":
        v101Trends(container);
        break;

      case "Analytics":
        v101Analytics(container);
        break;

      case "Awards":
        v101Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional development " +
      "dataset. No new external data requests."
    );
  }

  const v101PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v101PreviousTabs(container);

    if (currentPlayer?.league !== "NCAA Football") {
      return;
    }

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
        (activeTab === "College QB Lab"
          ? " active" : ""),
      "College QB Lab"
    );

    button.onclick = () => {

      activeTab = "College QB Lab";
      render();
    };

    navigation.appendChild(button);
  };

  const v101PreviousFutureTab = renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NCAA Football" &&
      activeTab === "College QB Lab"
    ) {

      v101RenderLab(container);
      return;
    }

    v101PreviousFutureTab(container);
  };

  const v101PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v101Tab = "Overview";
      v101Division = "FBS";
      v101Range = 10;
      v101Metric = "yards";
      v101Target = 250;
      v101Direction = "over";
      v101Rolling = 5;
      v101Split = "conference";

      v101PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.2
     NCAA RUNNING BACK ANALYTICS
  ========================================= */

  let v102Tab = "Overview";
  let v102Division = "FBS";
  let v102Range = 10;
  let v102Metric = "rushYards";
  let v102Target = 75;
  let v102Direction = "over";
  let v102Rolling = 5;
  let v102Split = "conference";

  const v102Metrics = {
    rushYards: "Rushing Yards",
    carries: "Rushing Attempts",
    rushTD: "Rushing Touchdowns",
    ypc: "Yards Per Carry",
    targets: "Receiving Targets",
    receptions: "Receptions",
    recYards: "Receiving Yards",
    recTD: "Receiving Touchdowns",
    catchPct: "Catch Percentage",
    scrimmage: "Scrimmage Yards",
    touches: "Total Touches",
    totalTD: "Total Touchdowns",
    yardsPerTouch: "Yards Per Touch"
  };

  // Fictional sample data.
  // ATT, RUSH YDS, RUSH TD, TGT,
  // REC, REC YDS, REC TD

  const v102Sample = [
    [24,158,2,5,4,38,0],
    [19,112,1,4,3,27,1],
    [16,74,0,6,5,49,0],
    [27,186,3,3,2,18,0],
    [14,53,0,5,4,36,0],
    [22,137,2,4,3,24,0],
    [18,96,1,7,6,58,1],
    [25,172,2,3,3,31,0],
    [12,48,0,5,4,42,0],
    [21,124,1,4,3,29,0],
    [17,89,1,6,5,45,0],
    [23,149,2,5,4,34,1],
    [20,118,1,4,3,28,0],
    [15,67,0,5,4,33,0],
    [24,156,2,3,2,21,0],
    [13,51,0,6,5,47,1],
    [19,103,1,4,3,26,0],
    [17,82,1,5,4,39,0],
    [22,141,2,3,2,19,0],
    [16,76,0,4,3,25,0]
  ];

  function v102BuildGames(division) {

    return v102Sample.map((row, index) => {

      let [
        carries,
        rushYards,
        rushTD,
        targets,
        receptions,
        recYards,
        recTD
      ] = row;

      if (division === "FCS") {

        carries += index % 3;

        rushYards +=
          (index % 5 - 2) * 7;

        recYards += index % 4 * 3;
      }

      const season = index < 12
        ? 2026 : 2025;

      const week = index < 12
        ? index : index - 12;

      const date = new Date(
        Date.UTC(
          season,
          11,
          5 - week * 7,
          18
        )
      );

      const touches = carries + receptions;

      const scrimmage = rushYards + recYards;

      return {

        date: date.toISOString(),

        season,

        classYear: season === 2026
          ? "Junior" : "Sophomore",

        opponent:
          "Demo Team " + (index % 10 + 1),

        abbreviation:
          "T" + (index % 10 + 1),

        venue: index === 12
          ? "Neutral"
          : index % 2 === 0
            ? "Home" : "Away",

        conference: index === 12 ||
          index % 4 === 0
            ? "Non-Conference"
            : "Conference",

        stage: index === 12
          ? "Postseason"
          : "Regular Season",

        result: index % 5 === 4
          ? "L" : "W",

        carries,
        rushYards,
        rushTD,
        targets,
        receptions,
        recYards,
        recTD,
        touches,
        scrimmage,

        totalTD: rushTD + recTD,

        ypc: carries
          ? rushYards / carries : null,

        catchPct: targets
          ? receptions / targets * 100
          : null,

        yardsPerTouch: touches
          ? scrimmage / touches : null
      };
    });
  }

  const v102Datasets = {

    FBS: v102BuildGames("FBS"),

    FCS: v102BuildGames("FCS")
  };

  function v102Games() {

    return v102Datasets[v102Division];
  }

  function v102Selected() {

    return v102Games().slice(
      0, v102Range
    );
  }

  function v102Current() {

    return v102Games().filter(
      game => game.season === 2026
    );
  }

  function v102Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v102Calculate(games) {

    const keys = [
      "carries",
      "rushYards",
      "rushTD",
      "targets",
      "receptions",
      "recYards",
      "recTD",
      "touches",
      "scrimmage",
      "totalTD"
    ];

    const totals = {};

    keys.forEach(key => {

      totals[key] = games.reduce(
        (sum, game) => sum + game[key],
        0
      );
    });

    totals.gp = games.length;

    totals.ypc = totals.carries
      ? totals.rushYards / totals.carries
      : null;

    totals.catchPct = totals.targets
      ? totals.receptions /
        totals.targets * 100
      : null;

    totals.yardsPerTouch = totals.touches
      ? totals.scrimmage / totals.touches
      : null;

    totals.rushPerGame = totals.gp
      ? totals.rushYards / totals.gp
      : null;

    totals.scrimmagePerGame = totals.gp
      ? totals.scrimmage / totals.gp
      : null;

    totals.touchesPerGame = totals.gp
      ? totals.touches / totals.gp
      : null;

    return totals;
  }

  function v102Cards(parent, games) {

    const s = v102Calculate(games);

    statGrid(parent, [

      ["Games Played", s.gp],

      ["Rushing Yards", s.rushYards],

      ["Rushing Attempts", s.carries],

      ["Rushing Touchdowns", s.rushTD],

      ["Yards Per Carry",
        v102Format(s.ypc, 2)],

      ["Rushing Yards / Game",
        v102Format(s.rushPerGame)],

      ["Receiving Targets", s.targets],

      ["Receptions", s.receptions],

      ["Receiving Yards", s.recYards],

      ["Receiving Touchdowns", s.recTD],

      ["Catch Percentage",
        s.catchPct === null
          ? "—"
          : v102Format(s.catchPct) + "%"],

      ["Scrimmage Yards", s.scrimmage],

      ["Total Touches", s.touches],

      ["Total Touchdowns", s.totalTD],

      ["Yards Per Touch",
        v102Format(s.yardsPerTouch, 2)],

      ["Touches Per Game",
        v102Format(s.touchesPerGame)],

      ["Scrimmage Yards / Game",
        v102Format(s.scrimmagePerGame)]
    ]);
  }

  function v102RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v102Range,
      value => v102Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v102MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v102Calculate(games);

    if ([
      "ypc",
      "catchPct",
      "yardsPerTouch"
    ].includes(metric)) {

      return s[metric];
    }

    return s[metric] / games.length;
  }

  function v102Chart(
    parent,
    games,
    metric,
    windowSize
  ) {

    const ordered = [...games].reverse();

    if (!ordered.length) return;

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map((game, i) => {

      if (i + 1 < windowSize) return null;

      return v102MetricValue(
        ordered.slice(
          i + 1 - windowSize,
          i + 1
        ),
        metric
      );
    });

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(Number.isFinite)
    ) * 1.15;

    const left = 60;
    const bottom = 270;
    const plotHeight = 230;
    const spacing = 810 / ordered.length;

    const y = value =>
      bottom - value / maximum * plotHeight;

    const svg = v82SVG("svg", {

      viewBox: "0 0 900 330",

      width: "100%",

      role: "img",

      "aria-label":
        v102Metrics[metric] + " chart"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(v82SVG("line", {

        x1: left,
        x2: 880,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg,
        50,
        y(value) + 4,
        v102Format(value, 1),
        "end"
      );
    }

    ordered.forEach((game, i) => {

      const x = left + i * spacing;

      const bar = v82SVG("rect", {

        x: x + spacing * 0.15,

        y: y(values[i]),

        width: spacing * 0.7,

        height: bottom - y(values[i]),

        fill: "#38bdf8",

        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =

        game.opponent + " • " +

        v3Date(game.date) + " • " +

        v102Format(values[i], 2);

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      v82Text(
        svg,
        x + spacing / 2,
        bottom + 20,
        game.abbreviation
      );
    });

    const points = rolling.map(
      (value, i) => {

        if (value === null) return null;

        return (
          left + i * spacing + spacing / 2
        ) + "," + y(value);
      }
    ).filter(Boolean);

    if (points.length > 1) {

      svg.appendChild(
        v82SVG("polyline", {

          points: points.join(" "),

          fill: "none",

          stroke: "#fbbf24",

          "stroke-width": 3
        })
      );
    }

    const wrap = el(
      "div", "spp-v82-chart"
    );

    wrap.appendChild(svg);

    parent.appendChild(wrap);

    note(
      parent,
      "Blue: individual games • Yellow: " +
      windowSize + "-game rolling average"
    );
  }

  function v102GameTable(parent, games) {

    makeTable(parent, [

      "Date", "Season", "Opponent",
      "Venue", "Conference", "Stage",
      "Result", "ATT", "RUSH YDS",
      "RUSH TD", "YPC", "TGT", "REC",
      "REC YDS", "REC TD", "CATCH%",
      "TOUCHES", "SCRIM YDS", "TOTAL TD",
      "YDS/TOUCH"

    ], games.map(g => [

      v3Date(g.date),

      g.season,

      g.opponent,

      g.venue,

      g.conference,

      g.stage,

      g.result,

      g.carries,

      g.rushYards,

      g.rushTD,

      v102Format(g.ypc, 2),

      g.targets,

      g.receptions,

      g.recYards,

      g.recTD,

      v102Format(g.catchPct),

      g.touches,

      g.scrimmage,

      g.totalTD,

      v102Format(g.yardsPerTouch, 2)
    ]));
  }

  function v102Overview(container) {

    const season = section(
      "2026 Demo Season"
    );

    statGrid(season, [

      ["Subdivision", v102Division],

      ["Sample Class", "Junior"],

      ["Position", "Running Back"],

      ["Season", "2026"]
    ]);

    v102Cards(season, v102Current());

    container.appendChild(season);

    const recent = section("Recent Form");

    v102RangeControls(recent);

    v102Cards(recent, v102Selected());

    recent.appendChild(
      el("h3", "", "Rushing Yards")
    );

    v102Chart(
      recent,
      v102Selected(),
      "rushYards",
      5
    );

    recent.appendChild(
      el("h3", "", "Scrimmage Yards")
    );

    v102Chart(
      recent,
      v102Selected(),
      "scrimmage",
      5
    );

    container.appendChild(recent);
  }

  function v102Season(container) {

    [2026, 2025].forEach(year => {

      const games = v102Games().filter(
        game => game.season === year
      );

      const panel = section(
        year + " Sample Season"
      );

      v102Cards(panel, games);

      note(
        panel,
        "Totals include only the fictional " +
        "games in this demonstration."
      );

      container.appendChild(panel);
    });
  }

  function v102Career(container) {

    const panel = section(
      "College Career Progression"
    );

    v102Cards(panel, v102Games());

    const rows = [2025, 2026].map(year => {

      const games = v102Games().filter(
        game => game.season === year
      );

      const s = v102Calculate(games);

      return [

        year,

        games[0].classYear,

        v102Division,

        s.gp,

        s.carries,

        s.rushYards,

        s.rushTD,

        v102Format(s.ypc, 2),

        s.receptions,

        s.recYards,

        s.recTD,

        s.scrimmage,

        s.totalTD
      ];
    });

    makeTable(panel, [

      "Season", "Class", "Division",
      "GP", "ATT", "RUSH YDS",
      "RUSH TD", "YPC", "REC",
      "REC YDS", "REC TD",
      "SCRIM YDS", "TOTAL TD"

    ], rows);

    const chart = el("div", "spp-chart");

    const max = Math.max(
      1, ...rows.map(row => row[11])
    );

    rows.forEach(row => {

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        row[11] / max * 100 + "%";

      track.appendChild(bar);

      column.append(

        el(
          "div",
          "spp-chart-value",
          row[11]
        ),

        track,

        el(
          "div",
          "spp-chart-label",
          row[0]
        )
      );

      chart.appendChild(column);
    });

    panel.appendChild(
      el("h3", "", "Scrimmage Yard Progression")
    );

    panel.appendChild(chart);

    note(
      panel,
      "Sample seasons contain different numbers " +
      "of games. Class years are fictional. " +
      "Actual eligibility and transfer history " +
      "require verified records."
    );

    container.appendChild(panel);

    const milestones = section(
      "Sample Career Milestones"
    );

    const games = v102Games();

    statGrid(milestones, [

      ["100+ Rushing Yard Games",
        games.filter(g => g.rushYards >= 100).length],

      ["150+ Rushing Yard Games",
        games.filter(g => g.rushYards >= 150).length],

      ["200+ Scrimmage Yard Games",
        games.filter(g => g.scrimmage >= 200).length],

      ["Multi-Touchdown Games",
        games.filter(g => g.totalTD >= 2).length],

      ["Career High Rushing Yards",
        Math.max(...games.map(g => g.rushYards))],

      ["Career High Scrimmage Yards",
        Math.max(...games.map(g => g.scrimmage))]
    ]);

    container.appendChild(milestones);
  }

  function v102Logs(container) {

    const panel = section(
      "College Running Back Game Logs"
    );

    v102RangeControls(panel);

    v102GameTable(panel, v102Selected());

    container.appendChild(panel);
  }

  function v102Splits(container) {

    const panel = section(
      "Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["stage", "Regular Season / Postseason"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["classYear", "Class Year"]
      ],
      v102Split,
      value => v102Split = value
    );

    panel.appendChild(controls);

    v102RangeControls(panel);

    const groups = new Map();

    v102Selected().forEach(game => {

      const key = game[v102Split];

      if (!groups.has(key)) {

        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    makeTable(panel, [

      "Split", "GP", "ATT", "RUSH YDS",
      "RUSH YDS/G", "RUSH TD", "YPC",
      "REC", "REC YDS", "SCRIM YDS",
      "TOUCHES/G", "YDS/TOUCH"

    ], [...groups].map(([name, games]) => {

      const s = v102Calculate(games);

      return [

        name,

        s.gp,

        s.carries,

        s.rushYards,

        v102Format(s.rushPerGame),

        s.rushTD,

        v102Format(s.ypc, 2),

        s.receptions,

        s.recYards,

        s.scrimmage,

        v102Format(s.touchesPerGame),

        v102Format(s.yardsPerTouch, 2)
      ];
    }));

    note(
      panel,
      "Efficiency rates are calculated using " +
      "combined totals and attempts."
    );

    container.appendChild(panel);
  }

  function v102DefaultTarget(metric) {

    return ({

      rushYards: 75,

      carries: 15,

      rushTD: 1,

      ypc: 5,

      targets: 4,

      receptions: 3,

      recYards: 25,

      recTD: 1,

      catchPct: 75,

      scrimmage: 100,

      touches: 20,

      totalTD: 1,

      yardsPerTouch: 6

    })[metric] ?? 1;
  }

  function v102MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v102Metrics),
      v102Metric,
      value => {

        v102Metric = value;

        v102Target =
          v102DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v102Trends(container) {

    const panel = section(
      "Performance Trends"
    );

    v102RangeControls(panel);

    v102MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v102Rolling,
      value => v102Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v102Metrics[v102Metric])
    );

    v102Chart(
      panel,
      v102Selected(),
      v102Metric,
      v102Rolling
    );

    container.appendChild(panel);
  }

  function v102HitRates(container) {

    const panel = section(
      "Historical Hit Rates"
    );

    v102MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v102Direction,
      value => v102Direction = value
    );

    const input = el("input");

    input.type = "number";

    input.step = "any";

    input.value = v102Target;

    input.setAttribute(
      "aria-label", "Target"
    );

    input.style.cssText =

      "background:#182235;color:white;" +

      "border:1px solid #334155;" +

      "padding:10px;border-radius:8px;";

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.append(

      el("span", "spp-muted", "Target"),

      input
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {

        v102Target = Number(input.value);
      }

      render();
    };

    controls.appendChild(targetControl);

    panel.appendChild(controls);

    const condition = game =>

      v102Direction === "over"

        ? game[v102Metric] >= v102Target

        : game[v102Metric] <= v102Target;

    const samples = [

      ["Last 5", v102Games().slice(0, 5)],

      ["Last 10", v102Games().slice(0, 10)],

      ["Last 20", v102Games().slice(0, 20)],

      ["2026 Season", v102Current()]
    ];

    makeTable(panel, [

      "Sample", "Hits", "Games", "Hit Rate"

    ], samples.map(([name, games]) => {

      const hits = games.filter(
        condition
      ).length;

      return [

        name,

        hits,

        games.length,

        v102Format(
          hits / games.length * 100
        ) + "%"
      ];
    }));

    note(
      panel,
      "Fictional historical hit rates are not " +
      "predictions of future performance."
    );

    container.appendChild(panel);
  }

  function v102Workload(container) {

    const panel = section(
      "Workload & Rushing Efficiency"
    );

    v102RangeControls(panel);

    const games = v102Selected();

    const groups = [

      ["Under 15 Carries",
        g => g.carries < 15],

      ["15–19 Carries",
        g => g.carries >= 15 &&
          g.carries < 20],

      ["20–24 Carries",
        g => g.carries >= 20 &&
          g.carries < 25],

      ["25+ Carries",
        g => g.carries >= 25]
    ];

    makeTable(panel, [

      "Workload", "GP", "RUSH YDS/G",
      "YPC", "TOUCHES/G", "SCRIM YDS/G",
      "YDS/TOUCH"

    ], groups.map(([name, filter]) => {

      const selected = games.filter(filter);

      const s = v102Calculate(selected);

      return [

        name,

        s.gp,

        v102Format(s.rushPerGame),

        v102Format(s.ypc, 2),

        v102Format(s.touchesPerGame),

        v102Format(s.scrimmagePerGame),

        v102Format(s.yardsPerTouch, 2)
      ];
    }));

    note(
      panel,
      "Workload groups describe historical " +
      "sample performance, not causation."
    );

    container.appendChild(panel);

    const production = section(
      "Rushing vs Receiving Production"
    );

    const s = v102Calculate(games);

    const rushingShare = s.scrimmage
      ? s.rushYards / s.scrimmage * 100
      : 0;

    const receivingShare = s.scrimmage
      ? s.recYards / s.scrimmage * 100
      : 0;

    statGrid(production, [

      ["Rushing Yards", s.rushYards],

      ["Receiving Yards", s.recYards],

      ["Rushing Share",
        v102Format(rushingShare) + "%"],

      ["Receiving Share",
        v102Format(receivingShare) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =

      "display:flex;height:24px;" +

      "border-radius:8px;overflow:hidden;" +

      "margin-top:20px;";

    const rushing = el("div");

    rushing.style.width =
      rushingShare + "%";

    rushing.style.background = "#38bdf8";

    const receiving = el("div");

    receiving.style.width =
      receivingShare + "%";

    receiving.style.background = "#fb923c";

    track.append(rushing, receiving);

    production.appendChild(track);

    note(
      production,
      "Blue: rushing production • " +
      "Orange: receiving production"
    );

    container.appendChild(production);
  }

  function v102Consistency(container) {

    const panel = section(
      "Performance Consistency"
    );

    const games = v102Selected();

    const values = games.map(
      game => game[v102Metric]
    );

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(

      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2

      ? sorted[middle]

      : (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2;

    const condition = game =>

      v102Direction === "over"

        ? game[v102Metric] >= v102Target

        : game[v102Metric] <= v102Target;

    let current = 0;

    for (const game of games) {

      if (!condition(game)) break;

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = condition(game)
        ? streak + 1 : 0;

      longest = Math.max(
        longest, streak
      );
    });

    statGrid(panel, [

      ["Statistic",
        v102Metrics[v102Metric]],

      ["Games", values.length],

      ["Game Average",
        v102Format(mean, 2)],

      ["Median",
        v102Format(median, 2)],

      ["Minimum",
        v102Format(Math.min(...values), 2)],

      ["Maximum",
        v102Format(Math.max(...values), 2)],

      ["Standard Deviation",
        v102Format(deviation, 2)],

      ["Current Hit Streak", current],

      ["Longest Hit Streak", longest]
    ]);

    v102Chart(
      panel,
      games,
      v102Metric,
      5
    );

    container.appendChild(panel);
  }

  function v102Analytics(container) {

    v102HitRates(container);

    v102Workload(container);

    v102Consistency(container);
  }

  function v102Awards(container) {

    const panel = section(
      "College Awards & Achievements"
    );

    const awards = [

      "Heisman Trophy",

      "Doak Walker Award",

      "Maxwell Award",

      "Walter Payton Award — FCS",

      "Conference Player of the Year",

      "All-American Selections",

      "Conference Championships",

      "National Championships",

      "Bowl & Playoff Awards"
    ];

    awards.forEach(name => {

      panel.appendChild(
        el("div", "spp-feature", name)
      );
    });

    note(
      panel,
      "Award tracking framework only. " +
      "No awards are attributed to the " +
      "current player."
    );

    container.appendChild(panel);
  }

  function v102RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el("h3", "", "NCAA RB ANALYTICS — DEMO")
    );

    note(
      banner,
      "All statistics below are fictional. " +
      "They do not represent the real player " +
      "shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "NCAA Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v102Division,
      value => v102Division = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    const labTabs = [

      "Overview",

      "Season Stats",

      "Career Stats",

      "Game Logs",

      "Splits",

      "Trends",

      "Analytics",

      "Awards"
    ];

    labTabs.forEach(name => {

      const button = el(

        "button",

        "spp-tab" +
          (v102Tab === name ? " active" : ""),

        name
      );

      button.onclick = () => {

        v102Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v102Tab) {

      case "Overview":
        v102Overview(container);
        break;

      case "Season Stats":
        v102Season(container);
        break;

      case "Career Stats":
        v102Career(container);
        break;

      case "Game Logs":
        v102Logs(container);
        break;

      case "Splits":
        v102Splits(container);
        break;

      case "Trends":
        v102Trends(container);
        break;

      case "Analytics":
        v102Analytics(container);
        break;

      case "Awards":
        v102Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional development " +
      "dataset. No new external data requests."
    );
  }

  const v102PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v102PreviousTabs(container);

    if (
      currentPlayer?.league !== "NCAA Football"
    ) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(

      "button",

      "spp-tab" +
        (activeTab === "College RB Lab"
          ? " active" : ""),

      "College RB Lab"
    );

    button.onclick = () => {

      activeTab = "College RB Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v102PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (

      currentPlayer?.league === "NCAA Football" &&

      activeTab === "College RB Lab"

    ) {

      v102RenderLab(container);

      return;
    }

    v102PreviousFutureTab(container);
  };

  const v102PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v102Tab = "Overview";

      v102Division = "FBS";

      v102Range = 10;

      v102Metric = "rushYards";

      v102Target = 75;

      v102Direction = "over";

      v102Rolling = 5;

      v102Split = "conference";

      v102PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.3
     NCAA RECEIVER & TIGHT END ANALYTICS
  ========================================= */

  let v103Tab = "Overview";
  let v103Position = "WR";
  let v103Division = "FBS";
  let v103Range = 10;
  let v103Metric = "recYards";
  let v103Target = 75;
  let v103Direction = "over";
  let v103Rolling = 5;
  let v103Split = "conference";

  const v103Metrics = {
    targets: "Receiving Targets",
    receptions: "Receptions",
    recYards: "Receiving Yards",
    recTD: "Receiving Touchdowns",
    catchPct: "Catch Percentage",
    ypr: "Yards Per Reception",
    ypt: "Yards Per Target",
    longest: "Longest Reception",
    firstDowns: "Receiving First Downs"
  };

  const v103Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  // Fictional sample data.
  // TGT, REC, YDS, TD, LONG, FIRST DOWNS

  const v103SampleWR = [
    [12,9,148,2,48,7],
    [10,7,112,1,36,5],
    [8,5,74,0,24,4],
    [14,11,186,3,62,9],
    [7,4,53,0,21,3],
    [11,8,137,2,44,6],
    [9,6,96,1,32,5],
    [13,10,172,2,57,8],
    [6,3,38,0,18,2],
    [10,7,124,1,41,6],
    [9,6,89,1,29,4],
    [12,9,149,2,46,7],
    [10,7,118,1,39,5],
    [8,5,67,0,23,3],
    [13,9,156,2,52,7],
    [6,4,51,0,19,3],
    [9,6,103,1,35,5],
    [8,5,82,1,27,4],
    [11,8,141,2,49,6],
    [7,5,76,0,25,4]
  ];

  const v103SampleTE = [
    [8,6,82,1,27,5],
    [7,5,64,1,22,4],
    [5,4,42,0,16,3],
    [10,8,116,2,35,6],
    [4,3,29,0,12,2],
    [8,6,78,1,26,5],
    [7,5,61,0,21,4],
    [9,7,94,2,31,6],
    [3,2,18,0,10,1],
    [7,6,73,1,24,5],
    [6,4,48,0,18,3],
    [8,7,91,1,29,5],
    [7,5,67,1,23,4],
    [5,3,36,0,14,2],
    [9,7,102,2,34,6],
    [4,3,31,0,13,2],
    [6,5,59,1,20,4],
    [5,4,45,0,17,3],
    [8,6,84,1,28,5],
    [6,4,52,0,19,3]
  ];

  function v103BuildGames(position, division) {

    const sample = position === "TE"
      ? v103SampleTE : v103SampleWR;

    return sample.map((row, index) => {

      let [
        targets,
        receptions,
        recYards,
        recTD,
        longest,
        firstDowns
      ] = row;

      if (division === "FCS") {

        recYards += (index % 5 - 2) * 4;

        longest = Math.min(
          longest,
          recYards
        );
      }

      const season = index < 12
        ? 2026 : 2025;

      const week = index < 12
        ? index : index - 12;

      return {

        date: new Date(
          Date.UTC(
            season, 11,
            5 - week * 7, 18
          )
        ).toISOString(),

        season,

        classYear: season === 2026
          ? "Junior" : "Sophomore",

        opponent:
          "Demo Team " + (index % 10 + 1),

        abbreviation:
          "T" + (index % 10 + 1),

        venue: index === 12
          ? "Neutral"
          : index % 2 === 0
            ? "Home" : "Away",

        conference: index % 4 === 0
          ? "Non-Conference"
          : "Conference",

        stage: index === 12
          ? "Postseason"
          : "Regular Season",

        result: index % 5 === 4
          ? "L" : "W",

        targets,
        receptions,
        recYards,
        recTD,
        longest,
        firstDowns,

        catchPct:
          receptions / targets * 100,

        ypr: recYards / receptions,

        ypt: recYards / targets
      };
    });
  }

  const v103Datasets = {

    FBS: {
      WR: v103BuildGames("WR", "FBS"),
      TE: v103BuildGames("TE", "FBS")
    },

    FCS: {
      WR: v103BuildGames("WR", "FCS"),
      TE: v103BuildGames("TE", "FCS")
    }
  };

  function v103Games() {

    return v103Datasets[
      v103Division
    ][v103Position];
  }

  function v103Selected() {

    return v103Games().slice(
      0, v103Range
    );
  }

  function v103Current() {

    return v103Games().filter(
      g => g.season === 2026
    );
  }

  function v103Name() {

    return v103Position === "TE"
      ? "Tight End"
      : "Wide Receiver";
  }

  function v103Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v103Calculate(games) {

    const totals = {};

    [
      "targets",
      "receptions",
      "recYards",
      "recTD",
      "firstDowns"
    ].forEach(key => {

      totals[key] = games.reduce(
        (sum, game) => sum + game[key],
        0
      );
    });

    totals.gp = games.length;

    totals.longest = games.length
      ? Math.max(
          ...games.map(g => g.longest)
        )
      : null;

    totals.catchPct = totals.targets
      ? totals.receptions /
        totals.targets * 100
      : null;

    totals.ypr = totals.receptions
      ? totals.recYards /
        totals.receptions
      : null;

    totals.ypt = totals.targets
      ? totals.recYards /
        totals.targets
      : null;

    totals.yardsPerGame = totals.gp
      ? totals.recYards / totals.gp
      : null;

    totals.targetsPerGame = totals.gp
      ? totals.targets / totals.gp
      : null;

    totals.receptionsPerGame = totals.gp
      ? totals.receptions / totals.gp
      : null;

    return totals;
  }

  function v103Cards(parent, games) {

    const s = v103Calculate(games);

    statGrid(parent, [
      ["Games Played", s.gp],
      ["Targets", s.targets],
      ["Receptions", s.receptions],
      ["Receiving Yards", s.recYards],
      ["Receiving Touchdowns", s.recTD],
      ["Catch Percentage",
        s.catchPct === null
          ? "—"
          : v103Format(s.catchPct) + "%"],
      ["Yards Per Reception",
        v103Format(s.ypr, 2)],
      ["Yards Per Target",
        v103Format(s.ypt, 2)],
      ["Receiving Yards / Game",
        v103Format(s.yardsPerGame)],
      ["Targets / Game",
        v103Format(s.targetsPerGame)],
      ["Receptions / Game",
        v103Format(s.receptionsPerGame)],
      ["Longest Reception", s.longest],
      ["Receiving First Downs", s.firstDowns]
    ]);
  }

  function v103RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v103Range,
      value => v103Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v103MetricValue(games, metric) {

    if (!games.length) return null;

    const s = v103Calculate(games);

    if ([
      "catchPct",
      "ypr",
      "ypt"
    ].includes(metric)) {

      return s[metric];
    }

    return games.reduce(
      (sum, game) => sum + game[metric],
      0
    ) / games.length;
  }

  function v103Chart(
    parent, games, metric, windowSize
  ) {

    const ordered = [...games].reverse();

    if (!ordered.length) return;

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map((g, i) => {

      if (i + 1 < windowSize) return null;

      return v103MetricValue(
        ordered.slice(
          i + 1 - windowSize,
          i + 1
        ),
        metric
      );
    });

    const max = Math.max(
      1,
      ...values,
      ...rolling.filter(Number.isFinite)
    ) * 1.15;

    const left = 60;
    const bottom = 270;
    const spacing = 810 / ordered.length;

    const y = value =>
      bottom - value / max * 230;

    const svg = v82SVG("svg", {
      viewBox: "0 0 900 330",
      width: "100%",
      role: "img",
      "aria-label":
        v103Metrics[metric] + " chart"
    });

    for (let i = 0; i <= 4; i++) {

      const value = max * i / 4;

      svg.appendChild(v82SVG("line", {
        x1: left,
        x2: 880,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg, 50, y(value) + 4,
        v103Format(value), "end"
      );
    }

    ordered.forEach((game, i) => {

      const x = left + i * spacing;

      const bar = v82SVG("rect", {
        x: x + spacing * 0.15,
        y: y(values[i]),
        width: spacing * 0.7,
        height: bottom - y(values[i]),
        fill: "#38bdf8",
        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " • " +
        v3Date(game.date) + " • " +
        v103Format(values[i], 2);

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      v82Text(
        svg,
        x + spacing / 2,
        bottom + 20,
        game.abbreviation
      );
    });

    const points = rolling.map(
      (value, i) => value === null
        ? null
        : (
          left + i * spacing + spacing / 2
        ) + "," + y(value)
    ).filter(Boolean);

    if (points.length > 1) {

      svg.appendChild(v82SVG("polyline", {
        points: points.join(" "),
        fill: "none",
        stroke: "#fbbf24",
        "stroke-width": 3
      }));
    }

    const wrap = el(
      "div", "spp-v82-chart"
    );

    wrap.appendChild(svg);

    parent.appendChild(wrap);

    note(
      parent,
      "Blue: individual games • Yellow: " +
      windowSize + "-game rolling average"
    );
  }

  function v103GameTable(parent, games) {

    makeTable(parent, [
      "Date", "Season", "Opponent",
      "Venue", "Conference", "Stage",
      "Result", "TGT", "REC", "YDS",
      "TD", "CATCH%", "Y/REC",
      "Y/TGT", "LONG", "1ST DOWNS"
    ], games.map(g => [
      v3Date(g.date),
      g.season,
      g.opponent,
      g.venue,
      g.conference,
      g.stage,
      g.result,
      g.targets,
      g.receptions,
      g.recYards,
      g.recTD,
      v103Format(g.catchPct),
      v103Format(g.ypr, 2),
      v103Format(g.ypt, 2),
      g.longest,
      g.firstDowns
    ]));
  }

  function v103Overview(container) {

    const season = section(
      "2026 Demo Season"
    );

    statGrid(season, [
      ["Subdivision", v103Division],
      ["Position", v103Name()],
      ["Sample Class", "Junior"],
      ["Season", "2026"]
    ]);

    v103Cards(season, v103Current());

    container.appendChild(season);

    const recent = section("Recent Form");

    v103RangeControls(recent);

    v103Cards(recent, v103Selected());

    ["recYards", "receptions", "targets"]
      .forEach(metric => {

        recent.appendChild(
          el("h3", "", v103Metrics[metric])
        );

        v103Chart(
          recent,
          v103Selected(),
          metric,
          5
        );
      });

    container.appendChild(recent);
  }

  function v103Season(container) {

    [2026, 2025].forEach(year => {

      const panel = section(
        year + " Sample Season"
      );

      v103Cards(
        panel,
        v103Games().filter(
          g => g.season === year
        )
      );

      note(
        panel,
        "Totals include only the fictional " +
        "games in this demonstration."
      );

      container.appendChild(panel);
    });
  }

  function v103Career(container) {

    const panel = section(
      "College Career Progression"
    );

    v103Cards(panel, v103Games());

    const rows = [2025, 2026].map(year => {

      const games = v103Games().filter(
        g => g.season === year
      );

      const s = v103Calculate(games);

      return [
        year,
        games[0].classYear,
        v103Division,
        s.gp,
        s.targets,
        s.receptions,
        s.recYards,
        s.recTD,
        v103Format(s.catchPct),
        v103Format(s.ypr, 2),
        v103Format(s.ypt, 2),
        v103Format(s.yardsPerGame)
      ];
    });

    makeTable(panel, [
      "Season", "Class", "Division",
      "GP", "TGT", "REC", "YDS",
      "TD", "CATCH%", "Y/REC",
      "Y/TGT", "YDS/G"
    ], rows);

    panel.appendChild(
      el("h3", "", "Receiving Yards Per Game")
    );

    const chart = el("div", "spp-chart");

    const maximum = Math.max(
      1, ...rows.map(r => Number(r[11]))
    );

    rows.forEach(row => {

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        Number(row[11]) / maximum * 100 + "%";

      track.appendChild(bar);

      column.append(
        el("div", "spp-chart-value", row[11]),
        track,
        el("div", "spp-chart-label", row[0])
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    note(
      panel,
      "Per-game progression accounts for " +
      "different sample season lengths. " +
      "Class years and eligibility are fictional."
    );

    container.appendChild(panel);

    const milestones = section(
      "Sample Career Milestones"
    );

    const games = v103Games();

    statGrid(milestones, [
      ["100+ Receiving Yard Games",
        games.filter(g => g.recYards >= 100).length],
      ["150+ Receiving Yard Games",
        games.filter(g => g.recYards >= 150).length],
      ["10+ Reception Games",
        games.filter(g => g.receptions >= 10).length],
      ["Multi-Touchdown Games",
        games.filter(g => g.recTD >= 2).length],
      ["Career High Receiving Yards",
        Math.max(...games.map(g => g.recYards))],
      ["Career High Receptions",
        Math.max(...games.map(g => g.receptions))],
      ["Longest Career Reception",
        Math.max(...games.map(g => g.longest))]
    ]);

    container.appendChild(milestones);
  }

  function v103Logs(container) {

    const panel = section(
      "College Receiving Game Logs"
    );

    v103RangeControls(panel);

    v103GameTable(panel, v103Selected());

    container.appendChild(panel);
  }

  function v103Splits(container) {

    const panel = section(
      "Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["stage", "Regular Season / Postseason"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["classYear", "Class Year"]
      ],
      v103Split,
      value => v103Split = value
    );

    panel.appendChild(controls);

    v103RangeControls(panel);

    const groups = new Map();

    v103Selected().forEach(game => {

      const key = game[v103Split];

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    makeTable(panel, [
      "Split", "GP", "TGT", "REC",
      "YDS", "YDS/G", "TD", "CATCH%",
      "Y/REC", "Y/TGT", "1ST DOWNS"
    ], [...groups].map(([name, games]) => {

      const s = v103Calculate(games);

      return [
        name,
        s.gp,
        s.targets,
        s.receptions,
        s.recYards,
        v103Format(s.yardsPerGame),
        s.recTD,
        v103Format(s.catchPct),
        v103Format(s.ypr, 2),
        v103Format(s.ypt, 2),
        s.firstDowns
      ];
    }));

    note(
      panel,
      "Efficiency rates use combined " +
      "receptions, targets and yards."
    );

    container.appendChild(panel);
  }

  function v103DefaultTarget(metric) {

    const te = v103Position === "TE";

    return ({
      targets: te ? 6 : 9,
      receptions: te ? 4 : 6,
      recYards: te ? 50 : 75,
      recTD: 1,
      catchPct: 70,
      ypr: 12,
      ypt: 8,
      longest: te ? 20 : 30,
      firstDowns: te ? 3 : 5
    })[metric] ?? 1;
  }

  function v103MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v103Metrics),
      v103Metric,
      value => {

        v103Metric = value;

        v103Target =
          v103DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v103Trends(container) {

    const panel = section(
      "Performance Trends"
    );

    v103RangeControls(panel);

    v103MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v103Rolling,
      value => v103Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v103Metrics[v103Metric])
    );

    v103Chart(
      panel,
      v103Selected(),
      v103Metric,
      v103Rolling
    );

    container.appendChild(panel);
  }

  function v103HitRates(container) {

    const panel = section(
      "Historical Hit Rates"
    );

    v103MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v103Direction,
      value => v103Direction = value
    );

    const input = el("input");

    input.type = "number";
    input.step = "any";
    input.value = v103Target;

    input.setAttribute(
      "aria-label", "Target"
    );

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.append(
      el("span", "spp-muted", "Target"),
      input
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {
        v103Target = Number(input.value);
      }

      render();
    };

    controls.appendChild(targetControl);

    panel.appendChild(controls);

    const condition = game =>
      v103Direction === "over"
        ? game[v103Metric] >= v103Target
        : game[v103Metric] <= v103Target;

    makeTable(panel, [
      "Sample", "Hits", "Games", "Hit Rate"
    ], [
      ["Last 5", v103Games().slice(0, 5)],
      ["Last 10", v103Games().slice(0, 10)],
      ["Last 20", v103Games().slice(0, 20)],
      ["2026 Season", v103Current()]
    ].map(([name, games]) => {

      const hits = games.filter(
        condition
      ).length;

      return [
        name,
        hits,
        games.length,
        v103Format(
          hits / games.length * 100
        ) + "%"
      ];
    }));

    note(
      panel,
      "Fictional historical hit rates are " +
      "not predictions of future performance."
    );

    container.appendChild(panel);
  }

  function v103Workload(container) {

    const panel = section(
      "Target Volume & Receiving Efficiency"
    );

    v103RangeControls(panel);

    const games = v103Selected();

    const groups = [
      ["Under 5 Targets",
        g => g.targets < 5],
      ["5–7 Targets",
        g => g.targets >= 5 &&
          g.targets < 8],
      ["8–10 Targets",
        g => g.targets >= 8 &&
          g.targets < 11],
      ["11+ Targets",
        g => g.targets >= 11]
    ];

    makeTable(panel, [
      "Target Volume", "GP",
      "REC/G", "YDS/G", "CATCH%",
      "Y/REC", "Y/TGT", "TD"
    ], groups.map(([name, filter]) => {

      const s = v103Calculate(
        games.filter(filter)
      );

      return [
        name,
        s.gp,
        v103Format(s.receptionsPerGame),
        v103Format(s.yardsPerGame),
        v103Format(s.catchPct),
        v103Format(s.ypr, 2),
        v103Format(s.ypt, 2),
        s.recTD
      ];
    }));

    note(
      panel,
      "Workload groups describe sample " +
      "performance, not causal relationships."
    );

    container.appendChild(panel);

    const conversion = section(
      "Target Conversion"
    );

    const s = v103Calculate(games);

    statGrid(conversion, [
      ["Total Targets", s.targets],
      ["Completed Receptions", s.receptions],
      ["Uncompleted Targets",
        s.targets - s.receptions],
      ["Catch Percentage",
        v103Format(s.catchPct) + "%"],
      ["First Downs Per Reception",
        v103Format(
          s.firstDowns / s.receptions * 100
        ) + "%"],
      ["Touchdowns Per Target",
        v103Format(
          s.recTD / s.targets * 100
        ) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin-top:20px;";

    const caught = el("div");

    caught.style.width = s.catchPct + "%";
    caught.style.background = "#38bdf8";

    const incomplete = el("div");

    incomplete.style.width =
      (100 - s.catchPct) + "%";

    incomplete.style.background = "#fb923c";

    track.append(caught, incomplete);

    conversion.appendChild(track);

    note(
      conversion,
      "Blue: receptions • Orange: uncompleted " +
      "targets. Uncompleted targets are not " +
      "necessarily receiver drops."
    );

    container.appendChild(conversion);
  }

  function v103Consistency(container) {

    const panel = section(
      "Performance Consistency"
    );

    const games = v103Selected();

    const values = games.map(
      game => game[v103Metric]
    );

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2
      ? sorted[middle]
      : (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2;

    const condition = game =>
      v103Direction === "over"
        ? game[v103Metric] >= v103Target
        : game[v103Metric] <= v103Target;

    let current = 0;

    for (const game of games) {

      if (!condition(game)) break;

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = condition(game)
        ? streak + 1 : 0;

      longest = Math.max(
        longest, streak
      );
    });

    statGrid(panel, [
      ["Statistic", v103Metrics[v103Metric]],
      ["Games", values.length],
      ["Game Average", v103Format(mean, 2)],
      ["Median", v103Format(median, 2)],
      ["Minimum",
        v103Format(Math.min(...values), 2)],
      ["Maximum",
        v103Format(Math.max(...values), 2)],
      ["Standard Deviation",
        v103Format(deviation, 2)],
      ["Current Hit Streak", current],
      ["Longest Hit Streak", longest]
    ]);

    v103Chart(
      panel, games, v103Metric, 5
    );

    container.appendChild(panel);
  }

  function v103Analytics(container) {

    v103HitRates(container);

    v103Workload(container);

    v103Consistency(container);
  }

  function v103Awards(container) {

    const panel = section(
      "College Awards & Achievements"
    );

    const awards = [
      "Heisman Trophy",
      v103Position === "TE"
        ? "John Mackey Award"
        : "Fred Biletnikoff Award",
      "Maxwell Award",
      "Walter Payton Award — FCS",
      "Conference Player of the Year",
      "All-American Selections",
      "Conference Championships",
      "National Championships",
      "Bowl & Playoff Awards"
    ];

    awards.forEach(name => {

      panel.appendChild(
        el("div", "spp-feature", name)
      );
    });

    note(
      panel,
      "Award tracking framework only. " +
      "Eligibility varies by award. No awards " +
      "are attributed to the current player."
    );

    container.appendChild(panel);
  }

  function v103RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el("h3", "",
        "NCAA WR / TE ANALYTICS — DEMO")
    );

    note(
      banner,
      "All statistics below are fictional. " +
      "They do not represent the real player " +
      "shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Position",
      [
        ["WR", "Wide Receiver"],
        ["TE", "Tight End"]
      ],
      v103Position,
      value => {

        v103Position = value;

        v103Target =
          v103DefaultTarget(v103Metric);
      }
    );

    v82Select(
      controls,
      "NCAA Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v103Division,
      value => v103Division = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v103Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
          (v103Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v103Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v103Tab) {

      case "Overview":
        v103Overview(container);
        break;

      case "Season Stats":
        v103Season(container);
        break;

      case "Career Stats":
        v103Career(container);
        break;

      case "Game Logs":
        v103Logs(container);
        break;

      case "Splits":
        v103Splits(container);
        break;

      case "Trends":
        v103Trends(container);
        break;

      case "Analytics":
        v103Analytics(container);
        break;

      case "Awards":
        v103Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional development " +
      "dataset. No new external data requests."
    );
  }

  const v103PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v103PreviousTabs(container);

    if (
      currentPlayer?.league !== "NCAA Football"
    ) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
        (activeTab === "College WR/TE Lab"
          ? " active" : ""),
      "College WR/TE Lab"
    );

    button.onclick = () => {

      activeTab = "College WR/TE Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v103PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NCAA Football" &&
      activeTab === "College WR/TE Lab"
    ) {

      v103RenderLab(container);

      return;
    }

    v103PreviousFutureTab(container);
  };

  const v103PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v103Tab = "Overview";
      v103Position = "WR";
      v103Division = "FBS";
      v103Range = 10;
      v103Metric = "recYards";
      v103Target = 75;
      v103Direction = "over";
      v103Rolling = 5;
      v103Split = "conference";

      v103PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.4
     NCAA DEFENSIVE ANALYTICS
  ========================================= */

  let v104Tab = "Overview";
  let v104Position = "LB";
  let v104Division = "FBS";
  let v104Range = 10;
  let v104Metric = "tackles";
  let v104Target = 8;
  let v104Direction = "over";
  let v104Rolling = 5;
  let v104Split = "conference";

  const v104Positions = {
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety"
  };

  const v104Metrics = {
    tackles: "Total Tackles",
    solo: "Solo Tackles",
    assisted: "Assisted Tackles",
    sacks: "Sacks",
    tfl: "Tackles for Loss",
    qbHits: "Quarterback Hits",
    interceptions: "Interceptions",
    passesDefended: "Passes Defended",
    forcedFumbles: "Forced Fumbles",
    recoveries: "Fumble Recoveries",
    touchdowns: "Defensive Touchdowns"
  };

  const v104Short = {
    tackles: "TKL",
    solo: "SOLO",
    assisted: "AST",
    sacks: "SACK",
    tfl: "TFL",
    qbHits: "QB HIT",
    interceptions: "INT",
    passesDefended: "PD",
    forcedFumbles: "FF",
    recoveries: "FR",
    touchdowns: "TD"
  };

  const v104Keys = Object.keys(v104Metrics);

  const v104Priority = {
    DL: [
      "sacks", "tfl", "qbHits",
      "tackles", "forcedFumbles"
    ],
    LB: [
      "tackles", "solo", "assisted",
      "tfl", "sacks"
    ],
    CB: [
      "passesDefended", "interceptions",
      "tackles", "solo", "forcedFumbles"
    ],
    S: [
      "tackles", "interceptions",
      "passesDefended", "forcedFumbles",
      "solo"
    ]
  };

  const v104Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  // All generated statistics are fictional.

  function v104BuildGames(position, division) {

    const variation = [
      2,0,3,1,4,-1,2,3,0,1,
      4,2,1,3,-1,0,2,4,1,3
    ];

    return variation.map((change, index) => {

      const base = {
        DL: 3,
        LB: 7,
        CB: 2,
        S: 5
      }[position];

      const tackles =
        base + change +
        (division === "FCS" ? index % 2 : 0);

      const solo = Math.ceil(tackles * 0.65);

      const assisted = tackles - solo;

      const sacks = position === "DL"
        ? [1,0,2,0.5,1.5][index % 5]
        : position === "LB" && index % 3 === 0
          ? 0.5 : 0;

      const tfl = position === "DL"
        ? [2,1,3,0.5,1.5][index % 5]
        : index % 3 === 0 ? 1 : 0;

      const interceptions =
        ["CB", "S"].includes(position) &&
        index % 4 === 0 ? 1 : 0;

      const season = index < 12
        ? 2026 : 2025;

      const week = index < 12
        ? index : index - 12;

      return {

        date: new Date(
          Date.UTC(
            season, 11,
            5 - week * 7, 18
          )
        ).toISOString(),

        season,

        classYear: season === 2026
          ? "Junior" : "Sophomore",

        opponent:
          "Demo Team " + (index % 10 + 1),

        abbreviation:
          "T" + (index % 10 + 1),

        venue: index === 12
          ? "Neutral"
          : index % 2 === 0
            ? "Home" : "Away",

        conference: index % 4 === 0
          ? "Non-Conference"
          : "Conference",

        stage: index === 12
          ? "Postseason"
          : "Regular Season",

        result: index % 5 === 4
          ? "L" : "W",

        tackles,
        solo,
        assisted,
        sacks,
        tfl,

        qbHits: position === "DL"
          ? index % 4
          : position === "LB"
            ? index % 2 : 0,

        interceptions,

        passesDefended: position === "CB"
          ? 1 + index % 3
          : position === "S"
            ? index % 3 : index % 2,

        forcedFumbles:
          index % 7 === 0 ? 1 : 0,

        recoveries:
          index % 9 === 0 ? 1 : 0,

        touchdowns:
          interceptions && index === 0
            ? 1 : 0
      };
    });
  }

  const v104Datasets = {};

  ["FBS", "FCS"].forEach(division => {

    v104Datasets[division] = {};

    Object.keys(v104Positions).forEach(position => {

      v104Datasets[division][position] =
        v104BuildGames(position, division);
    });
  });

  function v104Games() {

    return v104Datasets[
      v104Division
    ][v104Position];
  }

  function v104Selected() {

    return v104Games().slice(
      0, v104Range
    );
  }

  function v104Current() {

    return v104Games().filter(
      g => g.season === 2026
    );
  }

  function v104Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v104Total(games, metric) {

    return games.reduce(
      (sum, game) => sum + game[metric],
      0
    );
  }

  function v104Average(games, metric) {

    return games.length
      ? v104Total(games, metric) / games.length
      : null;
  }

  function v104OrderedKeys() {

    return [...new Set([
      ...v104Priority[v104Position],
      ...v104Keys
    ])];
  }

  function v104Cards(parent, games) {

    statGrid(parent, [

      ["Games Played", games.length],

      ...v104OrderedKeys().map(key => [

        v104Metrics[key],

        v104Total(games, key)
      ]),

      ["Tackles Per Game",
        v104Format(
          v104Average(games, "tackles")
        )],

      ["Sacks Per Game",
        v104Format(
          v104Average(games, "sacks"), 2
        )]
    ]);
  }

  function v104RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v104Range,
      value => v104Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v104DefaultTarget(metric) {

    const tackleTarget = {
      DL: 4,
      LB: 8,
      CB: 3,
      S: 6
    }[v104Position];

    return ({
      tackles: tackleTarget,
      solo: Math.ceil(tackleTarget * 0.65),
      assisted: 2,
      sacks: 1,
      tfl: 1,
      qbHits: 1,
      interceptions: 1,
      passesDefended: 2,
      forcedFumbles: 1,
      recoveries: 1,
      touchdowns: 1
    })[metric] ?? 1;
  }

  function v104MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      v104OrderedKeys().map(key => [
        key, v104Metrics[key]
      ]),
      v104Metric,
      value => {

        v104Metric = value;

        v104Target =
          v104DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v104Chart(
    parent, games, metric, windowSize
  ) {

    const ordered = [...games].reverse();

    if (!ordered.length) return;

    const values = ordered.map(
      g => g[metric]
    );

    const rolling = ordered.map((g, i) => {

      if (i + 1 < windowSize) return null;

      return v104Average(
        ordered.slice(
          i + 1 - windowSize,
          i + 1
        ),
        metric
      );
    });

    const maximum = Math.max(
      1,
      ...values,
      ...rolling.filter(Number.isFinite)
    ) * 1.15;

    const left = 60;
    const bottom = 270;
    const spacing = 810 / ordered.length;

    const y = value =>
      bottom - value / maximum * 230;

    const svg = v82SVG("svg", {

      viewBox: "0 0 900 330",

      width: "100%",

      role: "img",

      "aria-label":
        v104Metrics[metric] + " chart"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(v82SVG("line", {
        x1: left,
        x2: 880,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg,
        50,
        y(value) + 4,
        v104Format(value),
        "end"
      );
    }

    ordered.forEach((game, i) => {

      const x = left + i * spacing;

      const bar = v82SVG("rect", {

        x: x + spacing * 0.15,

        y: y(values[i]),

        width: spacing * 0.7,

        height: bottom - y(values[i]),

        fill: "#38bdf8",

        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =
        game.opponent + " • " +
        v3Date(game.date) + " • " +
        values[i];

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      v82Text(
        svg,
        x + spacing / 2,
        bottom + 20,
        game.abbreviation
      );
    });

    const points = rolling.map(
      (value, i) => value === null
        ? null
        : (
          left + i * spacing + spacing / 2
        ) + "," + y(value)
    ).filter(Boolean);

    if (points.length > 1) {

      svg.appendChild(v82SVG("polyline", {

        points: points.join(" "),

        fill: "none",

        stroke: "#fbbf24",

        "stroke-width": 3
      }));
    }

    const wrap = el(
      "div", "spp-v82-chart"
    );

    wrap.appendChild(svg);

    parent.appendChild(wrap);

    note(
      parent,
      "Blue: individual games • Yellow: " +
      windowSize + "-game rolling average"
    );
  }

  function v104Overview(container) {

    const season = section(
      "2026 Demo Season"
    );

    statGrid(season, [

      ["Position",
        v104Positions[v104Position]],

      ["Subdivision", v104Division],

      ["Sample Class", "Junior"],

      ["Season", "2026"]
    ]);

    v104Cards(season, v104Current());

    container.appendChild(season);

    const recent = section("Recent Form");

    v104RangeControls(recent);

    v104Cards(recent, v104Selected());

    v104Priority[v104Position]
      .slice(0, 3)
      .forEach(metric => {

        recent.appendChild(
          el("h3", "", v104Metrics[metric])
        );

        v104Chart(
          recent,
          v104Selected(),
          metric,
          5
        );
      });

    container.appendChild(recent);
  }

  function v104Season(container) {

    [2026, 2025].forEach(year => {

      const panel = section(
        year + " Sample Season"
      );

      v104Cards(
        panel,
        v104Games().filter(
          g => g.season === year
        )
      );

      note(
        panel,
        "Totals include only fictional " +
        "games in the demonstration."
      );

      container.appendChild(panel);
    });
  }

  function v104Career(container) {

    const panel = section(
      "College Career Progression"
    );

    v104Cards(panel, v104Games());

    const keys = v104OrderedKeys();

    const seasons = [2025, 2026].map(year => {

      const games = v104Games().filter(
        g => g.season === year
      );

      return {
        year,
        games,
        classYear: games[0].classYear
      };
    });

    makeTable(panel, [

      "Season", "Class", "Division", "GP",

      ...keys.map(key => v104Short[key])

    ], seasons.map(item => [

      item.year,

      item.classYear,

      v104Division,

      item.games.length,

      ...keys.map(key =>
        v104Total(item.games, key)
      )
    ]));

    v104MetricControls(panel);

    panel.appendChild(
      el(
        "h3", "",
        v104Metrics[v104Metric] + " Per Game"
      )
    );

    const chart = el("div", "spp-chart");

    const values = seasons.map(item =>
      v104Average(item.games, v104Metric)
    );

    const maximum = Math.max(1, ...values);

    seasons.forEach((item, index) => {

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        values[index] / maximum * 100 + "%";

      track.appendChild(bar);

      column.append(

        el(
          "div",
          "spp-chart-value",
          v104Format(values[index], 2)
        ),

        track,

        el(
          "div",
          "spp-chart-label",
          item.year
        )
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    note(
      panel,
      "Per-game averages account for different " +
      "sample season lengths. Class years and " +
      "eligibility are fictional."
    );

    container.appendChild(panel);

    const milestones = section(
      "Sample Career Milestones"
    );

    const games = v104Games();

    statGrid(milestones, [

      ["10+ Tackle Games",
        games.filter(g => g.tackles >= 10).length],

      ["2+ Sack Games",
        games.filter(g => g.sacks >= 2).length],

      ["Interception Games",
        games.filter(g => g.interceptions >= 1).length],

      ["Forced Fumble Games",
        games.filter(g => g.forcedFumbles >= 1).length],

      ["Career High Tackles",
        Math.max(...games.map(g => g.tackles))],

      ["Career High Sacks",
        Math.max(...games.map(g => g.sacks))]
    ]);

    container.appendChild(milestones);
  }

  function v104Logs(container) {

    const panel = section(
      "College Defensive Game Logs"
    );

    v104RangeControls(panel);

    const keys = v104OrderedKeys();

    makeTable(panel, [

      "Date", "Season", "Opponent",
      "Venue", "Conference", "Stage",
      "Result",

      ...keys.map(key => v104Short[key])

    ], v104Selected().map(game => [

      v3Date(game.date),

      game.season,

      game.opponent,

      game.venue,

      game.conference,

      game.stage,

      game.result,

      ...keys.map(key => game[key])
    ]));

    container.appendChild(panel);
  }

  function v104Splits(container) {

    const panel = section(
      "Defensive Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["stage", "Regular Season / Postseason"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["classYear", "Class Year"]
      ],
      v104Split,
      value => v104Split = value
    );

    panel.appendChild(controls);

    v104RangeControls(panel);

    const groups = new Map();

    v104Selected().forEach(game => {

      const key = game[v104Split];

      if (!groups.has(key)) {

        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    const keys = v104OrderedKeys();

    makeTable(panel, [

      "Split", "GP", "TKL/G",

      ...keys.map(key => v104Short[key])

    ], [...groups].map(([name, games]) => [

      name,

      games.length,

      v104Format(
        v104Average(games, "tackles")
      ),

      ...keys.map(key =>
        v104Total(games, key)
      )
    ]));

    container.appendChild(panel);
  }

  function v104Trends(container) {

    const panel = section(
      "Defensive Performance Trends"
    );

    v104RangeControls(panel);

    v104MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v104Rolling,
      value => v104Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v104Metrics[v104Metric])
    );

    v104Chart(
      panel,
      v104Selected(),
      v104Metric,
      v104Rolling
    );

    container.appendChild(panel);
  }

  function v104Condition(game) {

    return v104Direction === "over"

      ? game[v104Metric] >= v104Target

      : game[v104Metric] <= v104Target;
  }

  function v104HitRates(container) {

    const panel = section(
      "Historical Hit Rates"
    );

    v104MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v104Direction,
      value => v104Direction = value
    );

    const input = el("input");

    input.type = "number";

    input.step = "any";

    input.value = v104Target;

    input.setAttribute("aria-label", "Target");

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.append(

      el("span", "spp-muted", "Target"),

      input
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {

        v104Target = Number(input.value);
      }

      render();
    };

    controls.appendChild(targetControl);

    panel.appendChild(controls);

    makeTable(panel, [

      "Sample", "Hits", "Games", "Hit Rate"

    ], [

      ["Last 5", v104Games().slice(0, 5)],

      ["Last 10", v104Games().slice(0, 10)],

      ["Last 20", v104Games().slice(0, 20)],

      ["2026 Season", v104Current()]

    ].map(([name, games]) => {

      const hits = games.filter(
        v104Condition
      ).length;

      return [

        name,

        hits,

        games.length,

        v104Format(
          hits / games.length * 100
        ) + "%"
      ];
    }));

    note(
      panel,
      "Historical fictional hit rates are " +
      "not predictions of future performance."
    );

    container.appendChild(panel);
  }

  function v104Impact(container) {

    const panel = section(
      "Defensive Impact"
    );

    v104RangeControls(panel);

    const games = v104Selected();

    statGrid(panel, [

      ["Tackles for Loss",
        v104Total(games, "tfl")],

      ["Sacks",
        v104Total(games, "sacks")],

      ["Quarterback Hits",
        v104Total(games, "qbHits")],

      ["Interceptions",
        v104Total(games, "interceptions")],

      ["Passes Defended",
        v104Total(games, "passesDefended")],

      ["Forced Fumbles",
        v104Total(games, "forcedFumbles")],

      ["Fumble Recoveries",
        v104Total(games, "recoveries")],

      ["Defensive Touchdowns",
        v104Total(games, "touchdowns")]
    ]);

    note(
      panel,
      "These categories can overlap. " +
      "They are not added into an artificial " +
      "overall defensive rating."
    );

    container.appendChild(panel);

    const breakdown = section(
      "Tackle Distribution"
    );

    const tackles = v104Total(games, "tackles");

    const solo = v104Total(games, "solo");

    const assisted = v104Total(games, "assisted");

    const soloShare = tackles
      ? solo / tackles * 100 : 0;

    statGrid(breakdown, [

      ["Solo Tackles", solo],

      ["Assisted Tackles", assisted],

      ["Solo Tackle Share",
        v104Format(soloShare) + "%"]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin-top:20px;";

    const soloBar = el("div");

    soloBar.style.width = soloShare + "%";

    soloBar.style.background = "#38bdf8";

    const assistedBar = el("div");

    assistedBar.style.width =
      (100 - soloShare) + "%";

    assistedBar.style.background = "#fb923c";

    track.append(soloBar, assistedBar);

    breakdown.appendChild(track);

    note(
      breakdown,
      "Blue: solo tackles • Orange: assisted tackles"
    );

    container.appendChild(breakdown);
  }

  function v104Consistency(container) {

    const panel = section(
      "Defensive Performance Consistency"
    );

    const games = v104Selected();

    const values = games.map(
      game => game[v104Metric]
    );

    const mean = v104Average(
      games, v104Metric
    );

    const deviation = Math.sqrt(

      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2

      ? sorted[middle]

      : (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2;

    let current = 0;

    for (const game of games) {

      if (!v104Condition(game)) break;

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = v104Condition(game)
        ? streak + 1 : 0;

      longest = Math.max(
        longest, streak
      );
    });

    statGrid(panel, [

      ["Statistic", v104Metrics[v104Metric]],

      ["Games", values.length],

      ["Game Average", v104Format(mean, 2)],

      ["Median", v104Format(median, 2)],

      ["Minimum", Math.min(...values)],

      ["Maximum", Math.max(...values)],

      ["Standard Deviation",
        v104Format(deviation, 2)],

      ["Current Hit Streak", current],

      ["Longest Hit Streak", longest]
    ]);

    v104Chart(
      panel,
      games,
      v104Metric,
      5
    );

    container.appendChild(panel);
  }

  function v104Analytics(container) {

    v104HitRates(container);

    v104Impact(container);

    v104Consistency(container);
  }

  function v104Awards(container) {

    const panel = section(
      "College Awards & Achievements"
    );

    const positionAwards = {

      DL: [
        "Chuck Bednarik Award",
        "Bronko Nagurski Trophy",
        "Ted Hendricks Award",
        "Outland Trophy",
        "Lombardi Award"
      ],

      LB: [
        "Butkus Award",
        "Chuck Bednarik Award",
        "Bronko Nagurski Trophy",
        "Lombardi Award"
      ],

      CB: [
        "Jim Thorpe Award",
        "Chuck Bednarik Award",
        "Bronko Nagurski Trophy"
      ],

      S: [
        "Jim Thorpe Award",
        "Chuck Bednarik Award",
        "Bronko Nagurski Trophy"
      ]
    };

    [

      ...positionAwards[v104Position],

      "Buck Buchanan Award — FCS",

      "Conference Defensive Player of the Year",

      "All-American Selections",

      "Conference Championships",

      "National Championships"

    ].forEach(name => {

      panel.appendChild(
        el("div", "spp-feature", name)
      );
    });

    note(
      panel,
      "Award tracking framework only. " +
      "Eligibility varies by award and position. " +
      "No awards are attributed to the current player."
    );

    container.appendChild(panel);
  }

  function v104RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el("h3", "",
        "NCAA DEFENSIVE ANALYTICS — DEMO")
    );

    note(
      banner,
      "All statistics below are fictional. " +
      "They do not represent the real player " +
      "shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Position",
      Object.entries(v104Positions),
      v104Position,
      value => {

        v104Position = value;

        v104Metric =
          v104Priority[value][0];

        v104Target =
          v104DefaultTarget(v104Metric);
      }
    );

    v82Select(
      controls,
      "NCAA Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v104Division,
      value => v104Division = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v104Tabs.forEach(name => {

      const button = el(

        "button",

        "spp-tab" +
          (v104Tab === name ? " active" : ""),

        name
      );

      button.onclick = () => {

        v104Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v104Tab) {

      case "Overview":
        v104Overview(container);
        break;

      case "Season Stats":
        v104Season(container);
        break;

      case "Career Stats":
        v104Career(container);
        break;

      case "Game Logs":
        v104Logs(container);
        break;

      case "Splits":
        v104Splits(container);
        break;

      case "Trends":
        v104Trends(container);
        break;

      case "Analytics":
        v104Analytics(container);
        break;

      case "Awards":
        v104Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional development " +
      "dataset. No new external data requests."
    );
  }

  const v104PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v104PreviousTabs(container);

    if (
      currentPlayer?.league !== "NCAA Football"
    ) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(

      "button",

      "spp-tab" +
        (activeTab === "College Defense Lab"
          ? " active" : ""),

      "College Defense Lab"
    );

    button.onclick = () => {

      activeTab = "College Defense Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v104PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (

      currentPlayer?.league === "NCAA Football" &&

      activeTab === "College Defense Lab"

    ) {

      v104RenderLab(container);

      return;
    }

    v104PreviousFutureTab(container);
  };

  const v104PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v104Tab = "Overview";
      v104Position = "LB";
      v104Division = "FBS";
      v104Range = 10;
      v104Metric = "tackles";
      v104Target = 8;
      v104Direction = "over";
      v104Rolling = 5;
      v104Split = "conference";

      v104PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.5
     NCAA SPECIAL TEAMS ANALYTICS
  ========================================= */

  let v105Tab = "Overview";
  let v105Position = "K";
  let v105Division = "FBS";
  let v105Range = 10;
  let v105Metric = "fgMade";
  let v105Target = 2;
  let v105Direction = "over";
  let v105Rolling = 5;
  let v105Split = "conference";
  let v105CareerMetric = "fgPct";

  const v105Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v105KMetrics = {
    fgMade: "Field Goals Made",
    fgAttempts: "Field Goal Attempts",
    fgPct: "Field Goal Percentage",
    xpMade: "Extra Points Made",
    xpAttempts: "Extra Point Attempts",
    xpPct: "Extra Point Percentage",
    longest: "Longest Field Goal",
    points: "Kicking Points"
  };

  const v105PMetrics = {
    punts: "Punts",
    yards: "Punting Yards",
    average: "Gross Punt Average",
    netAverage: "Net Punt Average",
    longest: "Longest Punt",
    inside20: "Punts Inside 20",
    inside20Pct: "Inside-20 Percentage",
    touchbacks: "Touchbacks",
    touchbackPct: "Touchback Percentage"
  };

  const v105Short = {
    fgMade: "FGM",
    fgAttempts: "FGA",
    fgPct: "FG%",
    xpMade: "XPM",
    xpAttempts: "XPA",
    xpPct: "XP%",
    longest: "LONG",
    points: "PTS",
    punts: "PUNTS",
    yards: "YDS",
    average: "AVG",
    netAverage: "NET AVG",
    inside20: "IN20",
    inside20Pct: "IN20%",
    touchbacks: "TB",
    touchbackPct: "TB%"
  };

  // Fictional field goal attempts.
  // Each pair represents distance and success.
  // 1 = made, 0 = missed.

  const v105KickSample = [
    [[32,1],[46,1],[51,1]],
    [[27,1],[42,1]],
    [[38,1],[49,0]],
    [[24,1],[35,1],[44,1],[53,1]],
    [[47,0],[31,1]],
    [[29,1],[41,1],[50,0]],
    [[36,1],[45,1]],
    [[22,1],[39,1],[48,1]],
    [[52,0]],
    [[33,1],[43,1]],
    [[28,1],[46,0],[37,1]],
    [[31,1],[49,1],[54,1]],
    [[25,1],[40,1]],
    [[34,1],[48,0]],
    [[29,1],[42,1],[51,1]],
    [[37,0],[26,1]],
    [[35,1],[45,1]],
    [[23,1],[39,1],[47,0]],
    [[32,1],[44,1],[50,1]],
    [[28,1],[41,1]]
  ];

  // Fictional punting data.
  // PUNTS, YARDS, NET YARDS, LONG, IN20, TB

  const v105PuntSample = [
    [5,238,216,59,3,0],
    [4,182,164,53,2,0],
    [6,276,241,57,2,1],
    [3,144,132,55,2,0],
    [7,308,270,54,3,1],
    [5,245,224,61,3,0],
    [4,176,155,51,1,0],
    [6,294,266,63,4,0],
    [5,215,183,49,2,1],
    [4,192,178,56,2,0],
    [6,270,239,58,3,1],
    [3,147,139,57,2,0],
    [5,230,207,56,3,0],
    [4,172,150,50,1,1],
    [6,288,259,62,3,0],
    [7,301,267,55,2,1],
    [3,138,127,52,2,0],
    [5,225,198,54,2,0],
    [4,196,181,60,3,0],
    [6,264,230,53,2,1]
  ];

  function v105Base(index) {

    const season = index < 12
      ? 2026 : 2025;

    const week = index < 12
      ? index : index - 12;

    return {
      date: new Date(
        Date.UTC(
          season, 11,
          5 - week * 7, 18
        )
      ).toISOString(),

      season,

      classYear: season === 2026
        ? "Junior" : "Sophomore",

      opponent:
        "Demo Team " + (index % 10 + 1),

      abbreviation:
        "T" + (index % 10 + 1),

      venue: index === 12
        ? "Neutral"
        : index % 2 === 0
          ? "Home" : "Away",

      conference: index % 4 === 0
        ? "Non-Conference"
        : "Conference",

      stage: index === 12
        ? "Postseason"
        : "Regular Season",

      result: index % 5 === 4
        ? "L" : "W"
    };
  }

  function v105Ratio(a, b, scale = 1) {

    return b ? a / b * scale : null;
  }

  function v105BuildKickers(division) {

    return v105KickSample.map(
      (attempts, index) => {

        const kicks = attempts.map(
          ([distance, made], j) => ({
            distance: distance +
              (division === "FCS"
                ? (index + j) % 3 - 1
                : 0),

            made: Boolean(made)
          })
        );

        const made = kicks.filter(
          kick => kick.made
        );

        const fgMade = made.length;
        const fgAttempts = kicks.length;

        const xpAttempts = 2 + index % 5;

        const xpMade = xpAttempts -
          (index % 9 === 4 ? 1 : 0);

        return {
          ...v105Base(index),

          kicks,

          fgMade,
          fgAttempts,

          fgPct: v105Ratio(
            fgMade, fgAttempts, 100
          ),

          xpMade,
          xpAttempts,

          xpPct: v105Ratio(
            xpMade, xpAttempts, 100
          ),

          longest: made.length
            ? Math.max(
                ...made.map(k => k.distance)
              )
            : null,

          points: fgMade * 3 + xpMade
        };
      }
    );
  }

  function v105BuildPunters(division) {

    return v105PuntSample.map(
      (row, index) => {

        let [
          punts,
          yards,
          netYards,
          longest,
          inside20,
          touchbacks
        ] = row;

        if (division === "FCS") {

          const adjustment =
            (index % 3 - 1) * punts;

          yards += adjustment;
          netYards += adjustment;
          longest += index % 3 - 1;
        }

        return {
          ...v105Base(index),

          punts,
          yards,
          netYards,
          longest,
          inside20,
          touchbacks,

          average: v105Ratio(
            yards, punts
          ),

          netAverage: v105Ratio(
            netYards, punts
          ),

          inside20Pct: v105Ratio(
            inside20, punts, 100
          ),

          touchbackPct: v105Ratio(
            touchbacks, punts, 100
          )
        };
      }
    );
  }

  const v105Datasets = {
    FBS: {
      K: v105BuildKickers("FBS"),
      P: v105BuildPunters("FBS")
    },
    FCS: {
      K: v105BuildKickers("FCS"),
      P: v105BuildPunters("FCS")
    }
  };

  function v105Games() {

    return v105Datasets[
      v105Division
    ][v105Position];
  }

  function v105Metrics() {

    return v105Position === "K"
      ? v105KMetrics : v105PMetrics;
  }

  function v105Name() {

    return v105Position === "K"
      ? "Kicker" : "Punter";
  }

  function v105Selected() {

    return v105Games().slice(
      0, v105Range
    );
  }

  function v105Current() {

    return v105Games().filter(
      game => game.season === 2026
    );
  }

  function v105Total(games, key) {

    return games.reduce(
      (sum, game) => sum + game[key],
      0
    );
  }

  function v105Format(value, decimals = 1) {

    return Number.isFinite(value)
      ? value.toFixed(decimals)
      : "—";
  }

  function v105Display(value, key) {

    if (!Number.isFinite(value)) {
      return "—";
    }

    if (key.endsWith("Pct")) {

      return value.toFixed(1) + "%";
    }

    if ([
      "average",
      "netAverage"
    ].includes(key)) {

      return value.toFixed(2);
    }

    return Number.isInteger(value)
      ? String(value)
      : value.toFixed(2);
  }

  function v105Calculate(games) {

    const s = {
      gp: games.length
    };

    const longest = games
      .map(g => g.longest)
      .filter(Number.isFinite);

    s.longest = longest.length
      ? Math.max(...longest)
      : null;

    if (v105Position === "K") {

      [
        "fgMade",
        "fgAttempts",
        "xpMade",
        "xpAttempts",
        "points"
      ].forEach(key => {

        s[key] = v105Total(games, key);
      });

      s.fgPct = v105Ratio(
        s.fgMade, s.fgAttempts, 100
      );

      s.xpPct = v105Ratio(
        s.xpMade, s.xpAttempts, 100
      );

      s.pointsPerGame = v105Ratio(
        s.points, s.gp
      );

    } else {

      [
        "punts",
        "yards",
        "netYards",
        "inside20",
        "touchbacks"
      ].forEach(key => {

        s[key] = v105Total(games, key);
      });

      s.average = v105Ratio(
        s.yards, s.punts
      );

      s.netAverage = v105Ratio(
        s.netYards, s.punts
      );

      s.inside20Pct = v105Ratio(
        s.inside20, s.punts, 100
      );

      s.touchbackPct = v105Ratio(
        s.touchbacks, s.punts, 100
      );
    }

    return s;
  }

  function v105Cards(parent, games) {

    const s = v105Calculate(games);

    const rows = [
      ["Games Played", s.gp],

      ...Object.entries(
        v105Metrics()
      ).map(([key, label]) => [

        label,

        v105Display(s[key], key)
      ])
    ];

    if (v105Position === "K") {

      rows.push([
        "Kicking Points Per Game",
        v105Format(s.pointsPerGame)
      ]);
    }

    statGrid(parent, rows);
  }

  function v105RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v105Range,
      value => v105Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v105DefaultTarget(metric) {

    return ({
      fgMade: 2,
      fgAttempts: 3,
      fgPct: 80,
      xpMade: 3,
      xpAttempts: 3,
      xpPct: 100,
      longest: v105Position === "K"
        ? 45 : 55,
      points: 8,
      punts: 4,
      yards: 200,
      average: 45,
      netAverage: 40,
      inside20: 2,
      inside20Pct: 40,
      touchbacks: 1,
      touchbackPct: 20
    })[metric] ?? 1;
  }

  function v105MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v105Metrics()),
      v105Metric,
      value => {

        v105Metric = value;

        v105Target =
          v105DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v105MetricValue(games, metric) {

    if (!games.length) return null;

    if (
      metric.endsWith("Pct") ||
      ["average", "netAverage"].includes(metric)
    ) {

      return v105Calculate(games)[metric];
    }

    const values = games
      .map(game => game[metric])
      .filter(Number.isFinite);

    return values.length
      ? values.reduce(
          (sum, value) => sum + value, 0
        ) / values.length
      : null;
  }

  function v105Chart(
    parent, games, metric, windowSize
  ) {

    const ordered = [...games].reverse();

    if (!ordered.length) return;

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map((g, i) => {

      if (i + 1 < windowSize) return null;

      return v105MetricValue(
        ordered.slice(
          i + 1 - windowSize,
          i + 1
        ),
        metric
      );
    });

    const maximum = metric.endsWith("Pct")
      ? 100
      : Math.max(
          1,
          ...values.filter(Number.isFinite),
          ...rolling.filter(Number.isFinite)
        ) * 1.15;

    const left = 60;
    const bottom = 270;
    const spacing = 810 / ordered.length;

    const y = value =>
      bottom - value / maximum * 230;

    const svg = v82SVG("svg", {
      viewBox: "0 0 900 330",
      width: "100%",
      role: "img",
      "aria-label":
        v105Metrics()[metric] + " chart"
    });

    for (let i = 0; i <= 4; i++) {

      const value = maximum * i / 4;

      svg.appendChild(v82SVG("line", {
        x1: left,
        x2: 880,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg, 50, y(value) + 4,
        v105Format(value, 1),
        "end"
      );
    }

    ordered.forEach((game, i) => {

      const x = left + i * spacing;

      if (Number.isFinite(values[i])) {

        const bar = v82SVG("rect", {
          x: x + spacing * 0.15,
          y: y(values[i]),
          width: spacing * 0.7,
          height: bottom - y(values[i]),
          fill: "#38bdf8",
          rx: 3
        });

        const tooltip = v82SVG("title");

        tooltip.textContent =
          game.opponent + " • " +
          v3Date(game.date) + " • " +
          v105Display(values[i], metric);

        bar.appendChild(tooltip);

        svg.appendChild(bar);
      }

      v82Text(
        svg,
        x + spacing / 2,
        bottom + 20,
        game.abbreviation
      );
    });

    // Draw rolling average segments.
    // Missing values are not treated as zero.

    for (let i = 1; i < rolling.length; i++) {

      if (
        !Number.isFinite(rolling[i - 1]) ||
        !Number.isFinite(rolling[i])
      ) continue;

      svg.appendChild(v82SVG("line", {
        x1: left + (i - 0.5) * spacing,
        x2: left + (i + 0.5) * spacing,
        y1: y(rolling[i - 1]),
        y2: y(rolling[i]),
        stroke: "#fbbf24",
        "stroke-width": 3
      }));
    }

    rolling.forEach((value, i) => {

      if (!Number.isFinite(value)) return;

      svg.appendChild(v82SVG("circle", {
        cx: left + (i + 0.5) * spacing,
        cy: y(value),
        r: 3,
        fill: "#fbbf24"
      }));
    });

    const wrap = el(
      "div", "spp-v82-chart"
    );

    wrap.appendChild(svg);
    parent.appendChild(wrap);

    note(
      parent,
      "Blue: individual games • Yellow: " +
      windowSize + "-game rolling average"
    );
  }

  function v105DistanceAnalysis(parent, games) {

    const panel = section(
      "Field Goal Accuracy by Distance"
    );

    const kicks = games.flatMap(
      game => game.kicks
    );

    const groups = [
      ["Under 20", 0, 19],
      ["20–29 Yards", 20, 29],
      ["30–39 Yards", 30, 39],
      ["40–49 Yards", 40, 49],
      ["50+ Yards", 50, Infinity]
    ];

    const rows = groups.map(
      ([label, min, max]) => {

        const attempts = kicks.filter(
          kick => kick.distance >= min &&
            kick.distance <= max
        );

        const made = attempts.filter(
          kick => kick.made
        ).length;

        const percentage = v105Ratio(
          made, attempts.length, 100
        );

        return {
          label,
          made,
          attempts: attempts.length,
          percentage
        };
      }
    );

    makeTable(panel, [
      "Distance",
      "Made",
      "Attempts",
      "Accuracy"
    ], rows.map(row => [
      row.label,
      row.made,
      row.attempts,
      v105Display(row.percentage, "fgPct")
    ]));

    rows.forEach(row => {

      const label = el(
        "div", "spp-muted",
        row.label + " — " +
        row.made + "/" + row.attempts
      );

      label.style.marginTop = "14px";

      const track = el("div");

      track.style.cssText =
        "height:12px;background:#334155;" +
        "border-radius:6px;overflow:hidden;" +
        "margin-top:6px;";

      const bar = el("div");

      bar.style.cssText =
        "height:100%;background:#38bdf8;";

      bar.style.width =
        (row.percentage ?? 0) + "%";

      track.appendChild(bar);

      panel.append(label, track);
    });

    note(
      panel,
      "Distance accuracy is based on fictional " +
      "individual kick attempts. No attempts " +
      "means accuracy is unavailable."
    );

    parent.appendChild(panel);
  }

  function v105PuntPlacement(parent, games) {

    const panel = section(
      "Punt Placement & Efficiency"
    );

    const s = v105Calculate(games);

    const other =
      s.punts - s.inside20 - s.touchbacks;

    statGrid(panel, [
      ["Punts", s.punts],
      ["Inside the 20", s.inside20],
      ["Touchbacks", s.touchbacks],
      ["Other Punts", other],
      ["Inside-20 Rate",
        v105Display(s.inside20Pct, "inside20Pct")],
      ["Touchback Rate",
        v105Display(s.touchbackPct, "touchbackPct")],
      ["Gross Average",
        v105Display(s.average, "average")],
      ["Net Average",
        v105Display(s.netAverage, "netAverage")],
      ["Gross-to-Net Difference",
        v105Format(
          s.average - s.netAverage, 2
        )]
    ]);

    const track = el("div");

    track.style.cssText =
      "display:flex;height:24px;" +
      "border-radius:8px;overflow:hidden;" +
      "margin-top:20px;";

    [
      [s.inside20, "#38bdf8"],
      [s.touchbacks, "#fb923c"],
      [other, "#64748b"]
    ].forEach(([count, color]) => {

      const bar = el("div");

      bar.style.width =
        (v105Ratio(count, s.punts, 100) ?? 0)
        + "%";

      bar.style.background = color;

      track.appendChild(bar);
    });

    panel.appendChild(track);

    note(
      panel,
      "Blue: inside 20 • Orange: touchbacks " +
      "• Grey: other punts"
    );

    note(
      panel,
      "Net punting yards are supplied in the " +
      "fictional sample. The gross-to-net " +
      "difference includes return and " +
      "touchback effects."
    );

    parent.appendChild(panel);
  }

  function v105Overview(container) {

    const season = section(
      "2026 Demo Season"
    );

    statGrid(season, [
      ["Position", v105Name()],
      ["Subdivision", v105Division],
      ["Sample Class", "Junior"],
      ["Season", "2026"]
    ]);

    v105Cards(season, v105Current());

    container.appendChild(season);

    const recent = section("Recent Form");

    v105RangeControls(recent);

    v105Cards(recent, v105Selected());

    const keys = v105Position === "K"
      ? ["fgMade", "fgPct", "points"]
      : ["average", "netAverage", "inside20"];

    keys.forEach(metric => {

      recent.appendChild(
        el("h3", "", v105Metrics()[metric])
      );

      v105Chart(
        recent,
        v105Selected(),
        metric,
        5
      );
    });

    container.appendChild(recent);

    if (v105Position === "K") {

      v105DistanceAnalysis(
        container, v105Selected()
      );

    } else {

      v105PuntPlacement(
        container, v105Selected()
      );
    }
  }

  function v105Season(container) {

    [2026, 2025].forEach(year => {

      const games = v105Games().filter(
        game => game.season === year
      );

      const panel = section(
        year + " Sample Season"
      );

      v105Cards(panel, games);

      note(
        panel,
        "Totals include only the fictional " +
        "games in this demonstration."
      );

      container.appendChild(panel);

      if (v105Position === "K") {

        v105DistanceAnalysis(container, games);

      } else {

        v105PuntPlacement(container, games);
      }
    });
  }

  function v105Career(container) {

    const panel = section(
      "College Career Progression"
    );

    v105Cards(panel, v105Games());

    const keys = Object.keys(
      v105Metrics()
    );

    const seasons = [2025, 2026].map(year => {

      const games = v105Games().filter(
        game => game.season === year
      );

      return {
        year,
        classYear: games[0].classYear,
        games,
        stats: v105Calculate(games)
      };
    });

    makeTable(panel, [
      "Season",
      "Class",
      "Division",
      "GP",
      ...keys.map(key => v105Short[key])
    ], seasons.map(item => [
      item.year,
      item.classYear,
      v105Division,
      item.games.length,
      ...keys.map(key =>
        v105Display(item.stats[key], key)
      )
    ]));

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Career Statistic",
      Object.entries(v105Metrics()),
      v105CareerMetric,
      value => v105CareerMetric = value
    );

    panel.appendChild(controls);

    const rateMetric =
      v105CareerMetric.endsWith("Pct") ||
      ["average", "netAverage", "longest"]
        .includes(v105CareerMetric);

    const values = seasons.map(item => {

      return rateMetric
        ? item.stats[v105CareerMetric]
        : v105MetricValue(
            item.games, v105CareerMetric
          );
    });

    panel.appendChild(
      el("h3", "",
        v105Metrics()[v105CareerMetric] +
        (rateMetric ? "" : " Per Game")
      )
    );

    const chart = el("div", "spp-chart");

    const maximum = Math.max(
      1, ...values.filter(Number.isFinite)
    );

    seasons.forEach((item, i) => {

      const column = el(
        "div", "spp-chart-column"
      );

      const track = el(
        "div", "spp-chart-track"
      );

      const bar = el(
        "div", "spp-chart-bar"
      );

      bar.style.height =
        (values[i] ?? 0) /
        maximum * 100 + "%";

      track.appendChild(bar);

      column.append(
        el(
          "div",
          "spp-chart-value",
          v105Display(
            values[i], v105CareerMetric
          )
        ),
        track,
        el(
          "div",
          "spp-chart-label",
          item.year
        )
      );

      chart.appendChild(column);
    });

    panel.appendChild(chart);

    note(
      panel,
      "Counting statistics use per-game " +
      "averages in the chart. Accuracy uses " +
      "combined attempts. Longest kicks and " +
      "punts use season maximums."
    );

    container.appendChild(panel);

    const milestones = section(
      "Sample Career Milestones"
    );

    const games = v105Games();

    if (v105Position === "K") {

      const kicks = games.flatMap(
        game => game.kicks
      );

      statGrid(milestones, [
        ["50+ Yard Field Goals Made",
          kicks.filter(
            k => k.made && k.distance >= 50
          ).length],
        ["3+ Field Goal Games",
          games.filter(
            g => g.fgMade >= 3
          ).length],
        ["10+ Point Games",
          games.filter(
            g => g.points >= 10
          ).length],
        ["Perfect Field Goal Games",
          games.filter(
            g => g.fgAttempts > 0 &&
              g.fgMade === g.fgAttempts
          ).length],
        ["Longest Career Field Goal",
          v105Calculate(games).longest]
      ]);

    } else {

      statGrid(milestones, [
        ["45+ Gross Average Games",
          games.filter(
            g => g.average >= 45
          ).length],
        ["40+ Net Average Games",
          games.filter(
            g => g.netAverage >= 40
          ).length],
        ["3+ Inside-20 Games",
          games.filter(
            g => g.inside20 >= 3
          ).length],
        ["Games Without Touchbacks",
          games.filter(
            g => g.touchbacks === 0
          ).length],
        ["Longest Career Punt",
          v105Calculate(games).longest]
      ]);
    }

    container.appendChild(milestones);
  }

  function v105Logs(container) {

    const panel = section(
      "College Special Teams Game Logs"
    );

    v105RangeControls(panel);

    const keys = Object.keys(
      v105Metrics()
    );

    makeTable(panel, [
      "Date",
      "Season",
      "Opponent",
      "Venue",
      "Conference",
      "Stage",
      "Result",
      ...keys.map(key => v105Short[key])
    ], v105Selected().map(game => [
      v3Date(game.date),
      game.season,
      game.opponent,
      game.venue,
      game.conference,
      game.stage,
      game.result,
      ...keys.map(key =>
        v105Display(game[key], key)
      )
    ]));

    container.appendChild(panel);

    if (v105Position === "K") {

      const detail = section(
        "Individual Field Goal Attempts"
      );

      makeTable(detail, [
        "Date",
        "Opponent",
        "Distance",
        "Result"
      ], v105Selected().flatMap(game =>

        game.kicks.map(kick => [
          v3Date(game.date),
          game.opponent,
          kick.distance + " yards",
          kick.made ? "Made" : "Missed"
        ])
      ));

      container.appendChild(detail);
    }
  }

  function v105Splits(container) {

    const panel = section(
      "Special Teams Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["stage", "Regular Season / Postseason"],
        ["result", "Wins / Losses"],
        ["opponent", "Opponent"],
        ["season", "Season"],
        ["classYear", "Class Year"]
      ],
      v105Split,
      value => v105Split = value
    );

    panel.appendChild(controls);

    v105RangeControls(panel);

    const groups = new Map();

    v105Selected().forEach(game => {

      const key = game[v105Split];

      if (!groups.has(key)) {
        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    const keys = Object.keys(
      v105Metrics()
    );

    makeTable(panel, [
      "Split",
      "GP",
      ...keys.map(key => v105Short[key])
    ], [...groups].map(([name, games]) => {

      const s = v105Calculate(games);

      return [
        name,
        games.length,
        ...keys.map(key =>
          v105Display(s[key], key)
        )
      ];
    }));

    note(
      panel,
      "Accuracy and efficiency use combined " +
      "attempts, not simple averages of " +
      "individual game percentages."
    );

    container.appendChild(panel);
  }

  function v105Trends(container) {

    const panel = section(
      "Special Teams Performance Trends"
    );

    v105RangeControls(panel);

    v105MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v105Rolling,
      value => v105Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v105Metrics()[v105Metric])
    );

    v105Chart(
      panel,
      v105Selected(),
      v105Metric,
      v105Rolling
    );

    container.appendChild(panel);
  }

  function v105Condition(game) {

    const value = game[v105Metric];

    if (!Number.isFinite(value)) {
      return false;
    }

    return v105Direction === "over"
      ? value >= v105Target
      : value <= v105Target;
  }

  function v105HitRates(container) {

    const panel = section(
      "Historical Hit Rates"
    );

    v105MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v105Direction,
      value => v105Direction = value
    );

    const input = el("input");

    input.type = "number";
    input.step = "any";
    input.value = v105Target;

    input.setAttribute(
      "aria-label", "Target"
    );

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    const targetControl = el(
      "div", "spp-v82-control"
    );

    targetControl.append(
      el("span", "spp-muted", "Target"),
      input
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {
        v105Target = Number(input.value);
      }

      render();
    };

    controls.appendChild(targetControl);

    panel.appendChild(controls);

    makeTable(panel, [
      "Sample",
      "Hits",
      "Valid Games",
      "Unavailable",
      "Hit Rate"
    ], [
      ["Last 5", v105Games().slice(0, 5)],
      ["Last 10", v105Games().slice(0, 10)],
      ["Last 20", v105Games().slice(0, 20)],
      ["2026 Season", v105Current()]
    ].map(([name, games]) => {

      const valid = games.filter(
        game => Number.isFinite(
          game[v105Metric]
        )
      );

      const hits = valid.filter(
        v105Condition
      ).length;

      return [
        name,
        hits,
        valid.length,
        games.length - valid.length,
        v105Display(
          v105Ratio(hits, valid.length, 100),
          "hitPct"
        )
      ];
    }));

    note(
      panel,
      "Unavailable statistics are excluded " +
      "from hit rates. Fictional historical " +
      "hit rates are not future predictions."
    );

    container.appendChild(panel);
  }

  function v105Consistency(container) {

    const panel = section(
      "Special Teams Performance Consistency"
    );

    const games = v105Selected();

    const values = games
      .map(game => game[v105Metric])
      .filter(Number.isFinite);

    if (!values.length) {

      note(panel, "No valid sample statistics.");

      container.appendChild(panel);

      return;
    }

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2
      ? sorted[middle]
      : (
          sorted[middle - 1] +
          sorted[middle]
        ) / 2;

    let current = 0;

    for (const game of games) {

      if (!v105Condition(game)) break;

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = v105Condition(game)
        ? streak + 1 : 0;

      longest = Math.max(longest, streak);
    });

    statGrid(panel, [
      ["Statistic",
        v105Metrics()[v105Metric]],
      ["Valid Games", values.length],
      ["Game Average", v105Format(mean, 2)],
      ["Median", v105Format(median, 2)],
      ["Minimum",
        v105Format(Math.min(...values), 2)],
      ["Maximum",
        v105Format(Math.max(...values), 2)],
      ["Standard Deviation",
        v105Format(deviation, 2)],
      ["Current Hit Streak", current],
      ["Longest Hit Streak", longest]
    ]);

    note(
      panel,
      "Streaks are limited to the selected " +
      "sample. Missing values interrupt streaks."
    );

    v105Chart(
      panel,
      games,
      v105Metric,
      5
    );

    container.appendChild(panel);
  }

  function v105Analytics(container) {

    v105HitRates(container);

    const controls = section(
      "Analytics Game Range"
    );

    v105RangeControls(controls);

    container.appendChild(controls);

    if (v105Position === "K") {

      v105DistanceAnalysis(
        container, v105Selected()
      );

    } else {

      v105PuntPlacement(
        container, v105Selected()
      );
    }

    v105Consistency(container);
  }

  function v105Awards(container) {

    const panel = section(
      "College Awards & Achievements"
    );

    const awards = v105Position === "K"
      ? [
          "Lou Groza Award",
          "Conference Special Teams Player of the Year",
          "All-American Selections",
          "Conference Championships",
          "National Championships"
        ]
      : [
          "Ray Guy Award",
          "Conference Special Teams Player of the Year",
          "All-American Selections",
          "Conference Championships",
          "National Championships"
        ];

    awards.forEach(name => {

      panel.appendChild(
        el("div", "spp-feature", name)
      );
    });

    note(
      panel,
      "Award tracking framework only. " +
      "Eligibility varies by award and subdivision. " +
      "No awards are attributed to the current player."
    );

    container.appendChild(panel);
  }

  function v105RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el(
        "h3", "",
        "NCAA SPECIAL TEAMS — DEMO"
      )
    );

    note(
      banner,
      "All statistics below are fictional. " +
      "They do not represent the real player " +
      "shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Position",
      [
        ["K", "Kicker"],
        ["P", "Punter"]
      ],
      v105Position,
      value => {

        v105Position = value;

        v105Metric = value === "K"
          ? "fgMade" : "netAverage";

        v105CareerMetric = value === "K"
          ? "fgPct" : "netAverage";

        v105Target =
          v105DefaultTarget(v105Metric);
      }
    );

    v82Select(
      controls,
      "NCAA Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v105Division,
      value => v105Division = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v105Tabs.forEach(name => {

      const button = el(
        "button",
        "spp-tab" +
          (v105Tab === name ? " active" : ""),
        name
      );

      button.onclick = () => {

        v105Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v105Tab) {

      case "Overview":
        v105Overview(container);
        break;

      case "Season Stats":
        v105Season(container);
        break;

      case "Career Stats":
        v105Career(container);
        break;

      case "Game Logs":
        v105Logs(container);
        break;

      case "Splits":
        v105Splits(container);
        break;

      case "Trends":
        v105Trends(container);
        break;

      case "Analytics":
        v105Analytics(container);
        break;

      case "Awards":
        v105Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional development " +
      "dataset. No new external data requests."
    );
  }

  const v105PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v105PreviousTabs(container);

    if (
      currentPlayer?.league !== "NCAA Football"
    ) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(
      "button",
      "spp-tab" +
        (activeTab === "College Special Teams Lab"
          ? " active" : ""),
      "College Special Teams Lab"
    );

    button.onclick = () => {

      activeTab = "College Special Teams Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v105PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NCAA Football" &&
      activeTab === "College Special Teams Lab"
    ) {

      v105RenderLab(container);

      return;
    }

    v105PreviousFutureTab(container);
  };

  const v105PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v105Tab = "Overview";
      v105Position = "K";
      v105Division = "FBS";
      v105Range = 10;
      v105Metric = "fgMade";
      v105Target = 2;
      v105Direction = "over";
      v105Rolling = 5;
      v105Split = "conference";
      v105CareerMetric = "fgPct";

      v105PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.6
     NCAA PLAYER COMPARISONS
  ========================================= */

  let v106Position = "QB";
  let v106Tab = "Overview";
  let v106DivisionA = "FBS";
  let v106DivisionB = "FCS";
  let v106Range = 10;
  let v106Metric = "yards";
  let v106Target = 250;
  let v106Direction = "over";
  let v106CareerMode = "age";
  let v106Split = "conference";
  let v106Opponent = "T1";

  const v106Colors = [
    "#38bdf8",
    "#fb923c"
  ];

  const v106Positions = {
    QB: "Quarterback",
    RB: "Running Back",
    WR: "Wide Receiver",
    TE: "Tight End",
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety",
    K: "Kicker",
    P: "Punter"
  };

  const v106Tabs = [
    "Overview",
    "Season Stats",
    "Recent Form",
    "Hit Rates",
    "Career Progression",
    "Splits",
    "Opponent History",
    "Consistency"
  ];

  const v106Definitions = {

    QB: {
      yards: "Passing Yards",
      touchdowns: "Passing Touchdowns",
      interceptions: "Interceptions",
      completions: "Completions",
      attempts: "Passing Attempts",
      completionPct: "Completion Percentage",
      efficiency: "NCAA Passer Efficiency",
      ypa: "Yards Per Attempt",
      rushYards: "Rushing Yards",
      rushTD: "Rushing Touchdowns",
      totalYards: "Total Offensive Yards",
      totalTD: "Total Touchdowns"
    },

    RB: {
      rushYards: "Rushing Yards",
      carries: "Rushing Attempts",
      rushTD: "Rushing Touchdowns",
      ypc: "Yards Per Carry",
      receptions: "Receptions",
      recYards: "Receiving Yards",
      recTD: "Receiving Touchdowns",
      scrimmage: "Scrimmage Yards",
      touches: "Total Touches",
      totalTD: "Total Touchdowns",
      yardsPerTouch: "Yards Per Touch"
    },

    WR: {
      recYards: "Receiving Yards",
      receptions: "Receptions",
      targets: "Targets",
      recTD: "Receiving Touchdowns",
      catchPct: "Catch Percentage",
      ypr: "Yards Per Reception",
      ypt: "Yards Per Target",
      longest: "Longest Reception"
    },

    TE: {
      recYards: "Receiving Yards",
      receptions: "Receptions",
      targets: "Targets",
      recTD: "Receiving Touchdowns",
      catchPct: "Catch Percentage",
      ypr: "Yards Per Reception",
      ypt: "Yards Per Target",
      longest: "Longest Reception"
    },

    DL: {
      sacks: "Sacks",
      tfl: "Tackles for Loss",
      qbHits: "Quarterback Hits",
      tackles: "Total Tackles",
      solo: "Solo Tackles",
      assisted: "Assisted Tackles",
      forcedFumbles: "Forced Fumbles",
      recoveries: "Fumble Recoveries"
    },

    LB: {
      tackles: "Total Tackles",
      solo: "Solo Tackles",
      assisted: "Assisted Tackles",
      sacks: "Sacks",
      tfl: "Tackles for Loss",
      interceptions: "Interceptions",
      passesDefended: "Passes Defended",
      forcedFumbles: "Forced Fumbles"
    },

    CB: {
      passesDefended: "Passes Defended",
      interceptions: "Interceptions",
      tackles: "Total Tackles",
      solo: "Solo Tackles",
      assisted: "Assisted Tackles",
      forcedFumbles: "Forced Fumbles",
      touchdowns: "Defensive Touchdowns"
    },

    S: {
      tackles: "Total Tackles",
      interceptions: "Interceptions",
      passesDefended: "Passes Defended",
      solo: "Solo Tackles",
      assisted: "Assisted Tackles",
      forcedFumbles: "Forced Fumbles",
      touchdowns: "Defensive Touchdowns"
    },

    K: {
      fgMade: "Field Goals Made",
      fgAttempts: "Field Goal Attempts",
      fgPct: "Field Goal Percentage",
      xpMade: "Extra Points Made",
      xpAttempts: "Extra Point Attempts",
      xpPct: "Extra Point Percentage",
      longest: "Longest Field Goal",
      points: "Kicking Points"
    },

    P: {
      netAverage: "Net Punt Average",
      average: "Gross Punt Average",
      punts: "Punts",
      yards: "Punting Yards",
      inside20: "Punts Inside 20",
      inside20Pct: "Inside-20 Percentage",
      touchbacks: "Touchbacks",
      touchbackPct: "Touchback Percentage",
      longest: "Longest Punt"
    }
  };

  // Fictional comparison identities.
  // These are not actual player records.

  const v106Identities = [
    {
      name: "Demo Player A",
      birthDate: "2005-03-14",
      height: "6' 2\"",
      weight: 210,
      firstSeason: 2024
    },
    {
      name: "Demo Player B",
      birthDate: "2004-08-22",
      height: "6' 1\"",
      weight: 205,
      firstSeason: 2023
    }
  ];

  function v106Age(birthDate, referenceDate) {

    if (!birthDate) return null;

    const birth = new Date(
      birthDate + "T00:00:00Z"
    );

    const reference = referenceDate
      ? new Date(referenceDate)
      : new Date();

    if (
      !Number.isFinite(birth.getTime()) ||
      !Number.isFinite(reference.getTime()) ||
      reference < birth
    ) return null;

    let age =
      reference.getUTCFullYear() -
      birth.getUTCFullYear();

    const month =
      reference.getUTCMonth() -
      birth.getUTCMonth();

    if (
      month < 0 ||
      (
        month === 0 &&
        reference.getUTCDate() <
        birth.getUTCDate()
      )
    ) {
      age--;
    }

    return age;
  }

  function v106BirthDate(value) {

    if (!value) return "Unavailable";

    const date = new Date(
      value + "T00:00:00Z"
    );

    if (!Number.isFinite(date.getTime())) {
      return "Unavailable";
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
      }
    );
  }

  function v106Class(year, player) {

    const number =
      year - player.firstSeason;

    return [
      "Freshman",
      "Sophomore",
      "Junior",
      "Senior"
    ][number] || "Other";
  }

  function v106Ratio(a, b, scale = 1) {

    return b ? a / b * scale : null;
  }

  function v106Total(games, key) {

    const values = games.map(
      game => game[key]
    );

    if (
      !values.length ||
      !values.every(Number.isFinite)
    ) return null;

    return values.reduce(
      (sum, value) => sum + value, 0
    );
  }

  function v106Metrics() {

    return v106Definitions[v106Position];
  }

  function v106Format(value, key) {

    if (!Number.isFinite(value)) {
      return "—";
    }

    if (key.endsWith("Pct")) {

      return value.toFixed(1) + "%";
    }

    return Number.isInteger(value)
      ? value.toLocaleString()
      : value.toFixed(2);
  }

  function v106DefaultTarget(metric) {

    return ({
      yards: v106Position === "P" ? 200 : 250,
      touchdowns: 2,
      interceptions: 1,
      completions: 20,
      attempts: 30,
      completionPct: 65,
      efficiency: 150,
      ypa: 8,
      rushYards: 75,
      rushTD: 1,
      totalYards: 275,
      totalTD: 2,
      carries: 15,
      ypc: 5,
      receptions: 5,
      recYards: v106Position === "TE" ? 50 : 75,
      recTD: 1,
      scrimmage: 100,
      touches: 20,
      yardsPerTouch: 6,
      targets: 8,
      catchPct: 70,
      ypr: 12,
      ypt: 8,
      longest: v106Position === "P"
        ? 55 : v106Position === "K" ? 45 : 25,
      tackles: 6,
      solo: 4,
      assisted: 3,
      sacks: 1,
      tfl: 1,
      qbHits: 2,
      passesDefended: 1,
      forcedFumbles: 1,
      recoveries: 1,
      fgMade: 2,
      fgAttempts: 3,
      fgPct: 80,
      xpMade: 3,
      xpAttempts: 4,
      xpPct: 100,
      points: 8,
      punts: 4,
      average: 45,
      netAverage: 40,
      inside20: 2,
      inside20Pct: 40,
      touchbacks: 1,
      touchbackPct: 20
    })[metric] ?? 1;
  }

  // Deterministic fictional data.
  // No external API calls are made.

  function v106BuildGames(playerIndex, division) {

    const identity =
      v106Identities[playerIndex];

    const games = [];

    for (
      let season = 2026;
      season >= identity.firstSeason;
      season--
    ) {

      const experience =
        season - identity.firstSeason;

      for (let week = 0; week < 12; week++) {

        const seed =
          week * 17 +
          season * 3 +
          playerIndex * 11 +
          (division === "FCS" ? 7 : 0);

        const n = (max, offset = 0) =>
          (seed + offset * 13) % max;

        const date = new Date(
          Date.UTC(
            season, 11,
            5 - week * 7, 18
          )
        ).toISOString();

        const game = {

          date,

          season,

          age: v106Age(
            identity.birthDate,
            date
          ),

          classYear: v106Class(
            season, identity
          ),

          division,

          opponent:
            "Demo Team " + (week % 10 + 1),

          abbreviation:
            "T" + (week % 10 + 1),

          conference: week % 4 === 0
            ? "Non-Conference"
            : "Conference",

          venue: week === 11
            ? "Neutral"
            : week % 2 === 0
              ? "Home" : "Away",

          stage: "Regular Season",

          result: n(5) === 0
            ? "L" : "W"
        };

        if (v106Position === "QB") {

          const attempts = 25 + n(19);

          const completions = Math.min(
            attempts,
            Math.round(
              attempts *
              (0.55 + n(23, 1) / 100)
            )
          );

          const yards =
            completions * (8 + n(7, 2)) +
            experience * 8;

          const touchdowns = n(5, 3);

          const interceptions = n(3, 4);

          const rushYards = n(65, 5);

          const rushTD = n(3, 6) === 0
            ? 1 : 0;

          Object.assign(game, {

            attempts,
            completions,
            yards,
            touchdowns,
            interceptions,
            rushYards,
            rushTD,

            completionPct:
              completions / attempts * 100,

            efficiency: (
              8.4 * yards +
              330 * touchdowns +
              100 * completions -
              200 * interceptions
            ) / attempts,

            ypa: yards / attempts,

            totalYards: yards + rushYards,

            totalTD: touchdowns + rushTD
          });

        } else if (v106Position === "RB") {

          const carries = 10 + n(16);

          const rushYards = Math.round(
            carries * (3 + n(40, 1) / 10)
          );

          const receptions = n(7, 2);

          const recYards =
            receptions * (5 + n(9, 3));

          const rushTD = n(3, 4);

          const recTD =
            receptions && n(5, 5) === 0
              ? 1 : 0;

          const touches = carries + receptions;

          const scrimmage =
            rushYards + recYards;

          Object.assign(game, {

            carries,
            rushYards,
            receptions,
            recYards,
            rushTD,
            recTD,
            touches,
            scrimmage,

            totalTD: rushTD + recTD,

            ypc: rushYards / carries,

            yardsPerTouch:
              scrimmage / touches
          });

        } else if (
          ["WR", "TE"].includes(v106Position)
        ) {

          const targets =
            (v106Position === "WR" ? 5 : 3) +
            n(8);

          const receptions = Math.round(
            targets *
            (0.5 + n(40, 1) / 100)
          );

          const recYards =
            receptions *
            (7 + n(12, 2));

          const recTD =
            receptions ? n(3, 3) : 0;

          Object.assign(game, {

            targets,
            receptions,
            recYards,
            recTD,

            catchPct:
              v106Ratio(receptions, targets, 100),

            ypr:
              v106Ratio(recYards, receptions),

            ypt:
              v106Ratio(recYards, targets),

            longest: receptions
              ? Math.min(recYards, 12 + n(40, 4))
              : null
          });

        } else if (
          ["DL", "LB", "CB", "S"]
            .includes(v106Position)
        ) {

          const base = {
            DL: 2,
            LB: 5,
            CB: 1,
            S: 3
          }[v106Position];

          const tackles = base + n(7);

          const solo =
            Math.ceil(tackles * 0.65);

          const sacks = v106Position === "DL"
            ? n(5, 1) / 2
            : v106Position === "LB"
              ? n(3, 1) / 2 : 0;

          const interceptions =
            v106Position === "DL"
              ? 0
              : n(5, 2) === 0 ? 1 : 0;

          Object.assign(game, {

            tackles,
            solo,
            assisted: tackles - solo,
            sacks,

            tfl: Math.min(
              tackles,
              Math.max(sacks, n(3, 3))
            ),

            qbHits: v106Position === "DL"
              ? n(5, 4) : n(2, 4),

            interceptions,

            passesDefended:
              interceptions +
              (
                ["CB", "S"].includes(v106Position)
                  ? n(3, 5) : n(2, 5)
              ),

            forcedFumbles:
              n(7, 6) === 0 ? 1 : 0,

            recoveries:
              n(9, 7) === 0 ? 1 : 0,

            touchdowns:
              interceptions && n(3, 8) === 0
                ? 1 : 0
          });

        } else if (v106Position === "K") {

          const fgAttempts = 1 + n(4);

          const fgMade =
            fgAttempts -
            (n(5, 1) === 0 ? 1 : 0);

          const xpAttempts = 2 + n(5, 2);

          const xpMade =
            xpAttempts -
            (n(9, 3) === 0 ? 1 : 0);

          Object.assign(game, {

            fgMade,
            fgAttempts,
            xpMade,
            xpAttempts,

            fgPct:
              fgMade / fgAttempts * 100,

            xpPct:
              xpMade / xpAttempts * 100,

            longest:
              fgMade ? 28 + n(27, 4) : null,

            points: fgMade * 3 + xpMade
          });

        } else {

          const punts = 3 + n(5);

          const yards =
            punts * (40 + n(12, 1));

          const touchbacks =
            n(4, 2) === 0 ? 1 : 0;

          const inside20 = Math.min(
            punts - touchbacks,
            1 + n(3, 3)
          );

          const netYards =
            yards -
            touchbacks * 20 -
            punts * (2 + n(3, 4));

          Object.assign(game, {

            punts,
            yards,
            netYards,
            touchbacks,
            inside20,

            average: yards / punts,

            netAverage: netYards / punts,

            inside20Pct:
              inside20 / punts * 100,

            touchbackPct:
              touchbacks / punts * 100,

            longest:
              Math.ceil(yards / punts) +
              5 + n(10, 5)
          });
        }

        games.push(game);
      }
    }

    return games.sort(
      (a, b) => b.date.localeCompare(a.date)
    );
  }

  function v106Players() {

    return v106Identities.map(
      (identity, index) => {

        const division = index === 0
          ? v106DivisionA
          : v106DivisionB;

        return {
          ...identity,
          division,
          games: v106BuildGames(
            index, division
          )
        };
      }
    );
  }

  function v106SeasonGames(player) {

    return player.games.filter(
      game => game.season === 2026
    );
  }

  function v106Selected(player) {

    return player.games.slice(
      0, v106Range
    );
  }

  // Weighted statistics use combined
  // numerators and denominators.

  function v106Aggregate(
    games, metric, perGame = false
  ) {

    if (!games.length) return null;

    const total = key =>
      v106Total(games, key);

    const ratios = {
      completionPct: ["completions", "attempts", 100],
      ypa: ["yards", "attempts", 1],
      ypc: ["rushYards", "carries", 1],
      yardsPerTouch: ["scrimmage", "touches", 1],
      catchPct: ["receptions", "targets", 100],
      ypr: ["recYards", "receptions", 1],
      ypt: ["recYards", "targets", 1],
      fgPct: ["fgMade", "fgAttempts", 100],
      xpPct: ["xpMade", "xpAttempts", 100],
      average: ["yards", "punts", 1],
      netAverage: ["netYards", "punts", 1],
      inside20Pct: ["inside20", "punts", 100],
      touchbackPct: ["touchbacks", "punts", 100]
    };

    if (ratios[metric]) {

      const [a, b, scale] = ratios[metric];

      const numerator = total(a);
      const denominator = total(b);

      if (
        numerator === null ||
        denominator === null
      ) return null;

      return v106Ratio(
        numerator, denominator, scale
      );
    }

    if (metric === "efficiency") {

      const attempts = total("attempts");

      if (!attempts) return null;

      return (
        8.4 * total("yards") +
        330 * total("touchdowns") +
        100 * total("completions") -
        200 * total("interceptions")
      ) / attempts;
    }

    if (metric === "longest") {

      const values = games.map(
        game => game.longest
      ).filter(Number.isFinite);

      return values.length
        ? Math.max(...values) : null;
    }

    const value = total(metric);

    if (value === null) return null;

    return perGame
      ? value / games.length
      : value;
  }

  function v106IsRate(metric) {

    return metric.endsWith("Pct") ||
      [
        "efficiency",
        "ypa",
        "ypc",
        "ypr",
        "ypt",
        "yardsPerTouch",
        "average",
        "netAverage",
        "longest"
      ].includes(metric);
  }

  function v106PlayerCards(parent, players) {

    const grid = el("div");

    grid.style.cssText =
      "display:grid;" +
      "grid-template-columns:repeat(2,minmax(0,1fr));" +
      "gap:12px;margin:15px 0;";

    players.forEach((player, index) => {

      const card = el("div");

      card.style.cssText =
        "background:#182235;" +
        "border:1px solid " +
        v106Colors[index] + ";" +
        "border-radius:12px;padding:16px;";

      const avatar = el(
        "div", "", v106Position
      );

      avatar.style.cssText =
        "width:64px;height:64px;" +
        "display:grid;place-items:center;" +
        "border-radius:50%;" +
        "background:#0f172a;" +
        "font-size:22px;font-weight:bold;" +
        "color:" + v106Colors[index] + ";";

      card.appendChild(avatar);

      const name = el(
        "h3", "", player.name
      );

      name.style.color =
        v106Colors[index];

      card.appendChild(name);

      note(
        card,
        v106Positions[v106Position] +
        " • Division I " + player.division
      );

      statGrid(card, [

        ["Age",
          v106Age(player.birthDate) ?? "—"],

        ["Date of Birth",
          v106BirthDate(player.birthDate)],

        ["2026 Class",
          v106Class(2026, player)],

        ["First College Season",
          player.firstSeason]
      ]);

      grid.appendChild(card);
    });

    parent.appendChild(grid);
  }

  function v106RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"]
      ],
      v106Range,
      value => v106Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v106MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v106Metrics()),
      v106Metric,
      value => {

        v106Metric = value;

        v106Target =
          v106DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v106ComparisonTable(
    parent, players, groups, perGame
  ) {

    const rows = [

      ["Games Played",
        groups[0].length,
        groups[1].length],

      ...Object.entries(v106Metrics()).map(
        ([metric, label]) => [

          label + (
            perGame && !v106IsRate(metric)
              ? " / Game" : ""
          ),

          ...groups.map(games =>
            v106Format(
              v106Aggregate(
                games, metric, perGame
              ),
              metric
            )
          )
        ]
      )
    ];

    makeTable(parent, [
      "Statistic",
      players[0].name,
      players[1].name
    ], rows);
  }

  function v106Bars(parent, groups, perGame) {

    Object.entries(v106Metrics()).forEach(
      ([metric, label]) => {

        const values = groups.map(games =>
          v106Aggregate(
            games, metric, perGame
          )
        );

        const maximum = Math.max(
          1,
          ...values.filter(Number.isFinite)
            .map(Math.abs)
        );

        const row = el("div");

        row.style.margin = "18px 0";

        const heading = el(
          "div", "",
          label + (
            perGame && !v106IsRate(metric)
              ? " / Game" : ""
          )
        );

        heading.style.textAlign = "center";

        row.appendChild(heading);

        const labels = el("div");

        labels.style.cssText =
          "display:flex;" +
          "justify-content:space-between;" +
          "margin:8px 0;";

        values.forEach((value, index) => {

          const text = el(
            "strong", "",
            v106Format(value, metric)
          );

          text.style.color =
            v106Colors[index];

          labels.appendChild(text);
        });

        row.appendChild(labels);

        const track = el("div");

        track.style.cssText =
          "display:flex;gap:4px;height:12px;";

        values.forEach((value, index) => {

          const half = el("div");

          half.style.cssText =
            "flex:1;background:#334155;" +
            "display:flex;border-radius:4px;" +
            "overflow:hidden;" +
            "justify-content:" +
            (index === 0
              ? "flex-end" : "flex-start");

          const bar = el("div");

          bar.style.background =
            v106Colors[index];

          bar.style.width =
            (
              Number.isFinite(value)
                ? Math.abs(value) / maximum * 100
                : 0
            ) + "%";

          half.appendChild(bar);

          track.appendChild(half);
        });

        row.appendChild(track);

        parent.appendChild(row);
      }
    );

    note(
      parent,
      "Bar lengths represent statistical " +
      "magnitude, not player quality. " +
      "Higher is not always better."
    );
  }

  function v106Overview(container, players) {

    const panel = section(
      "2026 Season Comparison"
    );

    const groups = players.map(
      v106SeasonGames
    );

    v106ComparisonTable(
      panel, players, groups, false
    );

    container.appendChild(panel);

    const recent = section(
      "Recent Performance Comparison"
    );

    v106RangeControls(recent);

    v106Bars(
      recent,
      players.map(v106Selected),
      true
    );

    container.appendChild(recent);
  }

  function v106Season(container, players) {

    const panel = section(
      "Season Statistics"
    );

    v106ComparisonTable(
      panel,
      players,
      players.map(v106SeasonGames),
      false
    );

    container.appendChild(panel);

    const rates = section(
      "Per-Game & Efficiency Comparison"
    );

    v106Bars(
      rates,
      players.map(v106SeasonGames),
      true
    );

    container.appendChild(rates);
  }

  function v106LineChart(
    parent, series, labels, metric
  ) {

    const allValues = series.flatMap(
      item => item.values
    ).filter(Number.isFinite);

    if (!allValues.length) {

      note(parent, "No comparable data.");

      return;
    }

    const minimum = Math.min(
      0, ...allValues
    );

    const maximum = Math.max(
      1, ...allValues
    ) * 1.1;

    const left = 65;
    const bottom = 270;
    const width = 790;

    const x = index =>
      labels.length > 1
        ? left + index * width /
          (labels.length - 1)
        : left + width / 2;

    const y = value =>
      bottom -
      (value - minimum) /
      (maximum - minimum) * 230;

    const svg = v82SVG("svg", {

      viewBox: "0 0 900 330",

      width: "100%",

      role: "img",

      "aria-label":
        v106Metrics()[metric] + " comparison"
    });

    for (let i = 0; i <= 4; i++) {

      const value =
        minimum +
        (maximum - minimum) * i / 4;

      svg.appendChild(v82SVG("line", {

        x1: left,
        x2: 870,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg,
        55,
        y(value) + 4,
        value.toFixed(1),
        "end"
      );
    }

    labels.forEach((label, index) => {

      v82Text(
        svg,
        x(index),
        bottom + 22,
        String(label)
      );
    });

    series.forEach((item, index) => {

      const color = v106Colors[index];

      for (
        let i = 1;
        i < item.values.length;
        i++
      ) {

        const previous = item.values[i - 1];
        const current = item.values[i];

        if (
          !Number.isFinite(previous) ||
          !Number.isFinite(current)
        ) continue;

        svg.appendChild(v82SVG("line", {

          x1: x(i - 1),
          x2: x(i),
          y1: y(previous),
          y2: y(current),
          stroke: color,
          "stroke-width": 3
        }));
      }

      item.values.forEach((value, i) => {

        if (!Number.isFinite(value)) return;

        const point = v82SVG("circle", {

          cx: x(i),
          cy: y(value),
          r: 5,
          fill: color
        });

        const tooltip = v82SVG("title");

        tooltip.textContent =
          item.name + " • " +
          labels[i] + " • " +
          v106Format(value, metric);

        point.appendChild(tooltip);

        svg.appendChild(point);
      });
    });

    const wrap = el(
      "div", "spp-v82-chart"
    );

    wrap.appendChild(svg);

    parent.appendChild(wrap);

    const legend = el("div");

    legend.style.cssText =
      "display:flex;gap:20px;flex-wrap:wrap;";

    series.forEach((item, index) => {

      const label = el(
        "span", "", "● " + item.name
      );

      label.style.color =
        v106Colors[index];

      legend.appendChild(label);
    });

    parent.appendChild(legend);
  }

  function v106Recent(container, players) {

    const panel = section(
      "Recent Form Comparison"
    );

    v106RangeControls(panel);
    v106MetricControls(panel);

    const groups = players.map(
      v106Selected
    );

    v106ComparisonTable(
      panel, players, groups, true
    );

    panel.appendChild(
      el("h3", "", v106Metrics()[v106Metric])
    );

    v106LineChart(
      panel,

      players.map((player, index) => ({

        name: player.name,

        values: [...groups[index]]
          .reverse()
          .map(game => game[v106Metric])
      })),

      Array.from(
        { length: v106Range },
        (_, i) => "G" + (i + 1)
      ),

      v106Metric
    );

    note(
      panel,
      "Games are aligned by recency, " +
      "not by calendar date or opponent."
    );

    container.appendChild(panel);
  }

  function v106Condition(value) {

    if (!Number.isFinite(value)) {
      return false;
    }

    return v106Direction === "over"
      ? value >= v106Target
      : value <= v106Target;
  }

  function v106HitSummary(games) {

    const valid = games.filter(
      game => Number.isFinite(
        game[v106Metric]
      )
    );

    const hits = valid.filter(
      game => v106Condition(
        game[v106Metric]
      )
    ).length;

    return {
      hits,
      games: valid.length,
      percentage: v106Ratio(
        hits, valid.length, 100
      )
    };
  }

  function v106ThresholdControls(parent) {

    v106MetricControls(parent);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Threshold Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v106Direction,
      value => v106Direction = value
    );

    const input = el("input");

    input.type = "number";
    input.step = "any";
    input.value = v106Target;

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    input.setAttribute(
      "aria-label", "Statistical target"
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {

        v106Target = Number(input.value);
      }

      render();
    };

    const target = el(
      "div", "spp-v82-control"
    );

    target.append(
      el("span", "spp-muted", "Target"),
      input
    );

    controls.appendChild(target);

    parent.appendChild(controls);
  }

  function v106HitRates(container, players) {

    const panel = section(
      "Historical Hit Rate Comparison"
    );

    v106ThresholdControls(panel);

    const ranges = [

      ["Last 5", p => p.games.slice(0, 5)],

      ["Last 10", p => p.games.slice(0, 10)],

      ["Last 20", p => p.games.slice(0, 20)],

      ["2026 Season", v106SeasonGames],

      ["College Career", p => p.games]
    ];

    makeTable(panel, [

      "Sample",
      players[0].name,
      players[1].name

    ], ranges.map(([label, selectGames]) => [

      label,

      ...players.map(player => {

        const s = v106HitSummary(
          selectGames(player)
        );

        return s.games
          ? s.percentage.toFixed(1) +
            "% (" + s.hits +
            "/" + s.games + ")"
          : "—";
      })
    ]));

    ranges.forEach(([label, selectGames]) => {

      panel.appendChild(
        el("h3", "", label)
      );

      players.forEach((player, index) => {

        const s = v106HitSummary(
          selectGames(player)
        );

        const heading = el(
          "div", "spp-muted",
          player.name + " — " +
          (
            s.percentage === null
              ? "Unavailable"
              : s.percentage.toFixed(1) + "%"
          )
        );

        heading.style.margin = "8px 0";

        const track = el("div");

        track.style.cssText =
          "height:12px;background:#334155;" +
          "border-radius:6px;overflow:hidden;";

        const bar = el("div");

        bar.style.cssText =
          "height:100%;background:" +
          v106Colors[index] + ";";

        bar.style.width =
          (s.percentage ?? 0) + "%";

        track.appendChild(bar);

        panel.append(heading, track);
      });
    });

    note(
      panel,
      "Fictional historical results only. " +
      "Missing statistics are excluded. " +
      "These rates are not predictions."
    );

    container.appendChild(panel);
  }

  function v106CareerGroups(player) {

    const groups = new Map();

    player.games.forEach(game => {

      let key;

      if (v106CareerMode === "age") {

        key = game.age;

      } else if (v106CareerMode === "class") {

        key = game.classYear;

      } else {

        key = game.season;
      }

      if (key === null) return;

      if (!groups.has(key)) {

        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    return groups;
  }

  function v106Career(container, players) {

    const panel = section(
      "College Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Compare By",
      [
        ["season", "Season"],
        ["age", "Age"],
        ["class", "Class Year"]
      ],
      v106CareerMode,
      value => v106CareerMode = value
    );

    panel.appendChild(controls);

    v106MetricControls(panel);

    const groups = players.map(
      v106CareerGroups
    );

    const classOrder = [
      "Freshman",
      "Sophomore",
      "Junior",
      "Senior",
      "Other"
    ];

    const keys = [...new Set(
      groups.flatMap(
        group => [...group.keys()]
      )
    )].sort((a, b) => {

      return v106CareerMode === "class"

        ? classOrder.indexOf(a) -
          classOrder.indexOf(b)

        : Number(a) - Number(b);
    });

    const labels = keys.map(key =>

      v106CareerMode === "age"
        ? "Age " + key
        : String(key)
    );

    const series = players.map(
      (player, index) => ({

        name: player.name,

        values: keys.map(key =>
          v106Aggregate(
            groups[index].get(key) || [],
            v106Metric,
            true
          )
        )
      })
    );

    panel.appendChild(
      el("h3", "",
        v106Metrics()[v106Metric] +
        (
          v106IsRate(v106Metric)
            ? "" : " Per Game"
        )
      )
    );

    v106LineChart(
      panel,
      series,
      labels,
      v106Metric
    );

    makeTable(panel, [

      v106CareerMode === "age"
        ? "Age"
        : v106CareerMode === "class"
          ? "Class" : "Season",

      "A Games",
      players[0].name,
      "B Games",
      players[1].name

    ], keys.map((key, index) => [

      labels[index],

      groups[0].get(key)?.length || 0,

      v106Format(
        series[0].values[index],
        v106Metric
      ),

      groups[1].get(key)?.length || 0,

      v106Format(
        series[1].values[index],
        v106Metric
      )
    ]));

    note(
      panel,
      "Age is calculated on each game's date, " +
      "not the player's current age. " +
      "Counting statistics use per-game averages. " +
      "Efficiency statistics use combined attempts. " +
      "Missing age or season groups are not zero."
    );

    note(
      panel,
      "Class year is fictional and does not " +
      "establish actual NCAA eligibility."
    );

    container.appendChild(panel);
  }

  function v106Splits(container, players) {

    const panel = section(
      "Performance Split Comparison"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["result", "Wins / Losses"],
        ["season", "Season"],
        ["classYear", "Class Year"],
        ["age", "Age at Game"]
      ],
      v106Split,
      value => v106Split = value
    );

    panel.appendChild(controls);

    v106RangeControls(panel);
    v106MetricControls(panel);

    const samples = players.map(
      v106Selected
    );

    const keys = [...new Set(
      samples.flatMap(
        games => games.map(
          game => game[v106Split]
        )
      )
    )];

    makeTable(panel, [

      "Split",
      "A Games",
      players[0].name,
      "B Games",
      players[1].name

    ], keys.map(key => {

      const groups = samples.map(
        games => games.filter(
          game => game[v106Split] === key
        )
      );

      return [

        String(key),

        groups[0].length,

        v106Format(
          v106Aggregate(
            groups[0], v106Metric, true
          ),
          v106Metric
        ),

        groups[1].length,

        v106Format(
          v106Aggregate(
            groups[1], v106Metric, true
          ),
          v106Metric
        )
      ];
    }));

    note(
      panel,
      "Conference comparisons distinguish " +
      "conference and non-conference games. " +
      "They do not adjust for opponent strength."
    );

    container.appendChild(panel);
  }

  function v106OpponentHistory(
    container, players
  ) {

    const panel = section(
      "Common Opponent Comparison"
    );

    const opponents = [...new Set(
      players[0].games.map(
        game => game.abbreviation
      )
    )].filter(opponent =>

      players[1].games.some(
        game => game.abbreviation === opponent
      )
    );

    if (!opponents.length) {

      note(panel, "No common opponents.");

      container.appendChild(panel);

      return;
    }

    if (!opponents.includes(v106Opponent)) {

      v106Opponent = opponents[0];
    }

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Common Opponent",
      opponents.map(key => [

        key,

        "Demo Team " + key.slice(1)
      ]),
      v106Opponent,
      value => v106Opponent = value
    );

    panel.appendChild(controls);

    const groups = players.map(player =>

      player.games.filter(
        game =>
          game.abbreviation === v106Opponent
      )
    );

    v106ComparisonTable(
      panel, players, groups, true
    );

    v106Bars(
      panel, groups, true
    );

    note(
      panel,
      "Career games against the selected " +
      "fictional common opponent."
    );

    container.appendChild(panel);
  }

  function v106ConsistencyStats(games) {

    const values = games.map(
      game => game[v106Metric]
    ).filter(Number.isFinite);

    if (!values.length) return null;

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2

      ? sorted[middle]

      : (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2;

    let current = 0;

    for (const game of games) {

      if (!v106Condition(game[v106Metric])) {
        break;
      }

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = v106Condition(
        game[v106Metric]
      ) ? streak + 1 : 0;

      longest = Math.max(
        longest, streak
      );
    });

    return {

      games: values.length,
      mean,
      median,
      deviation,

      minimum: Math.min(...values),

      maximum: Math.max(...values),

      current,
      longest
    };
  }

  function v106Consistency(container, players) {

    const panel = section(
      "Performance Consistency Comparison"
    );

    v106RangeControls(panel);
    v106ThresholdControls(panel);

    const stats = players.map(player =>

      v106ConsistencyStats(
        v106Selected(player)
      )
    );

    const rows = [

      ["Valid Games", "games"],

      ["Game Average", "mean"],

      ["Median", "median"],

      ["Standard Deviation", "deviation"],

      ["Minimum", "minimum"],

      ["Maximum", "maximum"],

      ["Current Hit Streak", "current"],

      ["Longest Hit Streak", "longest"]
    ];

    makeTable(panel, [

      "Statistic",
      players[0].name,
      players[1].name

    ], rows.map(([label, key]) => [

      label,

      ...stats.map(s => {

        if (!s) return "—";

        if (
          ["games", "current", "longest"]
            .includes(key)
        ) return s[key];

        return v106Format(
          s[key], v106Metric
        );
      })
    ]));

    note(
      panel,
      "Standard deviation measures variability. " +
      "Lower variability does not necessarily " +
      "mean better performance."
    );

    container.appendChild(panel);
  }

  function v106RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el("h3", "",
        "NCAA PLAYER COMPARISONS — DEMO")
    );

    note(
      banner,
      "Both comparison players, birthdays, " +
      "class years and statistics are fictional. " +
      "No statistics are attributed to the " +
      "real player shown above."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Position",
      Object.entries(v106Positions),
      v106Position,
      value => {

        v106Position = value;

        v106Metric = Object.keys(
          v106Metrics()
        )[0];

        v106Target =
          v106DefaultTarget(v106Metric);
      }
    );

    v82Select(
      controls,
      "Player A Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v106DivisionA,
      value => v106DivisionA = value
    );

    v82Select(
      controls,
      "Player B Subdivision",
      [
        ["FBS", "Division I FBS"],
        ["FCS", "Division I FCS"]
      ],
      v106DivisionB,
      value => v106DivisionB = value
    );

    container.appendChild(controls);

    const players = v106Players();

    v106PlayerCards(container, players);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v106Tabs.forEach(name => {

      const button = el(

        "button",

        "spp-tab" +
          (v106Tab === name ? " active" : ""),

        name
      );

      button.onclick = () => {

        v106Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v106Tab) {

      case "Overview":
        v106Overview(container, players);
        break;

      case "Season Stats":
        v106Season(container, players);
        break;

      case "Recent Form":
        v106Recent(container, players);
        break;

      case "Hit Rates":
        v106HitRates(container, players);
        break;

      case "Career Progression":
        v106Career(container, players);
        break;

      case "Splits":
        v106Splits(container, players);
        break;

      case "Opponent History":
        v106OpponentHistory(container, players);
        break;

      case "Consistency":
        v106Consistency(container, players);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional comparison " +
      "dataset. No new external data requests."
    );
  }

  const v106PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v106PreviousTabs(container);

    if (
      currentPlayer?.league !== "NCAA Football"
    ) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(

      "button",

      "spp-tab" +
        (activeTab === "College Compare Lab"
          ? " active" : ""),

      "College Compare Lab"
    );

    button.onclick = () => {

      activeTab = "College Compare Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v106PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      currentPlayer?.league === "NCAA Football" &&
      activeTab === "College Compare Lab"
    ) {

      v106RenderLab(container);

      return;
    }

    v106PreviousFutureTab(container);
  };

  const v106PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v106Position = "QB";
      v106Tab = "Overview";
      v106DivisionA = "FBS";
      v106DivisionB = "FCS";
      v106Range = 10;
      v106Metric = "yards";
      v106Target = 250;
      v106Direction = "over";
      v106CareerMode = "age";
      v106Split = "conference";
      v106Opponent = "T1";

      v106PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.7
     NCAA POSITION INTEGRATION
     EXPANDED PLAYER BIOGRAPHIES
  ========================================= */

  let v107LastPosition = null;
  let v107LastDivision = null;

  const v107Positions = {
    QB: "Quarterback",
    RB: "Running Back",
    WR: "Wide Receiver",
    TE: "Tight End",
    DL: "Defensive Line",
    LB: "Linebacker",
    CB: "Cornerback",
    S: "Safety",
    K: "Kicker",
    P: "Punter"
  };

  const v107Aliases = {

    QB: [
      "QB",
      "QUARTERBACK"
    ],

    RB: [
      "RB", "HB", "FB", "TB",
      "RUNNING BACK",
      "HALFBACK",
      "FULLBACK",
      "TAILBACK"
    ],

    WR: [
      "WR",
      "WIDE RECEIVER",
      "RECEIVER",
      "SLOT RECEIVER"
    ],

    TE: [
      "TE",
      "TIGHT END"
    ],

    DL: [
      "DL", "DE", "DT", "NT",
      "DEFENSIVE LINE",
      "DEFENSIVE LINEMAN",
      "DEFENSIVE END",
      "DEFENSIVE TACKLE",
      "NOSE TACKLE",
      "NOSE GUARD"
    ],

    LB: [
      "LB", "ILB", "OLB",
      "MLB", "WLB", "SLB",
      "LINEBACKER",
      "INSIDE LINEBACKER",
      "OUTSIDE LINEBACKER",
      "MIDDLE LINEBACKER"
    ],

    CB: [
      "CB",
      "CORNERBACK",
      "CORNER BACK"
    ],

    S: [
      "S", "FS", "SS",
      "SAFETY",
      "FREE SAFETY",
      "STRONG SAFETY"
    ],

    K: [
      "K", "PK",
      "KICKER",
      "PLACEKICKER",
      "PLACE KICKER"
    ],

    P: [
      "P",
      "PUNTER"
    ]
  };

  function v107IsCollege() {

    return currentPlayer?.league ===
      "NCAA Football";
  }

  function v107Text(value) {

    if (
      typeof value !== "string" &&
      typeof value !== "number"
    ) return null;

    const text = String(value).trim();

    if (
      !text ||
      ["—", "-", "N/A", "UNKNOWN",
       "UNAVAILABLE", "NULL"]
        .includes(text.toUpperCase())
    ) return null;

    return text;
  }

  function v107First(...values) {

    for (const value of values) {

      const text = v107Text(value);

      if (text !== null) return text;
    }

    return null;
  }

  function v107Position() {

    if (!v107IsCollege()) return null;

    const values = [

      athlete?.position?.abbreviation,

      athlete?.position?.displayName,

      athlete?.position?.name,

      athlete?.position,

      currentPlayer?.position?.abbreviation,

      currentPlayer?.position?.displayName,

      currentPlayer?.position?.name,

      currentPlayer?.position
    ];

    for (const value of values) {

      const text = v107Text(value);

      if (!text) continue;

      const normalized = text
        .toUpperCase()
        .replace(/\s+/g, " ")
        .trim();

      for (
        const [position, aliases]
        of Object.entries(v107Aliases)
      ) {

        if (aliases.includes(normalized)) {

          return position;
        }
      }
    }

    // Do not guess ambiguous positions,
    // including generic DB or EDGE.

    return null;
  }

  function v107Division() {

    const values = [

      athlete?.subdivision?.abbreviation,

      athlete?.subdivision?.name,

      athlete?.subdivision,

      athlete?.team?.subdivision?.name,

      athlete?.team?.subdivision,

      currentPlayer?.subdivision,

      currentPlayer?.division
    ];

    for (const value of values) {

      const text = v107Text(value);

      if (!text) continue;

      const normalized =
        text.toUpperCase();

      if (
        /\bFBS\b/.test(normalized) ||
        normalized.includes(
          "FOOTBALL BOWL SUBDIVISION"
        )
      ) return "FBS";

      if (
        /\bFCS\b/.test(normalized) ||
        normalized.includes(
          "FOOTBALL CHAMPIONSHIP SUBDIVISION"
        )
      ) return "FCS";
    }

    return null;
  }

  function v107DOB() {

    const values = [

      athlete?.dateOfBirth,

      athlete?.birthDate,

      athlete?.birth?.date,

      currentPlayer?.dateOfBirth,

      currentPlayer?.birthDate
    ];

    for (const value of values) {

      const text = v107Text(value);

      if (!text) continue;

      const match = text.match(
        /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/
      );

      if (!match) continue;

      const date =
        match[1] + "-" +
        match[2] + "-" +
        match[3];

      const parsed = new Date(
        date + "T00:00:00Z"
      );

      if (
        !Number.isFinite(parsed.getTime())
      ) continue;

      // Reject invalid dates that JavaScript
      // might otherwise automatically correct.

      if (
        parsed.toISOString().slice(0, 10)
          !== date
      ) continue;

      if (
        v106Age(date) === null
      ) continue;

      return date;
    }

    return null;
  }

  function v107Age() {

    const dob = v107DOB();

    if (dob) {

      return v106Age(dob);
    }

    // A source-reported age may be shown,
    // but is not a calculated age.

    const supplied = v107First(
      athlete?.age,
      currentPlayer?.age
    );

    if (supplied !== null) {

      const number = Number(supplied);

      if (
        Number.isInteger(number) &&
        number > 0 &&
        number < 120
      ) return number;
    }

    return null;
  }

  function v107Class() {

    const value = v107First(

      athlete?.experience?.displayValue,

      athlete?.experience?.displayName,

      athlete?.class?.displayName,

      athlete?.class?.name,

      athlete?.classYear,

      athlete?.academicYear,

      currentPlayer?.classYear
    );

    if (!value) return null;

    const aliases = {

      FR: "Freshman",
      SO: "Sophomore",
      JR: "Junior",
      SR: "Senior",
      GR: "Graduate"
    };

    if (aliases[value.toUpperCase()]) {

      return aliases[value.toUpperCase()];
    }

    if (
      /freshman|sophomore|junior|senior|graduate/i
        .test(value)
    ) return value;

    return null;
  }

  function v107Conference() {

    return v107First(

      athlete?.team?.conference?.displayName,

      athlete?.team?.conference?.name,

      athlete?.team?.conference,

      athlete?.conference?.displayName,

      athlete?.conference?.name,

      currentPlayer?.conference
    );
  }

  function v107PreviousSchool() {

    return v107First(

      athlete?.previousSchool?.name,

      athlete?.previousSchool?.displayName,

      athlete?.previousSchool,

      currentPlayer?.previousSchool
    );
  }

  function v107HighSchool() {

    return v107First(

      athlete?.highSchool?.name,

      athlete?.highSchool,

      currentPlayer?.highSchool
    );
  }

  function v107Biography(container) {

    const panel = section(
      "Expanded College Biography"
    );

    const position = v107Position();

    const dob = v107DOB();

    const age = v107Age();

    statGrid(panel, [

      ["Age",
        age !== null
          ? age + " years"
          : "Unavailable"],

      ["Date of Birth",
        dob
          ? v106BirthDate(dob)
          : "Unavailable"],

      ["Position",
        position
          ? v107Positions[position]
          : v107First(
              athlete?.position?.displayName,
              athlete?.position?.name,
              currentPlayer?.position
            ) || "Unavailable"],

      ["Class",
        v107Class() || "Unavailable"],

      ["Subdivision",
        v107Division() || "Unavailable"],

      ["Conference",
        v107Conference() || "Unavailable"],

      ["Height",
        v107First(
          athlete?.displayHeight,
          currentPlayer?.displayHeight
        ) || "Unavailable"],

      ["Weight",
        v107First(
          athlete?.displayWeight,
          currentPlayer?.displayWeight
        ) || "Unavailable"],

      ["Jersey Number",
        v107First(
          athlete?.jersey,
          currentPlayer?.jersey
        ) || "Unavailable"],

      ["High School",
        v107HighSchool() || "Unavailable"],

      ["Previous School",
        v107PreviousSchool() || "Unavailable"],

      ["Eligibility Remaining",
        "Not verified"],

      ["NFL Draft Eligibility",
        "Not verified"]
    ]);

    if (dob) {

      note(
        panel,
        "Age is calculated automatically " +
        "from the available date of birth."
      );

    } else if (age !== null) {

      note(
        panel,
        "Age is source-reported. A complete " +
        "date of birth is unavailable."
      );

    } else {

      note(
        panel,
        "Age and date of birth are unavailable. " +
        "Neither is estimated from class year."
      );
    }

    note(
      panel,
      "Academic class does not necessarily " +
      "establish remaining NCAA eligibility."
    );

    container.appendChild(panel);
  }

  function v107Sync(position) {

    if (!position) return;

    const division = v107Division();

    const changed =
      v107LastPosition !== position;

    const divisionChanged =
      v107LastDivision !== division;

    if (!changed && !divisionChanged) {
      return;
    }

    if (changed) {

      switch (position) {

        case "QB":

          v101Tab = "Overview";
          v101Metric = "yards";
          v101Target = 250;

          break;

        case "RB":

          v102Tab = "Overview";
          v102Metric = "rushYards";
          v102Target = 75;

          break;

        case "WR":
        case "TE":

          v103Tab = "Overview";
          v103Position = position;
          v103Metric = "recYards";

          v103Target =
            position === "TE" ? 50 : 75;

          break;

        case "DL":
        case "LB":
        case "CB":
        case "S":

          v104Tab = "Overview";
          v104Position = position;

          v104Metric =
            v104Priority[position][0];

          v104Target =
            v104DefaultTarget(v104Metric);

          break;

        case "K":
        case "P":

          v105Tab = "Overview";
          v105Position = position;

          v105Metric = position === "K"
            ? "fgMade" : "netAverage";

          v105CareerMetric =
            position === "K"
              ? "fgPct" : "netAverage";

          v105Target =
            v105DefaultTarget(v105Metric);

          break;
      }

      v106Position = position;

      v106Metric = Object.keys(
        v106Definitions[position]
      )[0];

      v106Target =
        v106DefaultTarget(v106Metric);

      v106Tab = "Overview";
    }

    if (division) {

      v101Division = division;
      v102Division = division;
      v103Division = division;
      v104Division = division;
      v105Division = division;

      v106DivisionA = division;
    }

    v107LastPosition = position;

    v107LastDivision = division;
  }

  function v107Notice(container) {

    const panel = section(
      "Position-Specific Analytics"
    );

    const position = v107Position();

    if (position) {

      note(
        panel,
        "Detected position: " +
        v107Positions[position]
      );

      note(
        panel,
        "Explore the position-specific " +
        "analytics framework while verified " +
        "game-level data integration is pending."
      );

    } else {

      note(
        panel,
        "The player's exact position could " +
        "not be determined. Choose a position " +
        "manually in the demonstration."
      );
    }

    const button = el(
      "button",
      "spp-v85-demo-button",
      "Explore Analytics Demo"
    );

    button.onclick = () => {

      activeTab = "College Analytics Lab";

      render();
    };

    panel.appendChild(button);

    container.appendChild(panel);
  }

  function v107ManualLab(container) {

    const panel = section(
      "Choose a Demo Position"
    );

    note(
      panel,
      "The actual player's position is " +
      "unavailable or ambiguous. This selection " +
      "does not change their real profile."
    );

    Object.entries(v107Positions).forEach(
      ([position, name]) => {

        const button = el(
          "button",
          "spp-v85-demo-button",
          name
        );

        button.style.margin = "5px";

        button.onclick = () => {

          v107ManualPosition = position;

          render();
        };

        panel.appendChild(button);
      }
    );

    container.appendChild(panel);
  }

  let v107ManualPosition = null;

  function v107RenderPositionLab(container) {

    const position =
      v107Position() || v107ManualPosition;

    if (!position) {

      v107ManualLab(container);

      return;
    }

    v107Sync(position);

    const panel = section(
      "College Analytics Development"
    );

    note(
      panel,
      "DEMO ONLY — Statistics in this lab " +
      "are fictional and do not describe " +
      "the actual player."
    );

    if (!v107Division()) {

      note(
        panel,
        "Actual subdivision is unavailable. " +
        "The FBS/FCS selector below controls " +
        "the fictional sample only."
      );
    }

    container.appendChild(panel);

    switch (position) {

      case "QB":

        v101RenderLab(container);

        break;

      case "RB":

        v102RenderLab(container);

        break;

      case "WR":
      case "TE":

        v103RenderLab(container);

        break;

      case "DL":
      case "LB":
      case "CB":
      case "S":

        v104RenderLab(container);

        break;

      case "K":
      case "P":

        v105RenderLab(container);

        break;
    }
  }

  // Preserve the existing hero layout.

  const v107PreviousHero = renderHero;

  renderHero = function(container) {

    v107PreviousHero(container);

    if (!v107IsCollege()) return;

    const position = v107Position();

    const hero = container.querySelector(
      ".spp-hero"
    );

    if (!hero || !position) return;

    const badge = el(
      "div",
      "spp-v85-position",
      v107Positions[position] +
        (
          v107Division()
            ? " • " + v107Division()
            : ""
        )
    );

    hero.appendChild(badge);
  };

  // Preserve existing biography and stats.
  // Add expanded college biography details.

  const v107PreviousOverview =
    renderOverviewStats;

  renderOverviewStats = function(container) {

    v107PreviousOverview(container);

    if (!v107IsCollege()) return;

    v107Biography(container);

    v107Notice(container);
  };

  // Consolidate all NCAA Football labs.

  const v107PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v107PreviousTabs(container);

    if (!v107IsCollege()) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const oldLabs = [

      "College QB Lab",

      "College RB Lab",

      "College WR/TE Lab",

      "College Defense Lab",

      "College Special Teams Lab",

      "College Compare Lab",

      "College Analytics Lab"
    ];

    navigation.querySelectorAll(
      ".spp-tab"
    ).forEach(button => {

      if (
        oldLabs.includes(
          button.textContent.trim()
        )
      ) {

        button.remove();
      }
    });

    const button = el(

      "button",

      "spp-tab" +
        (
          activeTab === "College Analytics Lab"
            ? " active" : ""
        ),

      "College Analytics Lab"
    );

    button.onclick = () => {

      activeTab = "College Analytics Lab";

      render();
    };

    navigation.appendChild(button);
  };

  // Route standard tabs to the appropriate
  // development framework without presenting
  // fictional data as actual player statistics.

  const v107PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (!v107IsCollege()) {

      v107PreviousFutureTab(container);

      return;
    }

    const position = v107Position();

    if (activeTab === "College Analytics Lab") {

      v107RenderPositionLab(container);

      return;
    }

    if (activeTab === "Compare") {

      if (position) {

        v107Sync(position);
      }

      v106RenderLab(container);

      return;
    }

    if (
      ["Splits", "Trends", "Analytics"]
        .includes(activeTab)
    ) {

      // Preserve the existing tab renderer.

      v107PreviousFutureTab(container);

      v107Notice(container);

      return;
    }

    // Existing real season stats, career stats,
    // game logs and awards remain unchanged.

    v107PreviousFutureTab(container);
  };

  // Reset the position integration whenever
  // a new player profile is opened.

  const v107PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v107LastPosition = null;

      v107LastDivision = null;

      v107ManualPosition = null;

      return v107PreviousOpen(player);
    };

  
  /* =========================================
     SPORTS EDGE V10.7.1
     PLAYER PROFILE LAYOUT CLEANUP
  ========================================= */

  const v1071Style = document.createElement("style");

  v1071Style.id = "sports-edge-profile-layout";

  v1071Style.textContent = `

    /* Wider biography and statistics cards */

    #se-player-profile .spp-grid {

      display: grid;

      grid-template-columns:
        repeat(auto-fit, minmax(200px, 1fr));

      gap: 12px;

      align-items: stretch;
    }

    #se-player-profile .spp-stat {

      min-width: 0;

      padding: 16px;

      min-height: 78px;

      box-sizing: border-box;

      border-radius: 10px;
    }

    #se-player-profile .spp-stat-label {

      font-size: 12px;

      line-height: 1.5;

      margin-bottom: 8px;

      white-space: normal;

      word-break: normal;
    }

    #se-player-profile .spp-stat-value {

      font-size: clamp(16px, 1.4vw, 21px);

      line-height: 1.4;

      word-break: normal !important;

      overflow-wrap: normal !important;

      white-space: normal;

      hyphens: none;
    }

    #se-player-profile .spp-section {

      padding: 20px;

      box-sizing: border-box;

      min-width: 0;
    }

    /* Missing information */

    #se-player-profile .spp-v1071-missing {

      color: #64748b !important;

      font-weight: 500 !important;
    }

    /* Cleaner navigation */

    #se-player-profile .spp-tabs {

      display: flex;

      flex-wrap: wrap;

      gap: 4px;

      overflow-x: visible;

      scrollbar-width: none;

      padding: 6px 0;

      background: #0d1321;
    }

    #se-player-profile .spp-tabs::-webkit-scrollbar {

      display: none;
    }

    #se-player-profile .spp-tabs .spp-tab {

      flex: 0 0 auto;

      min-width: 0;

      padding: 12px 16px;

      white-space: nowrap;

      font-size: 14px;
    }

    /* Tablet layout */

    @media (max-width: 900px) {

      #se-player-profile .spp-grid {

        grid-template-columns:
          repeat(auto-fit, minmax(170px, 1fr));
      }

      #se-player-profile .spp-tabs .spp-tab {

        padding: 10px 12px;

        font-size: 13px;
      }
    }

    /* Mobile layout */

    @media (max-width: 600px) {

      #se-player-profile .spp-grid {

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 8px;
      }

      #se-player-profile .spp-stat {

        padding: 12px;

        min-height: 70px;
      }

      #se-player-profile .spp-stat-value {

        font-size: 16px;

        overflow-wrap: anywhere !important;
      }

      #se-player-profile .spp-section {

        padding: 14px;
      }

      #se-player-profile .spp-tabs {

        flex-wrap: nowrap;

        overflow-x: auto;

        scrollbar-width: thin;
      }

      #se-player-profile .spp-tabs .spp-tab {

        padding: 10px 12px;

        font-size: 12px;
      }
    }

  `;

  if (
    !document.getElementById(
      "sports-edge-profile-layout"
    )
  ) {

    document.head.appendChild(v1071Style);
  }

  function v1071CleanValues() {

    const profile = document.getElementById(
      "se-player-profile"
    );

    if (!profile) return;

    profile.querySelectorAll(
      ".spp-stat-value"
    ).forEach(value => {

      const text = value.textContent
        .trim()
        .toLowerCase();

      if (
        [
          "unavailable",
          "not available",
          "n/a",
          "unknown",
          "—"
        ].includes(text)
      ) {

        value.textContent = "—";

        value.classList.add(
          "spp-v1071-missing"
        );

        value.title =
          "Information unavailable from the current data source.";
      }
    });
  }

  const v1071PreviousRender = render;

  render = function(...args) {

    const result = v1071PreviousRender.apply(
      this, args
    );

    v1071CleanValues();

    return result;
  };

  
  /* =========================================
     SPORTS EDGE V11.1
     NCAA MEN'S HOCKEY FORWARD ANALYTICS
  ========================================= */

  let v111Tab = "Overview";
  let v111Position = "C";
  let v111Range = 10;
  let v111Metric = "points";
  let v111Target = 1;
  let v111Direction = "over";
  let v111Rolling = 5;
  let v111Split = "conference";
  let v111CareerMode = "season";

  const v111DOB = "2005-03-14";

  const v111Positions = {
    C: "Centre",
    LW: "Left Wing",
    RW: "Right Wing"
  };

  const v111Tabs = [
    "Overview",
    "Season Stats",
    "Career Stats",
    "Game Logs",
    "Splits",
    "Trends",
    "Analytics",
    "Awards"
  ];

  const v111Metrics = {
    goals: "Goals",
    assists: "Assists",
    points: "Points",
    shots: "Shots on Goal",
    shootingPct: "Shooting Percentage",
    plusMinus: "Plus / Minus",
    pim: "Penalty Minutes",
    ppg: "Power-Play Goals",
    ppa: "Power-Play Assists",
    ppp: "Power-Play Points",
    shg: "Short-Handed Goals",
    gwg: "Game-Winning Goals"
  };

  const v111Short = {
    goals: "G",
    assists: "A",
    points: "PTS",
    shots: "SOG",
    shootingPct: "SH%",
    plusMinus: "+/-",
    pim: "PIM",
    ppg: "PPG",
    ppa: "PPA",
    ppp: "PPP",
    shg: "SHG",
    gwg: "GWG"
  };

  function v111IsCollegeHockey() {

    return [
      "NCAA Men's Hockey",
      "NCAA Hockey",
      "NCAA Men’s Hockey"
    ].includes(currentPlayer?.league);
  }

  // All games below are fictional.
  // No external data requests are made.

  function v111BuildGames(position) {

    const games = [];

    const positionOffset = {
      C: 0,
      LW: 11,
      RW: 23
    }[position];

    for (
      let season = 2026;
      season >= 2024;
      season--
    ) {

      const count =
        season === 2026 ? 20 : 34;

      for (let i = 0; i < count; i++) {

        const seed =
          season * 7 +
          i * 19 +
          positionOffset;

        const n = (max, offset = 0) =>
          (seed + offset * 13) % max;

        const shots = 1 + n(7);

        const goals = Math.min(
          shots,
          n(10, 1) < 5
            ? 0
            : n(4, 2) === 0 ? 2 : 1
        );

        const assists =
          n(10, 3) < 4
            ? 0
            : 1 + n(2, 4);

        const ppg =
          goals && n(3, 5) === 0
            ? 1 : 0;

        const ppa =
          assists && n(3, 6) === 0
            ? 1 : 0;

        const shg =
          goals > ppg &&
          n(17, 7) === 0
            ? 1 : 0;

        const result =
          n(5, 8) < 3
            ? "W"
            : n(5, 8) === 3
              ? "L" : "T";

        const gwg =
          result === "W" &&
          goals > 0 &&
          n(4, 9) === 0
            ? 1 : 0;

        const start = season === 2026

          ? Date.UTC(2026, 11, 12)

          : Date.UTC(season + 1, 2, 22);

        const date = new Date(
          start -
          Math.floor(i / 2) * 7 * 86400000 -
          (i % 2) * 86400000
        ).toISOString();

        games.push({

          date,
          season,

          seasonLabel:
            season + "-" +
            String(season + 1).slice(-2),

          age: v106Age(v111DOB, date),

          classYear: [
            "Freshman",
            "Sophomore",
            "Junior"
          ][season - 2024],

          opponent:
            "Demo College " + (i % 12 + 1),

          venue: i % 9 === 0
            ? "Neutral"
            : i % 2 === 0
              ? "Home" : "Away",

          conference: i % 4 === 0
            ? "Non-Conference"
            : "Conference",

          stage:
            season !== 2026 && i < 4
              ? "Postseason"
              : "Regular Season",

          result,

          goals,
          assists,

          points: goals + assists,

          shots,

          shootingPct:
            goals / shots * 100,

          plusMinus: n(5, 10) - 2,

          pim: n(4, 11) === 0 ? 2 : 0,

          ppg,
          ppa,

          ppp: ppg + ppa,

          shg,
          gwg
        });
      }
    }

    return games.sort(
      (a, b) => b.date.localeCompare(a.date)
    );
  }

  const v111Datasets = {

    C: v111BuildGames("C"),

    LW: v111BuildGames("LW"),

    RW: v111BuildGames("RW")
  };

  function v111Games() {

    return v111Datasets[v111Position];
  }

  function v111Current() {

    return v111Games().filter(
      game => game.season === 2026
    );
  }

  function v111Selected() {

    return v111Games().slice(
      0, v111Range
    );
  }

  function v111Total(games, key) {

    return games.reduce(
      (sum, game) => sum + game[key], 0
    );
  }

  function v111Format(value, decimals = 2) {

    if (!Number.isFinite(value)) {
      return "—";
    }

    return Number.isInteger(value)
      ? String(value)
      : value.toFixed(decimals);
  }

  function v111Calculate(games) {

    const stats = {
      gp: games.length
    };

    Object.keys(v111Metrics).forEach(key => {

      if (key !== "shootingPct") {

        stats[key] = v111Total(games, key);
      }
    });

    stats.shootingPct = stats.shots

      ? stats.goals / stats.shots * 100

      : null;

    stats.pointsPerGame = stats.gp

      ? stats.points / stats.gp

      : null;

    stats.goalsPerGame = stats.gp

      ? stats.goals / stats.gp

      : null;

    stats.assistsPerGame = stats.gp

      ? stats.assists / stats.gp

      : null;

    stats.shotsPerGame = stats.gp

      ? stats.shots / stats.gp

      : null;

    return stats;
  }

  function v111Cards(parent, games) {

    const s = v111Calculate(games);

    statGrid(parent, [

      ["Games Played", s.gp],

      ["Goals", s.goals],

      ["Assists", s.assists],

      ["Points", s.points],

      ["Points / Game",
        v111Format(s.pointsPerGame)],

      ["Goals / Game",
        v111Format(s.goalsPerGame)],

      ["Assists / Game",
        v111Format(s.assistsPerGame)],

      ["Shots on Goal", s.shots],

      ["Shots / Game",
        v111Format(s.shotsPerGame)],

      ["Shooting Percentage",
        s.shootingPct === null
          ? "—"
          : s.shootingPct.toFixed(1) + "%"],

      ["Plus / Minus",
        s.plusMinus > 0
          ? "+" + s.plusMinus
          : s.plusMinus],

      ["Penalty Minutes", s.pim],

      ["Power-Play Goals", s.ppg],

      ["Power-Play Assists", s.ppa],

      ["Power-Play Points", s.ppp],

      ["Short-Handed Goals", s.shg],

      ["Game-Winning Goals", s.gwg]
    ]);
  }

  function v111RangeControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Game Range",
      [
        [5, "Last 5 Games"],
        [10, "Last 10 Games"],
        [20, "Last 20 Games"],
        [34, "Last 34 Games"]
      ],
      v111Range,
      value => v111Range = Number(value)
    );

    parent.appendChild(controls);
  }

  function v111DefaultTarget(metric) {

    return ({
      goals: 1,
      assists: 1,
      points: 1,
      shots: 3,
      shootingPct: 15,
      plusMinus: 1,
      pim: 2,
      ppg: 1,
      ppa: 1,
      ppp: 1,
      shg: 1,
      gwg: 1
    })[metric] ?? 1;
  }

  function v111MetricControls(parent) {

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Statistic",
      Object.entries(v111Metrics),
      v111Metric,
      value => {

        v111Metric = value;

        v111Target =
          v111DefaultTarget(value);
      }
    );

    parent.appendChild(controls);
  }

  function v111MetricValue(games, metric) {

    if (!games.length) return null;

    if (metric === "shootingPct") {

      const shots =
        v111Total(games, "shots");

      return shots

        ? v111Total(games, "goals") /
          shots * 100

        : null;
    }

    return v111Total(games, metric) /
      games.length;
  }

  function v111Chart(
    parent, games, metric, rollingSize = 5
  ) {

    const ordered = [...games].reverse();

    if (!ordered.length) {

      note(parent, "No games available.");

      return;
    }

    const values = ordered.map(
      game => game[metric]
    );

    const rolling = ordered.map(
      (_, index) => {

        if (index + 1 < rollingSize) {
          return null;
        }

        return v111MetricValue(

          ordered.slice(
            index - rollingSize + 1,
            index + 1
          ),

          metric
        );
      }
    );

    const allValues = [
      ...values,
      ...rolling
    ].filter(Number.isFinite);

    const minimum = Math.min(
      0, ...allValues
    );

    const maximum = Math.max(
      1, ...allValues
    ) * 1.15;

    const width = Math.max(
      900, ordered.length * 42 + 100
    );

    const left = 60;
    const top = 25;
    const bottom = 270;

    const step =
      (width - left - 25) /
      ordered.length;

    const x = index =>
      left + step * (index + 0.5);

    const y = value =>
      bottom -
      (value - minimum) /
      (maximum - minimum) *
      (bottom - top);

    const svg = v82SVG("svg", {

      viewBox: `0 0 ${width} 330`,

      width: "100%",

      role: "img",

      "aria-label":
        v111Metrics[metric] +
        " game-by-game performance"
    });

    for (let i = 0; i <= 4; i++) {

      const value =
        minimum +
        (maximum - minimum) * i / 4;

      svg.appendChild(v82SVG("line", {

        x1: left,
        x2: width - 15,
        y1: y(value),
        y2: y(value),
        stroke: "#334155"
      }));

      v82Text(
        svg,
        left - 8,
        y(value) + 4,
        value.toFixed(1),
        "end"
      );
    }

    values.forEach((value, index) => {

      const bar = v82SVG("rect", {

        x: x(index) - step * 0.3,

        y: Math.min(y(value), y(0)),

        width: step * 0.6,

        height: Math.max(
          1, Math.abs(y(value) - y(0))
        ),

        fill: value < 0
          ? "#f87171" : "#38bdf8",

        rx: 3
      });

      const tooltip = v82SVG("title");

      tooltip.textContent =

        ordered[index].opponent +
        " | " +
        v111Metrics[metric] +
        ": " +
        v111Format(value);

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      v82Text(
        svg,
        x(index),
        bottom + 18,
        String(index + 1)
      );
    });

    rolling.forEach((value, index) => {

      if (!Number.isFinite(value)) return;

      const previous = rolling[index - 1];

      if (Number.isFinite(previous)) {

        svg.appendChild(v82SVG("line", {

          x1: x(index - 1),

          x2: x(index),

          y1: y(previous),

          y2: y(value),

          stroke: "#fbbf24",

          "stroke-width": 3
        }));
      }

      svg.appendChild(v82SVG("circle", {

        cx: x(index),

        cy: y(value),

        r: 4,

        fill: "#fbbf24"
      }));
    });

    const wrap = el(
      "div", "spp-v82-chart"
    );

    svg.style.minWidth = width + "px";

    wrap.appendChild(svg);

    parent.appendChild(wrap);

    note(
      parent,
      "Blue: game performance. " +
      "Red: negative values. " +
      "Yellow: rolling " +
      rollingSize + "-game performance."
    );

    if (metric === "shootingPct") {

      note(
        parent,
        "Rolling shooting percentage uses " +
        "combined goals and shots."
      );
    }
  }

  function v111GameTable(parent, games) {

    const keys = Object.keys(v111Metrics);

    makeTable(parent, [

      "Date",
      "Opponent",
      "Venue",
      "Result",
      "Age",

      ...keys.map(key => v111Short[key])

    ], games.map(game => [

      new Date(game.date).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC"
        }
      ),

      game.opponent,
      game.venue,
      game.result,
      game.age ?? "—",

      ...keys.map(key =>

        key === "shootingPct"

          ? game[key].toFixed(1) + "%"

          : game[key]
      )
    ]));
  }

  function v111Overview(container) {

    const biography = section(
      "Demo Forward Biography"
    );

    statGrid(biography, [

      ["Player", "Demo College Forward"],

      ["Position",
        v111Positions[v111Position]],

      ["Age",
        v106Age(v111DOB) ?? "—"],

      ["Date of Birth",
        v106BirthDate(v111DOB)],

      ["Class", "Junior"],

      ["Division", "Men's Division I"],

      ["Conference", "Demo Conference"],

      ["NHL Draft Status", "Not verified"]
    ]);

    container.appendChild(biography);

    const season = section(
      "2026-27 Season Overview"
    );

    v111Cards(season, v111Current());

    container.appendChild(season);

    const recent = section(
      "Recent Form"
    );

    v111RangeControls(recent);

    v111Cards(recent, v111Selected());

    v111Chart(
      recent,
      v111Selected(),
      "points",
      5
    );

    container.appendChild(recent);
  }

  function v111Season(container) {

    const panel = section(
      "2026-27 Season Statistics"
    );

    v111Cards(panel, v111Current());

    container.appendChild(panel);

    const production = section(
      "Scoring Production"
    );

    const s = v111Calculate(
      v111Current()
    );

    statGrid(production, [

      ["Power-Play Points", s.ppp],

      ["Non-Power-Play Points",
        s.points - s.ppp],

      ["Power-Play Share",
        s.points
          ? (s.ppp / s.points * 100)
              .toFixed(1) + "%"
          : "—"],

      ["Multi-Point Games",
        v111Current().filter(
          game => game.points >= 2
        ).length],

      ["Games With a Point",
        v111Current().filter(
          game => game.points > 0
        ).length]
    ]);

    container.appendChild(production);
  }

  function v111Career(container) {

    const totals = section(
      "College Career Totals"
    );

    v111Cards(totals, v111Games());

    container.appendChild(totals);

    const panel = section(
      "College Career Progression"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Group By",
      [
        ["season", "Season"],
        ["age", "Age at Game"],
        ["classYear", "Class Year"]
      ],
      v111CareerMode,
      value => v111CareerMode = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    [...v111Games()].reverse()
      .forEach(game => {

        const key =
          game[v111CareerMode];

        if (key === null) return;

        if (!groups.has(key)) {

          groups.set(key, []);
        }

        groups.get(key).push(game);
      });

    const rows = [...groups.entries()]
      .map(([key, games]) => {

        const s = v111Calculate(games);

        return [

          v111CareerMode === "season"
            ? key + "-" +
              String(key + 1).slice(-2)
            : String(key),

          s.gp,
          s.goals,
          s.assists,
          s.points,

          v111Format(s.pointsPerGame),

          s.shots,

          s.shootingPct === null
            ? "—"
            : s.shootingPct.toFixed(1) + "%",

          s.plusMinus,
          s.ppp
        ];
      });

    makeTable(panel, [

      "Group",
      "GP",
      "G",
      "A",
      "PTS",
      "PTS/G",
      "SOG",
      "SH%",
      "+/-",
      "PPP"

    ], rows);

    rows.forEach(row => {

      const label = el(
        "div", "",
        row[0] + " — " +
        row[5] + " Points / Game"
      );

      label.style.margin = "14px 0 6px";

      panel.appendChild(label);

      const track = el("div");

      track.style.cssText =
        "height:14px;background:#334155;" +
        "border-radius:5px;overflow:hidden;";

      const bar = el("div");

      const maximum = Math.max(
        1, ...rows.map(r => Number(r[5]))
      );

      bar.style.cssText =
        "height:100%;background:#38bdf8;";

      bar.style.width =
        Number(row[5]) / maximum * 100 + "%";

      track.appendChild(bar);

      panel.appendChild(track);
    });

    note(
      panel,
      "Age groups use the player's age " +
      "on each game's date. Class years " +
      "are fictional, not verified eligibility."
    );

    container.appendChild(panel);
  }

  function v111Logs(container) {

    const panel = section(
      "College Hockey Game Logs"
    );

    v111RangeControls(panel);

    v111GameTable(
      panel,
      v111Selected()
    );

    container.appendChild(panel);
  }

  function v111Splits(container) {

    const panel = section(
      "Performance Splits"
    );

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Split By",
      [
        ["conference", "Conference / Non-Conference"],
        ["venue", "Home / Away / Neutral"],
        ["result", "Wins / Losses / Ties"],
        ["opponent", "Opponent"],
        ["stage", "Regular Season / Postseason"],
        ["seasonLabel", "Season"],
        ["classYear", "Class Year"],
        ["age", "Age at Game"]
      ],
      v111Split,
      value => v111Split = value
    );

    panel.appendChild(controls);

    v111RangeControls(panel);

    const groups = new Map();

    v111Selected().forEach(game => {

      const key = game[v111Split];

      if (!groups.has(key)) {

        groups.set(key, []);
      }

      groups.get(key).push(game);
    });

    makeTable(panel, [

      "Split",
      "GP",
      "G",
      "A",
      "PTS",
      "PTS/G",
      "SOG/G",
      "SH%",
      "+/-",
      "PPP"

    ], [...groups.entries()].map(
      ([key, games]) => {

        const s = v111Calculate(games);

        return [

          String(key),

          s.gp,
          s.goals,
          s.assists,
          s.points,

          v111Format(s.pointsPerGame),

          v111Format(s.shotsPerGame),

          s.shootingPct === null
            ? "—"
            : s.shootingPct.toFixed(1) + "%",

          s.plusMinus,
          s.ppp
        ];
      }
    ));

    note(
      panel,
      "Conference splits do not adjust " +
      "for opponent strength."
    );

    container.appendChild(panel);
  }

  function v111Trends(container) {

    const panel = section(
      "Game-by-Game Performance Trends"
    );

    v111RangeControls(panel);

    v111MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Rolling Average",
      [
        [3, "3 Games"],
        [5, "5 Games"],
        [10, "10 Games"]
      ],
      v111Rolling,
      value => v111Rolling = Number(value)
    );

    panel.appendChild(controls);

    panel.appendChild(
      el("h3", "", v111Metrics[v111Metric])
    );

    v111Chart(

      panel,

      v111Selected(),

      v111Metric,

      v111Rolling
    );

    container.appendChild(panel);
  }

  function v111Condition(value) {

    if (!Number.isFinite(value)) {
      return false;
    }

    return v111Direction === "over"

      ? value >= v111Target

      : value <= v111Target;
  }

  function v111HitRates(container) {

    const panel = section(
      "Historical Hit Rates"
    );

    v111MetricControls(panel);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Direction",
      [
        ["over", "At or Above"],
        ["under", "At or Below"]
      ],
      v111Direction,
      value => v111Direction = value
    );

    const input = el("input");

    input.type = "number";

    input.step = "any";

    input.value = v111Target;

    input.style.cssText =
      "background:#182235;color:white;" +
      "border:1px solid #334155;" +
      "padding:10px;border-radius:8px;";

    input.setAttribute(
      "aria-label", "Statistical threshold"
    );

    input.onchange = () => {

      if (
        input.value.trim() !== "" &&
        Number.isFinite(Number(input.value))
      ) {

        v111Target = Number(input.value);
      }

      render();
    };

    const field = el(
      "div", "spp-v82-control"
    );

    field.append(

      el("span", "spp-muted", "Target"),

      input
    );

    controls.appendChild(field);

    panel.appendChild(controls);

    const ranges = [

      ["Last 5 Games",
        v111Games().slice(0, 5)],

      ["Last 10 Games",
        v111Games().slice(0, 10)],

      ["Last 20 Games",
        v111Games().slice(0, 20)],

      ["Current Season",
        v111Current()],

      ["College Career",
        v111Games()]
    ];

    const rows = ranges.map(
      ([label, games]) => {

        const hits = games.filter(
          game =>
            v111Condition(game[v111Metric])
        ).length;

        const percentage = games.length

          ? hits / games.length * 100

          : null;

        return [
          label,
          hits,
          games.length,
          percentage
        ];
      }
    );

    makeTable(panel, [

      "Sample",
      "Hits",
      "Games",
      "Hit Rate"

    ], rows.map(row => [

      row[0],
      row[1],
      row[2],

      row[3] === null
        ? "—"
        : row[3].toFixed(1) + "%"
    ]));

    rows.forEach(row => {

      const label = el(
        "div", "",
        row[0] + " — " +
        (
          row[3] === null
            ? "—"
            : row[3].toFixed(1) + "%"
        )
      );

      label.style.margin = "14px 0 6px";

      panel.appendChild(label);

      const track = el("div");

      track.style.cssText =
        "height:14px;background:#334155;" +
        "border-radius:6px;overflow:hidden;";

      const bar = el("div");

      bar.style.cssText =
        "height:100%;background:#22c55e;";

      bar.style.width =
        (row[3] ?? 0) + "%";

      track.appendChild(bar);

      panel.appendChild(track);
    });

    note(
      panel,
      "Fictional historical frequencies. " +
      "These are not predictions or " +
      "actual betting probabilities."
    );

    container.appendChild(panel);
  }

  function v111Streak(games, condition) {

    let current = 0;

    for (const game of games) {

      if (!condition(game)) break;

      current++;
    }

    let longest = 0;
    let streak = 0;

    games.forEach(game => {

      streak = condition(game)
        ? streak + 1 : 0;

      longest = Math.max(
        longest, streak
      );
    });

    return [current, longest];
  }

  function v111Streaks(container) {

    const panel = section(
      "Scoring Streaks — Current Season"
    );

    const games = v111Current();

    const definitions = [

      ["Point Streak",
        game => game.points >= 1],

      ["Goal Streak",
        game => game.goals >= 1],

      ["Assist Streak",
        game => game.assists >= 1],

      ["Multi-Point Streak",
        game => game.points >= 2],

      ["3+ Shot Streak",
        game => game.shots >= 3],

      ["Scoreless Streak",
        game => game.points === 0]
    ];

    makeTable(panel, [

      "Streak",
      "Current",
      "Longest"

    ], definitions.map(
      ([label, condition]) => [

        label,

        ...v111Streak(games, condition)
      ]
    ));

    container.appendChild(panel);
  }

  function v111Consistency(container) {

    const panel = section(
      "Scoring Consistency"
    );

    v111RangeControls(panel);

    const games = v111Selected();

    const values = games.map(
      game => game[v111Metric]
    );

    const mean = values.reduce(
      (sum, value) => sum + value, 0
    ) / values.length;

    const deviation = Math.sqrt(
      values.reduce(
        (sum, value) =>
          sum + (value - mean) ** 2,
        0
      ) / values.length
    );

    const sorted = [...values].sort(
      (a, b) => a - b
    );

    const middle = Math.floor(
      sorted.length / 2
    );

    const median = sorted.length % 2

      ? sorted[middle]

      : (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2;

    panel.appendChild(
      el("h3", "", v111Metrics[v111Metric])
    );

    statGrid(panel, [

      ["Sample Size", values.length],

      ["Game Average", v111Format(mean)],

      ["Median", v111Format(median)],

      ["Standard Deviation",
        v111Format(deviation)],

      ["Minimum", Math.min(...values)],

      ["Maximum", Math.max(...values)]
    ]);

    note(
      panel,
      "Standard deviation measures variability. " +
      "Lower variability does not automatically " +
      "indicate better performance."
    );

    container.appendChild(panel);
  }

  function v111Milestones(container) {

    const panel = section(
      "College Career Milestones"
    );

    const s = v111Calculate(
      v111Games()
    );

    const milestones = [

      ["100 Career Games", s.gp, 100],

      ["50 Career Goals", s.goals, 50],

      ["100 Career Points", s.points, 100],

      ["150 Career Points", s.points, 150],

      ["200 Career Points", s.points, 200]
    ];

    milestones.forEach(
      ([label, value, target]) => {

        const heading = el(
          "div", "",
          label + " — " +
          value + " / " + target
        );

        heading.style.margin = "14px 0 6px";

        panel.appendChild(heading);

        const track = el("div");

        track.style.cssText =
          "height:14px;background:#334155;" +
          "border-radius:6px;overflow:hidden;";

        const bar = el("div");

        bar.style.cssText =
          "height:100%;background:" +
          (value >= target
            ? "#22c55e" : "#38bdf8") +
          ";";

        bar.style.width =
          Math.min(
            100, value / target * 100
          ) + "%";

        track.appendChild(bar);

        panel.appendChild(track);
      }
    );

    container.appendChild(panel);
  }

  function v111Analytics(container) {

    v111HitRates(container);

    v111Streaks(container);

    v111Consistency(container);

    v111Milestones(container);
  }

  function v111Awards(container) {

    const panel = section(
      "College Hockey Awards Framework"
    );

    makeTable(panel, [

      "Award / Recognition",
      "Status"

    ], [

      ["Hobey Baker Award",
        "Verified records pending"],

      ["Conference Player of the Year",
        "Verified records pending"],

      ["Conference Rookie of the Year",
        "Verified records pending"],

      ["All-American Selection",
        "Verified records pending"],

      ["All-Conference Selection",
        "Verified records pending"],

      ["NCAA Tournament Recognition",
        "Verified records pending"]
    ]);

    note(
      panel,
      "No awards or nominations are assigned " +
      "to actual players in this demo."
    );

    container.appendChild(panel);
  }

  function v111RenderLab(container) {

    const banner = el(
      "div", "spp-v85-banner"
    );

    banner.appendChild(
      el(
        "h3", "",
        "NCAA MEN'S HOCKEY — FORWARD DEMO"
      )
    );

    note(
      banner,
      "All statistics, birthdays, opponents " +
      "and career records below are fictional. " +
      "They do not describe the real player " +
      "shown in the profile header."
    );

    container.appendChild(banner);

    const controls = el(
      "div", "spp-v82-controls"
    );

    v82Select(
      controls,
      "Forward Position",
      Object.entries(v111Positions),
      v111Position,
      value => v111Position = value
    );

    container.appendChild(controls);

    const navigation = el(
      "div", "spp-v85-tabs"
    );

    v111Tabs.forEach(name => {

      const button = el(

        "button",

        "spp-tab" +
          (v111Tab === name ? " active" : ""),

        name
      );

      button.onclick = () => {

        v111Tab = name;

        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);

    switch (v111Tab) {

      case "Overview":
        v111Overview(container);
        break;

      case "Season Stats":
        v111Season(container);
        break;

      case "Career Stats":
        v111Career(container);
        break;

      case "Game Logs":
        v111Logs(container);
        break;

      case "Splits":
        v111Splits(container);
        break;

      case "Trends":
        v111Trends(container);
        break;

      case "Analytics":
        v111Analytics(container);
        break;

      case "Awards":
        v111Awards(container);
        break;
    }

    note(
      container,
      "Source: Sports Edge fictional " +
      "college hockey development dataset. " +
      "No new external API requests."
    );
  }

  const v111PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v111PreviousTabs(container);

    if (!v111IsCollegeHockey()) return;

    const navigation = container.querySelector(
      ".spp-tabs"
    );

    if (!navigation) return;

    const button = el(

      "button",

      "spp-tab" +
        (
          activeTab === "College Forward Lab"
            ? " active" : ""
        ),

      "College Forward Lab"
    );

    button.onclick = () => {

      activeTab = "College Forward Lab";

      render();
    };

    navigation.appendChild(button);
  };

  const v111PreviousFutureTab =
    renderFutureTab;

  renderFutureTab = function(container) {

    if (
      v111IsCollegeHockey() &&
      activeTab === "College Forward Lab"
    ) {

      v111RenderLab(container);

      return;
    }

    v111PreviousFutureTab(container);
  };

  const v111PreviousOpen =
    window.openSportsEdgePlayerProfile;

  window.openSportsEdgePlayerProfile =
    function(player) {

      v111Tab = "Overview";
      v111Position = "C";
      v111Range = 10;
      v111Metric = "points";
      v111Target = 1;
      v111Direction = "over";
      v111Rolling = 5;
      v111Split = "conference";
      v111CareerMode = "season";

      return v111PreviousOpen(player);
    };

  console.log(
    "Sports Edge Player Profiles V11.1 loaded."
  );






























})();
