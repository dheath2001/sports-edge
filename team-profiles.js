
/* ==========================================
   SPORTS EDGE — TEAM PROFILES
   V12.1 — Profile Foundation
========================================== */

(() => {
  "use strict";

  const tabs = [
    "Overview",
    "Roster",
    "Schedule",
    "Season Stats",
    "History",
    "Splits",
    "Trends",
    "Analytics",
    "Compare",
    "Awards"
  ];

  const leagueNames = {
    NHL: "NHL",
    NFL: "NFL",
    NCAAF: "NCAA Football",
    NCAAH: "NCAA Men's Hockey"
  };

  const teamColors = {
    "Anaheim Ducks": "F47A38",
    "Boston Bruins": "FFB81C",
    "Buffalo Sabres": "003087",
    "Calgary Flames": "C8102E",
    "Carolina Hurricanes": "CC0000",
    "Chicago Blackhawks": "CF0A2C",
    "Colorado Avalanche": "6F263D",
    "Columbus Blue Jackets": "002654",
    "Dallas Stars": "006847",
    "Detroit Red Wings": "CE1126",
    "Edmonton Oilers": "041E42",
    "Florida Panthers": "C8102E",
    "Los Angeles Kings": "A2AAAD",
    "Minnesota Wild": "154734",
    "Montreal Canadiens": "AF1E2D",
    "Nashville Predators": "FFB81C",
    "New Jersey Devils": "CE1126",
    "New York Islanders": "00539B",
    "New York Rangers": "0038A8",
    "Ottawa Senators": "C52032",
    "Philadelphia Flyers": "F74902",
    "Pittsburgh Penguins": "FCB514",
    "San Jose Sharks": "006D75",
    "Seattle Kraken": "001628",
    "St. Louis Blues": "002F87",
    "Tampa Bay Lightning": "002868",
    "Toronto Maple Leafs": "00205B",
    "Utah Mammoth": "69B3E7",
    "Vancouver Canucks": "00205B",
    "Vegas Golden Knights": "B4975A",
    "Washington Capitals": "C8102E",
    "Winnipeg Jets": "041E42",

    "Arizona Cardinals": "97233F",
    "Atlanta Falcons": "A71930",
    "Baltimore Ravens": "241773",
    "Buffalo Bills": "00338D",
    "Carolina Panthers": "0085CA",
    "Chicago Bears": "C83803",
    "Cincinnati Bengals": "FB4F14",
    "Cleveland Browns": "FF3C00",
    "Dallas Cowboys": "003594",
    "Denver Broncos": "FB4F14",
    "Detroit Lions": "0076B6",
    "Green Bay Packers": "203731",
    "Houston Texans": "03202F",
    "Indianapolis Colts": "002C5F",
    "Jacksonville Jaguars": "006778",
    "Kansas City Chiefs": "E31837",
    "Las Vegas Raiders": "A5ACAF",
    "Los Angeles Chargers": "0080C6",
    "Los Angeles Rams": "003594",
    "Miami Dolphins": "008E97",
    "Minnesota Vikings": "4F2683",
    "New England Patriots": "002244",
    "New Orleans Saints": "D3BC8D",
    "New York Giants": "0B2265",
    "New York Jets": "125740",
    "Philadelphia Eagles": "004C54",
    "Pittsburgh Steelers": "FFB612",
    "San Francisco 49ers": "AA0000",
    "Seattle Seahawks": "002244",
    "Tampa Bay Buccaneers": "D50A0A",
    "Tennessee Titans": "4B92DB",
    "Washington Commanders": "5A1414"
  };

  const descriptions = {
    "Roster":
      "Team rosters, player positions and individual player profiles.",

    "Season Stats":
      "Season totals, league rankings, offensive and defensive statistics.",

    "History":
      "Historical seasons, team records and championship history.",

    "Splits":
      "Home and away performance, opponent splits and situational statistics.",

    "Trends":
      "Recent performance, rolling averages and interactive statistical charts.",

    "Analytics":
      "Advanced team metrics, consistency and performance analysis.",

    "Compare":
      "Side-by-side team comparisons and head-to-head statistics.",

    "Awards":
      "Team achievements, championships and individual award winners."
  };

  let selectedTeam = null;
  let activeTab = "Overview";
  let previousOverflow = "";
  let previousFocus = null;

  const style = document.createElement("style");

  style.textContent = `
    #se-team-profile {
      position: fixed;
      inset: 0;
      z-index: 1800;
      background: #090d16;
      color: #f4f7fb;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    #se-team-profile[hidden] {
      display: none !important;
    }

    .stp-container {
      max-width: 1350px;
      margin: auto;
      padding: 0 24px 50px;
    }

    .stp-topbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #090d16;
      padding: 18px 0;
      border-bottom: 1px solid #26344b;
    }

    .stp-brand {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .stp-brand span {
      color: #43a5ff;
    }

    .stp-hero {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 24px;
      padding: 38px 30px;
      margin: 22px 0;
      border: 1px solid #26344b;
      border-radius: 16px;
    }

    .stp-avatar {
      width: 110px;
      height: 110px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 18px;
      background: rgba(0,0,0,.35);
      border: 1px solid rgba(255,255,255,.2);
      font-size: 30px;
      font-weight: 800;
      letter-spacing: 2px;
      flex-shrink: 0;
    }

    .stp-identity {
      flex: 1;
      min-width: 180px;
    }

    .stp-identity h1 {
      font-size: clamp(25px,4vw,42px);
      margin: 8px 0;
    }

    .stp-league {
      font-size: 12px;
      font-weight: 800;
      color: #b8d8ff;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }

    .stp-muted {
      color: #9aa9bd;
      line-height: 1.6;
      font-size: 13px;
    }

    .stp-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin: 20px 0;
      border-bottom: 1px solid #26344b;
    }

    .stp-tab {
      flex: 1 0 auto;
      background: transparent;
      border: 0;
      border-bottom: 3px solid transparent;
      color: #9aa9bd;
      padding: 15px 12px;
      cursor: pointer;
      font-weight: 700;
      white-space: nowrap;
    }

    .stp-tab.active {
      color: #43a5ff;
      border-bottom-color: #43a5ff;
    }

    .stp-section {
      background: #111827;
      border: 1px solid #26344b;
      border-radius: 12px;
      padding: 22px;
      margin: 18px 0;
    }

    .stp-section h2 {
      font-size: 19px;
      margin: 0 0 18px;
    }

    .stp-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fit,minmax(180px,1fr));
      gap: 12px;
    }

    .stp-stat {
      background: #182235;
      border: 1px solid #26344b;
      border-radius: 10px;
      padding: 20px;
      min-width: 0;
    }

    .stp-stat-label {
      color: #9aa9bd;
      font-size: 12px;
      margin-bottom: 10px;
    }

    .stp-stat-value {
      font-size: 20px;
      font-weight: 800;
      overflow-wrap: anywhere;
    }

    .stp-game {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: 12px;
      background: #182235;
      border: 1px solid #26344b;
      border-radius: 10px;
      padding: 16px;
      margin: 10px 0;
    }

    .stp-game-name {
      font-weight: 700;
      line-height: 1.5;
    }

    .stp-game-score {
      font-size: 23px;
      font-weight: 800;
      margin: 6px 0;
    }

    .stp-game-status {
      font-size: 12px;
      color: #9aa9bd;
    }

    .stp-coming {
      text-align: center;
      padding: 55px 20px;
    }

    .stp-coming h3 {
      color: #43a5ff;
      font-size: 30px;
      margin: 15px 0;
    }

    .stp-coming p {
      max-width: 550px;
      margin: 15px auto;
    }

    .stp-footer {
      color: #9aa9bd;
      font-size: 12px;
      text-align: center;
      padding: 22px 0;
    }

    @media(max-width:700px) {
      .stp-container {
        padding: 0 12px 30px;
      }

      .stp-hero {
        padding: 24px 18px;
        gap: 16px;
      }

      .stp-avatar {
        width: 75px;
        height: 75px;
        font-size: 22px;
      }

      .stp-tabs {
        flex-wrap: nowrap;
        overflow-x: auto;
      }

      .stp-grid {
        grid-template-columns:
          repeat(2,minmax(0,1fr));
      }

      .stp-stat {
        padding: 14px;
      }

      .stp-stat-value {
        font-size: 17px;
      }

      .stp-game {
        grid-template-columns: 1fr;
      }

      .stp-section {
        padding: 16px;
      }
    }
  `;

  document.head.appendChild(style);

  const root = document.createElement("section");

  root.id = "se-team-profile";
  root.hidden = true;

  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Team Profile");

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
    const panel = el("div", "stp-section");

    panel.appendChild(el("h2", "", title));

    return panel;
  }

  function stat(label, value) {
    const card = el("div", "stp-stat");

    card.append(
      el("div", "stp-stat-label", label),
      el("div", "stp-stat-value", value ?? "—")
    );

    return card;
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function initials(name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map(word => word[0])
      .join("")
      .toUpperCase();
  }

  function teamGames() {
    if (!selectedTeam) return [];

    const name = normalize(selectedTeam.name);

    return games.filter(game =>
      game.league === selectedTeam.league &&
      (
        normalize(game.home) === name ||
        normalize(game.away) === name
      )
    ).sort((a,b) =>
      new Date(a.date) - new Date(b.date)
    );
  }

  function closeProfile() {
    root.hidden = true;

    document.body.style.overflow =
      previousOverflow;

    selectedTeam = null;

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
  }

  function renderTopbar(container) {
    const bar = el("div", "stp-topbar");

    const back = el(
      "button",
      "action-button",
      "← Back to Teams"
    );

    back.onclick = closeProfile;

    const brand = el("div", "stp-brand", "SPORTS ");

    brand.appendChild(el("span", "", "EDGE"));

    bar.append(back, brand);

    container.appendChild(bar);
  }

  function renderHero(container) {
    const hero = el("div", "stp-hero");

    const color =
      teamColors[selectedTeam.name] || "26344B";

    hero.style.background =
      "linear-gradient(120deg,#" +
      color +
      " 0%,#111827 75%)";

    const avatar = el(
      "div",
      "stp-avatar",
      initials(selectedTeam.name)
    );

    const identity = el("div", "stp-identity");

    identity.append(
      el(
        "div",
        "stp-league",
        selectedTeam.league
      ),
      el("h1", "", selectedTeam.name),
      el(
        "div",
        "stp-muted",
        selectedTeam.group || "Team Profile"
      )
    );

    const favorite = el(
      "button",
      "action-button",
      isFavorite(selectedTeam.name)
        ? "★ Remove Favourite"
        : "☆ Add Favourite"
    );

    favorite.onclick = () => {
      toggleFavorite(selectedTeam.name);

      favorite.textContent =
        isFavorite(selectedTeam.name)
          ? "★ Remove Favourite"
          : "☆ Add Favourite";
    };

    hero.append(avatar, identity, favorite);

    container.appendChild(hero);
  }

  function renderTabs(container) {
    const navigation = el("div", "stp-tabs");

    tabs.forEach(name => {
      const button = el(
        "button",
        "stp-tab" +
          (activeTab === name ? " active" : ""),
        name
      );

      button.setAttribute(
        "aria-pressed",
        String(activeTab === name)
      );

      button.onclick = () => {
        activeTab = name;
        render();
      };

      navigation.appendChild(button);
    });

    container.appendChild(navigation);
  }

  function renderGameList(parent, list) {
    if (!list.length) {
      parent.appendChild(el(
        "p",
        "stp-muted",
        "No matching games are available for the currently selected scoreboard date."
      ));

      return;
    }

    list.forEach(game => {
      const card = el("div", "stp-game");
      const information = el("div");

      const name = el(
        "div",
        "stp-game-name",
        game.away + " vs " + game.home
      );

      const score = el(
        "div",
        "stp-game-score",
        game.awayScore + " – " + game.homeScore
      );

      const status = game.completed
        ? "Final"
        : game.state === "in"
          ? "LIVE • " + (game.clock || game.status)
          : game.date
            ? new Date(game.date).toLocaleString()
            : game.status;

      const statusNode = el(
        "div",
        "stp-game-status",
        status
      );

      if (game.state === "in") {
        statusNode.style.color = "#36d399";
      }

      information.append(name, score, statusNode);

      if (game.venue) {
        information.appendChild(el(
          "div",
          "stp-muted",
          game.venue
        ));
      }

      const details = el(
        "button",
        "action-button",
        "Game Centre →"
      );

      details.onclick = () => {
        closeProfile();
        openGameDetails(game);
      };

      card.append(information, details);

      parent.appendChild(card);
    });
  }

  function renderOverview(container) {
    const information = section("Team Information");

    const grid = el("div", "stp-grid");

    grid.append(
      stat("League", selectedTeam.league),
      stat(
        "Division / Conference",
        selectedTeam.group || "—"
      ),
      stat("Season Record", "—"),
      stat("League Ranking", "—"),
      stat("Recent Form", "—"),
      stat(
        "Favourite Team",
        isFavorite(selectedTeam.name)
          ? "Yes"
          : "No"
      )
    );

    information.appendChild(grid);

    information.appendChild(el(
      "p",
      "stp-muted",
      "Season records, standings and recent form will be connected when suitable data sources are available."
    ));

    container.appendChild(information);

    const matchups = section(
      "Games on Selected Scoreboard Date"
    );

    renderGameList(matchups, teamGames());

    container.appendChild(matchups);

    const development = section(
      "Team Analytics Development"
    );

    development.appendChild(el(
      "p",
      "stp-muted",
      "Advanced team statistics, historical records, performance trends and comparisons are currently in development."
    ));

    container.appendChild(development);
  }

  function renderSchedule(container) {
    const panel = section("Available Team Games");

    renderGameList(panel, teamGames());

    panel.appendChild(el(
      "p",
      "stp-muted",
      "This section currently displays games already loaded by the Sports Edge scoreboard. A complete season schedule will be added later."
    ));

    container.appendChild(panel);
  }

  function renderComingSoon(container) {
    const panel = section(activeTab);

    const content = el("div", "stp-coming");

    content.append(
      el("h3", "", "Coming Soon"),
      el(
        "p",
        "stp-muted",
        descriptions[activeTab] ||
          "This feature is currently in development."
      )
    );

    panel.appendChild(content);

    container.appendChild(panel);
  }

  function render() {
    if (!selectedTeam) return;

    const scroll = root.scrollTop;

    root.replaceChildren();

    const container = el("div", "stp-container");

    renderTopbar(container);
    renderHero(container);
    renderTabs(container);

    if (activeTab === "Overview") {
      renderOverview(container);

    } else if (activeTab === "Schedule") {
      renderSchedule(container);

    } else {
      renderComingSoon(container);
    }

    container.appendChild(el(
      "div",
      "stp-footer",
      "SPORTS EDGE • Team Profiles V12.1"
    ));

    root.appendChild(container);

    root.scrollTop = scroll;
  }

  window.openSportsEdgeTeamProfile =
    function(team) {

      if (!team?.name) return;

      if (root.hidden) {
        previousOverflow =
          document.body.style.overflow;

        previousFocus = document.activeElement;
      }

      selectedTeam = {
        name: team.name,
        group: team.group || "",
        league:
          leagueNames[team.league] ||
          team.league ||
          "Unknown League"
      };

      activeTab = "Overview";

      root.hidden = false;

      document.body.style.overflow = "hidden";

      render();

      root.scrollTop = 0;

      root.querySelector("button")?.focus();
    };

  document.addEventListener("keydown", event => {
    if (root.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeProfile();
    }
  });

  /* CONNECT EXISTING TEAM DIRECTORY */

  const originalShowTeamProfile = showTeamProfile;

  showTeamProfile = function(team) {

    if (!team?.[0]) {
      return originalShowTeamProfile(team);
    }

    window.openSportsEdgeTeamProfile({
      name: team[0],
      group: team[1],
      league: currentLeague
    });
  };

  /* CONNECT HOME PAGE TEAM SEARCH */

  document.getElementById("team-search-results")
    .addEventListener("click", event => {

      if (event.target.closest("button")) return;

      const card = event.target.closest(".team-card");

      if (!card) return;

      const name =
        card.querySelector(".team-name")?.textContent;

      const meta =
        card.querySelector(".team-meta")?.textContent;

      if (!name || !meta) return;

      const league = meta.split(" • ")[0];

      const team = (data[league] || [])
        .find(item => item[0] === name);

      if (!team) return;

      window.openSportsEdgeTeamProfile({
        name: team[0],
        group: team[1],
        league
      });
    });

  /* CONNECT FAVOURITE TEAM CARDS */

  document.getElementById("favorite-teams")
    .addEventListener("click", event => {

      if (event.target.closest("button")) return;

      const card = event.target.closest(".team-card");

      const name =
        card?.querySelector(".team-name")?.textContent;

      if (!name) return;

      const matches = [];

      Object.entries(data).forEach(([league, teams]) => {
        teams.forEach(team => {
          if (team[0] === name) {
            matches.push({
              name: team[0],
              group: team[1],
              league
            });
          }
        });
      });

      if (matches.length === 1) {
        window.openSportsEdgeTeamProfile(matches[0]);
      } else if (matches.length > 1) {
        alert(
          "This team appears in multiple leagues. Please select it from the league directory."
        );
      }
    });

  
  /* ==========================================
     V12.2 — NHL ADVANCED TEAM ANALYTICS
     FICTIONAL DEMONSTRATION DATA ONLY
  ========================================== */

  let v122Range = 10;
  let v122Metric = "gf";
  let v122Rolling = 5;
  let v122Split = "venue";
  let v122Target = 3;
  let v122Direction = "over";
  let v122Opponent = "Boston Bruins";

  const v122Metrics = {
    gf: "Goals For",
    ga: "Goals Against",
    sf: "Shots For",
    sa: "Shots Against",
    diff: "Goal Differential",
    ppPct: "Power Play %",
    pkPct: "Penalty Kill %",
    shPct: "Shooting %",
    svPct: "Save %",
    pdo: "PDO"
  };

  const v122Style = document.createElement("style");

  v122Style.textContent = `
    .stp-demo {
      background: #302714;
      color: #ffd166;
      border: 1px solid #79612b;
      border-radius: 10px;
      padding: 14px 18px;
      margin: 18px 0;
      font-size: 13px;
      line-height: 1.7;
    }

    .stp-v122-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: flex-end;
      margin: 16px 0;
    }

    .stp-v122-control {
      display: flex;
      flex-direction: column;
      gap: 7px;
      color: #9aa9bd;
      font-size: 12px;
      flex: 1;
      min-width: 140px;
    }

    .stp-v122-control select,
    .stp-v122-control input {
      width: 100%;
      min-width: 0;
    }

    .stp-v122-table-wrap {
      overflow-x: auto;
      border: 1px solid #26344b;
      border-radius: 10px;
      margin: 15px 0;
    }

    .stp-v122-table {
      width: 100%;
      border-collapse: collapse;
      white-space: nowrap;
      font-size: 13px;
    }

    .stp-v122-table th,
    .stp-v122-table td {
      padding: 13px 16px;
      text-align: left;
      border-bottom: 1px solid #26344b;
    }

    .stp-v122-table th {
      background: #182235;
      color: #9aa9bd;
    }

    .stp-v122-table tr:hover td {
      background: #182235;
    }

    .stp-v122-form {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 18px 0;
    }

    .stp-v122-result {
      min-width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 800;
    }

    .stp-v122-chart {
      overflow-x: auto;
      background: #0d1422;
      border: 1px solid #26344b;
      border-radius: 12px;
      margin: 15px 0;
    }

    .stp-v122-chart svg {
      display: block;
      width: 100%;
      min-width: 600px;
      height: auto;
    }

    .stp-v122-bar {
      height: 10px;
      border-radius: 8px;
      background: #26344b;
      overflow: hidden;
      margin: 8px 0 18px;
    }

    .stp-v122-bar-fill {
      height: 100%;
      border-radius: 8px;
    }

    .stp-v122-compare {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 18px 0;
    }

    .stp-v122-team {
      padding: 24px 16px;
      text-align: center;
      border: 1px solid #26344b;
      border-radius: 12px;
      font-weight: 800;
      overflow-wrap: anywhere;
    }

    .stp-v122-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      font-size: 12px;
      color: #9aa9bd;
      margin: 12px 0;
    }

    @media(max-width:600px) {
      .stp-v122-team {
        padding: 18px 10px;
        font-size: 14px;
      }
    }
  `;

  document.head.appendChild(v122Style);

  function v122Seed(text) {
    let hash = 2166136261;

    for (const character of text) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }

    return hash >>> 0;
  }

  function v122Random(seed) {
    let state = seed >>> 0;

    return function() {
      state = (
        Math.imul(1664525, state) +
        1013904223
      ) >>> 0;

      return state / 4294967296;
    };
  }

  function v122BuildGames(
    name,
    season = 2026,
    count = 32
  ) {
    const random = v122Random(
      v122Seed(name + season)
    );

    const opponents = nhl
      .map(team => team[0])
      .filter(team => team !== name);

    const strength = 0.8 + random() * 0.5;

    const games = [];

    const integer = (min,max) =>
      Math.floor(
        random() * (max - min + 1)
      ) + min;

    let date = new Date(Date.UTC(
      season, 9, 7
    ));

    for (let i = 0; i < count; i++) {

      const rest = i === 0
        ? null
        : integer(0,3);

      if (i > 0) {
        date.setUTCDate(
          date.getUTCDate() + rest + 1
        );
      }

      const opponent = opponents[
        integer(0, opponents.length - 1)
      ];

      const sf = integer(21,42);
      const sa = integer(21,42);

      let gf = Math.min(
        9,
        Math.round(
          random() * 6 * strength
        )
      );

      let ga = Math.min(
        9,
        Math.round(
          random() * 6 / strength
        )
      );

      let result;
      let overtime = false;

      if (gf === ga) {
        overtime = true;

        if (random() > 0.5) {
          gf++;
          result = "W";
        } else {
          ga++;
          result = "OTL";
        }

      } else {
        result = gf > ga ? "W" : "L";
      }

      const pp = integer(1,5);
      const pk = integer(1,5);

      const ppg = Math.min(
        gf,
        pp,
        integer(0,2)
      );

      const ppga = Math.min(
        ga,
        pk,
        integer(0,2)
      );

      games.push({
        date: date.toISOString(),
        opponent,
        venue: random() > 0.5
          ? "Home"
          : "Away",
        rest,
        gf,
        ga,
        sf,
        sa,
        diff: gf - ga,
        pp,
        ppg,
        pk,
        ppga,
        result,
        overtime,
        month: date.toLocaleDateString(
          "en-US",
          {
            month: "long",
            timeZone: "UTC"
          }
        )
      });
    }

    return games.reverse();
  }

  function v122Current(name) {
    return v122BuildGames(
      name || selectedTeam.name
    );
  }

  function v122Sum(list,key) {
    return list.reduce(
      (total,game) =>
        total + Number(game[key] || 0),
      0
    );
  }

  function v122Calculate(list) {
    const gp = list.length;

    const wins = list.filter(
      game => game.result === "W"
    ).length;

    const losses = list.filter(
      game => game.result === "L"
    ).length;

    const otl = list.filter(
      game => game.result === "OTL"
    ).length;

    const points = wins * 2 + otl;

    const gf = v122Sum(list,"gf");
    const ga = v122Sum(list,"ga");
    const sf = v122Sum(list,"sf");
    const sa = v122Sum(list,"sa");

    const pp = v122Sum(list,"pp");
    const ppg = v122Sum(list,"ppg");

    const pk = v122Sum(list,"pk");
    const ppga = v122Sum(list,"ppga");

    const shPct = sf ? gf / sf * 100 : 0;

    const svPct = sa
      ? (sa - ga) / sa * 100
      : 0;

    return {
      gp,
      wins,
      losses,
      otl,
      points,
      record: wins + "-" + losses + "-" + otl,

      pointPct: gp
        ? points / (gp * 2) * 100
        : 0,

      winPct: gp
        ? wins / gp * 100
        : 0,

      gf,
      ga,
      sf,
      sa,

      diff: gf - ga,

      gpg: gp ? gf / gp : 0,
      gapg: gp ? ga / gp : 0,
      sfpg: gp ? sf / gp : 0,
      sapg: gp ? sa / gp : 0,

      ppPct: pp ? ppg / pp * 100 : 0,

      pkPct: pk
        ? (pk - ppga) / pk * 100
        : 0,

      shPct,
      svPct,
      pdo: shPct + svPct,

      shotShare: sf + sa
        ? sf / (sf + sa) * 100
        : 0,

      shutouts: list.filter(
        game => game.ga === 0
      ).length
    };
  }

  function v122Format(value, digits = 2) {
    return Number.isFinite(value)
      ? value.toFixed(digits)
      : "—";
  }

  function v122Pct(value) {
    return v122Format(value,1) + "%";
  }

  function v122Signed(value) {
    return (value > 0 ? "+" : "") + value;
  }

  function v122Demo(container) {
    container.appendChild(el(
      "div",
      "stp-demo",
      "DEMO MODE — All statistics in the NHL analytics sections below are fictional test data. They do not represent actual team performance, standings or historical results."
    ));
  }

  function v122Cards(parent,items) {
    const grid = el("div","stp-grid");

    items.forEach(([label,value]) => {
      grid.appendChild(stat(label,value));
    });

    parent.appendChild(grid);
  }

  function v122Table(parent,headers,rows) {
    const wrap = el(
      "div",
      "stp-v122-table-wrap"
    );

    const table = el(
      "table",
      "stp-v122-table"
    );

    const head = el("thead");
    const heading = el("tr");

    headers.forEach(label => {
      heading.appendChild(
        el("th","",label)
      );
    });

    head.appendChild(heading);
    table.appendChild(head);

    const body = el("tbody");

    rows.forEach(values => {
      const row = el("tr");

      values.forEach(value => {
        row.appendChild(
          el("td","",value ?? "—")
        );
      });

      body.appendChild(row);
    });

    table.appendChild(body);
    wrap.appendChild(table);
    parent.appendChild(wrap);
  }

  function v122Select(
    parent,
    label,
    options,
    value,
    callback
  ) {
    const control = el(
      "label",
      "stp-v122-control",
      label
    );

    const select = el("select");

    options.forEach(([key,name]) => {
      const option = el("option","",name);

      option.value = key;
      option.selected =
        String(key) === String(value);

      select.appendChild(option);
    });

    select.onchange = () => {
      callback(select.value);
      render();
    };

    control.appendChild(select);
    parent.appendChild(control);
  }

  function v122RangeControl(parent) {
    v122Select(
      parent,
      "Game Range",
      [
        [5,"Last 5 Games"],
        [10,"Last 10 Games"],
        [20,"Last 20 Games"],
        [32,"Full Demo Season"]
      ],
      v122Range,
      value => v122Range = Number(value)
    );
  }

  function v122Selected() {
    return v122Current().slice(
      0,v122Range
    );
  }

  function v122Date(value) {
    return new Date(value)
      .toLocaleDateString("en-US",{
        month: "short",
        day: "numeric",
        timeZone: "UTC"
      });
  }

  function v122Form(parent,list) {
    const form = el(
      "div",
      "stp-v122-form"
    );

    list.slice(0,10)
      .reverse()
      .forEach(game => {
        const result = el(
          "div",
          "stp-v122-result",
          game.result
        );

        result.style.background =
          game.result === "W"
            ? "#166534"
            : game.result === "L"
              ? "#991b1b"
              : "#854d0e";

        result.title =
          v122Date(game.date) +
          " vs " + game.opponent +
          " • " + game.gf +
          "-" + game.ga;

        form.appendChild(result);
      });

    parent.appendChild(form);

    parent.appendChild(el(
      "p",
      "stp-muted",
      "Oldest to newest • Most recent game on the right"
    ));
  }

  function v122Overview(container) {
    const list = v122Current();
    const s = v122Calculate(list);

    v122Demo(container);

    const panel = section(
      "Demonstration Season Overview"
    );

    v122Cards(panel,[
      ["Record",s.record],
      ["Games Played",s.gp],
      ["Points",s.points],
      ["Points Percentage",v122Pct(s.pointPct)],
      ["Goal Differential",v122Signed(s.diff)],
      ["Last 10",v122Calculate(
        list.slice(0,10)
      ).record]
    ]);

    panel.appendChild(el(
      "h3","","Recent Form"
    ));

    v122Form(panel,list);

    container.appendChild(panel);

    const performance = section(
      "Offensive & Defensive Performance"
    );

    v122Cards(performance,[
      ["Goals / Game",v122Format(s.gpg)],
      ["Goals Against / Game",v122Format(s.gapg)],
      ["Shots / Game",v122Format(s.sfpg)],
      ["Shots Against / Game",v122Format(s.sapg)],
      ["Power Play",v122Pct(s.ppPct)],
      ["Penalty Kill",v122Pct(s.pkPct)]
    ]);

    container.appendChild(performance);
  }

  function v122Season(container) {
    v122Demo(container);

    const panel = section(
      "NHL Season Statistics"
    );

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    v122RangeControl(controls);
    panel.appendChild(controls);

    const s = v122Calculate(
      v122Selected()
    );

    v122Cards(panel,[
      ["Games Played",s.gp],
      ["Record",s.record],
      ["Points",s.points],
      ["Points %",v122Pct(s.pointPct)],
      ["Win %",v122Pct(s.winPct)],
      ["Goal Differential",v122Signed(s.diff)]
    ]);

    container.appendChild(panel);

    const offense = section(
      "Offensive Statistics"
    );

    v122Cards(offense,[
      ["Goals For",s.gf],
      ["Goals / Game",v122Format(s.gpg)],
      ["Shots For",s.sf],
      ["Shots / Game",v122Format(s.sfpg)],
      ["Shooting %",v122Pct(s.shPct)],
      ["Power Play %",v122Pct(s.ppPct)]
    ]);

    container.appendChild(offense);

    const defense = section(
      "Defensive Statistics"
    );

    v122Cards(defense,[
      ["Goals Against",s.ga],
      ["Goals Against / Game",v122Format(s.gapg)],
      ["Shots Against",s.sa],
      ["Shots Against / Game",v122Format(s.sapg)],
      ["Save %",v122Pct(s.svPct)],
      ["Penalty Kill %",v122Pct(s.pkPct)],
      ["Shutouts",s.shutouts]
    ]);

    container.appendChild(defense);
  }

  function v122History(container) {
    v122Demo(container);

    const panel = section(
      "Historical Season Performance"
    );

    const rows = [];

    for (let year = 2026; year >= 2021; year--) {

      const s = v122Calculate(
        v122BuildGames(
          selectedTeam.name,
          year,
          year === 2026 ? 32 : 82
        )
      );

      rows.push([
        year + "-" + String(year + 1).slice(-2),
        s.gp,
        s.record,
        s.points,
        v122Pct(s.pointPct),
        s.gf,
        s.ga,
        v122Signed(s.diff),
        v122Pct(s.ppPct),
        v122Pct(s.pkPct)
      ]);
    }

    v122Table(panel,[
      "Season",
      "GP",
      "Record",
      "PTS",
      "PTS%",
      "GF",
      "GA",
      "DIFF",
      "PP%",
      "PK%"
    ],rows);

    panel.appendChild(el(
      "p",
      "stp-muted",
      "These are generated sample seasons, not historical NHL records."
    ));

    container.appendChild(panel);
  }

  function v122Splits(container) {
    v122Demo(container);

    const panel = section(
      "Team Performance Splits"
    );

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    v122Select(
      controls,
      "Split By",
      [
        ["venue","Home / Away"],
        ["opponent","Opponent"],
        ["month","Month"],
        ["rest","Days of Rest"]
      ],
      v122Split,
      value => v122Split = value
    );

    panel.appendChild(controls);

    const groups = new Map();

    v122Current().forEach(game => {

      let key = game[v122Split];

      if (v122Split === "rest") {
        key = game.rest === null
          ? "Season Opener"
          : game.rest === 0
            ? "Back-to-Back"
            : game.rest + " Days Rest";
      }

      if (!groups.has(key)) {
        groups.set(key,[]);
      }

      groups.get(key).push(game);
    });

    const rows = [...groups.entries()]
      .map(([name,list]) => {

        const s = v122Calculate(list);

        return [
          name,
          s.gp,
          s.record,
          v122Pct(s.pointPct),
          v122Format(s.gpg),
          v122Format(s.gapg),
          v122Format(s.sfpg),
          v122Format(s.sapg),
          v122Pct(s.ppPct),
          v122Pct(s.pkPct)
        ];
      });

    v122Table(panel,[
      "Split",
      "GP",
      "Record",
      "PTS%",
      "GF/G",
      "GA/G",
      "SF/G",
      "SA/G",
      "PP%",
      "PK%"
    ],rows);

    container.appendChild(panel);
  }

  function v122MetricValue(list,metric) {
    if (!list.length) return 0;

    const s = v122Calculate(list);

    const values = {
      gf: s.gpg,
      ga: s.gapg,
      sf: s.sfpg,
      sa: s.sapg,
      diff: s.diff / s.gp,
      ppPct: s.ppPct,
      pkPct: s.pkPct,
      shPct: s.shPct,
      svPct: s.svPct,
      pdo: s.pdo
    };

    return values[metric] ?? 0;
  }

  function v122SVG(tag,attributes = {}) {
    const node = document.createElementNS(
      "http://www.w3.org/2000/svg",
      tag
    );

    Object.entries(attributes)
      .forEach(([key,value]) => {
        node.setAttribute(key,value);
      });

    return node;
  }

  function v122SVGText(
    svg,x,y,text,anchor = "middle"
  ) {
    const node = v122SVG("text",{
      x,
      y,
      fill: "#9aa9bd",
      "font-size": 11,
      "text-anchor": anchor
    });

    node.textContent = text;

    svg.appendChild(node);
  }

  function v122Chart(
    parent,
    list,
    metric,
    rollingSize
  ) {
    const ordered = [...list].reverse();

    if (!ordered.length) return;

    const values = ordered.map(game =>
      v122MetricValue([game],metric)
    );

    const rolling = ordered.map((game,i) =>
      v122MetricValue(
        ordered.slice(
          Math.max(0,i - rollingSize + 1),
          i + 1
        ),
        metric
      )
    );

    const width = 950;
    const height = 330;

    const left = 60;
    const right = 25;
    const top = 25;
    const bottom = 60;

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const minimum = Math.min(
      0,...values,...rolling
    );

    const maximum = Math.max(
      1,...values,...rolling
    ) * 1.12;

    const y = value =>
      top +
      (maximum - value) /
      (maximum - minimum) *
      plotHeight;

    const spacing =
      plotWidth / ordered.length;

    const x = i =>
      left + spacing * (i + 0.5);

    const wrap = el(
      "div",
      "stp-v122-chart"
    );

    const svg = v122SVG("svg",{
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label":
        v122Metrics[metric] + " trend chart"
    });

    for (let i = 0; i <= 5; i++) {

      const value = minimum +
        (maximum - minimum) * i / 5;

      svg.appendChild(v122SVG("line",{
        x1: left,
        x2: width - right,
        y1: y(value),
        y2: y(value),
        stroke: "#26344b",
        "stroke-dasharray": "4 4"
      }));

      v122SVGText(
        svg,
        left - 10,
        y(value) + 4,
        v122Format(value,1),
        "end"
      );
    }

    values.forEach((value,i) => {

      const barWidth = Math.min(
        34,
        spacing * 0.68
      );

      const bar = v122SVG("rect",{
        x: x(i) - barWidth / 2,
        y: Math.min(y(value),y(0)),
        width: barWidth,
        height: Math.abs(y(value)-y(0)),
        rx: 3,
        fill: value < 0
          ? "#ef4444"
          : "#43a5ff"
      });

      const tooltip = v122SVG("title");

      tooltip.textContent =
        v122Date(ordered[i].date) +
        " vs " + ordered[i].opponent +
        ": " + v122Format(value);

      bar.appendChild(tooltip);
      svg.appendChild(bar);

      if (
        ordered.length <= 12 ||
        i % 3 === 0
      ) {
        v122SVGText(
          svg,
          x(i),
          height - 30,
          v122Date(ordered[i].date)
        );
      }
    });

    svg.appendChild(v122SVG("polyline",{
      points: rolling.map(
        (value,i) => x(i) + "," + y(value)
      ).join(" "),
      fill: "none",
      stroke: "#ffd166",
      "stroke-width": 3,
      "stroke-linejoin": "round"
    }));

    rolling.forEach((value,i) => {

      const dot = v122SVG("circle",{
        cx: x(i),
        cy: y(value),
        r: 3,
        fill: "#ffd166"
      });

      const tooltip = v122SVG("title");

      tooltip.textContent =
        "Rolling average: " +
        v122Format(value);

      dot.appendChild(tooltip);
      svg.appendChild(dot);
    });

    wrap.appendChild(svg);
    parent.appendChild(wrap);

    const legend = el(
      "div",
      "stp-v122-legend"
    );

    legend.append(
      el("span","","🔵 Individual Game"),
      el(
        "span",
        "",
        "🟡 Rolling " + rollingSize + " Games"
      )
    );

    parent.appendChild(legend);
  }

  function v122Trends(container) {
    v122Demo(container);

    const panel = section(
      "Interactive Team Performance Trends"
    );

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    v122RangeControl(controls);

    v122Select(
      controls,
      "Statistic",
      Object.entries(v122Metrics),
      v122Metric,
      value => v122Metric = value
    );

    v122Select(
      controls,
      "Rolling Average",
      [
        [3,"3 Games"],
        [5,"5 Games"],
        [10,"10 Games"]
      ],
      v122Rolling,
      value => v122Rolling = Number(value)
    );

    panel.appendChild(controls);

    const list = v122Selected();

    const values = list.map(game =>
      v122MetricValue([game],v122Metric)
    );

    v122Cards(panel,[
      [
        "Selected Range Average",
        v122Format(
          v122MetricValue(list,v122Metric)
        )
      ],
      [
        "Highest Game",
        v122Format(Math.max(...values))
      ],
      [
        "Lowest Game",
        v122Format(Math.min(...values))
      ],
      [
        "Most Recent Game",
        v122Format(values[0])
      ]
    ]);

    v122Chart(
      panel,
      list,
      v122Metric,
      v122Rolling
    );

    container.appendChild(panel);

    const logs = section(
      "Demonstration Game Logs"
    );

    v122Table(logs,[
      "Date",
      "Opponent",
      "Venue",
      "Result",
      "GF",
      "GA",
      "SF",
      "SA",
      "PP%",
      "PK%"
    ],list.map(game => [
      v122Date(game.date),
      game.opponent,
      game.venue,
      game.result,
      game.gf,
      game.ga,
      game.sf,
      game.sa,
      v122Pct(
        v122MetricValue([game],"ppPct")
      ),
      v122Pct(
        v122MetricValue([game],"pkPct")
      )
    ]));

    container.appendChild(logs);
  }

  function v122Streak(list,condition) {
    let current = 0;
    let longest = 0;
    let running = 0;

    for (const game of list) {
      if (!condition(game)) break;
      current++;
    }

    list.forEach(game => {
      if (condition(game)) {
        running++;
        longest = Math.max(
          longest,running
        );
      } else {
        running = 0;
      }
    });

    return [current,longest];
  }

  function v122HitRates(container) {
    const panel = section(
      "Statistical Hit Rate Analysis"
    );

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    v122Select(
      controls,
      "Statistic",
      Object.entries(v122Metrics),
      v122Metric,
      value => {
        v122Metric = value;

        v122Target =
          ["sf","sa"].includes(value)
            ? 30
            : value === "pdo"
              ? 100
              : value === "svPct"
                ? 90
                : value === "pkPct"
                  ? 80
                  : value === "ppPct"
                    ? 20
                    : value === "shPct"
                      ? 10
                      : value === "diff"
                        ? 0
                        : 3;
      }
    );

    v122Select(
      controls,
      "Condition",
      [
        ["over","Over"],
        ["under","Under"],
        ["atleast","At Least"],
        ["atmost","At Most"]
      ],
      v122Direction,
      value => v122Direction = value
    );

    const targetControl = el(
      "label",
      "stp-v122-control",
      "Statistical Target"
    );

    const target = el("input");

    target.type = "number";
    target.step = "0.5";
    target.value = v122Target;

    target.onchange = () => {
      if (
        target.value !== "" &&
        Number.isFinite(Number(target.value))
      ) {
        v122Target = Number(target.value);
        render();
      }
    };

    targetControl.appendChild(target);
    controls.appendChild(targetControl);

    panel.appendChild(controls);

    const list = v122Current();

    [5,10,20,32].forEach(range => {

      const sample = list.slice(0,range);

      const hits = sample.filter(game => {

        const value = v122MetricValue(
          [game],v122Metric
        );

        if (v122Direction === "under") {
          return value < v122Target;
        }

        if (v122Direction === "atleast") {
          return value >= v122Target;
        }

        if (v122Direction === "atmost") {
          return value <= v122Target;
        }

        return value > v122Target;
      }).length;

      const percentage =
        hits / sample.length * 100;

      panel.appendChild(el(
        "div",
        "",
        (range === 32
          ? "Full Demo Season"
          : "Last " + range + " Games") +
        " • " + hits + "/" + sample.length +
        " • " + v122Pct(percentage)
      ));

      const bar = el(
        "div",
        "stp-v122-bar"
      );

      const fill = el(
        "div",
        "stp-v122-bar-fill"
      );

      fill.style.width = percentage + "%";
      fill.style.background = "#43a5ff";

      bar.appendChild(fill);
      panel.appendChild(bar);
    });

    panel.appendChild(el(
      "p",
      "stp-muted",
      "Demonstration hit rates are not predictions or actual betting probabilities."
    ));

    container.appendChild(panel);
  }

  function v122Analytics(container) {
    v122Demo(container);

    const list = v122Current();
    const s = v122Calculate(list);

    const panel = section(
      "Advanced Team Metrics"
    );

    v122Cards(panel,[
      ["PDO",v122Format(s.pdo,1)],
      ["Shooting %",v122Pct(s.shPct)],
      ["Save %",v122Pct(s.svPct)],
      ["Shot Share",v122Pct(s.shotShare)],
      ["Points %",v122Pct(s.pointPct)],
      [
        "Goal Differential / Game",
        v122Format(s.diff / s.gp)
      ],
      [
        "Special Teams Index",
        v122Format(s.ppPct + s.pkPct,1)
      ],
      [
        "Shot Differential / Game",
        v122Format(s.sfpg - s.sapg)
      ]
    ]);

    panel.appendChild(el(
      "p",
      "stp-muted",
      "PDO = shooting percentage + save percentage. Shot share uses shots on goal, not all shot attempts. These are all-situation demo metrics, not five-on-five NHL metrics."
    ));

    container.appendChild(panel);

    const consistency = section(
      "Scoring Consistency"
    );

    const mean = s.gpg;

    const deviation = Math.sqrt(
      list.reduce(
        (total,game) =>
          total + Math.pow(game.gf - mean,2),
        0
      ) / list.length
    );

    v122Cards(consistency,[
      [
        "Average Goals",
        v122Format(mean)
      ],
      [
        "Goals Standard Deviation",
        v122Format(deviation)
      ],
      [
        "Games With 3+ Goals",
        list.filter(game => game.gf >= 3).length
      ],
      [
        "Games Allowing 2 or Fewer",
        list.filter(game => game.ga <= 2).length
      ],
      [
        "Highest Scoring Game",
        Math.max(...list.map(game => game.gf))
      ],
      [
        "Lowest Scoring Game",
        Math.min(...list.map(game => game.gf))
      ]
    ]);

    container.appendChild(consistency);

    const streaks = section(
      "Team Streaks"
    );

    const conditions = [
      ["Winning Streak",game => game.result === "W"],
      ["Losing Streak",game => game.result !== "W"],
      ["Point Streak",game => game.result !== "L"],
      ["3+ Goals",game => game.gf >= 3],
      ["2 or Fewer Goals Against",game => game.ga <= 2]
    ];

    v122Table(streaks,[
      "Streak",
      "Current",
      "Longest"
    ],conditions.map(([label,condition]) => [
      label,
      ...v122Streak(list,condition)
    ]));

    container.appendChild(streaks);

    const recent = section(
      "Recent Performance Comparison"
    );

    v122Table(recent,[
      "Range",
      "Record",
      "PTS%",
      "GF/G",
      "GA/G",
      "SF/G",
      "SA/G",
      "PDO"
    ],[5,10,20,32].map(range => {

      const stats = v122Calculate(
        list.slice(0,range)
      );

      return [
        range === 32
          ? "Season"
          : "Last " + range,
        stats.record,
        v122Pct(stats.pointPct),
        v122Format(stats.gpg),
        v122Format(stats.gapg),
        v122Format(stats.sfpg),
        v122Format(stats.sapg),
        v122Format(stats.pdo,1)
      ];
    }));

    container.appendChild(recent);

    v122HitRates(container);
  }

  function v122Compare(container) {
    v122Demo(container);

    const panel = section(
      "NHL Team Comparison"
    );

    const opponents = nhl
      .map(team => team[0])
      .filter(name => name !== selectedTeam.name)
      .sort();

    if (!opponents.includes(v122Opponent)) {
      v122Opponent = opponents[0];
    }

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    v122Select(
      controls,
      "Compare Against",
      opponents.map(name => [name,name]),
      v122Opponent,
      value => v122Opponent = value
    );

    v122RangeControl(controls);

    panel.appendChild(controls);

    const names = [
      selectedTeam.name,
      v122Opponent
    ];

    const teamCards = el(
      "div",
      "stp-v122-compare"
    );

    names.forEach(name => {

      const card = el(
        "div",
        "stp-v122-team",
        name
      );

      card.style.background =
        "linear-gradient(135deg,#" +
        (teamColors[name] || "26344B") +
        ",#111827)";

      teamCards.appendChild(card);
    });

    panel.appendChild(teamCards);

    const a = v122Calculate(
      v122Current(names[0]).slice(0,v122Range)
    );

    const b = v122Calculate(
      v122Current(names[1]).slice(0,v122Range)
    );

    v122Table(panel,[
      "Statistic",
      names[0],
      names[1]
    ],[
      ["Record",a.record,b.record],
      ["Points",a.points,b.points],
      ["Points %",v122Pct(a.pointPct),v122Pct(b.pointPct)],
      ["Goals / Game",v122Format(a.gpg),v122Format(b.gpg)],
      ["Goals Against / Game",v122Format(a.gapg),v122Format(b.gapg)],
      ["Shots / Game",v122Format(a.sfpg),v122Format(b.sfpg)],
      ["Shots Against / Game",v122Format(a.sapg),v122Format(b.sapg)],
      ["Power Play %",v122Pct(a.ppPct),v122Pct(b.ppPct)],
      ["Penalty Kill %",v122Pct(a.pkPct),v122Pct(b.pkPct)],
      ["Shooting %",v122Pct(a.shPct),v122Pct(b.shPct)],
      ["Save %",v122Pct(a.svPct),v122Pct(b.svPct)],
      ["PDO",v122Format(a.pdo,1),v122Format(b.pdo,1)],
      ["Goal Differential",v122Signed(a.diff),v122Signed(b.diff)]
    ]);

    container.appendChild(panel);

    const charts = section(
      "Visual Performance Comparison"
    );

    const comparisons = [
      ["Goals / Game",a.gpg,b.gpg],
      ["Goals Against / Game",a.gapg,b.gapg],
      ["Shots / Game",a.sfpg,b.sfpg],
      ["Shots Against / Game",a.sapg,b.sapg],
      ["Power Play %",a.ppPct,b.ppPct],
      ["Penalty Kill %",a.pkPct,b.pkPct],
      ["Points %",a.pointPct,b.pointPct]
    ];

    const legend = el(
      "div",
      "stp-v122-legend"
    );

    legend.append(
      el("span","","🔵 " + names[0]),
      el("span","","🟠 " + names[1])
    );

    charts.appendChild(legend);

    comparisons.forEach(([label,x,y]) => {

      charts.appendChild(el(
        "h3","",label
      ));

      const maximum = Math.max(x,y,1);

      [x,y].forEach((value,i) => {

        charts.appendChild(el(
          "div",
          "stp-muted",
          names[i] + " • " + v122Format(value)
        ));

        const bar = el(
          "div",
          "stp-v122-bar"
        );

        const fill = el(
          "div",
          "stp-v122-bar-fill"
        );

        fill.style.width =
          value / maximum * 100 + "%";

        fill.style.background =
          i === 0 ? "#43a5ff" : "#fb923c";

        bar.appendChild(fill);
        charts.appendChild(bar);
      });
    });

    charts.appendChild(el(
      "p",
      "stp-muted",
      "Bars compare statistical magnitude. A larger value is not necessarily better, particularly for defensive statistics."
    ));

    container.appendChild(charts);
  }

  /* CONNECT NHL ANALYTICS TO EXISTING TABS */

  const v122PreviousOverview = renderOverview;

  renderOverview = function(container) {

    v122PreviousOverview(container);

    if (selectedTeam?.league === "NHL") {
      v122Overview(container);
    }
  };

  const v122PreviousComingSoon =
    renderComingSoon;

  renderComingSoon = function(container) {

    if (selectedTeam?.league !== "NHL") {
      return v122PreviousComingSoon(container);
    }

    switch(activeTab) {

      case "Season Stats":
        return v122Season(container);

      case "History":
        return v122History(container);

      case "Splits":
        return v122Splits(container);

      case "Trends":
        return v122Trends(container);

      case "Analytics":
        return v122Analytics(container);

      case "Compare":
        return v122Compare(container);

      default:
        return v122PreviousComingSoon(container);
    }
  };

  const v122PreviousOpen =
    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile =
    function(team) {

      v122Range = 10;
      v122Metric = "gf";
      v122Rolling = 5;
      v122Split = "venue";
      v122Target = 3;
      v122Direction = "over";

      return v122PreviousOpen(team);
    };

  console.log(
    "Sports Edge Team Profiles V12.2 loaded successfully."
  );

})();


})();
