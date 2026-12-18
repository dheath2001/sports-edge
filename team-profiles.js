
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

    
  /* ==========================================
     V12.3 — NFL ADVANCED TEAM ANALYTICS
     FICTIONAL DEMONSTRATION DATA ONLY
  ========================================== */

  let v123Range = 10;
  let v123Metric = "pf";
  let v123Rolling = 3;
  let v123Split = "venue";
  let v123Target = 24.5;
  let v123Direction = "over";
  let v123Opponent = "Kansas City Chiefs";
  let v123SeasonYear = 2026;

  const v123Divisions = {
    "AFC East": [
      "Buffalo Bills",
      "Miami Dolphins",
      "New England Patriots",
      "New York Jets"
    ],
    "AFC North": [
      "Baltimore Ravens",
      "Cincinnati Bengals",
      "Cleveland Browns",
      "Pittsburgh Steelers"
    ],
    "AFC South": [
      "Houston Texans",
      "Indianapolis Colts",
      "Jacksonville Jaguars",
      "Tennessee Titans"
    ],
    "AFC West": [
      "Denver Broncos",
      "Kansas City Chiefs",
      "Las Vegas Raiders",
      "Los Angeles Chargers"
    ],
    "NFC East": [
      "Dallas Cowboys",
      "New York Giants",
      "Philadelphia Eagles",
      "Washington Commanders"
    ],
    "NFC North": [
      "Chicago Bears",
      "Detroit Lions",
      "Green Bay Packers",
      "Minnesota Vikings"
    ],
    "NFC South": [
      "Atlanta Falcons",
      "Carolina Panthers",
      "New Orleans Saints",
      "Tampa Bay Buccaneers"
    ],
    "NFC West": [
      "Arizona Cardinals",
      "Los Angeles Rams",
      "San Francisco 49ers",
      "Seattle Seahawks"
    ]
  };

  const v123Teams = Object.values(
    v123Divisions
  ).flat();

  const v123Metrics = {
    pf: "Points Scored",
    pa: "Points Allowed",
    diff: "Point Differential",
    yards: "Total Offensive Yards",
    pass: "Passing Yards",
    rush: "Rushing Yards",
    yardsAllowed: "Total Yards Allowed",
    passAllowed: "Passing Yards Allowed",
    rushAllowed: "Rushing Yards Allowed",
    thirdPct: "Third Down %",
    redPct: "Red Zone TD %",
    takeaways: "Takeaways",
    giveaways: "Giveaways",
    turnoverDiff: "Turnover Differential",
    sacks: "Defensive Sacks",
    sacksAllowed: "Sacks Allowed",
    ypp: "Yards Per Play",
    possession: "Possession Minutes",
    penalties: "Penalties",
    penaltyYards: "Penalty Yards"
  };

  const v123Defaults = {
    pf: 24.5,
    pa: 21.5,
    diff: 0,
    yards: 350,
    pass: 250,
    rush: 100,
    yardsAllowed: 325,
    passAllowed: 225,
    rushAllowed: 100,
    thirdPct: 40,
    redPct: 60,
    takeaways: 1.5,
    giveaways: 1.5,
    turnoverDiff: 0,
    sacks: 2.5,
    sacksAllowed: 2.5,
    ypp: 5.5,
    possession: 30,
    penalties: 6.5,
    penaltyYards: 50
  };

  function v123Division(name) {
    return Object.keys(v123Divisions)
      .find(division =>
        v123Divisions[division].includes(name)
      ) || "Unknown";
  }

  function v123Demo(container) {
    container.appendChild(el(
      "div",
      "stp-demo",
      "DEMO MODE — All NFL statistics, rankings, schedules and historical results in these analytics sections are fictional. They do not represent actual NFL team performance."
    ));
  }

  /* GENERATE REPEATABLE DEMO SEASONS */

  function v123BuildGames(
    name,
    year = 2026,
    count = 14
  ) {
    const random = v122Random(
      v122Seed("NFL" + name + year)
    );

    const integer = (min,max) =>
      Math.floor(
        random() * (max-min+1)
      ) + min;

    const division = v123Division(name);

    const rivals = (
      v123Divisions[division] || []
    ).filter(team => team !== name);

    const opponents = v123Teams.filter(
      team => team !== name
    );

    const strength = 0.85 + random() * 0.3;

    const list = [];

    for (let i = 0; i < count; i++) {

      const opponent =
        i % 3 === 0 && rivals.length
          ? rivals[
              integer(0,rivals.length-1)
            ]
          : opponents[
              integer(0,opponents.length-1)
            ];

      const week = i + 1 + (i >= 7 ? 1 : 0);

      const date = new Date(Date.UTC(
        year,
        8,
        6 + (week-1)*7
      ));

      const pass = Math.round(
        integer(145,340) * strength
      );

      const rush = Math.round(
        integer(55,185) * strength
      );

      const passAllowed = integer(140,340);
      const rushAllowed = integer(55,185);

      const plays = integer(52,76);

      const yards = pass + rush;

      const yardsAllowed =
        passAllowed + rushAllowed;

      const thirdAttempts = integer(9,17);

      const thirdMade = Math.round(
        thirdAttempts *
        (0.25 + random()*0.35)
      );

      const redAttempts = integer(1,6);

      const redTD = integer(0,redAttempts);

      const otherTD = integer(0,2);

      const touchdowns = redTD + otherTD;

      const fieldGoals = integer(0,3);

      const pf = touchdowns*7 + fieldGoals*3;

      const pa =
        integer(0,5)*7 + integer(0,3)*3;

      const takeaways = integer(0,3);
      const giveaways = integer(0,3);

      const sacks = integer(0,6);
      const sacksAllowed = integer(0,6);

      const opponentDivision =
        v123Division(opponent);

      list.push({
        date: date.toISOString(),
        week,
        opponent,
        venue: i % 2 === 0 ? "Home" : "Away",

        month: date.toLocaleDateString(
          "en-US",
          {
            month: "long",
            timeZone: "UTC"
          }
        ),

        divisional:
          division === opponentDivision
            ? "Divisional"
            : "Non-Divisional",

        conference:
          division.slice(0,3) ===
          opponentDivision.slice(0,3)
            ? "Same Conference"
            : "Other Conference",

        pf,
        pa,
        diff: pf-pa,

        result:
          pf > pa ? "W" :
          pf < pa ? "L" : "T",

        pass,
        rush,
        yards,
        plays,

        passAllowed,
        rushAllowed,
        yardsAllowed,

        thirdAttempts,
        thirdMade,

        redAttempts,
        redTD,

        touchdowns,
        fieldGoals,

        takeaways,
        giveaways,

        turnoverDiff:
          takeaways-giveaways,

        sacks,
        sacksAllowed,

        possession:
          integer(1400,2200)/60,

        penalties: integer(2,12),
        penaltyYards: integer(15,100)
      });
    }

    return list.reverse();
  }

  function v123Current(name) {
    return v123BuildGames(
      name || selectedTeam.name,
      v123SeasonYear,
      v123SeasonYear === 2026 ? 14 : 17
    );
  }

  function v123Selected() {
    return v123Current().slice(
      0,v123Range
    );
  }

  function v123Sum(list,key) {
    return list.reduce(
      (total,game) =>
        total + Number(game[key] || 0),
      0
    );
  }

  function v123Calculate(list) {

    const gp = list.length;

    const wins = list.filter(
      game => game.result === "W"
    ).length;

    const losses = list.filter(
      game => game.result === "L"
    ).length;

    const ties = list.filter(
      game => game.result === "T"
    ).length;

    const sum = key =>
      v123Sum(list,key);

    const average = key =>
      gp ? sum(key)/gp : 0;

    const ratio = (a,b) =>
      b ? a/b*100 : 0;

    return {
      gp,
      wins,
      losses,
      ties,

      record:
        wins+"-"+losses+"-"+ties,

      winPct: gp
        ? (wins+ties*0.5)/gp*100
        : 0,

      pf: sum("pf"),
      pa: sum("pa"),
      diff: sum("diff"),

      ppg: average("pf"),
      papg: average("pa"),

      yards: sum("yards"),
      ypg: average("yards"),

      pass: sum("pass"),
      passpg: average("pass"),

      rush: sum("rush"),
      rushpg: average("rush"),

      yardsAllowed:
        sum("yardsAllowed"),

      yapg:
        average("yardsAllowed"),

      passAllowedpg:
        average("passAllowed"),

      rushAllowedpg:
        average("rushAllowed"),

      thirdPct: ratio(
        sum("thirdMade"),
        sum("thirdAttempts")
      ),

      redPct: ratio(
        sum("redTD"),
        sum("redAttempts")
      ),

      takeaways: sum("takeaways"),
      giveaways: sum("giveaways"),

      turnoverDiff:
        sum("turnoverDiff"),

      sacks: sum("sacks"),
      sacksAllowed: sum("sacksAllowed"),

      sackspg: average("sacks"),

      sacksAllowedpg:
        average("sacksAllowed"),

      ypp: sum("plays")
        ? sum("yards")/sum("plays")
        : 0,

      possession:
        average("possession"),

      penalties:
        sum("penalties"),

      penaltiespg:
        average("penalties"),

      penaltyYards:
        sum("penaltyYards"),

      penaltyYardspg:
        average("penaltyYards"),

      touchdowns:
        sum("touchdowns"),

      fieldGoals:
        sum("fieldGoals")
    };
  }

  function v123Format(value,digits=1) {
    return Number.isFinite(value)
      ? value.toFixed(digits)
      : "—";
  }

  function v123MetricValue(list,metric) {

    if (!list.length) return 0;

    const s = v123Calculate(list);

    if (metric === "thirdPct") {
      return s.thirdPct;
    }

    if (metric === "redPct") {
      return s.redPct;
    }

    if (metric === "ypp") {
      return s.ypp;
    }

    return v123Sum(
      list,metric
    )/list.length;
  }

  function v123MetricFormat(value,metric) {

    if (
      ["thirdPct","redPct"].includes(metric)
    ) {
      return v123Format(value)+"%";
    }

    return v123Format(value);
  }

  /* FILTER CONTROLS */

  function v123RangeControl(parent) {

    v122Select(
      parent,
      "Game Range",
      [
        [3,"Last 3 Games"],
        [5,"Last 5 Games"],
        [10,"Last 10 Games"],
        [17,"Full Demo Season"]
      ],
      v123Range,
      value => v123Range = Number(value)
    );
  }

  function v123SeasonControl(parent) {

    v122Select(
      parent,
      "Demo Season",
      [2026,2025,2024,2023,2022,2021]
        .map(year => [year,String(year)]),
      v123SeasonYear,
      value =>
        v123SeasonYear = Number(value)
    );
  }

  function v123Controls(panel) {

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    panel.appendChild(controls);

    return controls;
  }

  /* DEMO LEAGUE RANKINGS */

  function v123Rankings() {

    const teams = v123Teams.map(name => ({
      name,
      ...v123Calculate(v123Current(name))
    }));

    const rank = (metric,ascending=false) => {

      const sorted = [...teams].sort(
        (a,b) => ascending
          ? a[metric]-b[metric]
          : b[metric]-a[metric]
      );

      const selected = sorted.find(
        team => team.name === selectedTeam.name
      );

      if (!selected) return "—";

      return 1 + sorted.filter(team =>
        ascending
          ? team[metric] < selected[metric]
          : team[metric] > selected[metric]
      ).length;
    };

    return {
      scoring: rank("ppg"),
      offense: rank("ypg"),
      passing: rank("passpg"),
      rushing: rank("rushpg"),

      defense: rank("yapg",true),
      scoringDefense: rank("papg",true),

      passingDefense:
        rank("passAllowedpg",true),

      rushingDefense:
        rank("rushAllowedpg",true),

      thirdDown: rank("thirdPct"),
      redZone: rank("redPct"),
      turnovers: rank("turnoverDiff"),
      winPct: rank("winPct")
    };
  }

  function v123Rank(value) {
    return typeof value === "number"
      ? "#"+value+" / 32"
      : "—";
  }

  /* OVERVIEW */

  function v123Overview(container) {

    v123Demo(container);

    const list = v123Current();

    const s = v123Calculate(list);

    const ranks = v123Rankings();

    const panel = section(
      "NFL Demonstration Season Overview"
    );

    const controls = v123Controls(panel);

    v123SeasonControl(controls);

    v122Cards(panel,[
      ["Division",v123Division(selectedTeam.name)],
      ["Record",s.record],
      ["Games Played",s.gp],
      ["Win Percentage",v122Pct(s.winPct)],
      ["Point Differential",v122Signed(s.diff)],
      ["Demo League Win % Rank",v123Rank(ranks.winPct)],
      ["Last 5",v123Calculate(list.slice(0,5)).record],
      ["Turnover Differential",v122Signed(s.turnoverDiff)]
    ]);

    panel.appendChild(el(
      "h3","","Recent Form"
    ));

    v122Form(panel,list);

    container.appendChild(panel);

    const rankings = section(
      "Demonstration League Rankings"
    );

    v122Cards(rankings,[
      ["Total Offense",v123Rank(ranks.offense)],
      ["Scoring Offense",v123Rank(ranks.scoring)],
      ["Passing Offense",v123Rank(ranks.passing)],
      ["Rushing Offense",v123Rank(ranks.rushing)],
      ["Total Defense",v123Rank(ranks.defense)],
      ["Scoring Defense",v123Rank(ranks.scoringDefense)],
      ["Passing Defense",v123Rank(ranks.passingDefense)],
      ["Rushing Defense",v123Rank(ranks.rushingDefense)]
    ]);

    rankings.appendChild(el(
      "p",
      "stp-muted",
      "Rankings compare generated sample statistics across all 32 NFL teams. They are not actual NFL standings."
    ));

    container.appendChild(rankings);
  }

  /* SEASON STATISTICS */

  function v123Season(container) {

    v123Demo(container);

    const panel = section(
      "NFL Season Statistics"
    );

    const controls = v123Controls(panel);

    v123SeasonControl(controls);
    v123RangeControl(controls);

    const s = v123Calculate(
      v123Selected()
    );

    v122Cards(panel,[
      ["Games Played",s.gp],
      ["Record",s.record],
      ["Win %",v122Pct(s.winPct)],
      ["Points Scored",s.pf],
      ["Points Allowed",s.pa],
      ["Point Differential",v122Signed(s.diff)]
    ]);

    container.appendChild(panel);

    const offense = section(
      "Offensive Statistics"
    );

    v122Cards(offense,[
      ["Points / Game",v123Format(s.ppg)],
      ["Total Yards",s.yards],
      ["Yards / Game",v123Format(s.ypg)],
      ["Passing Yards",s.pass],
      ["Passing Yards / Game",v123Format(s.passpg)],
      ["Rushing Yards",s.rush],
      ["Rushing Yards / Game",v123Format(s.rushpg)],
      ["Yards / Play",v123Format(s.ypp,2)],
      ["Touchdowns",s.touchdowns],
      ["Third Down %",v122Pct(s.thirdPct)],
      ["Red Zone TD %",v122Pct(s.redPct)],
      ["Sacks Allowed",s.sacksAllowed]
    ]);

    container.appendChild(offense);

    const defense = section(
      "Defensive Statistics"
    );

    v122Cards(defense,[
      ["Points Allowed / Game",v123Format(s.papg)],
      ["Total Yards Allowed",s.yardsAllowed],
      ["Yards Allowed / Game",v123Format(s.yapg)],
      ["Passing Yards Allowed / Game",v123Format(s.passAllowedpg)],
      ["Rushing Yards Allowed / Game",v123Format(s.rushAllowedpg)],
      ["Defensive Sacks",s.sacks],
      ["Sacks / Game",v123Format(s.sackspg)],
      ["Takeaways",s.takeaways]
    ]);

    container.appendChild(defense);

    const discipline = section(
      "Possession, Turnovers & Discipline"
    );

    v122Cards(discipline,[
      ["Takeaways",s.takeaways],
      ["Giveaways",s.giveaways],
      ["Turnover Differential",v122Signed(s.turnoverDiff)],
      ["Possession Minutes / Game",v123Format(s.possession,2)],
      ["Penalties",s.penalties],
      ["Penalties / Game",v123Format(s.penaltiespg)],
      ["Penalty Yards",s.penaltyYards],
      ["Penalty Yards / Game",v123Format(s.penaltyYardspg)],
      ["Field Goals Made",s.fieldGoals]
    ]);

    container.appendChild(discipline);
  }

  /* HISTORICAL SEASONS */

  function v123History(container) {

    v123Demo(container);

    const panel = section(
      "Historical NFL Season Performance"
    );

    const rows = [];

    for (let year=2026;year>=2021;year--) {

      const s = v123Calculate(
        v123BuildGames(
          selectedTeam.name,
          year,
          year===2026 ? 14 : 17
        )
      );

      rows.push([
        year,
        s.gp,
        s.record,
        v122Pct(s.winPct),
        s.pf,
        s.pa,
        v122Signed(s.diff),
        v123Format(s.ypg),
        v123Format(s.yapg),
        v122Signed(s.turnoverDiff)
      ]);
    }

    v122Table(panel,[
      "Season",
      "GP",
      "Record",
      "Win %",
      "PF",
      "PA",
      "DIFF",
      "YDS/G",
      "YA/G",
      "TO DIFF"
    ],rows);

    container.appendChild(panel);

    const efficiency = section(
      "Historical Offensive Efficiency"
    );

    const efficiencyRows = [];

    for (let year=2026;year>=2021;year--) {

      const s = v123Calculate(
        v123BuildGames(
          selectedTeam.name,
          year,
          year===2026 ? 14 : 17
        )
      );

      efficiencyRows.push([
        year,
        v123Format(s.ppg),
        v123Format(s.passpg),
        v123Format(s.rushpg),
        v123Format(s.ypp,2),
        v122Pct(s.thirdPct),
        v122Pct(s.redPct)
      ]);
    }

    v122Table(efficiency,[
      "Season",
      "PTS/G",
      "PASS/G",
      "RUSH/G",
      "YDS/PLAY",
      "3RD%",
      "RZ TD%"
    ],efficiencyRows);

    efficiency.appendChild(el(
      "p",
      "stp-muted",
      "Historical rows are fictional sample seasons. Actual franchise records and playoff achievements will be connected separately."
    ));

    container.appendChild(efficiency);
  }

  /* TEAM SPLITS */

  function v123Splits(container) {

    v123Demo(container);

    const panel = section(
      "NFL Team Performance Splits"
    );

    const controls = v123Controls(panel);

    v123SeasonControl(controls);

    v122Select(
      controls,
      "Split By",
      [
        ["venue","Home / Away"],
        ["opponent","Opponent"],
        ["month","Month"],
        ["divisional","Divisional Games"],
        ["conference","Conference Games"],
        ["result","Wins / Losses / Ties"]
      ],
      v123Split,
      value => v123Split = value
    );

    const groups = new Map();

    v123Current().forEach(game => {

      const key = game[v123Split];

      if (!groups.has(key)) {
        groups.set(key,[]);
      }

      groups.get(key).push(game);
    });

    const rows = [...groups.entries()]
      .map(([label,list]) => {

        const s = v123Calculate(list);

        return [
          label,
          s.gp,
          s.record,
          v122Pct(s.winPct),
          v123Format(s.ppg),
          v123Format(s.papg),
          v123Format(s.passpg),
          v123Format(s.rushpg),
          v123Format(s.yapg),
          v122Pct(s.thirdPct),
          v122Pct(s.redPct),
          v122Signed(s.turnoverDiff)
        ];
      });

    v122Table(panel,[
      "Split",
      "GP",
      "Record",
      "Win %",
      "PF/G",
      "PA/G",
      "PASS/G",
      "RUSH/G",
      "YA/G",
      "3RD%",
      "RZ%",
      "TO DIFF"
    ],rows);

    container.appendChild(panel);
  }

  /* INTERACTIVE TREND CHARTS */

  function v123Chart(
    parent,
    list,
    metric,
    rollingSize
  ) {

    const ordered = [...list].reverse();

    if (!ordered.length) return;

    const values = ordered.map(game =>
      v123MetricValue([game],metric)
    );

    const rolling = ordered.map((game,i) =>
      v123MetricValue(
        ordered.slice(
          Math.max(0,i-rollingSize+1),
          i+1
        ),
        metric
      )
    );

    const width = 950;
    const height = 340;

    const left = 65;
    const right = 25;
    const top = 30;
    const bottom = 65;

    const plotWidth =
      width-left-right;

    const plotHeight =
      height-top-bottom;

    const minimum = Math.min(
      0,...values,...rolling
    );

    const maximum = Math.max(
      1,...values,...rolling
    )*1.12;

    const y = value =>
      top+
      (maximum-value)/
      (maximum-minimum)*
      plotHeight;

    const spacing =
      plotWidth/ordered.length;

    const x = i =>
      left+spacing*(i+0.5);

    const wrap = el(
      "div",
      "stp-v122-chart"
    );

    const svg = v122SVG("svg",{
      viewBox:
        "0 0 "+width+" "+height,

      role: "img",

      "aria-label":
        v123Metrics[metric]+" demo chart"
    });

    for (let i=0;i<=5;i++) {

      const value =
        minimum+
        (maximum-minimum)*i/5;

      svg.appendChild(
        v122SVG("line",{
          x1:left,
          x2:width-right,
          y1:y(value),
          y2:y(value),
          stroke:"#26344b",
          "stroke-dasharray":"4 4"
        })
      );

      v122SVGText(
        svg,
        left-10,
        y(value)+4,
        v123Format(value),
        "end"
      );
    }

    values.forEach((value,i) => {

      const barWidth = Math.min(
        45,spacing*0.65
      );

      const bar = v122SVG("rect",{
        x:x(i)-barWidth/2,
        y:Math.min(y(value),y(0)),
        width:barWidth,
        height:Math.abs(y(value)-y(0)),
        rx:4,
        fill:value<0
          ? "#ef4444"
          : "#43a5ff"
      });

      const tooltip = v122SVG("title");

      tooltip.textContent =
        "Week "+ordered[i].week+
        " vs "+ordered[i].opponent+
        " • "+
        v123MetricFormat(value,metric);

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      v122SVGText(
        svg,
        x(i),
        height-38,
        "W"+ordered[i].week
      );
    });

    svg.appendChild(
      v122SVG("polyline",{
        points:rolling.map(
          (value,i) =>
            x(i)+","+y(value)
        ).join(" "),

        fill:"none",
        stroke:"#ffd166",
        "stroke-width":3,
        "stroke-linejoin":"round"
      })
    );

    rolling.forEach((value,i) => {

      const dot = v122SVG("circle",{
        cx:x(i),
        cy:y(value),
        r:4,
        fill:"#ffd166"
      });

      const tooltip = v122SVG("title");

      tooltip.textContent =
        "Rolling average: "+
        v123MetricFormat(value,metric);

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
        "🟡 Rolling "+rollingSize+" Games"
      )
    );

    parent.appendChild(legend);

    parent.appendChild(el(
      "p",
      "stp-muted",
      "Rolling averages use the available games at the beginning of the selected range."
    ));
  }

  function v123Trends(container) {

    v123Demo(container);

    const panel = section(
      "Interactive NFL Performance Trends"
    );

    const controls = v123Controls(panel);

    v123SeasonControl(controls);
    v123RangeControl(controls);

    v122Select(
      controls,
      "Statistic",
      Object.entries(v123Metrics),
      v123Metric,
      value => {
        v123Metric = value;
        v123Target = v123Defaults[value];
      }
    );

    v122Select(
      controls,
      "Rolling Average",
      [
        [3,"3 Games"],
        [5,"5 Games"],
        [10,"10 Games"]
      ],
      v123Rolling,
      value => v123Rolling = Number(value)
    );

    const list = v123Selected();

    const values = list.map(game =>
      v123MetricValue([game],v123Metric)
    );

    v122Cards(panel,[
      [
        "Selected Range Average",
        v123MetricFormat(
          v123MetricValue(list,v123Metric),
          v123Metric
        )
      ],
      [
        "Highest Game",
        v123MetricFormat(
          Math.max(...values),
          v123Metric
        )
      ],
      [
        "Lowest Game",
        v123MetricFormat(
          Math.min(...values),
          v123Metric
        )
      ],
      [
        "Most Recent Game",
        v123MetricFormat(
          values[0],
          v123Metric
        )
      ]
    ]);

    v123Chart(
      panel,
      list,
      v123Metric,
      v123Rolling
    );

    container.appendChild(panel);

    const logs = section(
      "Demonstration Game Logs"
    );

    v122Table(logs,[
      "Week",
      "Date",
      "Opponent",
      "Venue",
      "Result",
      "PF",
      "PA",
      "YDS",
      "PASS",
      "RUSH",
      "YA",
      "3RD%",
      "RZ%",
      "TO DIFF"
    ],list.map(game => [
      game.week,
      v122Date(game.date),
      game.opponent,
      game.venue,
      game.result,
      game.pf,
      game.pa,
      game.yards,
      game.pass,
      game.rush,
      game.yardsAllowed,
      v122Pct(
        v123MetricValue([game],"thirdPct")
      ),
      v122Pct(
        v123MetricValue([game],"redPct")
      ),
      v122Signed(game.turnoverDiff)
    ]));

    container.appendChild(logs);
  }

  /* STATISTICAL HIT RATES */

  function v123Condition(value) {

    switch(v123Direction) {

      case "under":
        return value<v123Target;

      case "atleast":
        return value>=v123Target;

      case "atmost":
        return value<=v123Target;

      default:
        return value>v123Target;
    }
  }

  function v123HitRates(container) {

    const panel = section(
      "NFL Statistical Hit Rates"
    );

    const controls = v123Controls(panel);

    v122Select(
      controls,
      "Statistic",
      Object.entries(v123Metrics),
      v123Metric,
      value => {
        v123Metric = value;
        v123Target = v123Defaults[value];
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
      v123Direction,
      value => v123Direction = value
    );

    const targetControl = el(
      "label",
      "stp-v122-control",
      "Statistical Target"
    );

    const input = el("input");

    input.type = "number";
    input.step = "0.5";
    input.value = v123Target;

    input.onchange = () => {

      if (
        input.value !== "" &&
        Number.isFinite(Number(input.value))
      ) {
        v123Target = Number(input.value);
        render();
      }
    };

    targetControl.appendChild(input);
    controls.appendChild(targetControl);

    const list = v123Current();

    [3,5,10,17].forEach(range => {

      const sample = list.slice(0,range);

      const hits = sample.filter(game =>
        v123Condition(
          v123MetricValue(
            [game],v123Metric
          )
        )
      ).length;

      const pct =
        hits/sample.length*100;

      panel.appendChild(el(
        "div",
        "",
        (
          range===17
            ? "Full Demo Season"
            : "Last "+range+" Games"
        )+
        " • "+hits+"/"+sample.length+
        " • "+v122Pct(pct)
      ));

      const bar = el(
        "div",
        "stp-v122-bar"
      );

      const fill = el(
        "div",
        "stp-v122-bar-fill"
      );

      fill.style.width = pct+"%";
      fill.style.background = "#43a5ff";

      bar.appendChild(fill);
      panel.appendChild(bar);
    });

    panel.appendChild(el(
      "p",
      "stp-muted",
      "These fictional historical hit rates are not predictions, real betting probabilities or sportsbook odds."
    ));

    container.appendChild(panel);
  }

  /* ADVANCED ANALYTICS */

  function v123Analytics(container) {

    v123Demo(container);

    const list = v123Current();

    const s = v123Calculate(list);

    const panel = section(
      "Advanced NFL Team Metrics"
    );

    const controls = v123Controls(panel);

    v123SeasonControl(controls);

    v122Cards(panel,[
      [
        "Point Differential / Game",
        v123Format(s.diff/s.gp,2)
      ],
      [
        "Yard Differential / Game",
        v123Format(s.ypg-s.yapg)
      ],
      [
        "Yards / Play",
        v123Format(s.ypp,2)
      ],
      [
        "Turnover Differential / Game",
        v123Format(s.turnoverDiff/s.gp,2)
      ],
      [
        "Third Down Efficiency",
        v122Pct(s.thirdPct)
      ],
      [
        "Red Zone TD Efficiency",
        v122Pct(s.redPct)
      ],
      [
        "Passing Yard Share",
        v122Pct(s.yards ? s.pass/s.yards*100 : 0)
      ],
      [
        "Rushing Yard Share",
        v122Pct(s.yards ? s.rush/s.yards*100 : 0)
      ],
      [
        "Possession Share",
        v122Pct(s.possession/60*100)
      ],
      [
        "Sack Differential",
        v122Signed(s.sacks-s.sacksAllowed)
      ]
    ]);

    container.appendChild(panel);

    const consistency = section(
      "Scoring & Performance Consistency"
    );

    const deviation = Math.sqrt(
      list.reduce(
        (total,game) =>
          total+
          Math.pow(game.pf-s.ppg,2),
        0
      )/list.length
    );

    const closeGames = list.filter(
      game => Math.abs(game.diff)<=8
    );

    const closeStats =
      v123Calculate(closeGames);

    v122Cards(consistency,[
      ["Points / Game",v123Format(s.ppg)],
      ["Scoring Standard Deviation",v123Format(deviation,2)],
      ["Highest Scoring Game",Math.max(...list.map(game=>game.pf))],
      ["Lowest Scoring Game",Math.min(...list.map(game=>game.pf))],
      ["Games Scoring 24+",list.filter(game=>game.pf>=24).length],
      ["Games Allowing 20 or Fewer",list.filter(game=>game.pa<=20).length],
      ["One-Score Games",closeGames.length],
      ["One-Score Game Record",closeStats.record]
    ]);

    container.appendChild(consistency);

    const streaks = section(
      "NFL Team Streaks"
    );

    const conditions = [
      ["Winning Streak",game=>game.result==="W"],
      ["Losing Streak",game=>game.result==="L"],
      ["Unbeaten Streak",game=>game.result!=="L"],
      ["24+ Points",game=>game.pf>=24],
      ["300+ Offensive Yards",game=>game.yards>=300],
      ["100+ Rushing Yards",game=>game.rush>=100],
      ["250+ Passing Yards",game=>game.pass>=250],
      ["Positive Turnover Differential",game=>game.turnoverDiff>0],
      ["20 or Fewer Points Allowed",game=>game.pa<=20]
    ];

    v122Table(streaks,[
      "Streak",
      "Current",
      "Longest"
    ],conditions.map(([label,condition])=>[
      label,
      ...v122Streak(list,condition)
    ]));

    container.appendChild(streaks);

    const recent = section(
      "Recent Performance Comparison"
    );

    v122Table(recent,[
      "Range",
      "GP",
      "Record",
      "PF/G",
      "PA/G",
      "YDS/G",
      "YA/G",
      "3RD%",
      "RZ%",
      "TO DIFF"
    ],[3,5,10,17].map(range=>{

      const stats = v123Calculate(
        list.slice(0,range)
      );

      return [
        range===17
          ? "Season"
          : "Last "+range,

        stats.gp,
        stats.record,
        v123Format(stats.ppg),
        v123Format(stats.papg),
        v123Format(stats.ypg),
        v123Format(stats.yapg),
        v122Pct(stats.thirdPct),
        v122Pct(stats.redPct),
        v122Signed(stats.turnoverDiff)
      ];
    }));

    container.appendChild(recent);

    v123HitRates(container);
  }

  /* NFL TEAM COMPARISONS */

  function v123Compare(container) {

    v123Demo(container);

    const panel = section(
      "NFL Team Comparison"
    );

    const opponents = v123Teams.filter(
      name => name!==selectedTeam.name
    ).sort();

    if (!opponents.includes(v123Opponent)) {
      v123Opponent = opponents[0];
    }

    const controls = v123Controls(panel);

    v122Select(
      controls,
      "Compare Against",
      opponents.map(name=>[name,name]),
      v123Opponent,
      value => v123Opponent = value
    );

    v123SeasonControl(controls);
    v123RangeControl(controls);

    const names = [
      selectedTeam.name,
      v123Opponent
    ];

    const teamCards = el(
      "div",
      "stp-v122-compare"
    );

    names.forEach(name=>{

      const card = el(
        "div",
        "stp-v122-team"
      );

      card.style.background =
        "linear-gradient(135deg,#"+
        (teamColors[name]||"26344B")+
        ",#111827)";

      card.append(
        el("div","",name),
        el(
          "div",
          "stp-muted",
          v123Division(name)
        )
      );

      teamCards.appendChild(card);
    });

    panel.appendChild(teamCards);

    const a = v123Calculate(
      v123Current(names[0]).slice(
        0,v123Range
      )
    );

    const b = v123Calculate(
      v123Current(names[1]).slice(
        0,v123Range
      )
    );

    v122Table(panel,[
      "Statistic",
      names[0],
      names[1]
    ],[
      ["Games Played",a.gp,b.gp],
      ["Record",a.record,b.record],
      ["Win %",v122Pct(a.winPct),v122Pct(b.winPct)],
      ["Points / Game",v123Format(a.ppg),v123Format(b.ppg)],
      ["Points Allowed / Game",v123Format(a.papg),v123Format(b.papg)],
      ["Offensive Yards / Game",v123Format(a.ypg),v123Format(b.ypg)],
      ["Passing Yards / Game",v123Format(a.passpg),v123Format(b.passpg)],
      ["Rushing Yards / Game",v123Format(a.rushpg),v123Format(b.rushpg)],
      ["Yards Allowed / Game",v123Format(a.yapg),v123Format(b.yapg)],
      ["Passing Yards Allowed / Game",v123Format(a.passAllowedpg),v123Format(b.passAllowedpg)],
      ["Rushing Yards Allowed / Game",v123Format(a.rushAllowedpg),v123Format(b.rushAllowedpg)],
      ["Yards / Play",v123Format(a.ypp,2),v123Format(b.ypp,2)],
      ["Third Down %",v122Pct(a.thirdPct),v122Pct(b.thirdPct)],
      ["Red Zone TD %",v122Pct(a.redPct),v122Pct(b.redPct)],
      ["Takeaways",a.takeaways,b.takeaways],
      ["Giveaways",a.giveaways,b.giveaways],
      ["Turnover Differential",v122Signed(a.turnoverDiff),v122Signed(b.turnoverDiff)],
      ["Defensive Sacks",a.sacks,b.sacks],
      ["Sacks Allowed",a.sacksAllowed,b.sacksAllowed],
      ["Point Differential",v122Signed(a.diff),v122Signed(b.diff)]
    ]);

    container.appendChild(panel);

    const charts = section(
      "Visual Team Performance Comparison"
    );

    const comparisons = [
      ["Points / Game",a.ppg,b.ppg],
      ["Points Allowed / Game",a.papg,b.papg],
      ["Passing Yards / Game",a.passpg,b.passpg],
      ["Rushing Yards / Game",a.rushpg,b.rushpg],
      ["Yards Allowed / Game",a.yapg,b.yapg],
      ["Third Down %",a.thirdPct,b.thirdPct],
      ["Red Zone TD %",a.redPct,b.redPct],
      ["Yards / Play",a.ypp,b.ypp],
      ["Win %",a.winPct,b.winPct]
    ];

    const colors = [
      "#43a5ff",
      "#fb923c"
    ];

    const legend = el(
      "div",
      "stp-v122-legend"
    );

    legend.append(
      el("span","","🔵 "+names[0]),
      el("span","","🟠 "+names[1])
    );

    charts.appendChild(legend);

    comparisons.forEach(([label,x,y])=>{

      charts.appendChild(
        el("h3","",label)
      );

      const maximum = Math.max(x,y,1);

      [x,y].forEach((value,i)=>{

        charts.appendChild(el(
          "div",
          "stp-muted",
          names[i]+" • "+
          v123Format(value)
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
          value/maximum*100+"%";

        fill.style.background = colors[i];

        bar.appendChild(fill);

        charts.appendChild(bar);
      });
    });

    charts.appendChild(el(
      "p",
      "stp-muted",
      "Bars compare statistical magnitude. Higher values are not always better."
    ));

    container.appendChild(charts);

    const historical = section(
      "Historical Team Comparison"
    );

    const rows = [];

    for (let year=2026;year>=2021;year--) {

      const count =
        year===2026 ? 14 : 17;

      const first = v123Calculate(
        v123BuildGames(
          names[0],year,count
        )
      );

      const second = v123Calculate(
        v123BuildGames(
          names[1],year,count
        )
      );

      rows.push([
        year,
        first.record,
        second.record,
        v123Format(first.ppg),
        v123Format(second.ppg),
        v123Format(first.papg),
        v123Format(second.papg)
      ]);
    }

    v122Table(historical,[
      "Season",
      names[0]+" Record",
      names[1]+" Record",
      names[0]+" PF/G",
      names[1]+" PF/G",
      names[0]+" PA/G",
      names[1]+" PA/G"
    ],rows);

    container.appendChild(historical);
  }

  /* CONNECT NFL ANALYTICS */

  const v123PreviousOverview =
    renderOverview;

  renderOverview = function(container) {

    v123PreviousOverview(container);

    if (selectedTeam?.league==="NFL") {
      v123Overview(container);
    }
  };

  const v123PreviousComingSoon =
    renderComingSoon;

  renderComingSoon = function(container) {

    if (selectedTeam?.league!=="NFL") {
      return v123PreviousComingSoon(
        container
      );
    }

    switch(activeTab) {

      case "Season Stats":
        return v123Season(container);

      case "History":
        return v123History(container);

      case "Splits":
        return v123Splits(container);

      case "Trends":
        return v123Trends(container);

      case "Analytics":
        return v123Analytics(container);

      case "Compare":
        return v123Compare(container);

      default:
        return v123PreviousComingSoon(
          container
        );
    }
  };

  const v123PreviousOpen =
    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile =
    function(team) {

      v123Range = 10;
      v123Metric = "pf";
      v123Rolling = 3;
      v123Split = "venue";
      v123Target = 24.5;
      v123Direction = "over";
      v123SeasonYear = 2026;

      return v123PreviousOpen(team);
    };

  
  /* ==========================================
     V12.4 — NCAA FOOTBALL TEAM ANALYTICS
     FICTIONAL DEMONSTRATION DATA ONLY
  ========================================== */

  let v124Year = 2026;
  let v124Range = 12;
  let v124Metric = "pf";
  let v124Rolling = 3;
  let v124Split = "conferenceGame";
  let v124Target = 28.5;
  let v124Direction = "over";
  let v124Opponent = "";
  let v124DivisionFilter = "All";

  function v124IsCollege() {
    return selectedTeam?.league === "NCAA Football";
  }

  function v124Directory() {

    const entries =
      data["NCAA Football"] ||
      data.NCAAF ||
      [];

    const teams = new Map();

    entries.forEach(team => {

      if (!team?.[0]) return;

      teams.set(team[0],{
        name: team[0],
        group: String(team[1] || "")
      });
    });

    if (v124IsCollege()) {
      teams.set(selectedTeam.name,{
        name: selectedTeam.name,
        group: selectedTeam.group || ""
      });
    }

    return [...teams.values()].sort(
      (a,b) => a.name.localeCompare(b.name)
    );
  }

  function v124Team(name) {

    return v124Directory().find(
      team => team.name === name
    ) || {
      name,
      group: ""
    };
  }

  function v124Division(team) {

    const group = team.group || "";

    if (/\bFCS\b/i.test(group)) {
      return "FCS";
    }

    if (/\bFBS\b/i.test(group)) {
      return "FBS";
    }

    if (
      /SEC|ACC|Big Ten|Big 12|Mountain West|Sun Belt|Conference USA|C-USA|Mid-American|American Athletic|Pac-12/i.test(group)
    ) {
      return "FBS";
    }

    if (
      /Big Sky|Big South|Missouri Valley|Ivy League|Patriot League|Pioneer|Southland|Southern Conference|SWAC|MEAC|United Athletic|CAA|Northeast Conference|Ohio Valley/i.test(group)
    ) {
      return "FCS";
    }

    return "Unknown";
  }

  function v124Conference(team) {

    return String(team.group || "")
      .replace(/\bFBS\b|\bFCS\b/gi,"")
      .replace(/^[\s\-–—:|()]+/,"")
      .replace(/[\s\-–—:|()]+$/,"")
      .trim() || "Unknown";
  }

  function v124Demo(container) {

    container.appendChild(el(
      "div",
      "stp-demo",
      "DEMO MODE — All NCAA Football performance statistics, rankings, opponents and postseason outcomes below are fictional. They do not represent actual college football results."
    ));
  }

  /* COLLEGE STATISTICAL METRICS */

  const v124Metrics = {
    ...v123Metrics,
    totalTD: "Total Touchdowns",
    opponentStrength: "Opponent Strength Index"
  };

  const v124Defaults = {
    ...v123Defaults,
    pf: 28.5,
    pa: 24.5,
    yards: 400,
    pass: 250,
    rush: 150,
    totalTD: 3.5,
    opponentStrength: 50
  };

  /* GENERATE REPEATABLE SAMPLE SEASONS */

  function v124BuildGames(
    name,
    year = 2026
  ) {

    const team = v124Team(name);

    const division = v124Division(team);

    const conference =
      v124Conference(team);

    const random = v122Random(
      v122Seed("COLLEGE"+name+year)
    );

    const integer = (min,max) =>
      Math.floor(
        random()*(max-min+1)
      )+min;

    const strength =
      0.85+random()*0.3;

    const directory = v124Directory()
      .filter(item => item.name !== name);

    const conferenceTeams =
      directory.filter(item =>
        conference !== "Unknown" &&
        v124Conference(item) === conference &&
        v124Division(item) === division
      );

    const otherTeams =
      directory.filter(item =>
        conference === "Unknown" ||
        v124Conference(item) !== conference
      );

    const count =
      division === "FCS" ? 11 : 12;

    const list = [];

    for (let i=0;i<count;i++) {

      const conferenceGame =
        i >= 3 && conferenceTeams.length > 0;

      const pool = conferenceGame
        ? conferenceTeams
        : otherTeams;

      const opponent = pool.length
        ? pool[integer(0,pool.length-1)]
        : {
            name:"Demo Opponent "+(i+1),
            group:""
          };

      const week =
        i+1+(i>=6 ? 1 : 0);

      const date = new Date(Date.UTC(
        year,
        8,
        1+(week-1)*7
      ));

      const pass = Math.round(
        integer(140,360)*strength
      );

      const rush = Math.round(
        integer(65,240)*strength
      );

      const passAllowed =
        integer(130,350);

      const rushAllowed =
        integer(60,220);

      const plays = integer(55,85);

      const thirdAttempts =
        integer(9,18);

      const thirdMade =
        Math.round(
          thirdAttempts*
          (0.25+random()*0.4)
        );

      const redAttempts =
        integer(1,7);

      const redTD =
        integer(0,redAttempts);

      const touchdowns =
        redTD+integer(0,2);

      const fieldGoals =
        integer(0,3);

      let pf =
        touchdowns*7+fieldGoals*3;

      let pa =
        integer(0,6)*7+
        integer(0,3)*3;

      let overtime = false;

      if (pf === pa) {

        overtime = true;

        if (random()>0.5) {
          pf += 3;
        } else {
          pa += 3;
        }
      }

      const takeaways =
        integer(0,4);

      const giveaways =
        integer(0,4);

      const opponentStrength =
        integer(25,95);

      const opponentRank =
        opponentStrength >= 80
          ? integer(1,25)
          : null;

      list.push({

        date:date.toISOString(),
        week,

        opponent:opponent.name,

        opponentConference:
          v124Conference(opponent),

        opponentDivision:
          v124Division(opponent),

        opponentStrength,
        opponentRank,

        rankedOpponent:
          opponentRank
            ? "Ranked Opponent"
            : "Unranked Opponent",

        conferenceGame:
          conference === "Unknown"
            ? "Unknown"
            : conferenceGame
              ? "Conference"
              : "Non-Conference",

        venue:
          i%2===0 ? "Home" : "Away",

        month:date.toLocaleDateString(
          "en-US",{
            month:"long",
            timeZone:"UTC"
          }
        ),

        stage:"Regular Season",

        pf,
        pa,
        diff:pf-pa,

        result:pf>pa ? "W" : "L",

        overtime,

        pass,
        rush,
        yards:pass+rush,
        plays,

        passAllowed,
        rushAllowed,

        yardsAllowed:
          passAllowed+rushAllowed,

        thirdAttempts,
        thirdMade,

        redAttempts,
        redTD,

        touchdowns,
        totalTD:touchdowns,
        fieldGoals,

        takeaways,
        giveaways,

        turnoverDiff:
          takeaways-giveaways,

        sacks:integer(0,7),

        sacksAllowed:integer(0,7),

        possession:
          integer(1400,2200)/60,

        penalties:integer(2,13),

        penaltyYards:integer(15,110)
      });
    }

    return list.reverse();
  }

  function v124Current(name) {

    return v124BuildGames(
      name || selectedTeam.name,
      v124Year
    );
  }

  function v124Selected() {

    return v124Current().slice(
      0,v124Range
    );
  }

  function v124Calculate(list) {

    const s = v123Calculate(list);

    const conferenceGames =
      list.filter(game =>
        game.conferenceGame === "Conference"
      );

    const rankedGames =
      list.filter(game =>
        game.opponentRank !== null
      );

    return {
      ...s,

      conferenceRecord:
        conferenceGames.length
          ? v123Calculate(conferenceGames).record
          : "—",

      rankedRecord:
        rankedGames.length
          ? v123Calculate(rankedGames).record
          : "—",

      rankedGames:rankedGames.length,

      rankedWins:rankedGames.filter(
        game => game.result==="W"
      ).length,

      strength:list.length
        ? v123Sum(list,"opponentStrength")/
          list.length
        : 0
    };
  }

  function v124MetricValue(list,metric) {

    if (!list.length) return 0;

    if (metric==="opponentStrength") {
      return v124Calculate(list).strength;
    }

    if (metric==="totalTD") {
      return v123Sum(
        list,"touchdowns"
      )/list.length;
    }

    return v123MetricValue(list,metric);
  }

  /* SHARED CONTROLS */

  function v124Controls(panel) {

    const controls = el(
      "div",
      "stp-v122-controls"
    );

    panel.appendChild(controls);

    return controls;
  }

  function v124SeasonControl(parent) {

    v122Select(
      parent,
      "Demo Season",
      [2026,2025,2024,2023,2022,2021]
        .map(year=>[year,String(year)]),
      v124Year,
      value=>v124Year=Number(value)
    );
  }

  function v124RangeControl(parent) {

    v122Select(
      parent,
      "Game Range",
      [
        [3,"Last 3 Games"],
        [5,"Last 5 Games"],
        [10,"Last 10 Games"],
        [12,"Full Demo Season"]
      ],
      v124Range,
      value=>v124Range=Number(value)
    );
  }

  function v124MetricControl(parent) {

    v122Select(
      parent,
      "Statistic",
      Object.entries(v124Metrics),
      v124Metric,
      value=>{
        v124Metric=value;
        v124Target=v124Defaults[value] ?? 0;
      }
    );
  }

  /* SAMPLE NATIONAL AND CONFERENCE RANKINGS */

  function v124Rankings() {

    const selected =
      v124Team(selectedTeam.name);

    const division =
      v124Division(selected);

    const conference =
      v124Conference(selected);

    if (division==="Unknown") {
      return {
        offense:"—",
        defense:"—",
        scoring:"—",
        scoringDefense:"—",
        win:"—",
        conference:"—",
        coverage:0
      };
    }

    const teams = v124Directory()
      .filter(team =>
        v124Division(team)===division
      )
      .map(team=>({
        ...team,
        ...v124Calculate(
          v124Current(team.name)
        )
      }));

    function rank(
      pool,
      metric,
      ascending=false
    ) {

      const current = pool.find(
        team=>team.name===selectedTeam.name
      );

      if (!current || !pool.length) {
        return "—";
      }

      const position =
        1+pool.filter(team=>
          ascending
            ? team[metric]<current[metric]
            : team[metric]>current[metric]
        ).length;

      return "#"+position+" / "+pool.length;
    }

    const conferencePool =
      conference==="Unknown"
        ? []
        : teams.filter(team=>
            v124Conference(team)===conference
          );

    return {
      offense:rank(teams,"ypg"),
      defense:rank(teams,"yapg",true),
      scoring:rank(teams,"ppg"),

      scoringDefense:
        rank(teams,"papg",true),

      win:rank(teams,"winPct"),

      conference:
        rank(conferencePool,"winPct"),

      coverage:teams.length
    };
  }

  /* OVERVIEW */

  function v124Overview(container) {

    v124Demo(container);

    const team =
      v124Team(selectedTeam.name);

    const list = v124Current();

    const s = v124Calculate(list);

    const panel = section(
      "College Football Season Overview"
    );

    v124SeasonControl(
      v124Controls(panel)
    );

    v122Cards(panel,[
      ["Subdivision",v124Division(team)],
      ["Conference",v124Conference(team)],
      ["Record",s.record],
      ["Conference Record",s.conferenceRecord],
      ["Games Played",s.gp],
      ["Win Percentage",v122Pct(s.winPct)],
      ["Point Differential",v122Signed(s.diff)],
      ["Record vs Ranked Teams",s.rankedRecord],
      ["Points / Game",v123Format(s.ppg)],
      ["Points Allowed / Game",v123Format(s.papg)]
    ]);

    panel.appendChild(el(
      "h3","","Recent Form"
    ));

    v122Form(panel,list);

    container.appendChild(panel);

    const rankings = section(
      "Demonstration Subdivision Rankings"
    );

    const ranks = v124Rankings();

    v122Cards(rankings,[
      ["Win Percentage",ranks.win],
      ["Conference Win % Rank",ranks.conference],
      ["Total Offense",ranks.offense],
      ["Total Defense",ranks.defense],
      ["Scoring Offense",ranks.scoring],
      ["Scoring Defense",ranks.scoringDefense],
      ["Teams in Ranking Pool",ranks.coverage]
    ]);

    rankings.appendChild(el(
      "p",
      "stp-muted",
      "Rankings are calculated using fictional statistics for teams in the available Sports Edge directory. They are not official national polls or conference standings."
    ));

    container.appendChild(rankings);
  }

  /* SEASON STATISTICS */

  function v124Season(container) {

    v124Demo(container);

    const panel = section(
      "College Football Season Statistics"
    );

    const controls = v124Controls(panel);

    v124SeasonControl(controls);
    v124RangeControl(controls);

    const s = v124Calculate(
      v124Selected()
    );

    v122Cards(panel,[
      ["Games Played",s.gp],
      ["Record",s.record],
      ["Win %",v122Pct(s.winPct)],
      ["Conference Record",s.conferenceRecord],
      ["Points Scored",s.pf],
      ["Points Allowed",s.pa],
      ["Point Differential",v122Signed(s.diff)]
    ]);

    container.appendChild(panel);

    const offense = section(
      "Offensive Performance"
    );

    v122Cards(offense,[
      ["Points / Game",v123Format(s.ppg)],
      ["Total Offensive Yards",s.yards],
      ["Yards / Game",v123Format(s.ypg)],
      ["Passing Yards",s.pass],
      ["Passing Yards / Game",v123Format(s.passpg)],
      ["Rushing Yards",s.rush],
      ["Rushing Yards / Game",v123Format(s.rushpg)],
      ["Yards / Play",v123Format(s.ypp,2)],
      ["Touchdowns",s.touchdowns],
      ["Third Down %",v122Pct(s.thirdPct)],
      ["Red Zone TD %",v122Pct(s.redPct)],
      ["Sacks Allowed",s.sacksAllowed]
    ]);

    container.appendChild(offense);

    const defense = section(
      "Defensive Performance"
    );

    v122Cards(defense,[
      ["Points Allowed / Game",v123Format(s.papg)],
      ["Total Yards Allowed",s.yardsAllowed],
      ["Yards Allowed / Game",v123Format(s.yapg)],
      ["Passing Yards Allowed / Game",v123Format(s.passAllowedpg)],
      ["Rushing Yards Allowed / Game",v123Format(s.rushAllowedpg)],
      ["Defensive Sacks",s.sacks],
      ["Sacks / Game",v123Format(s.sackspg)],
      ["Takeaways",s.takeaways]
    ]);

    container.appendChild(defense);

    const discipline = section(
      "Turnovers & Discipline"
    );

    v122Cards(discipline,[
      ["Takeaways",s.takeaways],
      ["Giveaways",s.giveaways],
      ["Turnover Differential",v122Signed(s.turnoverDiff)],
      ["Possession Minutes / Game",v123Format(s.possession,2)],
      ["Penalties",s.penalties],
      ["Penalty Yards",s.penaltyYards],
      ["Field Goals Made",s.fieldGoals]
    ]);

    container.appendChild(discipline);
  }

  /* HISTORICAL PERFORMANCE */

  function v124History(container) {

    v124Demo(container);

    const panel = section(
      "Historical College Football Performance"
    );

    const rows = [];

    for(let year=2026;year>=2021;year--) {

      const s = v124Calculate(
        v124BuildGames(
          selectedTeam.name,year
        )
      );

      rows.push([
        year,
        s.gp,
        s.record,
        s.conferenceRecord,
        v122Pct(s.winPct),
        s.pf,
        s.pa,
        v122Signed(s.diff),
        v123Format(s.ypg),
        v123Format(s.yapg),
        s.rankedRecord
      ]);
    }

    v122Table(panel,[
      "Season",
      "GP",
      "Record",
      "Conference",
      "Win %",
      "PF",
      "PA",
      "DIFF",
      "YDS/G",
      "YA/G",
      "Ranked Record"
    ],rows);

    container.appendChild(panel);

    const postseason = section(
      "Bowl & Playoff History"
    );

    v122Table(postseason,[
      "Season",
      "Postseason Type",
      "Opponent",
      "Result"
    ],[2025,2024,2023,2022,2021]
      .map(year=>{

        const random = v122Random(
          v122Seed(
            selectedTeam.name+
            "postseason"+year
          )
        );

        const division = v124Division(
          v124Team(selectedTeam.name)
        );

        if (
          division==="Unknown" ||
          random()<0.35
        ) {
          return [
            year,
            "No demo appearance",
            "—",
            "—"
          ];
        }

        return [
          year,
          division==="FCS"
            ? "FCS Playoffs"
            : "Demo Bowl / Playoff",
          "Fictional Opponent",
          random()>0.5 ? "W" : "L"
        ];
      })
    );

    postseason.appendChild(el(
      "p",
      "stp-muted",
      "These are fictional postseason examples. Actual bowl appearances, playoff rounds and championships will be added with verified historical data."
    ));

    container.appendChild(postseason);
  }

  /* COLLEGE-SPECIFIC SPLITS */

  function v124Splits(container) {

    v124Demo(container);

    const panel = section(
      "College Football Performance Splits"
    );

    const controls = v124Controls(panel);

    v124SeasonControl(controls);

    v122Select(
      controls,
      "Split By",
      [
        ["venue","Home / Away"],
        ["conferenceGame","Conference / Non-Conference"],
        ["rankedOpponent","Ranked / Unranked Opponents"],
        ["opponentDivision","Opponent Subdivision"],
        ["opponentConference","Opponent Conference"],
        ["opponent","Opponent"],
        ["month","Month"],
        ["result","Wins / Losses"]
      ],
      v124Split,
      value=>v124Split=value
    );

    const groups = new Map();

    v124Current().forEach(game=>{

      const key =
        game[v124Split] || "Unknown";

      if (!groups.has(key)) {
        groups.set(key,[]);
      }

      groups.get(key).push(game);
    });

    v122Table(panel,[
      "Split",
      "GP",
      "Record",
      "Win %",
      "PF/G",
      "PA/G",
      "PASS/G",
      "RUSH/G",
      "YA/G",
      "3RD%",
      "RZ%",
      "TO DIFF"
    ],[...groups.entries()]
      .map(([label,list])=>{

        const s = v124Calculate(list);

        return [
          label,
          s.gp,
          s.record,
          v122Pct(s.winPct),
          v123Format(s.ppg),
          v123Format(s.papg),
          v123Format(s.passpg),
          v123Format(s.rushpg),
          v123Format(s.yapg),
          v122Pct(s.thirdPct),
          v122Pct(s.redPct),
          v122Signed(s.turnoverDiff)
        ];
      })
    );

    container.appendChild(panel);
  }

  /* INTERACTIVE TRENDS */

  function v124Trends(container) {

    v124Demo(container);

    const panel = section(
      "College Football Performance Trends"
    );

    const controls = v124Controls(panel);

    v124SeasonControl(controls);
    v124RangeControl(controls);
    v124MetricControl(controls);

    v122Select(
      controls,
      "Rolling Average",
      [
        [3,"3 Games"],
        [5,"5 Games"],
        [10,"10 Games"]
      ],
      v124Rolling,
      value=>v124Rolling=Number(value)
    );

    const list = v124Selected();

    const values = list.map(game=>
      v124MetricValue([game],v124Metric)
    );

    v122Cards(panel,[
      [
        "Selected Range Average",
        v123MetricFormat(
          v124MetricValue(list,v124Metric),
          v124Metric
        )
      ],
      [
        "Highest Game",
        v123MetricFormat(
          Math.max(...values),
          v124Metric
        )
      ],
      [
        "Lowest Game",
        v123MetricFormat(
          Math.min(...values),
          v124Metric
        )
      ],
      [
        "Most Recent Game",
        v123MetricFormat(
          values[0],
          v124Metric
        )
      ]
    ]);

    /* REUSE EXISTING NFL CHART */

    const originalLabel =
      v123Metrics[v124Metric];

    v123Metrics[v124Metric] =
      v124Metrics[v124Metric];

    try {

      v123Chart(
        panel,
        list,
        v124Metric,
        v124Rolling
      );

    } finally {

      if (originalLabel===undefined) {
        delete v123Metrics[v124Metric];
      } else {
        v123Metrics[v124Metric]=originalLabel;
      }
    }

    container.appendChild(panel);

    const logs = section(
      "Demonstration College Game Logs"
    );

    v122Table(logs,[
      "Week",
      "Date",
      "Opponent",
      "Rank",
      "Venue",
      "Conference",
      "Result",
      "PF",
      "PA",
      "YDS",
      "PASS",
      "RUSH",
      "YA",
      "TO DIFF"
    ],list.map(game=>[
      game.week,
      v122Date(game.date),
      game.opponent,
      game.opponentRank
        ? "#"+game.opponentRank
        : "—",
      game.venue,
      game.conferenceGame,
      game.result,
      game.pf,
      game.pa,
      game.yards,
      game.pass,
      game.rush,
      game.yardsAllowed,
      v122Signed(game.turnoverDiff)
    ]));

    container.appendChild(logs);
  }

  /* STATISTICAL HIT RATES */

  function v124HitRates(container) {

    const panel = section(
      "College Football Statistical Hit Rates"
    );

    const controls = v124Controls(panel);

    v124MetricControl(controls);

    v122Select(
      controls,
      "Condition",
      [
        ["over","Over"],
        ["under","Under"],
        ["atleast","At Least"],
        ["atmost","At Most"]
      ],
      v124Direction,
      value=>v124Direction=value
    );

    const label = el(
      "label",
      "stp-v122-control",
      "Statistical Target"
    );

    const input = el("input");

    input.type="number";
    input.step="0.5";
    input.value=v124Target;

    input.onchange=()=>{

      if (
        input.value!=="" &&
        Number.isFinite(Number(input.value))
      ) {
        v124Target=Number(input.value);
        render();
      }
    };

    label.appendChild(input);
    controls.appendChild(label);

    const list = v124Current();

    [3,5,10,12].forEach(range=>{

      const sample = list.slice(0,range);

      const hits = sample.filter(game=>{

        const value =
          v124MetricValue([game],v124Metric);

        switch(v124Direction) {

          case "under":
            return value<v124Target;

          case "atleast":
            return value>=v124Target;

          case "atmost":
            return value<=v124Target;

          default:
            return value>v124Target;
        }
      }).length;

      const pct =
        hits/sample.length*100;

      panel.appendChild(el(
        "div",
        "",
        (range===12
          ? "Full Demo Season"
          : "Last "+range+" Games")+
        " • "+hits+"/"+sample.length+
        " • "+v122Pct(pct)
      ));

      const bar = el(
        "div",
        "stp-v122-bar"
      );

      const fill = el(
        "div",
        "stp-v122-bar-fill"
      );

      fill.style.width=pct+"%";
      fill.style.background="#43a5ff";

      bar.appendChild(fill);
      panel.appendChild(bar);
    });

    panel.appendChild(el(
      "p",
      "stp-muted",
      "Fictional historical hit rates are not predictions or actual betting probabilities."
    ));

    container.appendChild(panel);
  }

  /* ADVANCED ANALYTICS */

  function v124Analytics(container) {

    v124Demo(container);

    const list = v124Current();

    const s = v124Calculate(list);

    const panel = section(
      "Advanced College Football Metrics"
    );

    v124SeasonControl(
      v124Controls(panel)
    );

    v122Cards(panel,[
      ["Point Differential / Game",v123Format(s.diff/s.gp,2)],
      ["Yard Differential / Game",v123Format(s.ypg-s.yapg)],
      ["Yards / Play",v123Format(s.ypp,2)],
      ["Third Down Efficiency",v122Pct(s.thirdPct)],
      ["Red Zone TD Efficiency",v122Pct(s.redPct)],
      ["Turnover Differential",v122Signed(s.turnoverDiff)],
      ["Passing Yard Share",v122Pct(s.pass/s.yards*100)],
      ["Rushing Yard Share",v122Pct(s.rush/s.yards*100)],
      ["Sack Differential",v122Signed(s.sacks-s.sacksAllowed)]
    ]);

    container.appendChild(panel);

    const schedule = section(
      "Strength of Schedule & Ranked Opponents"
    );

    v122Cards(schedule,[
      ["Demo Schedule Strength",v123Format(s.strength)+" / 100"],
      ["Ranked Opponents Faced",s.rankedGames],
      ["Ranked Opponent Wins",s.rankedWins],
      ["Ranked Opponent Record",s.rankedRecord],
      ["Conference Record",s.conferenceRecord]
    ]);

    v122Table(schedule,[
      "Opponent",
      "Subdivision",
      "Conference",
      "Demo Rank",
      "Strength Index",
      "Result"
    ],list.map(game=>[
      game.opponent,
      game.opponentDivision,
      game.opponentConference,
      game.opponentRank
        ? "#"+game.opponentRank
        : "—",
      game.opponentStrength,
      game.result
    ]));

    schedule.appendChild(el(
      "p",
      "stp-muted",
      "The demo schedule strength index is the average of fictional opponent strength scores. It is not an official NCAA strength-of-schedule rating."
    ));

    container.appendChild(schedule);

    const consistency = section(
      "Scoring Consistency"
    );

    const deviation = Math.sqrt(
      list.reduce(
        (total,game)=>
          total+Math.pow(game.pf-s.ppg,2),
        0
      )/list.length
    );

    const close = list.filter(
      game=>Math.abs(game.diff)<=8
    );

    v122Cards(consistency,[
      ["Average Points",v123Format(s.ppg)],
      ["Scoring Standard Deviation",v123Format(deviation,2)],
      ["Highest Scoring Game",Math.max(...list.map(game=>game.pf))],
      ["Lowest Scoring Game",Math.min(...list.map(game=>game.pf))],
      ["Games Scoring 30+",list.filter(game=>game.pf>=30).length],
      ["Games Allowing 20 or Fewer",list.filter(game=>game.pa<=20).length],
      ["One-Score Games",close.length],
      ["One-Score Record",v123Calculate(close).record]
    ]);

    container.appendChild(consistency);

    const streaks = section(
      "College Football Team Streaks"
    );

    const conditions = [
      ["Winning Streak",game=>game.result==="W"],
      ["Losing Streak",game=>game.result==="L"],
      ["30+ Points",game=>game.pf>=30],
      ["400+ Offensive Yards",game=>game.yards>=400],
      ["150+ Rushing Yards",game=>game.rush>=150],
      ["250+ Passing Yards",game=>game.pass>=250],
      ["Positive Turnover Differential",game=>game.turnoverDiff>0],
      ["20 or Fewer Points Allowed",game=>game.pa<=20]
    ];

    v122Table(streaks,[
      "Streak",
      "Current",
      "Longest"
    ],conditions.map(([label,condition])=>[
      label,
      ...v122Streak(list,condition)
    ]));

    container.appendChild(streaks);

    const recent = section(
      "Recent Performance Comparison"
    );

    v122Table(recent,[
      "Range",
      "GP",
      "Record",
      "PF/G",
      "PA/G",
      "YDS/G",
      "YA/G",
      "3RD%",
      "RZ%",
      "TO DIFF"
    ],[3,5,10,12].map(range=>{

      const stats = v124Calculate(
        list.slice(0,range)
      );

      return [
        range===12
          ? "Season"
          : "Last "+range,
        stats.gp,
        stats.record,
        v123Format(stats.ppg),
        v123Format(stats.papg),
        v123Format(stats.ypg),
        v123Format(stats.yapg),
        v122Pct(stats.thirdPct),
        v122Pct(stats.redPct),
        v122Signed(stats.turnoverDiff)
      ];
    }));

    container.appendChild(recent);

    v124HitRates(container);
  }

  /* FBS AND FCS TEAM COMPARISONS */

  function v124Compare(container) {

    v124Demo(container);

    const panel = section(
      "College Football Team Comparison"
    );

    const controls = v124Controls(panel);

    v122Select(
      controls,
      "Opponent Subdivision",
      [
        ["All","All Available Teams"],
        ["FBS","FBS"],
        ["FCS","FCS"],
        ["Unknown","Unclassified"]
      ],
      v124DivisionFilter,
      value=>{
        v124DivisionFilter=value;
        v124Opponent="";
      }
    );

    const opponents = v124Directory()
      .filter(team=>
        team.name!==selectedTeam.name &&
        (
          v124DivisionFilter==="All" ||
          v124Division(team)===v124DivisionFilter
        )
      );

    if (!opponents.length) {

      panel.appendChild(el(
        "p",
        "stp-muted",
        "No comparison teams are currently available for this subdivision in the loaded directory."
      ));

      container.appendChild(panel);

      return;
    }

    if (!opponents.some(
      team=>team.name===v124Opponent
    )) {
      v124Opponent=opponents[0].name;
    }

    v122Select(
      controls,
      "Compare Against",
      opponents.map(team=>[
        team.name,
        team.name+" • "+v124Division(team)
      ]),
      v124Opponent,
      value=>v124Opponent=value
    );

    v124SeasonControl(controls);
    v124RangeControl(controls);

    const names = [
      selectedTeam.name,
      v124Opponent
    ];

    const cards = el(
      "div",
      "stp-v122-compare"
    );

    names.forEach((name,i)=>{

      const team = v124Team(name);

      const card = el(
        "div",
        "stp-v122-team"
      );

      const color =
        teamColors[name] ||
        (i===0 ? "164E85" : "854D24");

      card.style.background=
        "linear-gradient(135deg,#"+
        color+",#111827)";

      card.append(
        el("div","",name),
        el(
          "div",
          "stp-muted",
          v124Division(team)+" • "+
          v124Conference(team)
        )
      );

      cards.appendChild(card);
    });

    panel.appendChild(cards);

    const a = v124Calculate(
      v124Current(names[0]).slice(
        0,v124Range
      )
    );

    const b = v124Calculate(
      v124Current(names[1]).slice(
        0,v124Range
      )
    );

    v122Table(panel,[
      "Statistic",
      names[0],
      names[1]
    ],[
      ["Games Played",a.gp,b.gp],
      ["Record",a.record,b.record],
      ["Conference Record",a.conferenceRecord,b.conferenceRecord],
      ["Ranked Opponent Record",a.rankedRecord,b.rankedRecord],
      ["Win %",v122Pct(a.winPct),v122Pct(b.winPct)],
      ["Points / Game",v123Format(a.ppg),v123Format(b.ppg)],
      ["Points Allowed / Game",v123Format(a.papg),v123Format(b.papg)],
      ["Offensive Yards / Game",v123Format(a.ypg),v123Format(b.ypg)],
      ["Passing Yards / Game",v123Format(a.passpg),v123Format(b.passpg)],
      ["Rushing Yards / Game",v123Format(a.rushpg),v123Format(b.rushpg)],
      ["Yards Allowed / Game",v123Format(a.yapg),v123Format(b.yapg)],
      ["Yards / Play",v123Format(a.ypp,2),v123Format(b.ypp,2)],
      ["Third Down %",v122Pct(a.thirdPct),v122Pct(b.thirdPct)],
      ["Red Zone TD %",v122Pct(a.redPct),v122Pct(b.redPct)],
      ["Turnover Differential",v122Signed(a.turnoverDiff),v122Signed(b.turnoverDiff)],
      ["Defensive Sacks",a.sacks,b.sacks],
      ["Demo Schedule Strength",v123Format(a.strength),v123Format(b.strength)]
    ]);

    container.appendChild(panel);

    const charts = section(
      "Visual Team Performance Comparison"
    );

    const comparisons = [
      ["Points / Game",a.ppg,b.ppg],
      ["Points Allowed / Game",a.papg,b.papg],
      ["Passing Yards / Game",a.passpg,b.passpg],
      ["Rushing Yards / Game",a.rushpg,b.rushpg],
      ["Yards Allowed / Game",a.yapg,b.yapg],
      ["Third Down %",a.thirdPct,b.thirdPct],
      ["Red Zone TD %",a.redPct,b.redPct],
      ["Win %",a.winPct,b.winPct],
      ["Demo Schedule Strength",a.strength,b.strength]
    ];

    comparisons.forEach(([label,x,y])=>{

      charts.appendChild(
        el("h3","",label)
      );

      const maximum = Math.max(x,y,1);

      [x,y].forEach((value,i)=>{

        charts.appendChild(el(
          "div",
          "stp-muted",
          names[i]+" • "+
          v123Format(value)
        ));

        const bar = el(
          "div",
          "stp-v122-bar"
        );

        const fill = el(
          "div",
          "stp-v122-bar-fill"
        );

        fill.style.width=
          value/maximum*100+"%";

        fill.style.background=
          i===0 ? "#43a5ff" : "#fb923c";

        bar.appendChild(fill);
        charts.appendChild(bar);
      });
    });

    charts.appendChild(el(
      "p",
      "stp-muted",
      "These bars compare statistical magnitude. Cross-subdivision comparisons are not adjusted for actual competition strength."
    ));

    container.appendChild(charts);

    const history = section(
      "Historical Team Comparison"
    );

    const rows = [];

    for(let year=2026;year>=2021;year--) {

      const first = v124Calculate(
        v124BuildGames(names[0],year)
      );

      const second = v124Calculate(
        v124BuildGames(names[1],year)
      );

      rows.push([
        year,
        first.record,
        second.record,
        v123Format(first.ppg),
        v123Format(second.ppg),
        v123Format(first.papg),
        v123Format(second.papg)
      ]);
    }

    v122Table(history,[
      "Season",
      names[0]+" Record",
      names[1]+" Record",
      names[0]+" PF/G",
      names[1]+" PF/G",
      names[0]+" PA/G",
      names[1]+" PA/G"
    ],rows);

    container.appendChild(history);
  }

  /* CONNECT COLLEGE FOOTBALL ANALYTICS */

  const v124PreviousOverview =
    renderOverview;

  renderOverview = function(container) {

    v124PreviousOverview(container);

    if (v124IsCollege()) {
      v124Overview(container);
    }
  };

  const v124PreviousComingSoon =
    renderComingSoon;

  renderComingSoon = function(container) {

    if (!v124IsCollege()) {
      return v124PreviousComingSoon(
        container
      );
    }

    switch(activeTab) {

      case "Season Stats":
        return v124Season(container);

      case "History":
        return v124History(container);

      case "Splits":
        return v124Splits(container);

      case "Trends":
        return v124Trends(container);

      case "Analytics":
        return v124Analytics(container);

      case "Compare":
        return v124Compare(container);

      default:
        return v124PreviousComingSoon(
          container
        );
    }
  };

  const v124PreviousOpen =
    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile =
    function(team) {

      v124Year=2026;
      v124Range=12;
      v124Metric="pf";
      v124Rolling=3;
      v124Split="conferenceGame";
      v124Target=28.5;
      v124Direction="over";
      v124Opponent="";
      v124DivisionFilter="All";

      return v124PreviousOpen(team);
    };

  console.log(
    "Sports Edge Team Profiles V12.4 loaded successfully."
  );


  /* ==========================================
     V12.5 — HEAD-TO-HEAD ANALYTICS
     FICTIONAL DEVELOPMENT DATA ONLY
  ========================================== */

  let v125Opponent = "";
  let v125Range = 10;
  let v125Venue = "All";
  let v125Stage = "All";
  let v125Metric = "scored";
  let v125Target = null;
  let v125Direction = "over";
  let v125Rolling = 5;

  function v125Supported() {
    return ["NFL","NHL"].includes(
      selectedTeam?.league
    );
  }

  function v125Hockey() {
    return selectedTeam?.league === "NHL";
  }

  function v125Opponents() {
    return (data[selectedTeam.league] || [])
      .map(team => team[0])
      .filter(name => name !== selectedTeam.name)
      .sort((a,b) => a.localeCompare(b));
  }

  /* CONSISTENT MATCHUP DATA */

  function v125Random(key) {
    let seed = 2166136261;

    for (let i=0;i<key.length;i++) {
      seed = Math.imul(
        seed ^ key.charCodeAt(i),
        16777619
      );
    }

    return function() {
      seed = (
        Math.imul(seed,1664525)+1013904223
      ) >>> 0;

      return seed/4294967296;
    };
  }

  function v125Games() {

    const names = [
      selectedTeam.name,
      v125Opponent
    ].sort();

    const random = v125Random(
      selectedTeam.league +
      names.join("|")
    );

    const integer = (min,max) =>
      Math.floor(
        random()*(max-min+1)
      )+min;

    const hockey = v125Hockey();

    const first =
      selectedTeam.name === names[0];

    const list = [];

    for(let i=0;i<20;i++) {

      const year =
        2026-Math.floor(i/(hockey?4:2));

      const stage =
        i%7===3
          ? "Playoffs"
          : "Regular Season";

      const home =
        i%2===0 ? names[0] : names[1];

      let scoreA = hockey
        ? integer(0,6)
        : integer(0,5)*7+integer(0,3)*3;

      let scoreB = hockey
        ? integer(0,6)
        : integer(0,5)*7+integer(0,3)*3;

      let overtime = false;

      if(scoreA===scoreB) {
        overtime=true;

        if(random()>0.5) {
          scoreA+=hockey?1:3;
        } else {
          scoreB+=hockey?1:3;
        }
      }

      const shotsA=integer(20,42);
      const shotsB=integer(20,42);

      const yardsA=integer(190,480);
      const yardsB=integer(190,480);

      const turnoversA=integer(0,4);
      const turnoversB=integer(0,4);

      const scored=first?scoreA:scoreB;
      const allowed=first?scoreB:scoreA;

      list.push({

        meeting:20-i,
        season:year,
        stage,

        venue:
          home===selectedTeam.name
            ? "Home"
            : "Away",

        scored,
        allowed,

        total:scored+allowed,
        margin:scored-allowed,

        result:
          scored>allowed ? "W" : "L",

        overtime,

        shots: first?shotsA:shotsB,

        shotsAllowed:
          first?shotsB:shotsA,

        yards:first?yardsA:yardsB,

        yardsAllowed:
          first?yardsB:yardsA,

        turnovers:
          first?turnoversA:turnoversB,

        takeaways:
          first?turnoversB:turnoversA
      });
    }

    return list;
  }

  function v125Filtered(list) {

    return list.filter(game=>
      (
        v125Venue==="All" ||
        game.venue===v125Venue
      ) &&
      (
        v125Stage==="All" ||
        game.stage===v125Stage
      )
    );
  }

  function v125Average(list,key) {

    if(!list.length) return null;

    return list.reduce(
      (sum,game)=>sum+game[key],
      0
    )/list.length;
  }

  function v125Format(value,digits=1) {
    return Number.isFinite(value)
      ? value.toFixed(digits)
      : "—";
  }

  function v125Summary(list) {

    const wins=list.filter(
      game=>game.result==="W"
    ).length;

    const losses=list.length-wins;

    return {

      gp:list.length,
      wins,
      losses,

      record:wins+"-"+losses,

      winPct:list.length
        ? (wins/list.length*100)
            .toFixed(1)+"%"
        : "—",

      scored:v125Average(list,"scored"),

      allowed:v125Average(list,"allowed"),

      total:v125Average(list,"total"),

      margin:v125Average(list,"margin")
    };
  }

  /* CONTROLS */

  function v125Controls(parent) {

    const controls=el(
      "div",
      "stp-v122-controls"
    );

    parent.appendChild(controls);

    return controls;
  }

  function v125Select(
    parent,label,options,value,callback
  ) {

    const wrapper=el(
      "label",
      "stp-v122-control",
      label
    );

    const select=el("select");

    options.forEach(([key,name])=>{

      const option=el("option","",name);

      option.value=String(key);

      option.selected=
        String(key)===String(value);

      select.appendChild(option);
    });

    select.onchange=()=>{

      callback(select.value);

      render();
    };

    wrapper.appendChild(select);

    parent.appendChild(wrapper);
  }

  function v125Cards(parent,rows) {

    const grid=el("div","stp-grid");

    rows.forEach(([label,value])=>{

      grid.appendChild(
        stat(label,value)
      );
    });

    parent.appendChild(grid);
  }

  function v125Metrics() {

    const scoring=v125Hockey()
      ? "Goals"
      : "Points";

    return {

      scored:scoring+" Scored",

      allowed:scoring+" Allowed",

      total:"Combined "+scoring,

      margin:"Scoring Differential",

      ...(v125Hockey()
        ? {
            shots:"Shots on Goal",
            shotsAllowed:"Shots Against"
          }
        : {
            yards:"Offensive Yards",
            yardsAllowed:"Yards Allowed",
            turnovers:"Turnovers",
            takeaways:"Takeaways"
          })
    };
  }

  function v125DefaultTarget(metric) {

    const targets=v125Hockey()
      ? {
          scored:2.5,
          allowed:2.5,
          total:5.5,
          margin:0,
          shots:29.5,
          shotsAllowed:29.5
        }
      : {
          scored:24.5,
          allowed:24.5,
          total:44.5,
          margin:0,
          yards:349.5,
          yardsAllowed:349.5,
          turnovers:1.5,
          takeaways:1.5
        };

    return targets[metric] ?? 0;
  }

  /* MATCHUP HEADER */

  function v125Header(parent) {

    const names=[
      selectedTeam.name,
      v125Opponent
    ];

    const grid=el(
      "div",
      "stp-v122-compare"
    );

    names.forEach((name,index)=>{

      const card=el(
        "div",
        "stp-v122-team"
      );

      const color=String(
        teamColors[name] ||
        (index===0?"164E85":"854D24")
      ).replace(/^#/,"");

      card.style.background=
        "linear-gradient(135deg,#"+
        color+",#111827)";

      card.style.padding="25px";
      card.style.borderRadius="12px";
      card.style.textAlign="center";

      const avatar=el(
        "div",
        "",
        initials(name)
      );

      avatar.style.fontSize="32px";
      avatar.style.fontWeight="800";
      avatar.style.marginBottom="10px";

      card.append(
        avatar,
        el("h3","",name),
        el("div","stp-muted",
          selectedTeam.league)
      );

      grid.appendChild(card);
    });

    parent.appendChild(grid);
  }

  /* WIN RECORD AND RECENT FORM */

  function v125Record(parent,list) {

    const s=v125Summary(list);

    const grid=el("div","stp-grid");

    grid.append(
      stat(selectedTeam.name+" Wins",s.wins),
      stat(v125Opponent+" Wins",s.losses),
      stat("Meetings",s.gp),
      stat("Win Percentage",s.winPct)
    );

    parent.appendChild(grid);

    if(!list.length) return;

    const track=el("div");

    Object.assign(track.style,{
      display:"flex",
      height:"18px",
      borderRadius:"8px",
      overflow:"hidden",
      margin:"20px 0"
    });

    [
      [s.wins,"#43a5ff"],
      [s.losses,"#fb923c"]
    ].forEach(([count,color])=>{

      const fill=el("div");

      fill.style.width=
        count/list.length*100+"%";

      fill.style.background=color;

      track.appendChild(fill);
    });

    parent.appendChild(track);

    const form=el("div");

    Object.assign(form.style,{
      display:"flex",
      gap:"7px",
      flexWrap:"wrap",
      margin:"15px 0"
    });

    list.slice(0,10).forEach(game=>{

      const badge=el(
        "div","",game.result
      );

      Object.assign(badge.style,{
        padding:"10px 14px",
        borderRadius:"7px",
        fontWeight:"bold",
        color:"#ffffff",
        background:
          game.result==="W"
            ? "#166534"
            : "#991b1b"
      });

      badge.title=
        "Demo meeting "+game.meeting+
        ": "+game.scored+"-"+game.allowed;

      form.appendChild(badge);
    });

    parent.appendChild(el(
      "div","stp-muted",
      "Recent form — newest first"
    ));

    parent.appendChild(form);
  }

  /* HISTORICAL SPLITS */

  function v125Splits(container,list) {

    const panel=section(
      "Head-to-Head Performance Splits"
    );

    const groups=[

      ["All Demo Meetings",list],

      ["Home",list.filter(
        game=>game.venue==="Home"
      )],

      ["Away",list.filter(
        game=>game.venue==="Away"
      )],

      ["Regular Season",list.filter(
        game=>game.stage==="Regular Season"
      )],

      ["Playoffs",list.filter(
        game=>game.stage==="Playoffs"
      )]
    ];

    v122Table(panel,[
      "Split",
      "GP",
      "Record",
      "Win %",
      "Scored/G",
      "Allowed/G",
      "Total/G",
      "Margin/G"
    ],groups.map(([label,sample])=>{

      const s=v125Summary(sample);

      return [
        label,
        s.gp,
        s.record,
        s.winPct,
        v125Format(s.scored),
        v125Format(s.allowed),
        v125Format(s.total),
        v125Format(s.margin)
      ];
    }));

    panel.appendChild(el(
      "p","stp-muted",
      "Splits use all 20 fictional meetings, independently of the selected recent-game filters."
    ));

    container.appendChild(panel);
  }

  /* INTERACTIVE TREND CHART */

  function v125SVG(tag,attributes={}) {

    const node=document.createElementNS(
      "http://www.w3.org/2000/svg",
      tag
    );

    Object.entries(attributes)
      .forEach(([key,value])=>
        node.setAttribute(key,value)
      );

    return node;
  }

  function v125Chart(parent,list) {

    if(!list.length) return;

    const ordered=[...list].reverse();

    const values=ordered.map(
      game=>game[v125Metric]
    );

    const rolling=ordered.map(
      (game,index)=>{

        const sample=ordered.slice(
          Math.max(
            0,index-v125Rolling+1
          ),
          index+1
        );

        return v125Average(
          sample,v125Metric
        );
      }
    );

    const width=900;
    const height=310;

    const left=55;
    const right=875;
    const top=20;
    const bottom=265;

    const min=Math.min(
      0,...values,...rolling
    );

    const max=Math.max(
      1,...values,...rolling
    )*1.12;

    const step=
      (right-left)/values.length;

    const x=index=>
      left+(index+0.5)*step;

    const y=value=>
      bottom-
      (value-min)/(max-min)*
      (bottom-top);

    const wrapper=el("div");

    wrapper.style.overflowX="auto";

    const svg=v125SVG("svg",{
      viewBox:
        "0 0 "+width+" "+height,
      width:"100%",
      role:"img",
      "aria-label":
        "Fictional matchup performance chart"
    });

    svg.style.minWidth="560px";

    for(let i=0;i<=5;i++) {

      const value=
        min+(max-min)*i/5;

      svg.appendChild(v125SVG("line",{
        x1:left,
        x2:right,
        y1:y(value),
        y2:y(value),
        stroke:"#29374b",
        "stroke-dasharray":"4 4"
      }));

      const label=v125SVG("text",{
        x:left-8,
        y:y(value)+4,
        fill:"#9cb9d5",
        "font-size":11,
        "text-anchor":"end"
      });

      label.textContent=
        value.toFixed(1);

      svg.appendChild(label);
    }

    ordered.forEach((game,index)=>{

      const value=values[index];

      const bar=v125SVG("rect",{

        x:x(index)-step*0.32,

        y:Math.min(y(0),y(value)),

        width:step*0.64,

        height:Math.abs(
          y(value)-y(0)
        ),

        rx:3,

        fill:game.result==="W"
          ? "#43a5ff"
          : "#f87171"
      });

      const tooltip=v125SVG("title");

      tooltip.textContent=
        "Demo meeting "+game.meeting+
        " • "+game.result+
        " • "+value;

      bar.appendChild(tooltip);

      svg.appendChild(bar);

      const label=v125SVG("text",{
        x:x(index),
        y:285,
        fill:"#9cb9d5",
        "font-size":11,
        "text-anchor":"middle"
      });

      label.textContent=game.meeting;

      svg.appendChild(label);
    });

    svg.appendChild(v125SVG(
      "polyline",{
        points:rolling.map(
          (value,index)=>
            x(index)+","+y(value)
        ).join(" "),
        fill:"none",
        stroke:"#fbbf24",
        "stroke-width":3,
        "stroke-linejoin":"round"
      }
    ));

    rolling.forEach((value,index)=>{

      svg.appendChild(v125SVG(
        "circle",{
          cx:x(index),
          cy:y(value),
          r:4,
          fill:"#fbbf24"
        }
      ));
    });

    wrapper.appendChild(svg);

    parent.appendChild(wrapper);

    const legend=el("div");

    Object.assign(legend.style,{
      display:"flex",
      gap:"20px",
      flexWrap:"wrap",
      justifyContent:"center"
    });

    [
      ["Blue — Win","#43a5ff"],
      ["Red — Loss","#f87171"],
      [
        "Rolling Average ("+
        v125Rolling+")",
        "#fbbf24"
      ]
    ].forEach(([label,color])=>{

      const item=el("span","",label);

      item.style.color=color;

      legend.appendChild(item);
    });

    parent.appendChild(legend);
  }

  function v125Trends(container,list) {

    const panel=section(
      "Historical Matchup Trends"
    );

    const controls=v125Controls(panel);

    v125Select(
      controls,
      "Statistic",
      Object.entries(v125Metrics()),
      v125Metric,
      value=>{

        v125Metric=value;

        v125Target=
          v125DefaultTarget(value);
      }
    );

    v125Select(
      controls,
      "Rolling Average",
      [
        [3,"3 Meetings"],
        [5,"5 Meetings"],
        [10,"10 Meetings"]
      ],
      v125Rolling,
      value=>v125Rolling=Number(value)
    );

    if(list.length) {

      const values=list.map(
        game=>game[v125Metric]
      );

      v125Cards(panel,[

        [
          "Average",
          v125Format(
            v125Average(list,v125Metric)
          )
        ],

        ["Highest",Math.max(...values)],

        ["Lowest",Math.min(...values)],

        ["Most Recent",values[0]]
      ]);

      v125Chart(panel,list);

    } else {

      panel.appendChild(el(
        "p","stp-muted",
        "No demo meetings match these filters."
      ));
    }

    container.appendChild(panel);
  }

  /* STATISTICAL HIT RATES */

  function v125HitRates(container,list) {

    const panel=section(
      "Matchup Statistical Hit Rates"
    );

    const controls=v125Controls(panel);

    v125Select(
      controls,
      "Statistic",
      Object.entries(v125Metrics()),
      v125Metric,
      value=>{

        v125Metric=value;

        v125Target=
          v125DefaultTarget(value);
      }
    );

    v125Select(
      controls,
      "Condition",
      [
        ["over","Over"],
        ["under","Under"],
        ["atleast","At Least"],
        ["atmost","At Most"]
      ],
      v125Direction,
      value=>v125Direction=value
    );

    const label=el(
      "label",
      "stp-v122-control",
      "Statistical Target"
    );

    const input=el("input");

    input.type="number";
    input.step="0.5";

    input.value=v125Target ??
      v125DefaultTarget(v125Metric);

    input.onchange=()=>{

      if(
        input.value!=="" &&
        Number.isFinite(
          Number(input.value)
        )
      ) {

        v125Target=Number(input.value);

        render();
      }
    };

    label.appendChild(input);

    controls.appendChild(label);

    const target=v125Target ??
      v125DefaultTarget(v125Metric);

    [5,10,20].forEach(range=>{

      const sample=list.slice(0,range);

      const hits=sample.filter(game=>{

        const value=game[v125Metric];

        switch(v125Direction) {

          case "under":
            return value<target;

          case "atleast":
            return value>=target;

          case "atmost":
            return value<=target;

          default:
            return value>target;
        }
      }).length;

      const pct=sample.length
        ? hits/sample.length*100
        : 0;

      const row=el("div");

      row.style.margin="18px 0";

      row.appendChild(el(
        "div","",
        "Last "+range+" available meetings"+
        " • "+hits+"/"+sample.length+
        " • "+
        (
          sample.length
            ? pct.toFixed(1)+"%"
            : "—"
        )
      ));

      const track=el("div");

      Object.assign(track.style,{
        height:"12px",
        background:"#26344b",
        borderRadius:"6px",
        overflow:"hidden",
        marginTop:"8px"
      });

      const fill=el("div");

      Object.assign(fill.style,{
        width:pct+"%",
        height:"100%",
        background:"#43a5ff"
      });

      track.appendChild(fill);

      row.appendChild(track);

      panel.appendChild(row);
    });

    panel.appendChild(el(
      "p","stp-muted",
      "Hit rates use fictional meetings matching the venue and season-type filters. They are not actual betting probabilities or predictions."
    ));

    container.appendChild(panel);
  }

  /* MATCHUP STREAKS */

  function v125Streak(list,condition) {

    let current=0;
    let longest=0;
    let running=0;

    for(const game of list) {

      if(!condition(game)) break;

      current++;
    }

    for(const game of list) {

      running=condition(game)
        ? running+1
        : 0;

      longest=Math.max(
        longest,running
      );
    }

    return [current,longest];
  }

  function v125Streaks(container,list) {

    const panel=section(
      "Head-to-Head Streaks"
    );

    const hockey=v125Hockey();

    const conditions=[

      ["Winning Streak",
        game=>game.result==="W"],

      ["Losing Streak",
        game=>game.result==="L"],

      [
        hockey?"3+ Goals":"25+ Points",
        game=>game.scored>=
          (hockey?3:25)
      ],

      [
        hockey
          ?"6+ Combined Goals"
          :"45+ Combined Points",
        game=>game.total>=
          (hockey?6:45)
      ],

      [
        hockey
          ?"2 or Fewer Goals Allowed"
          :"20 or Fewer Points Allowed",
        game=>game.allowed<=
          (hockey?2:20)
      ]
    ];

    v122Table(panel,[
      "Streak",
      "Current",
      "Longest"
    ],conditions.map(([label,condition])=>[
      label,
      ...v125Streak(list,condition)
    ]));

    panel.appendChild(el(
      "p","stp-muted",
      "Streaks are consecutive meetings within the selected filtered sample."
    ));

    container.appendChild(panel);
  }

  /* HISTORICAL MEETING LOG */

  function v125Logs(container,list) {

    const panel=section(
      "Historical Matchup Log"
    );

    const hockey=v125Hockey();

    v122Table(panel,[

      "Demo Meeting",
      "Demo Season",
      "Venue",
      "Type",
      "Result",
      "Score",
      "Total",
      "Margin",

      hockey?"SOG":"Yards",

      hockey?"SA":"Yards Allowed"

    ],list.map(game=>[

      game.meeting,
      game.season,
      game.venue,
      game.stage,

      game.result+
        (game.overtime?" (OT)":""),

      game.scored+" – "+game.allowed,

      game.total,

      game.margin>0
        ?"+"+game.margin
        :game.margin,

      hockey?game.shots:game.yards,

      hockey
        ?game.shotsAllowed
        :game.yardsAllowed
    ]));

    container.appendChild(panel);
  }

  /* MAIN HEAD-TO-HEAD TAB */

  function v125Render(container) {

    const warning=el(
      "div",
      "stp-demo",
      "DEMO MODE — All meetings, scores, seasons, records and statistics in this tab are fictional. No actual historical matchups are represented."
    );

    warning.style.color="#fbbf24";

    container.appendChild(warning);

    const panel=section(
      "Head-to-Head Matchup Analysis"
    );

    const opponents=v125Opponents();

    if(!opponents.length) {

      panel.appendChild(el(
        "p","stp-muted",
        "No opponents are available."
      ));

      container.appendChild(panel);

      return;
    }

    if(!opponents.includes(v125Opponent)) {

      v125Opponent=opponents[0];
    }

    const controls=v125Controls(panel);

    v125Select(
      controls,
      "Select Opponent",
      opponents.map(name=>[name,name]),
      v125Opponent,
      value=>v125Opponent=value
    );

    v125Select(
      controls,
      "Meeting Range",
      [
        [5,"Last 5 Meetings"],
        [10,"Last 10 Meetings"],
        [20,"Last 20 Meetings"]
      ],
      v125Range,
      value=>v125Range=Number(value)
    );

    v125Select(
      controls,
      "Venue",
      [
        ["All","All Venues"],
        ["Home","Home"],
        ["Away","Away"]
      ],
      v125Venue,
      value=>v125Venue=value
    );

    v125Select(
      controls,
      "Season Type",
      [
        ["All","All Meetings"],
        ["Regular Season","Regular Season"],
        ["Playoffs","Playoffs"]
      ],
      v125Stage,
      value=>v125Stage=value
    );

    v125Header(panel);

    const all=v125Games();

    const filtered=v125Filtered(all);

    const list=filtered.slice(
      0,v125Range
    );

    v125Record(panel,list);

    container.appendChild(panel);

    const summary=section(
      "Average Matchup Performance"
    );

    const s=v125Summary(list);

    const scoring=v125Hockey()
      ?"Goals"
      :"Points";

    v125Cards(summary,[

      [scoring+" Scored / Game",
        v125Format(s.scored)],

      [scoring+" Allowed / Game",
        v125Format(s.allowed)],

      ["Combined "+scoring+" / Game",
        v125Format(s.total)],

      ["Average Scoring Differential",
        v125Format(s.margin)],

      ["Overtime Meetings",
        list.filter(
          game=>game.overtime
        ).length],

      ["Close Games",
        list.filter(game=>
          Math.abs(game.margin)<=
            (v125Hockey()?1:8)
        ).length]
    ]);

    container.appendChild(summary);

    v125Splits(container,all);

    v125Trends(container,list);

    v125HitRates(container,filtered);

    v125Streaks(container,list);

    v125Logs(container,list);
  }

  /* ADD HEAD-TO-HEAD NAVIGATION */

  const v125PreviousTabs=renderTabs;

  renderTabs=function(container) {

    v125PreviousTabs(container);

    if(!v125Supported()) return;

    const navigation=
      container.querySelector(".stp-tabs");

    if(!navigation) return;

    const button=el(
      "button",
      "stp-tab"+
      (
        activeTab==="Head-to-Head"
          ?" active"
          :""
      ),
      "Head-to-Head"
    );

    button.setAttribute(
      "aria-pressed",
      String(activeTab==="Head-to-Head")
    );

    button.onclick=()=>{

      activeTab="Head-to-Head";

      render();
    };

    const compare=[
      ...navigation.querySelectorAll(
        ".stp-tab"
      )
    ].find(node=>
      node.textContent.trim()==="Compare"
    );

    if(compare) {

      compare.before(button);

    } else {

      navigation.appendChild(button);
    }
  };

  const v125PreviousComingSoon=
    renderComingSoon;

  renderComingSoon=function(container) {

    if(
      v125Supported() &&
      activeTab==="Head-to-Head"
    ) {

      v125Render(container);

      return;
    }

    return v125PreviousComingSoon(
      container
    );
  };

  const v125PreviousOpen=
    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile=
    function(team) {

      v125Opponent="";
      v125Range=10;
      v125Venue="All";
      v125Stage="All";
      v125Metric="scored";
      v125Target=null;
      v125Direction="over";
      v125Rolling=5;

      return v125PreviousOpen(team);
    };

  console.log(
    "Sports Edge Team Profiles V12.5 loaded successfully."
  );


  /* ==========================================
     V12.6 — ADVANCED TEAM COMPARISONS
     FICTIONAL DEMONSTRATION DATA ONLY
  ========================================== */

  let v126Opponent = "";
  let v126Year = 2026;
  let v126Range = 0;
  let v126Venue = "All";
  let v126Metric = "";
  let v126Target = null;
  let v126Direction = "over";

  function v126Hockey() {
    return selectedTeam?.league === "NHL";
  }

  function v126Teams() {
    return (
      v126Hockey() ? nhl : nfl
    ).map(team => team[0]);
  }

  function v126Games(name,year=v126Year) {

    if(v126Hockey()) {
      return v122BuildGames(
        name,
        year,
        year===2026 ? 32 : 82
      );
    }

    return v123BuildGames(
      name,
      year,
      year===2026 ? 14 : 17
    );
  }

  function v126Calculate(list) {

    if(!list.length) return null;

    return v126Hockey()
      ? v122Calculate(list)
      : v123Calculate(list);
  }

  function v126Sample(name) {

    const list=v126Games(name)
      .filter(game =>
        v126Venue==="All" ||
        game.venue===v126Venue
      );

    return v126Range
      ? list.slice(0,v126Range)
      : list;
  }

  function v126Format(value,pct=false) {

    return Number.isFinite(value)
      ? value.toFixed(2)+(pct?"%":"")
      : "—";
  }

  /* METRIC DEFINITIONS */

  function v126Definitions() {

    if(v126Hockey()) {

      return [

        ["pointPct","Points Percentage",
          "Overall",true,true],

        ["winPct","Win Percentage",
          "Overall",true,true],

        ["gpg","Goals / Game",
          "Offense",true,false],

        ["sfpg","Shots / Game",
          "Offense",true,false],

        ["shPct","Shooting Percentage",
          "Offense",true,true],

        ["gapg","Goals Against / Game",
          "Defense",false,false],

        ["sapg","Shots Against / Game",
          "Defense",false,false],

        ["svPct","Save Percentage",
          "Defense",true,true],

        ["ppPct","Power Play Percentage",
          "Special Teams",true,true],

        ["pkPct","Penalty Kill Percentage",
          "Special Teams",true,true],

        ["shotShare","Shot Share",
          "Possession",true,true]

      ];
    }

    return [

      ["winPct","Win Percentage",
        "Overall",true,true],

      ["ppg","Points / Game",
        "Offense",true,false],

      ["ypg","Total Yards / Game",
        "Offense",true,false],

      ["passpg","Passing Yards / Game",
        "Offense",true,false],

      ["rushpg","Rushing Yards / Game",
        "Offense",true,false],

      ["ypp","Yards / Play",
        "Offense",true,false],

      ["thirdPct","Third Down Percentage",
        "Efficiency",true,true],

      ["redPct","Red Zone TD Percentage",
        "Efficiency",true,true],

      ["papg","Points Allowed / Game",
        "Defense",false,false],

      ["yapg","Yards Allowed / Game",
        "Defense",false,false],

      ["passAllowedpg","Passing Yards Allowed / Game",
        "Defense",false,false],

      ["rushAllowedpg","Rushing Yards Allowed / Game",
        "Defense",false,false],

      ["sackspg","Sacks / Game",
        "Defense",true,false]

    ];
  }

  /* CONTROLS */

  function v126Controls(parent) {

    const controls=el(
      "div",
      "stp-v122-controls"
    );

    parent.appendChild(controls);

    return controls;
  }

  function v126Select(
    parent,label,options,value,callback
  ) {

    v125Select(
      parent,
      label,
      options,
      value,
      callback
    );
  }

  /* LEAGUE RANKINGS */

  function v126LeaguePool() {

    return v126Teams().map(name=>({

      name,

      stats:v126Calculate(
        v126Sample(name)
      )

    })).filter(team=>team.stats);
  }

  function v126Rank(
    pool,name,key,higher=true
  ) {

    const eligible=pool.filter(team=>
      Number.isFinite(team.stats[key])
    );

    const current=eligible.find(
      team=>team.name===name
    );

    if(!current) return null;

    const value=current.stats[key];

    const rank=1+eligible.filter(team=>

      higher
        ? team.stats[key]>value
        : team.stats[key]<value

    ).length;

    return {
      rank,
      count:eligible.length
    };
  }

  function v126RankText(rank) {

    return rank
      ? "#"+rank.rank+" / "+rank.count
      : "—";
  }

  function v126Percentile(
    pool,name,key,higher
  ) {

    const eligible=pool.filter(team=>
      Number.isFinite(team.stats[key])
    );

    const current=eligible.find(
      team=>team.name===name
    );

    if(!current || eligible.length<2) {
      return null;
    }

    const others=eligible.filter(
      team=>team.name!==name
    );

    const value=current.stats[key];

    let score=0;

    others.forEach(team=>{

      const other=team.stats[key];

      if(other===value) {
        score+=0.5;
      } else if(
        higher ? value>other : value<other
      ) {
        score+=1;
      }
    });

    return score/others.length*100;
  }

  /* COMPARISON TEAM CARDS */

  function v126Header(parent,names,stats) {

    const grid=el(
      "div",
      "stp-v122-compare"
    );

    names.forEach((name,index)=>{

      const card=el(
        "div",
        "stp-v122-team"
      );

      const color=String(
        teamColors[name] ||
        (index===0?"164E85":"854D24")
      ).replace(/^#/,"");

      card.style.background=
        "linear-gradient(135deg,#"+
        color+",#111827)";

      const title=el(
        "h2","",initials(name)
      );

      title.style.fontSize="32px";

      const record=el(
        "div","",
        stats[index]?.record || "—"
      );

      record.style.fontSize="28px";
      record.style.margin="15px 0";

      card.append(

        title,

        el("h3","",name),

        record,

        el("div","stp-muted",
          (stats[index]?.gp || 0)+
          " sample games"),

        el("div","",
          v126Format(
            stats[index]?.winPct,true
          )+" Win Percentage")

      );

      card.style.borderBottom=
        "4px solid "+
        (index===0?"#43a5ff":"#fb923c");

      grid.appendChild(card);
    });

    parent.appendChild(grid);
  }

  /* RADAR CHART */

  function v126RadarAxes() {

    return v126Hockey()

      ? [
          ["gpg","Scoring",true],
          ["sfpg","Shots",true],
          ["ppPct","Power Play",true],
          ["pkPct","Penalty Kill",true],
          ["gapg","Defense",false],
          ["svPct","Save %",true]
        ]

      : [
          ["ppg","Scoring",true],
          ["passpg","Passing",true],
          ["rushpg","Rushing",true],
          ["thirdPct","Third Down",true],
          ["papg","Defense",false],
          ["sackspg","Pass Rush",true]
        ];
  }

  function v126Radar(container,names,pool) {

    const panel=section(
      "Relative Team Strengths"
    );

    const axes=v126RadarAxes();

    const values=names.map(name=>

      axes.map(([key,label,higher])=>

        v126Percentile(
          pool,name,key,higher
        )
      )
    );

    if(values.some(row=>
      row.some(value=>value===null)
    )) {

      panel.appendChild(el(
        "p","stp-muted",
        "Insufficient sample data for radar chart."
      ));

      container.appendChild(panel);

      return;
    }

    const svg=v125SVG("svg",{

      viewBox:"0 0 700 460",

      width:"100%",

      role:"img",

      "aria-label":
        "Fictional league percentile radar chart"
    });

    const cx=350;
    const cy=225;
    const radius=150;

    function point(index,value) {

      const angle=
        -Math.PI/2+
        index*Math.PI*2/axes.length;

      const distance=
        radius*value/100;

      return [
        cx+Math.cos(angle)*distance,
        cy+Math.sin(angle)*distance
      ];
    }

    [20,40,60,80,100].forEach(level=>{

      svg.appendChild(v125SVG(
        "polygon",{

          points:axes.map(
            (_,i)=>point(i,level).join(",")
          ).join(" "),

          fill:"none",

          stroke:"#344155",

          "stroke-width":1
        }
      ));

      const label=v125SVG("text",{

        x:cx+5,

        y:cy-radius*level/100,

        fill:"#64748b",

        "font-size":10
      });

      label.textContent=level;

      svg.appendChild(label);
    });

    axes.forEach(([key,label],i)=>{

      const end=point(i,100);

      svg.appendChild(v125SVG(
        "line",{

          x1:cx,
          y1:cy,
          x2:end[0],
          y2:end[1],

          stroke:"#344155"
        }
      ));

      const position=point(i,125);

      const text=v125SVG("text",{

        x:position[0],

        y:position[1]+4,

        fill:"#cbd5e1",

        "font-size":13,

        "text-anchor":"middle"
      });

      text.textContent=label;

      svg.appendChild(text);
    });

    const colors=[
      "#43a5ff",
      "#fb923c"
    ];

    values.forEach((row,index)=>{

      svg.appendChild(v125SVG(
        "polygon",{

          points:row.map(
            (value,i)=>
              point(i,value).join(",")
          ).join(" "),

          fill:colors[index],

          "fill-opacity":0.14,

          stroke:colors[index],

          "stroke-width":3
        }
      ));

      row.forEach((value,i)=>{

        const position=point(i,value);

        const circle=v125SVG(
          "circle",{

            cx:position[0],
            cy:position[1],

            r:5,

            fill:colors[index]
          }
        );

        const tooltip=v125SVG("title");

        tooltip.textContent=

          names[index]+" • "+
          axes[i][1]+" • "+
          value.toFixed(1)+
          " percentile";

        circle.appendChild(tooltip);

        svg.appendChild(circle);
      });
    });

    const wrapper=el("div");

    wrapper.style.maxWidth="750px";
    wrapper.style.margin="auto";

    wrapper.appendChild(svg);

    panel.appendChild(wrapper);

    const legend=el(
      "div",
      "stp-v122-legend"
    );

    names.forEach((name,i)=>{

      const label=el("span","",name);

      label.style.color=colors[i];
      label.style.fontWeight="bold";

      legend.appendChild(label);
    });

    panel.appendChild(legend);

    panel.appendChild(el(
      "p","stp-muted",
      "Each axis represents a 0–100 percentile within the available fictional league sample. Higher is better. Defensive metrics are reversed where lower raw values are preferable. These are not official team ratings."
    ));

    v122Table(panel,[

      "Category",
      names[0],
      names[1]

    ],axes.map((axis,i)=>[

      axis[1],

      values[0][i].toFixed(1),

      values[1][i].toFixed(1)

    ]));

    container.appendChild(panel);
  }

  /* STATISTICAL COMPARISON TABLES */

  function v126StatTables(
    container,names,stats,pool
  ) {

    const definitions=v126Definitions();

    const categories=[
      ...new Set(
        definitions.map(item=>item[2])
      )
    ];

    categories.forEach(category=>{

      const panel=section(
        category+" Comparison"
      );

      const rows=definitions

        .filter(item=>item[2]===category)

        .map(([key,label,group,higher,pct])=>{

          const a=stats[0]?.[key];

          const b=stats[1]?.[key];

          let advantage="—";

          if(
            Number.isFinite(a) &&
            Number.isFinite(b)
          ) {

            advantage=a===b

              ? "Even"

              : (higher?a>b:a<b)

                ? names[0]

                : names[1];
          }

          return [

            label,

            v126Format(a,pct),

            v126RankText(
              v126Rank(
                pool,names[0],key,higher
              )
            ),

            v126Format(b,pct),

            v126RankText(
              v126Rank(
                pool,names[1],key,higher
              )
            ),

            advantage
          ];
        });

      v122Table(panel,[

        "Statistic",

        names[0],
        "Demo Rank",

        names[1],
        "Demo Rank",

        "Statistical Advantage"

      ],rows);

      container.appendChild(panel);
    });

    const note=section(
      "Ranking Methodology"
    );

    note.appendChild(el(
      "p","stp-muted",

      "Rankings compare the same season, venue and game-range filters across "+
      pool.length+
      " teams with available sample data. Statistical advantage refers only to the selected metric, not a prediction of the winning team."
    ));

    container.appendChild(note);
  }

  /* TEAM STRENGTHS AND WEAKNESSES */

  function v126Strengths(
    container,names,pool
  ) {

    const panel=section(
      "Team Strengths & Weaknesses"
    );

    const grid=el(
      "div",
      "stp-v122-compare"
    );

    names.forEach((name,index)=>{

      const card=el("div");

      Object.assign(card.style,{

        padding:"18px",

        background:"#111827",

        border:"1px solid #26344b",

        borderRadius:"12px"

      });

      const heading=el("h3","",name);

      heading.style.color=
        index===0
          ? "#43a5ff"
          : "#fb923c";

      card.appendChild(heading);

      const ranked=v126Definitions()

        .map(([key,label,group,higher])=>({

          label,

          percentile:v126Percentile(
            pool,name,key,higher
          ),

          rank:v126Rank(
            pool,name,key,higher
          )
        }))

        .filter(item=>
          item.percentile!==null
        )

        .sort((a,b)=>
          b.percentile-a.percentile
        );

      [

        ["Highest Relative Metrics",
          ranked.slice(0,3),
          "#4ade80"],

        ["Lowest Relative Metrics",
          [...ranked].reverse().slice(0,3),
          "#f87171"]

      ].forEach(([label,items,color])=>{

        const title=el("h4","",label);

        title.style.color=color;

        card.appendChild(title);

        items.forEach(item=>{

          const row=el(
            "p","",
            item.label+" • "+
            v126RankText(item.rank)
          );

          card.appendChild(row);
        });
      });

      grid.appendChild(card);
    });

    panel.appendChild(grid);

    panel.appendChild(el(
      "p","stp-muted",
      "These strengths and weaknesses are relative to the selected fictional league sample."
    ));

    container.appendChild(panel);
  }

  /* RECENT FORM AND VENUE SPLITS */

  function v126SummaryRow(list) {

    const stats=v126Calculate(list);

    if(!stats) {
      return ["0","—","—","—","—"];
    }

    return [

      stats.gp,

      stats.record,

      v126Format(stats.winPct,true),

      v126Format(
        v126Hockey()
          ? stats.gpg
          : stats.ppg
      ),

      v126Format(
        v126Hockey()
          ? stats.gapg
          : stats.papg
      )
    ];
  }

  function v126Recent(container,names) {

    const panel=section(
      "Recent Form Comparison"
    );

    const rows=[];

    const ranges=v126Hockey()
      ? [5,10,20,0]
      : [3,5,10,0];

    names.forEach(name=>{

      const list=v126Games(name)
        .filter(game=>
          v126Venue==="All" ||
          game.venue===v126Venue
        );

      ranges.forEach(range=>{

        rows.push([

          name,

          range
            ? "Last "+range
            : "Full Sample",

          ...v126SummaryRow(
            range
              ? list.slice(0,range)
              : list
          )
        ]);
      });
    });

    v122Table(panel,[

      "Team",
      "Range",
      "GP",
      "Record",
      "Win %",
      "Scored/G",
      "Allowed/G"

    ],rows);

    container.appendChild(panel);

    const venue=section(
      "Home & Away Comparison"
    );

    const venueRows=[];

    names.forEach(name=>{

      ["Home","Away"].forEach(location=>{

        venueRows.push([

          name,

          location,

          ...v126SummaryRow(
            v126Games(name)
              .filter(game=>
                game.venue===location
              )
          )
        ]);
      });
    });

    v122Table(venue,[

      "Team",
      "Venue",
      "GP",
      "Record",
      "Win %",
      "Scored/G",
      "Allowed/G"

    ],venueRows);

    venue.appendChild(el(
      "p","stp-muted",
      "Home and away splits use the full selected sample season."
    ));

    container.appendChild(venue);
  }

  /* HISTORICAL SEASON COMPARISONS */

  function v126History(container,names) {

    const panel=section(
      "Historical Season Comparison"
    );

    const rows=[];

    const series=[[],[]];

    for(let year=2021;year<=2026;year++) {

      const stats=names.map(name=>

        v126Calculate(
          v126Games(name,year)
        )
      );

      stats.forEach((s,i)=>{

        series[i].push({

          year,

          value:v126Hockey()
            ? s?.pointPct
            : s?.winPct

        });
      });

      rows.push([

        v126Hockey()
          ? year+"-"+String(year+1).slice(-2)
          : year,

        stats[0]?.record || "—",

        stats[1]?.record || "—",

        v126Format(
          stats[0]?.winPct,true
        ),

        v126Format(
          stats[1]?.winPct,true
        ),

        v126Format(
          v126Hockey()
            ? stats[0]?.gpg
            : stats[0]?.ppg
        ),

        v126Format(
          v126Hockey()
            ? stats[1]?.gpg
            : stats[1]?.ppg
        )
      ]);
    }

    const svg=v125SVG("svg",{

      viewBox:"0 0 800 320",

      width:"100%",

      role:"img",

      "aria-label":
        "Fictional historical team performance"
    });

    const x=i=>65+i*135;

    const y=value=>265-value*2.25;

    [0,20,40,60,80,100].forEach(tick=>{

      svg.appendChild(v125SVG(
        "line",{

          x1:65,
          x2:740,

          y1:y(tick),
          y2:y(tick),

          stroke:"#344155",

          "stroke-dasharray":"4 4"
        }
      ));

      const text=v125SVG("text",{

        x:53,

        y:y(tick)+4,

        fill:"#9aa9bd",

        "font-size":11,

        "text-anchor":"end"
      });

      text.textContent=tick+"%";

      svg.appendChild(text);
    });

    series[0].forEach((item,i)=>{

      const text=v125SVG("text",{

        x:x(i),

        y:290,

        fill:"#9aa9bd",

        "font-size":12,

        "text-anchor":"middle"
      });

      text.textContent=item.year;

      svg.appendChild(text);
    });

    series.forEach((items,index)=>{

      const color=index===0
        ? "#43a5ff"
        : "#fb923c";

      const valid=items
        .map((item,i)=>({...item,i}))
        .filter(item=>
          Number.isFinite(item.value)
        );

      svg.appendChild(v125SVG(
        "polyline",{

          points:valid.map(item=>

            x(item.i)+","+y(item.value)

          ).join(" "),

          fill:"none",

          stroke:color,

          "stroke-width":3
        }
      ));

      valid.forEach(item=>{

        const circle=v125SVG(
          "circle",{

            cx:x(item.i),

            cy:y(item.value),

            r:5,

            fill:color
          }
        );

        const tooltip=v125SVG("title");

        tooltip.textContent=

          names[index]+" • "+
          item.year+" • "+
          item.value.toFixed(1)+"%";

        circle.appendChild(tooltip);

        svg.appendChild(circle);
      });
    });

    panel.appendChild(el(
      "h3","",

      v126Hockey()
        ? "Historical Points Percentage"
        : "Historical Win Percentage"
    ));

    panel.appendChild(svg);

    const legend=el(
      "div",
      "stp-v122-legend"
    );

    names.forEach((name,i)=>{

      const item=el("span","",name);

      item.style.color=
        i===0?"#43a5ff":"#fb923c";

      legend.appendChild(item);
    });

    panel.appendChild(legend);

    v122Table(panel,[

      "Season",

      names[0]+" Record",

      names[1]+" Record",

      names[0]+" Win %",

      names[1]+" Win %",

      names[0]+" Scored/G",

      names[1]+" Scored/G"

    ],rows.reverse());

    panel.appendChild(el(
      "p","stp-muted",
      "Historical comparisons use full fictional season samples. The 2026 sample is shorter than previous seasons."
    ));

    container.appendChild(panel);
  }

  /* CONSISTENCY ANALYTICS */

  function v126Deviation(list,key) {

    if(!list.length) return null;

    const values=list.map(
      game=>game[key]
    );

    if(values.some(value=>
      !Number.isFinite(value)
    )) return null;

    const average=values.reduce(
      (sum,value)=>sum+value,0
    )/values.length;

    return Math.sqrt(

      values.reduce((sum,value)=>

        sum+(value-average)**2,

        0

      )/values.length
    );
  }

  function v126Consistency(
    container,names,samples
  ) {

    const panel=section(
      "Statistical Consistency"
    );

    const metrics=v126Hockey()

      ? [
          ["gf","Goals Scored"],
          ["ga","Goals Allowed"],
          ["sf","Shots on Goal"],
          ["sa","Shots Against"]
        ]

      : [
          ["pf","Points Scored"],
          ["pa","Points Allowed"],
          ["yards","Offensive Yards"],
          ["pass","Passing Yards"],
          ["rush","Rushing Yards"]
        ];

    const rows=metrics.map(([key,label])=>{

      const values=samples.map(list=>

        v126Deviation(list,key)
      );

      let consistent="—";

      if(values.every(Number.isFinite)) {

        consistent=values[0]===values[1]

          ? "Even"

          : values[0]<values[1]

            ? names[0]

            : names[1];
      }

      return [

        label,

        v126Format(values[0]),

        v126Format(values[1]),

        consistent
      ];
    });

    v122Table(panel,[

      "Statistic",

      names[0]+" SD",

      names[1]+" SD",

      "Lower Variation"

    ],rows);

    panel.appendChild(el(
      "p","stp-muted",
      "SD means standard deviation. Lower values indicate less game-to-game variation, not necessarily better performance."
    ));

    container.appendChild(panel);
  }

  /* CUSTOM STATISTICAL HIT RATES */

  function v126HitMetrics() {

    return v126Hockey()

      ? [
          ["gf","Goals Scored",2.5],
          ["ga","Goals Allowed",2.5],
          ["sf","Shots on Goal",29.5],
          ["sa","Shots Against",29.5],
          ["diff","Goal Differential",0]
        ]

      : [
          ["pf","Points Scored",24.5],
          ["pa","Points Allowed",24.5],
          ["yards","Offensive Yards",349.5],
          ["pass","Passing Yards",249.5],
          ["rush","Rushing Yards",124.5],
          ["sacks","Defensive Sacks",2.5],
          ["diff","Point Differential",0]
        ];
  }

  function v126HitRates(
    container,names
  ) {

    const panel=section(
      "Comparative Statistical Hit Rates"
    );

    const metrics=v126HitMetrics();

    if(!metrics.some(item=>
      item[0]===v126Metric
    )) {

      v126Metric=metrics[0][0];

      v126Target=metrics[0][2];
    }

    const controls=v126Controls(panel);

    v126Select(

      controls,

      "Statistic",

      metrics.map(
        ([key,label])=>[key,label]
      ),

      v126Metric,

      value=>{

        v126Metric=value;

        v126Target=metrics.find(
          item=>item[0]===value
        )[2];
      }
    );

    v126Select(

      controls,

      "Condition",

      [
        ["over","Over"],
        ["under","Under"],
        ["atleast","At Least"],
        ["atmost","At Most"]
      ],

      v126Direction,

      value=>v126Direction=value
    );

    const label=el(
      "label",
      "stp-v122-control",
      "Statistical Target"
    );

    const input=el("input");

    input.type="number";
    input.step="0.5";
    input.value=v126Target;

    input.onchange=()=>{

      if(
        input.value!=="" &&
        Number.isFinite(
          Number(input.value)
        )
      ) {

        v126Target=Number(input.value);

        render();
      }
    };

    label.appendChild(input);

    controls.appendChild(label);

    const ranges=v126Hockey()
      ? [5,10,20,0]
      : [3,5,10,0];

    ranges.forEach(range=>{

      panel.appendChild(el(
        "h3","",

        range
          ? "Last "+range+" Games"
          : "Full Sample"
      ));

      names.forEach((name,index)=>{

        let list=v126Games(name)
          .filter(game=>
            v126Venue==="All" ||
            game.venue===v126Venue
          );

        if(range) {
          list=list.slice(0,range);
        }

        list=list.filter(game=>

          Number.isFinite(
            game[v126Metric]
          )
        );

        const hits=list.filter(game=>{

          const value=game[v126Metric];

          switch(v126Direction) {

            case "under":
              return value<v126Target;

            case "atleast":
              return value>=v126Target;

            case "atmost":
              return value<=v126Target;

            default:
              return value>v126Target;
          }
        }).length;

        const pct=list.length
          ? hits/list.length*100
          : null;

        panel.appendChild(el(

          "div","stp-muted",

          name+" • "+

          hits+"/"+list.length+

          " • "+v126Format(pct,true)
        ));

        const bar=el(
          "div",
          "stp-v122-bar"
        );

        const fill=el(
          "div",
          "stp-v122-bar-fill"
        );

        fill.style.width=
          (pct ?? 0)+"%";

        fill.style.background=
          index===0
            ? "#43a5ff"
            : "#fb923c";

        bar.appendChild(fill);

        panel.appendChild(bar);
      });
    });

    panel.appendChild(el(
      "p","stp-muted",
      "Fictional historical frequencies only. These are not actual probabilities, odds or predictions."
    ));

    container.appendChild(panel);
  }

  /* SPECIAL TEAMS COMPARISON */

  function v126SpecialTeams(
    container,names,samples
  ) {

    if(v126Hockey()) return;

    const panel=section(
      "NFL Special Teams"
    );

    const rows=names.map((name,i)=>{

      const list=samples[i];

      const valid=list.length &&
        list.every(game=>

          Number.isFinite(
            game.fieldGoals
          )
        );

      const made=valid

        ? list.reduce(
            (sum,game)=>
              sum+game.fieldGoals,
            0
          )

        : null;

      return [

        name,

        made ?? "—",

        valid
          ? v126Format(made/list.length)
          : "—",

        valid
          ? made*3
          : "—"
      ];
    });

    v122Table(panel,[

      "Team",

      "Field Goals Made",

      "FG / Game",

      "Field Goal Points"

    ],rows);

    panel.appendChild(el(
      "p","stp-muted",
      "Kicking accuracy, punt efficiency and return statistics are not included because the existing demonstration dataset does not contain the required information."
    ));

    container.appendChild(panel);
  }

  /* MAIN ADVANCED COMPARISON */

  function v126Render(container) {

    const warning=el(

      "div",

      "stp-demo",

      "DEMO MODE — All performance statistics, rankings, strengths and historical records below are fictional development data."
    );

    warning.style.color="#fbbf24";

    container.appendChild(warning);

    const panel=section(
      "Advanced Team Comparison"
    );

    const opponents=v126Teams()

      .filter(name=>
        name!==selectedTeam.name
      )

      .sort((a,b)=>a.localeCompare(b));

    if(!opponents.length) {

      panel.appendChild(el(
        "p","stp-muted",
        "No comparison teams available."
      ));

      container.appendChild(panel);

      return;
    }

    if(!opponents.includes(v126Opponent)) {

      v126Opponent=opponents[0];
    }

    const controls=v126Controls(panel);

    v126Select(

      controls,

      "Compare Against",

      opponents.map(name=>[name,name]),

      v126Opponent,

      value=>v126Opponent=value
    );

    v126Select(

      controls,

      "Sample Season",

      [2026,2025,2024,2023,2022,2021]

        .map(year=>[

          year,

          v126Hockey()

            ? year+"-"+
              String(year+1).slice(-2)

            : String(year)
        ]),

      v126Year,

      value=>v126Year=Number(value)
    );

    v126Select(

      controls,

      "Game Range",

      v126Hockey()

        ? [
            [0,"Full Sample"],
            [5,"Last 5 Games"],
            [10,"Last 10 Games"],
            [20,"Last 20 Games"]
          ]

        : [
            [0,"Full Sample"],
            [3,"Last 3 Games"],
            [5,"Last 5 Games"],
            [10,"Last 10 Games"]
          ],

      v126Range,

      value=>v126Range=Number(value)
    );

    v126Select(

      controls,

      "Venue",

      [
        ["All","All Venues"],
        ["Home","Home"],
        ["Away","Away"]
      ],

      v126Venue,

      value=>v126Venue=value
    );

    const names=[

      selectedTeam.name,

      v126Opponent
    ];

    const samples=names.map(
      name=>v126Sample(name)
    );

    const stats=samples.map(
      list=>v126Calculate(list)
    );

    v126Header(panel,names,stats);

    container.appendChild(panel);

    const pool=v126LeaguePool();

    v126Radar(container,names,pool);

    v126Strengths(container,names,pool);

    v126StatTables(
      container,names,stats,pool
    );

    v126SpecialTeams(
      container,names,samples
    );

    v126Recent(container,names);

    v126History(container,names);

    v126Consistency(
      container,names,samples
    );

    v126HitRates(container,names);
  }

  /* CONNECT TO EXISTING COMPARE TAB */

  const v126PreviousComingSoon=
    renderComingSoon;

  renderComingSoon=function(container) {

    if(

      ["NFL","NHL"].includes(
        selectedTeam?.league
      ) &&

      activeTab==="Compare"

    ) {

      return v126Render(container);
    }

    return v126PreviousComingSoon(
      container
    );
  };

  const v126PreviousOpen=
    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile=
    function(team) {

      v126Opponent="";
      v126Year=2026;
      v126Range=0;
      v126Venue="All";
      v126Metric="";
      v126Target=null;
      v126Direction="over";

      return v126PreviousOpen(team);
    };

  console.log(
    "Sports Edge Team Profiles V12.6 loaded successfully."
  );


  /* ==========================================
     V12.7 — HISTORICAL RECORDS & ACHIEVEMENTS
  ========================================== */

  let v127View = "Franchise";
  let v127Metric = "winPct";
  let v127StartYear = 2021;

  /*
    Historical database structure.

    Actual historical records must be sourced
    and reviewed before publication.

    Null means unavailable, not zero.
  */

  const v127Archive = {
    NHL: {},
    NFL: {}
  };

  function v127Hockey() {
    return selectedTeam.league === "NHL";
  }

  function v127ArchiveEntry() {

    return v127Archive[
      selectedTeam.league
    ]?.[selectedTeam.name] || {};
  }

  function v127Note(parent,message) {

    parent.appendChild(
      el("p","stp-muted",message)
    );
  }

  function v127Panel(container,title) {

    const panel=section(title);

    container.appendChild(panel);

    return panel;
  }

  function v127Empty(parent,message) {

    const box=el("div");

    Object.assign(box.style,{

      padding:"24px",

      background:"#111827",

      border:"1px dashed #344155",

      borderRadius:"10px",

      textAlign:"center",

      margin:"12px 0"

    });

    const title=el(
      "h3","","Historical Data Pending"
    );

    title.style.color="#9aa9bd";

    box.append(

      title,

      el("p","stp-muted",message)

    );

    parent.appendChild(box);
  }

  /* CHAMPIONSHIP DISPLAY */

  function v127Championships(container) {

    const entry=v127ArchiveEntry();

    const trophy=v127Hockey()

      ? "Stanley Cup"

      : "Super Bowl";

    const panel=v127Panel(

      container,

      trophy+" Championship History"

    );

    const controls=v126Controls(panel);

    v125Select(

      controls,

      "Historical Scope",

      [

        ["Franchise","Entire Franchise"],

        ["Current","Current Team Identity"]

      ],

      v127View,

      value=>v127View=value

    );

    const all=Array.isArray(
      entry.championships
    )

      ? entry.championships

      : null;

    const records=all===null

      ? null

      : all.filter(item=>

          v127View==="Franchise" ||

          item.team===selectedTeam.name

        );

    const wins=records?.filter(

      item=>item.result==="Won"

    );

    const losses=records?.filter(

      item=>item.result==="Lost"

    );

    const complete=

      entry.championshipCoverageComplete
        ===true;

    const grid=el("div","stp-grid");

    grid.append(

      stat(

        "Championships",

        complete && records!==null

          ? wins.length

          : "—"

      ),

      stat(

        "Final Appearances",

        complete && records!==null

          ? records.length

          : "—"

      ),

      stat(

        "Final Losses",

        complete && records!==null

          ? losses.length

          : "—"

      ),

      stat(

        "Final Win Percentage",

        complete && records?.length

          ? (
              wins.length/
              records.length*100
            ).toFixed(1)+"%"

          : "—"

      )

    );

    panel.appendChild(grid);

    if(records===null) {

      v127Empty(

        panel,

        "Championship records and opponents will appear after historical data has been reviewed and approved for use."

      );

      return;
    }

    if(!records.length) {

      v127Note(

        panel,

        complete

          ? "No championship appearances within this historical scope."

          : "No reviewed records are currently available."

      );

      return;
    }

    const ordered=[...records].sort(

      (a,b)=>b.year-a.year

    );

    const trophies=el("div");

    Object.assign(trophies.style,{

      display:"flex",

      gap:"12px",

      flexWrap:"wrap",

      margin:"20px 0"

    });

    ordered.filter(

      item=>item.result==="Won"

    ).forEach(item=>{

      const card=el("div");

      Object.assign(card.style,{

        background:"#1e293b",

        border:"1px solid #92732c",

        borderRadius:"12px",

        padding:"18px",

        textAlign:"center",

        minWidth:"100px"

      });

      const icon=el("div","","🏆");

      icon.style.fontSize="34px";

      const year=el(

        "h3","",String(item.year)

      );

      year.style.color="#fbbf24";

      card.append(

        icon,

        year,

        el("div","stp-muted",item.team)

      );

      trophies.appendChild(card);

    });

    panel.appendChild(trophies);

    v122Table(panel,[

      "Year",

      "Team Identity",

      "Opponent",

      "Result",

      "Final Score / Series",

      "MVP"

    ],ordered.map(item=>[

      item.year,

      item.team,

      item.opponent || "—",

      item.result,

      item.score || "—",

      item.mvp || "—"

    ]));

    v127Sources(panel,ordered);
  }

  /* SOURCE ATTRIBUTION */

  function v127Sources(parent,records) {

    const sources=[...new Set(

      records.map(item=>item.source)

        .filter(url=>

          typeof url==="string" &&

          /^https:\/\//i.test(url)

        )

    )];

    if(!sources.length) return;

    parent.appendChild(

      el("h4","","Historical Sources")

    );

    sources.forEach(url=>{

      const link=el(

        "a","","View source"

      );

      link.href=url;

      link.target="_blank";

      link.rel="noopener noreferrer";

      link.style.color="#43a5ff";

      link.style.display="block";

      link.style.margin="8px 0";

      parent.appendChild(link);

    });
  }

  /* FRANCHISE HISTORY */

  function v127Timeline(container) {

    const entry=v127ArchiveEntry();

    const panel=v127Panel(

      container,

      "Franchise History & Timeline"

    );

    v122Cards(panel,[

      ["Founded",entry.founded ?? "—"],

      ["First Season",
        entry.firstSeason ?? "—"],

      ["Current Identity",
        selectedTeam.name],

      ["Previous Identities",

        Array.isArray(entry.identities)

          ? entry.identities.join(" • ")

          : "—"]

    ]);

    const events=entry.timeline || [];

    if(!events.length) {

      v127Empty(

        panel,

        "Founding dates, relocations, name changes and major franchise milestones are awaiting historical data."

      );

      return;
    }

    [...events].sort(

      (a,b)=>a.year-b.year

    ).forEach(event=>{

      const row=el("div");

      Object.assign(row.style,{

        borderLeft:"3px solid #43a5ff",

        padding:"12px 20px",

        margin:"0 0 12px 10px",

        background:"#111827",

        borderRadius:"0 10px 10px 0"

      });

      const year=el(

        "h3","",String(event.year)

      );

      year.style.color="#43a5ff";

      row.append(

        year,

        el("h4","",event.title),

        el("p","stp-muted",
          event.description || "")

      );

      panel.appendChild(row);

    });

    v127Sources(panel,events);
  }

  /* HISTORICAL SEASON DATA */

  function v127SeasonRows() {

    const rows=[];

    for(let year=2026;

        year>=v127StartYear;

        year--) {

      const games=v126Games(

        selectedTeam.name,

        year

      );

      const stats=v126Calculate(games);

      if(!stats) continue;

      rows.push({

        year,

        games,

        stats,

        label:v127Hockey()

          ? year+"-"+
            String(year+1).slice(-2)

          : String(year)

      });
    }

    return rows;
  }

  function v127Metrics() {

    return v127Hockey()

      ? [

          ["winPct","Win Percentage"],

          ["pointPct","Points Percentage"],

          ["gpg","Goals / Game"],

          ["gapg","Goals Against / Game"],

          ["ppPct","Power Play %"],

          ["pkPct","Penalty Kill %"],

          ["sfpg","Shots / Game"]

        ]

      : [

          ["winPct","Win Percentage"],

          ["ppg","Points / Game"],

          ["papg","Points Allowed / Game"],

          ["ypg","Yards / Game"],

          ["yapg","Yards Allowed / Game"],

          ["thirdPct","Third Down %"],

          ["redPct","Red Zone %"]

        ];
  }

  function v127DemoNotice(parent) {

    const warning=el(

      "div",

      "stp-demo",

      "DEMO MODE — The following season statistics are fictional. They are not actual franchise records or historical achievements."

    );

    warning.style.color="#fbbf24";

    parent.appendChild(warning);
  }

  /* INTERACTIVE HISTORICAL CHART */

  function v127Chart(parent,rows) {

    const ordered=[...rows].reverse()

      .filter(item=>

        Number.isFinite(

          item.stats[v127Metric]

        )

      );

    if(!ordered.length) return;

    const values=ordered.map(

      item=>item.stats[v127Metric]

    );

    const max=Math.max(

      1,...values

    )*1.15;

    const width=850;

    const height=330;

    const left=65;

    const right=820;

    const bottom=270;

    const top=25;

    const x=i=>

      left+(right-left)*i/

      Math.max(1,ordered.length-1);

    const y=value=>

      bottom-value/max*(bottom-top);

    const svg=v125SVG("svg",{

      viewBox:"0 0 "+width+" "+height,

      width:"100%",

      role:"img",

      "aria-label":

        "Fictional historical season trend"

    });

    for(let i=0;i<=5;i++) {

      const value=max*i/5;

      svg.appendChild(v125SVG(

        "line",{

          x1:left,

          x2:right,

          y1:y(value),

          y2:y(value),

          stroke:"#344155",

          "stroke-dasharray":"4 4"

        }

      ));

      const label=v125SVG("text",{

        x:left-10,

        y:y(value)+4,

        fill:"#9aa9bd",

        "font-size":11,

        "text-anchor":"end"

      });

      label.textContent=value.toFixed(1);

      svg.appendChild(label);
    }

    svg.appendChild(v125SVG(

      "polyline",{

        points:values.map(

          (value,i)=>

            x(i)+","+y(value)

        ).join(" "),

        fill:"none",

        stroke:"#43a5ff",

        "stroke-width":3

      }

    ));

    ordered.forEach((item,i)=>{

      const value=values[i];

      const circle=v125SVG(

        "circle",{

          cx:x(i),

          cy:y(value),

          r:6,

          fill:"#43a5ff"

        }

      );

      const tooltip=v125SVG("title");

      tooltip.textContent=

        item.label+" • "+

        value.toFixed(2);

      circle.appendChild(tooltip);

      svg.appendChild(circle);

      const number=v125SVG("text",{

        x:x(i),

        y:y(value)-15,

        fill:"#cbd5e1",

        "font-size":12,

        "text-anchor":"middle"

      });

      number.textContent=

        value.toFixed(1);

      svg.appendChild(number);

      const label=v125SVG("text",{

        x:x(i),

        y:300,

        fill:"#9aa9bd",

        "font-size":12,

        "text-anchor":"middle"

      });

      label.textContent=item.label;

      svg.appendChild(label);

    });

    const wrap=el("div");

    wrap.style.overflowX="auto";

    svg.style.minWidth="550px";

    wrap.appendChild(svg);

    parent.appendChild(wrap);
  }

  /* SEASON PERFORMANCE */

  function v127SeasonHistory(container) {

    const panel=v127Panel(

      container,

      "Historical Season Performance — Demo"

    );

    v127DemoNotice(panel);

    const controls=v126Controls(panel);

    const metrics=v127Metrics();

    if(!metrics.some(

      item=>item[0]===v127Metric

    )) {

      v127Metric=metrics[0][0];
    }

    v125Select(

      controls,

      "Statistic",

      metrics,

      v127Metric,

      value=>v127Metric=value

    );

    v125Select(

      controls,

      "Starting Season",

      [2021,2022,2023,2024,2025]

        .map(year=>[year,String(year)]),

      v127StartYear,

      value=>v127StartYear=Number(value)

    );

    const rows=v127SeasonRows();

    v127Chart(panel,rows);

    v122Table(panel,[

      "Season",

      "GP",

      "Record",

      "Win %",

      "Scored/G",

      "Allowed/G",

      "Differential"

    ],rows.map(item=>[

      item.label,

      item.stats.gp,

      item.stats.record,

      v126Format(

        item.stats.winPct,true

      ),

      v126Format(

        v127Hockey()

          ? item.stats.gpg

          : item.stats.ppg

      ),

      v126Format(

        v127Hockey()

          ? item.stats.gapg

          : item.stats.papg

      ),

      v126Format(item.stats.diff)

    ]));

    v127Note(

      panel,

      "The current sample season contains fewer games than completed sample seasons."

    );
  }

  /* BEST AND WORST DEMO SEASONS */

  function v127SeasonRecords(container) {

    const panel=v127Panel(

      container,

      "Season Performance Extremes — Demo"

    );

    v127DemoNotice(panel);

    const rows=v127SeasonRows();

    const hockey=v127Hockey();

    const categories=[

      ["Highest Win Percentage",
        "winPct",true,true],

      ["Lowest Win Percentage",
        "winPct",false,true],

      ["Best Scoring Average",

        hockey?"gpg":"ppg",

        true,false],

      ["Lowest Scoring Average",

        hockey?"gpg":"ppg",

        false,false],

      ["Best Defensive Average",

        hockey?"gapg":"papg",

        false,false],

      ["Highest Scoring Allowed",

        hockey?"gapg":"papg",

        true,false]

    ];

    v122Table(panel,[

      "Category",

      "Sample Season",

      "Value",

      "Record"

    ],categories.map(

      ([label,key,higher,pct])=>{

        const valid=rows.filter(

          item=>Number.isFinite(

            item.stats[key]

          )

        );

        valid.sort((a,b)=>

          higher

            ? b.stats[key]-a.stats[key]

            : a.stats[key]-b.stats[key]

        );

        const best=valid[0];

        return [

          label,

          best?.label || "—",

          v126Format(

            best?.stats[key],pct

          ),

          best?.stats.record || "—"

        ];

      }

    ));

    v127Note(

      panel,

      "These extremes are calculated only from the selected fictional sample seasons. They are not all-time franchise records."

    );
  }

  /* ACTUAL FRANCHISE RECORDS */

  function v127FranchiseRecords(container) {

    const panel=v127Panel(

      container,

      "All-Time Franchise Records"

    );

    const entry=v127ArchiveEntry();

    const records=entry.records || [];

    if(!records.length) {

      const categories=v127Hockey()

        ? [

            "Most Career Goals",

            "Most Career Assists",

            "Most Career Points",

            "Most Games Played",

            "Most Goaltender Wins",

            "Most Shutouts",

            "Most Single-Season Goals",

            "Most Single-Season Points"

          ]

        : [

            "Most Career Passing Yards",

            "Most Passing Touchdowns",

            "Most Rushing Yards",

            "Most Receiving Yards",

            "Most Receptions",

            "Most Defensive Sacks",

            "Most Interceptions",

            "Most Single-Season Passing Yards"

          ];

      v122Table(panel,[

        "Record",

        "Record Holder",

        "Value",

        "Season / Era"

      ],categories.map(label=>[

        label,

        "—",

        "—",

        "—"

      ]));

      v127Note(

        panel,

        "All-time record holders and values are pending historical data review."

      );

      return;
    }

    v122Table(panel,[

      "Record",

      "Record Holder",

      "Value",

      "Season / Era"

    ],records.map(item=>[

      item.category,

      item.player || "—",

      item.value ?? "—",

      item.period || "—"

    ]));

    v127Sources(panel,records);
  }

  /* RETIRED JERSEY NUMBERS */

  function v127RetiredNumbers(container) {

    const panel=v127Panel(

      container,

      "Retired Jersey Numbers"

    );

    const entry=v127ArchiveEntry();

    const numbers=entry.retiredNumbers;

    if(!Array.isArray(numbers)) {

      v127Empty(

        panel,

        "Officially retired and honoured jersey numbers will be displayed here once the records are reviewed."

      );

      return;
    }

    if(!numbers.length) {

      v127Note(

        panel,

        "No reviewed retired-number entries are available."

      );

      return;
    }

    const grid=el("div");

    Object.assign(grid.style,{

      display:"grid",

      gridTemplateColumns:

        "repeat(auto-fit,minmax(145px,1fr))",

      gap:"14px",

      margin:"18px 0"

    });

    numbers.forEach(item=>{

      const card=el("div");

      Object.assign(card.style,{

        background:"#111827",

        border:"1px solid #344155",

        borderRadius:"12px",

        padding:"20px",

        textAlign:"center"

      });

      const number=el(

        "div","",String(item.number)

      );

      Object.assign(number.style,{

        fontSize:"48px",

        fontWeight:"900",

        color:"#f8fafc",

        marginBottom:"10px"

      });

      card.append(

        number,

        el("h3","",item.player),

        el("div","stp-muted",

          item.status || "Retired"),

        el("div","stp-muted",

          item.year

            ? "Honoured "+item.year

            : "")

      );

      grid.appendChild(card);

    });

    panel.appendChild(grid);

    v127Sources(panel,numbers);
  }

  /* PLAYOFF HISTORY */

  function v127Playoffs(container) {

    const panel=v127Panel(

      container,

      "Historical Playoff Performance"

    );

    const entry=v127ArchiveEntry();

    const records=entry.playoffs || [];

    if(!records.length) {

      v127Empty(

        panel,

        "Playoff appearances, opponents, series results and elimination rounds are awaiting historical data."

      );

      return;
    }

    v122Table(panel,[

      "Season",

      "Round",

      "Opponent",

      "Result",

      "Score / Series"

    ],records.map(item=>[

      item.season,

      item.round,

      item.opponent,

      item.result,

      item.score || "—"

    ]));

    v127Sources(panel,records);
  }

  /* TEAM AWARDS */

  function v127Awards(container) {

    const panel=v127Panel(

      container,

      "Team Awards & Honours"

    );

    const entry=v127ArchiveEntry();

    const awards=entry.awards || [];

    if(!awards.length) {

      v122Table(panel,[

        "Achievement",

        "Total",

        "Most Recent"

      ],(

        v127Hockey()

          ? [

              "Stanley Cups",

              "Conference Championships",

              "Division Championships",

              "Presidents' Trophies"

            ]

          : [

              "Super Bowls",

              "Conference Championships",

              "Division Championships",

              "Pre-Super Bowl League Titles"

            ]

      ).map(label=>[label,"—","—"]));

      v127Note(

        panel,

        "Missing totals do not indicate that the team has never won an award."

      );

      return;
    }

    v122Table(panel,[

      "Achievement",

      "Season",

      "Team Identity"

    ],awards.map(item=>[

      item.name,

      item.season,

      item.team || selectedTeam.name

    ]));

    v127Sources(panel,awards);
  }

  /* DATA COVERAGE */

  function v127Coverage(container) {

    const panel=v127Panel(

      container,

      "Historical Database Coverage"

    );

    const entry=v127ArchiveEntry();

    const categories=[

      ["Championships","championships"],

      ["Franchise Timeline","timeline"],

      ["Franchise Records","records"],

      ["Retired Numbers","retiredNumbers"],

      ["Playoff History","playoffs"],

      ["Team Awards","awards"]

    ];

    v122Table(panel,[

      "Category",

      "Available Entries",

      "Status"

    ],categories.map(([label,key])=>{

      const list=entry[key];

      return [

        label,

        Array.isArray(list)

          ? list.length

          : "—",

        Array.isArray(list) && list.length

          ? "Entries available"

          : "Awaiting historical data"

      ];

    }));

    v127Note(

      panel,

      "Actual historical information is kept separate from fictional analytics. No missing records are estimated."

    );
  }

  /* HISTORY TAB */

  function v127RenderHistory(container) {

    v127Timeline(container);

    v127Championships(container);

    v127Playoffs(container);

    v127FranchiseRecords(container);

    v127SeasonHistory(container);

    v127SeasonRecords(container);

    v127Coverage(container);
  }

  /* AWARDS TAB */

  function v127RenderAwards(container) {

    v127Championships(container);

    v127Awards(container);

    v127RetiredNumbers(container);

    v127Coverage(container);
  }

  /* CONNECT EXISTING TABS */

  const v127PreviousComingSoon=

    renderComingSoon;

  renderComingSoon=function(container) {

    if(["NFL","NHL"].includes(

      selectedTeam?.league

    )) {

      if(activeTab==="History") {

        return v127RenderHistory(

          container

        );
      }

      if(activeTab==="Awards") {

        return v127RenderAwards(

          container

        );
      }
    }

    return v127PreviousComingSoon(

      container

    );
  };

  const v127PreviousOpen=

    window.openSportsEdgeTeamProfile;

  window.openSportsEdgeTeamProfile=

    function(team) {

      v127View="Franchise";

      v127Metric="winPct";

      v127StartYear=2021;

      return v127PreviousOpen(team);
    };

  console.log(

    "Sports Edge Team Profiles V12.7 loaded successfully."

  );


  /* ==========================================
     V12.8 — TEAM PROFILE INTEGRATION & LAYOUT
  ========================================== */

  const v128Style = document.createElement("style");

  v128Style.textContent = `

    #se-team-profile {
      --stp-accent: #43a5ff;
      scrollbar-color: #344155 #090d16;
      scroll-behavior: auto;
    }

    #se-team-profile * {
      box-sizing: border-box;
    }

    #se-team-profile .stp-container {
      max-width: 1500px;
      padding: 0 28px 50px;
    }

    #se-team-profile .stp-topbar {
      z-index: 30;
      padding: 14px 0;
      background: #090d16;
    }

    #se-team-profile .stp-hero {
      position: relative;
      overflow: hidden;
      min-height: 190px;
      padding: 32px;
      margin: 20px 0;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0,0,0,.2);
    }

    #se-team-profile .stp-avatar {
      width: 105px;
      height: 105px;
      border-radius: 20px;
      background: rgba(0,0,0,.35);
      box-shadow: 0 8px 24px rgba(0,0,0,.2);
    }

    #se-team-profile .stp-identity h1 {
      font-weight: 850;
      letter-spacing: -1px;
      color: #ffffff;
    }

    #se-team-profile .stp-tabs {
      position: sticky;
      top: var(--stp-topbar-height,65px);
      z-index: 25;
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      background: #090d16;
      padding: 8px 0;
      gap: 5px;
      margin: 12px 0 20px;
      scrollbar-width: thin;
      border-bottom: 1px solid #344155;
    }

    #se-team-profile .stp-tab {
      flex: 0 0 auto;
      padding: 13px 17px;
      border-radius: 7px 7px 0 0;
      font-size: 13px;
      transition: background .15s,color .15s;
    }

    #se-team-profile .stp-tab:hover {
      background: #182235;
      color: #ffffff;
    }

    #se-team-profile .stp-tab.active {
      background: #14243a;
      color: #69b7ff;
      border-bottom-color: #43a5ff;
    }

    #se-team-profile .stp-section {
      min-width: 0;
      border-radius: 14px;
      padding: 24px;
      margin: 18px 0;
      background: #111827;
      border-color: #26344b;
    }

    #se-team-profile .stp-section h2 {
      font-size: 20px;
      letter-spacing: -.3px;
      line-height: 1.4;
    }

    #se-team-profile .stp-grid {
      grid-template-columns:
        repeat(auto-fit,minmax(155px,1fr));
      gap: 12px;
    }

    #se-team-profile .stp-stat {
      background: #182235;
      padding: 18px;
      border-radius: 10px;
    }

    #se-team-profile .stp-stat-label {
      font-size: 12px;
      line-height: 1.4;
    }

    #se-team-profile .stp-stat-value {
      font-size: 23px;
      font-variant-numeric: tabular-nums;
    }

    #se-team-profile .stp-v122-table-wrap {
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: thin;
    }

    #se-team-profile .stp-v122-table {
      font-variant-numeric: tabular-nums;
    }

    #se-team-profile .stp-v122-table th {
      color: #b7c7da;
      font-weight: 700;
      font-size: 12px;
    }

    #se-team-profile .stp-v122-table td {
      font-size: 13px;
    }

    #se-team-profile .stp-v122-table
    tbody tr:nth-child(even) td {
      background: rgba(255,255,255,.018);
    }

    #se-team-profile .stp-v122-table
    tbody tr:hover td {
      background: #203049;
    }

    #se-team-profile .stp-v122-chart {
      max-width: 100%;
      border-radius: 12px;
    }

    #se-team-profile .stp-v122-controls {
      gap: 14px;
      margin: 18px 0;
    }

    #se-team-profile select,
    #se-team-profile input {
      background: #0d1422;
      border: 1px solid #344155;
      color: #e2e8f0;
      border-radius: 8px;
      padding: 11px;
      font-size: 13px;
    }

    #se-team-profile button:focus-visible,
    #se-team-profile select:focus-visible,
    #se-team-profile input:focus-visible {
      outline: 2px solid #69b7ff;
      outline-offset: 3px;
    }

    .stp-v128-quick {
      display: grid;
      grid-template-columns:
        repeat(4,minmax(0,1fr));
      gap: 12px;
      margin: 18px 0;
    }

    .stp-v128-quick-button {
      text-align: left;
      padding: 18px;
      background: #111827;
      color: #f4f7fb;
      border: 1px solid #26344b;
      border-radius: 12px;
      cursor: pointer;
      min-width: 0;
    }

    .stp-v128-quick-button:hover {
      background: #182b43;
      border-color: #43a5ff;
    }

    .stp-v128-quick-title {
      font-size: 15px;
      font-weight: 800;
      margin: 8px 0;
    }

    .stp-v128-quick-description {
      color: #9aa9bd;
      font-size: 12px;
      line-height: 1.5;
    }

    .stp-v128-icon {
      font-size: 24px;
    }

    .stp-v128-disclosure {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 16px;
      border: 1px solid #66532c;
      border-radius: 9px;
      background: #211d16;
      color: #e8c67a;
      font-size: 12px;
      line-height: 1.6;
      margin: 12px 0;
    }

    .stp-v128-switch {
      position: relative;
      min-width: 180px;
      max-width: 100%;
    }

    .stp-v128-switch-panel {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      width: 320px;
      max-width: calc(100vw - 36px);
      background: #111827;
      border: 1px solid #344155;
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 15px 40px rgba(0,0,0,.6);
      z-index: 50;
    }

    .stp-v128-switch-panel[hidden] {
      display: none;
    }

    .stp-v128-switch-list {
      max-height: min(360px,45vh);
      overflow-y: auto;
      margin-top: 10px;
    }

    .stp-v128-switch-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 11px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: #e2e8f0;
      text-align: left;
      cursor: pointer;
    }

    .stp-v128-switch-item:hover {
      background: #203049;
    }

    .stp-v128-team-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid #9aa9bd;
      flex-shrink: 0;
    }

    .stp-v128-backtop {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 40;
      padding: 12px 18px;
      border-radius: 25px;
      background: #1d4f83;
      color: #ffffff;
      border: 1px solid #4385c5;
      box-shadow: 0 5px 20px rgba(0,0,0,.4);
      cursor: pointer;
      font-weight: 700;
    }

    .stp-v128-backtop[hidden] {
      display: none;
    }

    .stp-v128-page-title {
      margin: 22px 0 10px;
      font-size: 25px;
      font-weight: 800;
      letter-spacing: -.5px;
    }

    @media(max-width:900px) {

      .stp-v128-quick {
        grid-template-columns:
          repeat(2,minmax(0,1fr));
      }

      #se-team-profile .stp-container {
        padding: 0 18px 40px;
      }
    }

    @media(max-width:600px) {

      #se-team-profile .stp-container {
        padding: 0 12px 35px;
      }

      #se-team-profile .stp-hero {
        padding: 22px 16px;
        min-height: 0;
        gap: 15px;
      }

      #se-team-profile .stp-avatar {
        width: 70px;
        height: 70px;
        font-size: 22px;
      }

      #se-team-profile .stp-identity {
        min-width: 130px;
      }

      #se-team-profile .stp-identity h1 {
        font-size: 25px;
      }

      #se-team-profile .stp-section {
        padding: 15px;
      }

      #se-team-profile .stp-grid {
        grid-template-columns:
          repeat(2,minmax(0,1fr));
        gap: 8px;
      }

      #se-team-profile .stp-stat {
        padding: 12px;
      }

      #se-team-profile .stp-stat-value {
        font-size: 18px;
      }

      #se-team-profile .stp-section h2 {
        font-size: 17px;
      }

      #se-team-profile .stp-topbar {
        flex-wrap: wrap;
        gap: 8px;
      }

      #se-team-profile .stp-brand {
        display: none;
      }

      #se-team-profile .stp-tab {
        padding: 12px;
        font-size: 12px;
      }

      .stp-v128-switch {
        min-width: 0;
      }

      .stp-v128-quick-button {
        padding: 13px;
      }

      .stp-v128-quick-title {
        font-size: 13px;
      }

      .stp-v128-backtop {
        bottom: 15px;
        right: 15px;
        font-size: 12px;
      }
    }

  `;

  document.head.appendChild(v128Style);

  /* QUICK TAB NAVIGATION */

  function v128GoToTab(name) {

    activeTab = name;

    render();

    root.scrollTop = 0;
  }

  function v128QuickAccess(container) {

    const grid = el(
      "div","stp-v128-quick"
    );

    const items = [

      [
        "📊",
        "Season Stats",
        "Season Statistics",
        "Offensive and defensive performance"
      ],

      [
        "📈",
        "Analytics",
        "Advanced Analytics",
        "Performance metrics and hit rates"
      ],

      [
        "⚔️",
        "Head-to-Head",
        "Head-to-Head",
        "Explore individual team matchups"
      ],

      [
        "🔍",
        "Compare",
        "Team Comparison",
        "Compare teams side by side"
      ]

    ];

    items.forEach(
      ([icon,tab,title,description]) => {

        const button = el(
          "button","stp-v128-quick-button"
        );

        button.type = "button";

        button.append(

          el("div","stp-v128-icon",icon),

          el(
            "div",
            "stp-v128-quick-title",
            title
          ),

          el(
            "div",
            "stp-v128-quick-description",
            description
          )

        );

        button.onclick = () =>
          v128GoToTab(tab);

        grid.appendChild(button);

      }
    );

    container.appendChild(grid);
  }

  /* SEARCHABLE TEAM SWITCHER */

  function v128TeamSwitcher(bar) {

    const wrap = el(
      "div","stp-v128-switch"
    );

    const button = el(
      "button",
      "action-button",
      "Switch Team ▾"
    );

    button.type = "button";

    button.setAttribute(
      "aria-expanded","false"
    );

    const panel = el(
      "div","stp-v128-switch-panel"
    );

    panel.hidden = true;

    const heading = el(
      "h3","",
      selectedTeam.league+" Teams"
    );

    heading.style.margin = "5px 0 12px";

    const search = el("input");

    search.type = "search";

    search.placeholder = "Search teams...";

    search.style.width = "100%";

    search.setAttribute(
      "aria-label","Search teams"
    );

    const list = el(
      "div","stp-v128-switch-list"
    );

    const teams = [
      ...(data[selectedTeam.league] || [])
    ].sort(
      (a,b)=>a[0].localeCompare(b[0])
    );

    function updateList() {

      list.replaceChildren();

      const query = normalize(search.value);

      const matches = teams.filter(
        team => normalize(team[0])
          .includes(query)
      );

      if(!matches.length) {

        list.appendChild(
          el("p","stp-muted","No matching teams.")
        );

        return;
      }

      matches.forEach(team => {

        const item = el(
          "button","stp-v128-switch-item"
        );

        item.type = "button";

        const dot = el(
          "span","stp-v128-team-dot"
        );

        dot.style.background =
          "#" + (teamColors[team[0]] || "344155");

        const name = el(
          "span","",team[0]
        );

        item.append(dot,name);

        if(team[0] === selectedTeam.name) {

          item.style.color = "#69b7ff";

          item.appendChild(
            el("span","","✓")
          );
        }

        item.onclick = () => {

          const league = selectedTeam.league;

          window.openSportsEdgeTeamProfile({

            name:team[0],

            group:team[1],

            league

          });
        };

        list.appendChild(item);

      });
    }

    function closeSwitcher() {

      panel.hidden = true;

      button.setAttribute(
        "aria-expanded","false"
      );
    }

    button.onclick = () => {

      panel.hidden = !panel.hidden;

      button.setAttribute(
        "aria-expanded",
        String(!panel.hidden)
      );

      if(!panel.hidden) {

        search.value = "";

        updateList();

        search.focus();
      }
    };

    search.oninput = updateList;

    wrap.addEventListener("keydown",event=>{

      if(event.key==="Escape" && !panel.hidden) {

        event.preventDefault();

        event.stopPropagation();

        closeSwitcher();

        button.focus();
      }
    });

    wrap.addEventListener("focusout",event=>{

      if(!wrap.contains(event.relatedTarget)) {

        closeSwitcher();
      }
    });

    panel.append(heading,search,list);

    wrap.append(button,panel);

    bar.appendChild(wrap);
  }

  /* DATA TRANSPARENCY */

  function v128Disclosure(container) {

    const notice = el(
      "div","stp-v128-disclosure"
    );

    const label = el(
      "strong","","Development Preview"
    );

    const description = el(

      "span","",

      "Advanced team analytics use fictional demonstration statistics. Scoreboard games use the existing feed. Actual historical records and full roster coverage are pending."

    );

    notice.append(label,description);

    container.appendChild(notice);
  }

  /* IMPROVED HEADER */

  const v128PreviousTopbar = renderTopbar;

  renderTopbar = function(container) {

    v128PreviousTopbar(container);

    if(!["NFL","NHL"].includes(
      selectedTeam?.league
    )) return;

    const bar = container.querySelector(
      ".stp-topbar"
    );

    if(bar) {

      v128TeamSwitcher(bar);
    }
  };

  const v128PreviousHero = renderHero;

  renderHero = function(container) {

    v128PreviousHero(container);

    if(!["NFL","NHL"].includes(
      selectedTeam?.league
    )) return;

    const hero = container.querySelector(
      ".stp-hero"
    );

    if(!hero) return;

    const color =
      teamColors[selectedTeam.name] ||
      "26344B";

    hero.style.background =

      "linear-gradient(115deg,#" +

      color +

      " 0%,#111827 68%,#090d16 100%)";

    hero.style.borderTop =

      "3px solid #" + color;

    const identity = hero.querySelector(
      ".stp-identity"
    );

    if(identity) {

      const subtitle = el(

        "div",

        "stp-muted",

        "Team Statistics • Matchups • Analytics"

      );

      subtitle.style.marginTop = "10px";

      subtitle.style.color = "#cbd5e1";

      identity.appendChild(subtitle);
    }
  };

  /* IMPROVED TAB NAVIGATION */

  const v128PreviousTabs = renderTabs;

  renderTabs = function(container) {

    v128PreviousTabs(container);

    if(!["NFL","NHL"].includes(
      selectedTeam?.league
    )) return;

    const navigation = container.querySelector(
      ".stp-tabs"
    );

    if(!navigation) return;

    navigation.setAttribute(
      "role","navigation"
    );

    navigation.setAttribute(
      "aria-label","Team profile sections"
    );

    navigation.querySelectorAll(
      ".stp-tab"
    ).forEach(button=>{

      button.onclick = () => {

        v128GoToTab(
          button.textContent.trim()
        );
      };
    });

    v128Disclosure(container);

    if(activeTab==="Overview") {

      v128QuickAccess(container);

    } else {

      container.appendChild(

        el(

          "h2",

          "stp-v128-page-title",

          activeTab

        )

      );
    }
  };

  /* BACK TO TOP */

  function v128BackTop() {

    const button = el(

      "button",

      "stp-v128-backtop",

      "↑ Back to Top"

    );

    button.type = "button";

    button.hidden = root.scrollTop < 500;

    button.onclick = () => {

      root.scrollTo({

        top:0,

        behavior:window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth"

      });
    };

    root.appendChild(button);
  }

  root.addEventListener("scroll",()=>{

    const button = root.querySelector(
      ".stp-v128-backtop"
    );

    if(button) {

      button.hidden = root.scrollTop < 500;
    }

  },{passive:true});

  /* FINAL RENDER INTEGRATION */

  const v128PreviousRender = render;

  render = function() {

    if(!selectedTeam) return;

    const oldNavigation = root.querySelector(
      ".stp-tabs"
    );

    const horizontalScroll =
      oldNavigation?.scrollLeft || 0;

    v128PreviousRender();

    if(!["NFL","NHL"].includes(
      selectedTeam?.league
    )) return;

    const bar = root.querySelector(
      ".stp-topbar"
    );

    if(bar) {

      root.style.setProperty(

        "--stp-topbar-height",

        bar.offsetHeight + "px"

      );
    }

    const navigation = root.querySelector(
      ".stp-tabs"
    );

    if(navigation) {

      navigation.scrollLeft =
        horizontalScroll;

      const active = navigation.querySelector(
        ".stp-tab.active"
      );

      if(active) {

        const left = active.offsetLeft;

        const right = left + active.offsetWidth;

        if(left < navigation.scrollLeft) {

          navigation.scrollLeft = left;

        } else if(

          right >
          navigation.scrollLeft +
          navigation.clientWidth

        ) {

          navigation.scrollLeft =
            right-navigation.clientWidth;
        }
      }
    }

    const footer = root.querySelector(
      ".stp-footer"
    );

    if(footer) {

      footer.textContent =

        "SPORTS EDGE • Team Profiles V12.8 • Development Preview";
    }

    root.querySelectorAll(
      ".stp-v122-table th"
    ).forEach(heading=>{

      heading.setAttribute("scope","col");

    });

    v128BackTop();
  };

  window.addEventListener("resize",()=>{

    if(root.hidden) return;

    const bar = root.querySelector(
      ".stp-topbar"
    );

    if(bar) {

      root.style.setProperty(

        "--stp-topbar-height",

        bar.offsetHeight+"px"

      );
    }

  });

  console.log(

    "Sports Edge Team Profiles V12.8 loaded successfully."

  );

})();






