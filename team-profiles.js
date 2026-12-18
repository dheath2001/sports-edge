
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

  console.log(
    "Sports Edge Team Profiles V12.1 loaded successfully."
  );

})();
