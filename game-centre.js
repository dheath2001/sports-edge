
/* ==========================================
   SPORTS EDGE — GAME CENTRE
   Version 1.0
   Supports all four leagues
========================================== */

(() => {
  "use strict";

  const css = document.createElement("style");

  css.textContent = `
    #game-details {
      width: min(1150px, calc(100% - 24px));
    }

    .se-scoreboard {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      align-items: center;
      gap: 12px;
      padding: 22px 8px;
      text-align: center;
    }

    .se-team-logo {
      width: 65px;
      height: 65px;
      object-fit: contain;
      margin-bottom: 8px;
    }

    .se-team-name {
      font-weight: 800;
      font-size: 16px;
    }

    .se-score {
      font-size: 36px;
      font-weight: 800;
      white-space: nowrap;
      margin: 8px 0;
    }

    .se-live {
      color: #36d399;
      font-weight: 800;
      font-size: 12px;
    }

    .se-tabs {
      display: flex;
      gap: 6px;
      margin: 18px 0;
      border-bottom: 1px solid #26344b;
    }

    .se-tab {
      flex: 1;
      background: transparent;
      color: #9aa9bd;
      border: 0;
      border-bottom: 3px solid transparent;
      padding: 14px 6px;
      cursor: pointer;
      font-weight: 700;
    }

    .se-tab.active {
      color: #43a5ff;
      border-bottom-color: #43a5ff;
    }

    .se-section {
      background: #111827;
      border: 1px solid #26344b;
      border-radius: 10px;
      padding: 16px;
      margin: 14px 0;
    }

    .se-section h3 {
      margin: 0 0 15px;
    }

    .se-comparison {
      margin: 18px 0;
    }

    .se-stat-values {
      display: grid;
      grid-template-columns: 1fr 2fr 1fr;
      text-align: center;
      gap: 8px;
      font-size: 13px;
      margin-bottom: 7px;
    }

    .se-bars {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
    }

    .se-track {
      height: 8px;
      background: #26344b;
      border-radius: 4px;
      overflow: hidden;
      display: flex;
    }

    .se-track:first-child {
      justify-content: flex-end;
    }

    .se-bar {
      height: 100%;
      border-radius: 4px;
    }

    .se-table-wrap {
      overflow-x: auto;
      margin: 12px 0;
    }

    .se-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      white-space: nowrap;
    }

    .se-table th,
    .se-table td {
      padding: 12px 10px;
      border-bottom: 1px solid #26344b;
      text-align: right;
    }

    .se-table th:first-child,
    .se-table td:first-child {
      text-align: left;
      position: sticky;
      left: 0;
      background: #111827;
    }

    .se-table th {
      color: #9aa9bd;
    }

    .se-table tbody tr:hover {
      background: #182235;
    }

    .se-player-link {
      background: none;
      border: 0;
      padding: 0;
      color: #43a5ff;
      cursor: pointer;
      font-weight: 700;
      text-align: left;
    }

    .se-stat-heading {
      color: #9aa9bd;
      background: transparent;
      border: 0;
      cursor: pointer;
      font-weight: 700;
    }

    .se-definition-button {
      border: 0;
      background: transparent;
      color: #43a5ff;
      cursor: pointer;
      padding: 3px;
      font-size: 11px;
    }

    .se-definition {
      background: #182235;
      border-left: 3px solid #43a5ff;
      padding: 12px;
      margin: 10px 0;
      font-size: 13px;
      line-height: 1.6;
    }

    .se-legend {
      margin-top: 18px;
      padding: 12px;
      border: 1px solid #26344b;
      border-radius: 8px;
    }

    .se-legend summary {
      color: #43a5ff;
      cursor: pointer;
      font-weight: 700;
    }

    .se-legend p {
      font-size: 13px;
      line-height: 1.6;
    }

    .se-play {
      padding: 12px 0;
      border-bottom: 1px solid #26344b;
      line-height: 1.5;
      font-size: 13px;
    }

    .se-play-time {
      color: #9aa9bd;
      font-size: 11px;
      margin-bottom: 5px;
    }

    .se-player-grid {
      display: grid;
      grid-template-columns:
        repeat(auto-fit, minmax(125px, 1fr));
      gap: 10px;
    }

    .se-player-stat {
      background: #182235;
      border-radius: 8px;
      padding: 15px;
      text-align: center;
    }

    .se-player-stat strong {
      display: block;
      font-size: 23px;
      margin-bottom: 6px;
    }

    .se-player-stat span {
      color: #9aa9bd;
      font-size: 12px;
    }

    .se-team-select {
      width: 100%;
      margin-bottom: 12px;
    }

    .se-update {
      color: #9aa9bd;
      font-size: 11px;
      text-align: center;
      padding: 12px;
    }

    @media(max-width:600px) {
      .se-score {
        font-size: 26px;
      }

      .se-team-logo {
        width: 45px;
        height: 45px;
      }

      .se-team-name {
        font-size: 12px;
      }

      .se-table {
        font-size: 11px;
      }

      .se-tab {
        font-size: 12px;
      }
    }
  `;

  document.head.appendChild(css);

  /* ==========================================
     STATISTICS DEFINITIONS
  ========================================== */

  const definitions = {
    G: [
      "Goals",
      "The number of goals scored by a player.",
      "Measures direct scoring production."
    ],

    A: [
      "Assists",
      "Credit given to up to two players who help create a goal through the preceding play.",
      "Measures a player's contribution to creating goals."
    ],

    PTS: [
      "Points",
      "The combined number of goals and assists recorded by a hockey player.",
      "Measures overall scoring production."
    ],

    SOG: [
      "Shots on Goal",
      "Shots that result in a goal or would have entered the net without a goaltender making a save. Missed shots, shots off the post that stay out and attempts blocked by defenders do not count.",
      "Shows how frequently a player creates direct scoring opportunities."
    ],

    SAT: [
      "Shot Attempts",
      "All attempts to shoot the puck toward the opposing net, including goals, saved shots, missed shots and blocked attempts.",
      "Measures overall shooting activity, not just shots that reach the net."
    ],

    MS: [
      "Missed Shots",
      "Shots that miss the net, including attempts that hit the post or crossbar and stay out.",
      "Helps explain the difference between shooting volume and shots on goal."
    ],

    BSA: [
      "Blocked Shot Attempts",
      "A player's shot attempts that are blocked by an opposing skater.",
      "Shows how many shooting opportunities are prevented from reaching the net."
    ],

    TOI: [
      "Time on Ice",
      "The total time a player spends on the ice during a game, measured in minutes and seconds.",
      "Shows how heavily a player is utilized."
    ],

    EVTOI: [
      "Even-Strength Time on Ice",
      "Time spent playing when both teams have an equal number of skaters.",
      "Measures a player's regular even-strength involvement."
    ],

    PPTOI: [
      "Power-Play Time on Ice",
      "Time spent on the ice while the player's team has a manpower advantage.",
      "Identifies players receiving power-play opportunities."
    ],

    SHTOI: [
      "Short-Handed Time on Ice",
      "Time spent on the ice while the player's team has fewer skaters than its opponent.",
      "Identifies players trusted in penalty-killing situations."
    ],

    SHIFTS: [
      "Shifts",
      "The number of separate appearances a player makes on the ice.",
      "Provides context for player utilization and workload."
    ],

    "S%": [
      "Shooting Percentage",
      "The percentage of shots on goal that become goals. Two goals on ten shots equals 20%.",
      "Measures scoring efficiency."
    ],

    HIT: [
      "Hits",
      "Officially recorded physical checks delivered against opposing players.",
      "Measures one aspect of physical involvement."
    ],

    BLK: [
      "Blocked Shots",
      "Opposing shot attempts blocked by the player.",
      "Measures a player's contribution to preventing shots from reaching their own net."
    ],

    PIM: [
      "Penalty Minutes",
      "The total minutes assessed to a player for penalties.",
      "Provides context for player discipline."
    ],

    "+/-": [
      "Plus/Minus",
      "The difference between qualifying goals scored by a player's team and its opponent while the player is on the ice.",
      "Provides scoring context, although it is influenced by teammates and opponents."
    ],

    "FO%": [
      "Faceoff Win Percentage",
      "The percentage of faceoffs taken by a player that they win.",
      "Measures effectiveness at gaining possession from faceoffs."
    ],

    SV: [
      "Saves",
      "The number of opposing shots on goal stopped by a goaltender.",
      "Measures goaltender workload and performance."
    ],

    GA: [
      "Goals Against",
      "The number of goals allowed by a goaltender.",
      "Provides context for goaltending results."
    ],

    "SV%": [
      "Save Percentage",
      "The percentage of shots faced that a goaltender stops.",
      "Measures goaltending efficiency."
    ],

    SNAP: [
      "Snap Count",
      "The number of offensive, defensive or special-teams plays in which a football player participates.",
      "Measures player involvement and workload."
    ],

    "SNAP%": [
      "Snap Percentage",
      "The percentage of a team's snaps on a particular unit in which a player participates. Playing 45 of 60 offensive snaps equals 75%.",
      "Shows how frequently a player is used."
    ],

    YDS: [
      "Yards",
      "The total yards gained in the statistical category being displayed.",
      "Measures offensive production."
    ],

    TD: [
      "Touchdowns",
      "Touchdowns credited to a player in the displayed statistical category.",
      "Measures scoring production."
    ],

    INT: [
      "Interceptions",
      "Passes intercepted by the opposing team when displayed under passing, or passes intercepted by the player when displayed under defense.",
      "Provides context for passing mistakes or defensive takeaways."
    ],

    "C/ATT": [
      "Completions and Attempts",
      "Completed passes compared with total passing attempts.",
      "Measures passing volume and accuracy."
    ],

    CAR: [
      "Carries",
      "The number of rushing attempts credited to a player.",
      "Measures rushing involvement."
    ],

    REC: [
      "Receptions",
      "The number of completed passes caught by a player.",
      "Measures receiving production."
    ],

    TGTS: [
      "Targets",
      "The number of passes intended for a particular receiver.",
      "Measures receiving opportunities."
    ],

    AVG: [
      "Average",
      "The average production per attempt in the displayed statistical category.",
      "Measures efficiency relative to opportunities."
    ],

    LNG: [
      "Longest Play",
      "The longest gain recorded by a player in the displayed category.",
      "Shows explosive-play production."
    ],

    QBR: [
      "Total Quarterback Rating",
      "ESPN's quarterback performance metric, which accounts for play context and contribution.",
      "Provides a broader assessment of quarterback performance."
    ],

    RTG: [
      "Passer Rating",
      "A passing efficiency rating based on completions, yards, touchdowns and interceptions.",
      "Summarizes traditional passing efficiency."
    ],

    TOT: [
      "Total Tackles",
      "The combined solo and assisted tackles credited to a defensive player.",
      "Measures involvement in stopping opposing players."
    ],

    SOLO: [
      "Solo Tackles",
      "Tackles credited to a player without assistance.",
      "Measures individual tackling production."
    ],

    SACKS: [
      "Sacks",
      "Plays in which a defender tackles a passer behind the line of scrimmage before a pass is thrown.",
      "Measures pass-rushing production."
    ],

    TFL: [
      "Tackles for Loss",
      "Tackles that result in the opposing offense losing yards.",
      "Measures disruptive defensive plays."
    ],

    PD: [
      "Passes Defended",
      "Passes officially credited as defended by a player.",
      "Measures involvement in disrupting passing plays."
    ],

    EPA: [
      "Expected Points Added",
      "The change in estimated scoring potential resulting from a play, accounting for game situations.",
      "Measures a play's contribution to expected scoring."
    ],

    XG: [
      "Expected Goals",
      "An estimate of scoring probability based on the quality and characteristics of shooting opportunities.",
      "Distinguishes high-quality scoring chances from lower-quality shots."
    ],

    "CF%": [
      "Corsi Percentage",
      "The percentage of combined on-ice shot attempts taken by a player's team.",
      "Above 50% means the player's team generated more shot attempts than its opponent."
    ]
  };

  /* ==========================================
     GAME CENTRE STATE
  ========================================== */

  let activeTab = "Box Score";
  let activeGame = null;
  let summaryData = null;
  let selectedTeam = "";
  let selectedPlayer = null;
  let sortSettings = {};
  let loading = false;
  let requestVersion = 0;
  let legendOpen = false;
  let activeDefinition = "";

  const paths = {
    "NFL": "football/nfl",
    "NHL": "hockey/nhl",
    "NCAA Football": "football/college-football",
    "NCAA Men's Hockey": "hockey/mens-college-hockey"
  };

  const root = document.getElementById(
    "game-details-content"
  );

  const modal = document.getElementById(
    "game-details"
  );

  if (!root || !modal) return;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function section(title) {
    const node = el("div", "se-section");
    node.appendChild(el("h3", "", title));
    return node;
  }

  function missing(parent, message) {
    parent.appendChild(
      el("p", "muted", message)
    );
  }

  function hockeyGame() {
    return activeGame &&
      activeGame.league.toLowerCase().includes("hockey")
      || activeGame?.league === "NHL";
  }

  function safeColor(value, fallback) {
    const color = String(value || "").replace("#", "");
    return /^[0-9a-f]{6}$/i.test(color)
      ? "#" + color
      : fallback;
  }

  function competitors() {
    return summaryData?.header?.competitions?.[0]
      ?.competitors || [];
  }

  function teamInfo(side) {
    const competitor = competitors().find(
      item => item.homeAway === side
    );

    const team = competitor?.team || {};

    const boxTeam = (
      summaryData?.boxscore?.teams || []
    ).find(item =>
      String(item.team?.id) === String(team.id)
    );

    const info = {
      ...boxTeam?.team,
      ...team
    };

    return {
      id: info.id,
      name: info.displayName ||
        activeGame[side],
      abbreviation: info.abbreviation ||
        activeGame[side],
      logo: info.logo ||
        info.logos?.[0]?.href || "",
      color: safeColor(
        info.color || boxTeam?.team?.color,
        side === "away" ? "#43a5ff" : "#e05252"
      ),
      score: activeGame[side + "Score"],
      linescores: competitor?.linescores || []
    };
  }

  /* ==========================================
     SCOREBOARD
  ========================================== */

  function renderScoreboard() {
    const board = el("div", "se-scoreboard");

    const away = teamInfo("away");
    const home = teamInfo("home");

    function teamColumn(team) {
      const col = el("div");

      if (team.logo) {
        const image = el("img", "se-team-logo");
        image.src = team.logo;
        image.alt = team.name;
        col.appendChild(image);
      }

      const name = el(
        "div",
        "se-team-name",
        team.name
      );

      name.style.borderBottom =
        "3px solid " + team.color;

      name.style.paddingBottom = "8px";

      col.appendChild(name);

      return col;
    }

    const middle = el("div");

    const live = activeGame.state === "in";

    middle.appendChild(el(
      "div",
      live ? "se-live" : "muted",
      live ? "LIVE" :
        activeGame.completed ? "FINAL" : "UPCOMING"
    ));

    middle.appendChild(el(
      "div",
      "se-score",
      away.score + " – " + home.score
    ));

    let clock = activeGame.status;

    if (live) {
      clock = (
        hockeyGame() ? "Period " : "Quarter "
      ) + (activeGame.period || "—");

      if (activeGame.clock) {
        clock += " • " + activeGame.clock;
      }
    }

    middle.appendChild(el("div", "muted", clock));

    board.append(
      teamColumn(away),
      middle,
      teamColumn(home)
    );

    root.appendChild(board);

    if (activeGame.venue) {
      const venue = el(
        "div",
        "muted",
        activeGame.venue
      );

      venue.style.textAlign = "center";
      venue.style.fontSize = "12px";

      root.appendChild(venue);
    }
  }

  function renderTabs() {
    const tabs = el("div", "se-tabs");

    ["Box Score", "Team Stats", "Player Stats"]
      .forEach(name => {
        const button = el(
          "button",
          "se-tab" +
            (activeTab === name ? " active" : ""),
          name
        );

        button.onclick = () => {
          activeTab = name;
          selectedPlayer = null;
          activeDefinition = "";
          render();
        };

        tabs.appendChild(button);
      });

    root.appendChild(tabs);
  }

  /* ==========================================
     STATISTICS LEGENDS
  ========================================== */

  function getDefinition(key) {
    const normalized = String(key)
      .toUpperCase()
      .replace(/\s/g, "");

    return definitions[normalized] || null;
  }

  function renderDefinition(parent, key) {
    const info = getDefinition(key);
    if (!info) return;

    const box = el("div", "se-definition");

    box.append(
      el("strong", "", key + " — " + info[0]),
      el("p", "", info[1]),
      el("p", "", "Why it matters: " + info[2])
    );

    parent.appendChild(box);
  }

  function renderLegend(parent, keys) {
    const available = [...new Set(keys)]
      .filter(key => getDefinition(key));

    if (!available.length) return;

    const legend = el("details", "se-legend");

    legend.open = legendOpen;

    legend.ontoggle = () => {
      legendOpen = legend.open;
    };

    legend.appendChild(
      el("summary", "", "Statistics Legend")
    );

    available.forEach(key => {
      const info = getDefinition(key);

      const heading = el(
        "strong",
        "",
        key + " — " + info[0]
      );

      const description = el(
        "p",
        "",
        info[1] + " Why it matters: " + info[2]
      );

      legend.append(heading, description);
    });

    parent.appendChild(legend);
  }

  /* ==========================================
     BOX SCORE
  ========================================== */

  function renderBoxScore() {
    const away = teamInfo("away");
    const home = teamInfo("home");

    const scoring = section("Scoring Summary");

    const count = Math.max(
      away.linescores.length,
      home.linescores.length
    );

    if (count) {
      const wrap = el("div", "se-table-wrap");
      const table = el("table", "se-table");
      const header = el("tr");

      header.appendChild(el("th", "", "Team"));

      const regulation = hockeyGame() ? 3 : 4;

      for (let i = 0; i < count; i++) {
        header.appendChild(el(
          "th",
          "",
          i < regulation
            ? (hockeyGame() ? "P" : "Q") + (i + 1)
            : "OT" + (i - regulation + 1)
        ));
      }

      header.appendChild(el("th", "", "Total"));
      table.appendChild(header);

      [away, home].forEach(team => {
        const row = el("tr");

        row.appendChild(el(
          "td", "", team.abbreviation
        ));

        for (let i = 0; i < count; i++) {
          row.appendChild(el(
            "td",
            "",
            team.linescores[i]?.displayValue ??
            team.linescores[i]?.value ??
            "—"
          ));
        }

        row.appendChild(el("td", "", team.score));
        table.appendChild(row);
      });

      wrap.appendChild(table);
      scoring.appendChild(wrap);

    } else {
      missing(
        scoring,
        "Period or quarter scoring is not available from the current feed."
      );
    }

    root.appendChild(scoring);

    const allPlays = Array.isArray(summaryData?.plays)
      ? summaryData.plays
      : [];

    const scoringPlays =
      summaryData?.scoringPlays?.length
        ? summaryData.scoringPlays
        : allPlays.filter(play =>
            play.scoringPlay === true
          );

    const playsSection = section("Scoring Plays");

    renderPlays(
      playsSection,
      scoringPlays,
      "Scoring plays are not available from the current feed."
    );

    root.appendChild(playsSection);

    const penaltySection = section("Penalties");

    const penalties = allPlays.filter(play =>
      play.isPenalty === true ||
      /penalty/i.test(play.type?.text || "")
    );

    renderPlays(
      penaltySection,
      penalties,
      "Individual penalty events are not available from the current feed."
    );

    root.appendChild(penaltySection);
  }

  function renderPlays(parent, plays, emptyMessage) {
    if (!plays.length) {
      missing(parent, emptyMessage);
      return;
    }

    plays.forEach(play => {
      const row = el("div", "se-play");

      const period =
        play.period?.displayValue ||
        play.period?.number ||
        "";

      const clock =
        play.clock?.displayValue || "";

      row.append(
        el(
          "div",
          "se-play-time",
          [period, clock].filter(Boolean).join(" • ")
        ),
        el(
          "div",
          "",
          play.text ||
          play.shortText ||
          play.type?.text ||
          "Play description unavailable"
        )
      );

      parent.appendChild(row);
    });
  }

  /* ==========================================
     HEAD-TO-HEAD TEAM STATISTICS
  ========================================== */

  function numeric(value) {
    const text = String(value ?? "").trim();

    if (/^\d+:\d+$/.test(text)) {
      const parts = text.split(":").map(Number);
      return parts[0] * 60 + parts[1];
    }

    if (/^-?\d+(\.\d+)?%?$/.test(text)) {
      return parseFloat(text);
    }

    return NaN;
  }

  function renderTeamStats() {
    const panel = section("Team Comparison");

    const away = teamInfo("away");
    const home = teamInfo("home");

    const teams = summaryData?.boxscore?.teams || [];

    function findTeam(info) {
      return teams.find(team =>
        String(team.team?.id) === String(info.id) ||
        team.team?.displayName === info.name
      );
    }

    const awayStats = findTeam(away)?.statistics || [];
    const homeStats = findTeam(home)?.statistics || [];

    const heading = el("div", "se-stat-values");

    const a = el("strong", "", away.abbreviation);
    const b = el("strong", "", home.abbreviation);

    a.style.color = away.color;
    b.style.color = home.color;

    heading.append(a, el("span"), b);
    panel.appendChild(heading);

    const keys = new Set([
      ...awayStats.map(s => s.name || s.label),
      ...homeStats.map(s => s.name || s.label)
    ]);

    if (!keys.size) {
      missing(
        panel,
        "Team statistics are not available for this game yet."
      );
    }

    keys.forEach(key => {
      const aStat = awayStats.find(
        s => (s.name || s.label) === key
      );

      const bStat = homeStats.find(
        s => (s.name || s.label) === key
      );

      const aValue =
        aStat?.displayValue ?? aStat?.value ?? "—";

      const bValue =
        bStat?.displayValue ?? bStat?.value ?? "—";

      const label =
        aStat?.label || bStat?.label || key;

      const row = el("div", "se-comparison");
      const values = el("div", "se-stat-values");

      values.append(
        el("strong", "", aValue),
        el("span", "muted", label),
        el("strong", "", bValue)
      );

      row.appendChild(values);

      const n1 = numeric(aValue);
      const n2 = numeric(bValue);

      if (
        Number.isFinite(n1) &&
        Number.isFinite(n2) &&
        n1 >= 0 && n2 >= 0
      ) {
        const bars = el("div", "se-bars");
        const max = Math.max(n1, n2, 1);

        [[n1, away.color], [n2, home.color]]
          .forEach(([value, color]) => {
            const track = el("div", "se-track");
            const bar = el("div", "se-bar");

            bar.style.width =
              (value / max * 100) + "%";

            bar.style.background = color;

            track.appendChild(bar);
            bars.appendChild(track);
          });

        row.appendChild(bars);
      }

      panel.appendChild(row);
    });

    missing(
      panel,
      "Bars compare statistical quantities. A higher value is not always better."
    );

    renderLegend(panel, [
      ...awayStats.map(s => s.abbreviation || s.label),
      ...homeStats.map(s => s.abbreviation || s.label)
    ]);

    root.appendChild(panel);
  }

  /* ==========================================
     PLAYER STATISTICS
  ========================================== */

  function playerTeams() {

    const teams = summaryData?.boxscore?.players || [];

    return teams.filter(team =>
      (team.statistics || []).some(group =>
        Array.isArray(group.athletes) &&
        group.athletes.length > 0
      )
    );
  }

  function groupHeaders(group) {
    return group.labels?.length
      ? group.labels
      : group.names?.length
        ? group.names
        : group.keys || [];
  }

  function playerName(player) {
    return player.athlete?.displayName ||
      player.athlete?.fullName ||
      "Player";
  }

    function renderPlayerStats() {

    if (activeGame?.league === "NCAA Men's Hockey") {

      const panel = section("NCAA Hockey Player Analytics");

      panel.style.textAlign = "center";
      panel.style.padding = "50px 20px";

      const heading = el("h2", "", "Coming Soon");

      heading.style.color = "#43a5ff";
      heading.style.fontSize = "30px";
      heading.style.margin = "20px 0";

      const description = el(
        "p",
        "muted",
        "Detailed player statistics, career profiles, advanced analytics and player comparisons are currently in development."
      );

      description.style.maxWidth = "550px";
      description.style.margin = "15px auto";
      description.style.lineHeight = "1.8";

      panel.append(heading, description);
      root.appendChild(panel);

      return;
    }

    if (selectedPlayer) {
      renderPlayerBreakdown();
      return;
    }

    const teams = playerTeams();

    if (!teams.length) {
      const panel = section("Player Statistics");

      missing(
        panel,
        "Individual player statistics are not available from the current feed for this game."
      );

      root.appendChild(panel);
      return;
    }

    const selector = el("select", "se-team-select");

    const allOption = el("option", "", "Both Teams");
    allOption.value = "";
    selector.appendChild(allOption);

    teams.forEach(team => {
      const option = el(
        "option",
        "",
        team.team?.displayName || "Team"
      );

      option.value = String(team.team?.id || "");
      selector.appendChild(option);
    });

    selector.value = selectedTeam;

    selector.onchange = () => {
      selectedTeam = selector.value;
      render();
    };

    root.appendChild(selector);

    if (activeDefinition) {
      renderDefinition(root, activeDefinition);
    }

    const legendKeys = [];

    teams.filter(team =>
      !selectedTeam ||
      String(team.team?.id) === selectedTeam
    ).forEach(team => {
      const panel = section(
        team.team?.displayName || "Team"
      );

      (team.statistics || []).forEach((group, index) => {
        const athletes = group.athletes || [];
        if (!athletes.length) return;

        const headers = groupHeaders(group);

        legendKeys.push(...headers);

        panel.appendChild(el(
          "h4",
          "",
          group.text ||
          group.displayName ||
          group.name ||
          "Player Statistics"
        ));

        const wrap = el("div", "se-table-wrap");
        const table = el("table", "se-table");

        const sortKey =
          String(team.team?.id) + "-" + index;

        const sort = sortSettings[sortKey];

        const header = el("tr");

        header.appendChild(el("th", "", "Player"));

        headers.forEach((label, column) => {
          const th = el("th");

          const button = el(
            "button",
            "se-stat-heading",
            label + (
              sort?.column === column
                ? sort.desc ? " ↓" : " ↑"
                : ""
            )
          );

          button.title = "Sort by " + label;

          button.onclick = () => {
            sortSettings[sortKey] = {
              column,
              desc: sort?.column === column
                ? !sort.desc
                : true
            };

            render();
          };

          th.appendChild(button);

          if (getDefinition(label)) {
            const help = el(
              "button",
              "se-definition-button",
              "ⓘ"
            );

            help.title = "Explain " + label;

            help.onclick = () => {
              activeDefinition =
                activeDefinition === label ? "" : label;

              render();
            };

            th.appendChild(help);
          }

          header.appendChild(th);
        });

        const thead = el("thead");
        thead.appendChild(header);
        table.appendChild(thead);

        const tbody = el("tbody");
        const sorted = [...athletes];

        if (sort) {
          sorted.sort((a, b) => {
            const av = a.stats?.[sort.column];
            const bv = b.stats?.[sort.column];

            const an = numeric(av);
            const bn = numeric(bv);

            if (Number.isFinite(an) &&
                Number.isFinite(bn)) {
              return sort.desc ? bn - an : an - bn;
            }

            if (Number.isFinite(an)) return -1;
            if (Number.isFinite(bn)) return 1;

            const result = String(av ?? "")
              .localeCompare(String(bv ?? ""));

            return sort.desc ? -result : result;
          });
        }

        sorted.forEach(player => {
          const row = el("tr");
          const nameCell = el("td");

          const link = el(
            "button",
            "se-player-link",
            playerName(player)
          );

          link.onclick = () => {
            selectedPlayer = {
              id: player.athlete?.id,
              name: playerName(player),
              teamId: team.team?.id,
              teamName: team.team?.displayName
            };

            render();
          };

          nameCell.appendChild(link);
          row.appendChild(nameCell);

          headers.forEach((label, i) => {
            row.appendChild(el(
              "td",
              "",
              player.stats?.[i] ?? "—"
            ));
          });

          tbody.appendChild(row);
        });

        table.appendChild(tbody);
        wrap.appendChild(table);
        panel.appendChild(wrap);
      });

      root.appendChild(panel);
    });

    renderLegend(root, legendKeys);

    missing(
      root,
      "Statistics reflect the current data feed. Advanced metrics, snap percentages and shot attempts are shown only when supported by available data."
    );
  }

  /* ==========================================
     INDIVIDUAL GAME BREAKDOWN
  ========================================== */

  function renderPlayerBreakdown() {
    const player = selectedPlayer;

    const back = el(
      "button",
      "action-button",
      "← Back to Player Statistics"
    );

    back.onclick = () => {
      selectedPlayer = null;
      render();
    };

    root.appendChild(back);

    const panel = section(player.name);

    panel.appendChild(el(
      "p",
      "muted",
      player.teamName || ""
    ));

    panel.appendChild(el(
      "p",
      "muted",
      "Individual Game Performance"
    ));

    const keys = [];
    let found = false;

    playerTeams().filter(team =>
      String(team.team?.id) === String(player.teamId)
    ).forEach(team => {
      (team.statistics || []).forEach(group => {
        const match = (group.athletes || []).find(p =>
          player.id
            ? String(p.athlete?.id) === String(player.id)
            : playerName(p) === player.name
        );

        if (!match) return;

        found = true;

        const headers = groupHeaders(group);

        keys.push(...headers);

        panel.appendChild(el(
          "h4",
          "",
          group.text ||
          group.displayName ||
          group.name ||
          "Game Statistics"
        ));

        const grid = el("div", "se-player-grid");

        headers.forEach((key, index) => {
          const item = el("div", "se-player-stat");

          item.append(
            el(
              "strong",
              "",
              match.stats?.[index] ?? "—"
            ),
            el(
              "span",
              "",
              getDefinition(key)?.[0] || key
            )
          );

          grid.appendChild(item);
        });

        panel.appendChild(grid);
      });
    });

    if (!found) {
      missing(
        panel,
        "Individual statistics are currently unavailable."
      );
    }

    renderLegend(panel, keys);

        const profile = el(
      "button",
      "action-button",
      "Full Player Profile →"
    );

    profile.style.marginTop = "18px";
    profile.style.width = "100%";
    profile.style.padding = "15px";
    profile.style.fontWeight = "800";

    profile.onclick = () => {

      const team = playerTeams().find(item =>
        String(item.team?.id) ===
        String(player.teamId)
      );

      const match = (team?.statistics || [])
        .flatMap(group => group.athletes || [])
        .find(item =>
          player.id
            ? String(item.athlete?.id) ===
              String(player.id)
            : playerName(item) === player.name
        );

      if (
        typeof window.openSportsEdgePlayerProfile
        !== "function"
      ) {
        alert("Player profiles are not loaded yet.");
        return;
      }

      window.openSportsEdgePlayerProfile({
        id: player.id,
        name: player.name,
        league: activeGame.league,
        teamId: player.teamId,
        teamName: player.teamName,
        teamColor: team?.team?.color,
        headshot: match?.athlete?.headshot?.href
      });
    };

    panel.appendChild(profile);

    root.appendChild(panel);
  }

  /* ==========================================
     RENDER GAME CENTRE
  ========================================== */

  function render() {
    if (!activeGame) return;

    const scroll = modal.scrollTop;

    root.replaceChildren();

    renderScoreboard();
    renderTabs();

    if (activeTab === "Box Score") {
      renderBoxScore();
    }

    if (activeTab === "Team Stats") {
      renderTeamStats();
    }

    if (activeTab === "Player Stats") {
      renderPlayerStats();
    }

    root.appendChild(el(
      "div",
      "se-update",
      loading
        ? "Updating game information..."
        : "Last rendered: " +
          new Date().toLocaleTimeString()
    ));

    modal.scrollTop = scroll;
  }

  /* ==========================================
     LIVE DATA CONNECTION
  ========================================== */

  async function updateGame() {
    if (!activeGame || loading) return;

    const version = requestVersion;

    const latest = games.find(game =>
      String(game.id) === String(activeGame.id) &&
      game.league === activeGame.league
    );

    if (latest) activeGame = latest;

    const path = paths[activeGame.league];

    if (!path) return;

    loading = true;
    render();

    try {
      const response = await fetch(
        "https://site.api.espn.com/apis/site/v2/sports/" +
        path +
        "/summary?event=" +
        encodeURIComponent(activeGame.id),
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Game summary unavailable");
      }

      const data = await response.json();

      if (version !== requestVersion) return;

      summaryData = data;

if (
  activeGame?.league === "NCAA Men's Hockey"
) {
  console.log("NCAA Hockey Data Check:", {
    boxscore: data.boxscore,
    rosters: data.rosters,
    players: data.boxscore?.players
  });
}

    } catch (error) {
      console.warn(
        "Sports Edge game centre:",
        error
      );

    } finally {
      if (version === requestVersion) {
        loading = false;

        if (
          activeGame &&
          modal.style.display !== "none"
        ) {
          render();
        }
      }
    }
  }

  /* ==========================================
     CONNECT TO EXISTING WEBSITE
  ========================================== */

  openGameDetails = function(game) {
    requestVersion++;

    activeGame = game;
    summaryData = null;
    selectedTeam = "";
    selectedPlayer = null;
    activeDefinition = "";
    activeTab = "Box Score";
    sortSettings = {};
    legendOpen = false;
    loading = false;

    currentDetailGame = null;

    modal.style.display = "block";
    modal.style.visibility = "visible";
    modal.style.opacity = "1";

    document.body.style.overflow = "hidden";

    document.getElementById(
      "game-details-title"
    ).textContent = game.away + " vs " + game.home;

    modal.scrollTop = 0;

    render();
    updateGame();
  };

  function closeGameCentre() {
    requestVersion++;

    activeGame = null;
    summaryData = null;
    selectedPlayer = null;
    loading = false;
  }

  document.getElementById("back-to-games")
    .addEventListener("click", closeGameCentre);

  document.querySelectorAll("[data-page]")
    .forEach(button => {
      button.addEventListener(
        "click",
        closeGameCentre
      );
    });

  setInterval(() => {
    if (
      activeGame &&
      modal.style.display !== "none"
    ) {
      updateGame();
    }
  }, 15000);

  console.log(
    "Sports Edge Game Centre v1.0 loaded successfully."
  );

})();
