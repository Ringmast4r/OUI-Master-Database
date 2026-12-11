#!/usr/bin/env node
/*
 * update-readme.js
 *
 * Regenerates every data-driven block in README.md from:
 *   - LISTS/stats.txt        (source counts, totals, file sizes, build date)
 *   - LISTS/master_oui.db    (source/registry/device-type breakdowns via SQL)
 *   - .github/oui-history.csv (append-only running log for the growth chart)
 *
 * Replaces:
 *   - The count in the OUIs badge under the hero
 *   - Block sections wrapped in <!-- AUTO:NAME --> ... <!-- /AUTO:NAME -->
 *
 * The pictures (docs/media/) are not made here: see tools/readme/.
 *
 * Run automatically by .github/workflows/update-database.yml after merge.
 */

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const ROOT = path.join(__dirname, '..');
const README_PATH = path.join(ROOT, 'README.md');
const STATS_PATH = path.join(ROOT, 'LISTS', 'stats.txt');
const DB_PATH = path.join(ROOT, 'LISTS', 'master_oui.db');
const HISTORY_PATH = path.join(ROOT, '.github', 'oui-history.csv');

const fmt = (n) => Number(n).toLocaleString('en-US');
const urlEnc = (s) => String(s).replace(/,/g, '%2C');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// "2026-12-01" -> "December 1, 2026"
const longDate = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}, ${iso.slice(0, 4)}`;
// The workflow runs on the 1st, 11th and 21st: the first of those days after `iso`.
function nextRebuild(iso) {
  const y = +iso.slice(0, 4);
  const m = +iso.slice(5, 7);
  const d = +iso.slice(8, 10);
  const pad = (n) => String(n).padStart(2, '0');
  for (const day of [1, 11, 21]) {
    if (day > d) return longDate(`${y}-${pad(m)}-${pad(day)}`);
  }
  return m === 12 ? longDate(`${y + 1}-01-01`) : longDate(`${y}-${pad(m + 1)}-01`);
}

function parseStats(txt) {
  const grab = (re) => {
    const m = txt.match(re);
    return m ? parseInt(m[1].replace(/,/g, ''), 10) : 0;
  };
  const built = txt.match(/Generated: (\d{4}-\d\d-\d\d)/);
  // "  master_oui.txt      1.79 MB  (simple grep/awk format)" -> { 'master_oui.txt': '1.79 MB' }
  const sizes = {};
  for (const m of txt.matchAll(/^\s+(\S+)\s+([\d.]+ MB)\s+\(/gm)) sizes[m[1]] = m[2];
  return {
    total: grab(/Unique OUIs:\s+([\d,]+)/),
    merged: grab(/Merged Entries:\s+([\d,]+)/),
    ieeeTotal: grab(/IEEE Total:\s+([\d,]+)/),
    mal: grab(/MA-L \(Large\/OUI\):\s+([\d,]+)/),
    mam: grab(/MA-M \(Medium\):\s+([\d,]+)/),
    mas: grab(/MA-S \(Small\):\s+([\d,]+)/),
    iab: grab(/IAB \(Individual\):\s+([\d,]+)/),
    cid: grab(/CID \(Company ID\):\s+([\d,]+)/),
    wireshark: grab(/Wireshark:\s+([\d,]+)/),
    nmap: grab(/Nmap:\s+([\d,]+)/),
    hdm: grab(/Mac-Tracker:\s+([\d,]+)/),
    built: built ? built[1] : null,
    sizes,
  };
}

function queryDb(dbPath) {
  const db = new Database(dbPath, { readonly: true });
  const sourcesPie = db
    .prepare(`SELECT sources, COUNT(*) AS n FROM oui_registry GROUP BY sources ORDER BY n DESC`)
    .all();
  const devices = db
    .prepare(
      `SELECT device_type, COUNT(*) AS n FROM oui_registry
       WHERE device_type IS NOT NULL AND device_type != ''
       GROUP BY device_type ORDER BY n DESC`
    )
    .all();
  const total = db.prepare(`SELECT COUNT(*) AS n FROM oui_registry`).get().n;
  const unclassified = total - devices.reduce((a, r) => a + r.n, 0);
  db.close();
  return { sourcesPie, devices, unclassified };
}

function updateHistory(date, s) {
  let rows = [];
  if (fs.existsSync(HISTORY_PATH)) {
    rows = fs
      .readFileSync(HISTORY_PATH, 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((line) => line.trim().split(','));
  }
  rows = rows.filter(([d]) => d !== date);
  rows.push([date, s.total, s.ieeeTotal, s.wireshark, s.nmap, s.hdm]);
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  const out = ['date,total,ieee,wireshark,nmap,hdm', ...rows.map((r) => r.join(','))].join('\n') + '\n';
  fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
  fs.writeFileSync(HISTORY_PATH, out);
  return rows;
}

// How fast the list grew over the last six builds in the history.
function growth(history) {
  const lastN = history.slice(-6);
  const nums = lastN.map((r) => parseInt(r[1], 10));
  const totalDelta = nums[nums.length - 1] - nums[0];
  const weeksSpan = Math.max(
    1,
    Math.round((new Date(lastN[lastN.length - 1][0]) - new Date(lastN[0][0])) / (7 * 86400000))
  );
  return { lastN, nums, totalDelta, weeksSpan, monthlyAvg: Math.round((totalDelta / weeksSpan) * 4.33) };
}

function buildStatusLine(s, built) {
  const dot = '&nbsp;&nbsp;·&nbsp;&nbsp;';
  return `<p align="center"><b>RINGMAST4R</b>${dot}${fmt(s.total)} OUIS${dot}4 SOURCES MERGED${dot}10 FORMATS${dot}BUILT ${longDate(built).toUpperCase()}</p>`;
}

function buildGrowthChart(history, built) {
  const { lastN, nums, totalDelta, weeksSpan, monthlyAvg } = growth(history);
  const dates = lastN.map((r) => `"${r[0]}"`).join(', ');
  const values = lastN.map((r) => r[1]).join(', ');
  const yMin = Math.floor(Math.min(...nums) / 100) * 100 - 100;
  const yMax = Math.ceil(Math.max(...nums) / 100) * 100 + 100;

  return `\`\`\`mermaid
%%{init: {'theme':'dark', 'themeVariables': {'xyChart': {'backgroundColor':'#00000000','plotColorPalette':'#1E40AF','titleColor':'#1E40AF','xAxisLabelColor':'#ffffff','yAxisLabelColor':'#ffffff'}}}}%%
xychart-beta
    title "OUI Count Growth (Last ${lastN.length} Auto-Updates)"
    x-axis [${dates}]
    y-axis "Total OUIs" ${yMin} --> ${yMax}
    bar [${values}]
    line [${values}]
\`\`\`

**+${fmt(totalDelta)} OUIs in ~${weeksSpan} weeks** · roughly **${fmt(monthlyAvg)} more each month** · next rebuild: **${nextRebuild(built)}**`;
}

function buildSourcesPie(rows) {
  const totalAll = rows.reduce((a, r) => a + r.n, 0);
  const allThreeRow = rows.find((r) => r.sources.includes('IEEE') && r.sources.includes('Wireshark') && r.sources.includes('Nmap') && r.sources.split('+').length === 3);
  const allThree = allThreeRow ? allThreeRow.n : 0;
  const allThreePct = totalAll ? Math.round((allThree / totalAll) * 100) : 0;
  const labelMap = {
    'IEEE+Wireshark+Nmap': 'All 3 (IEEE+Wireshark+Nmap)',
    'IEEE': 'IEEE only',
    'Wireshark': 'Wireshark only',
    'Nmap': 'Nmap only',
  };
  const lines = rows.slice(0, 6).map((r) => {
    const label = labelMap[r.sources] || r.sources;
    return `    "${label}" : ${r.n}`;
  });
  return `\`\`\`mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pie6':'#1E3A8A','pieTitleTextSize':'18px','pieLegendTextSize':'14px'}}}%%
pie showData
    title Where Each OUI Comes From
${lines.join('\n')}
\`\`\`

**${fmt(allThree)} OUIs (${allThreePct}%)** are confirmed by all three primary sources. The remaining single-source entries
fill gaps that *no individual database* would catch on its own. That's the point.`;
}

function buildSourceRoster(s) {
  return `| SOURCE | ENTRIES | LICENSE | URL |
|:-------|:-------:|:-------:|:----|
| ![IEEE](https://img.shields.io/badge/IEEE-Official-1E40AF?style=flat-square) | \`${fmt(s.ieeeTotal)}\` | Public Domain | [standards-oui.ieee.org](https://standards-oui.ieee.org/) |
| ![Wireshark](https://img.shields.io/badge/Wireshark-Community-1679A7?style=flat-square&logo=wireshark&logoColor=white) | \`${fmt(s.wireshark)}\` | GPLv2 | [wireshark.org](https://www.wireshark.org/download/automated/data/manuf.gz) |
| ![Nmap](https://img.shields.io/badge/Nmap-Community-7B68EE?style=flat-square&logo=nmap&logoColor=white) | \`${fmt(s.nmap)}\` | GPLv2 (mod.) | [nmap-mac-prefixes](https://github.com/nmap/nmap/raw/master/nmap-mac-prefixes) |
| ![HDM](https://img.shields.io/badge/HDM%20Mac--Tracker-Historical-FFD700?style=flat-square) | \`${fmt(s.hdm)}\` | MIT | [hdm/mac-tracker](https://github.com/hdm/mac-tracker) |`;
}

function buildIeeePie(s) {
  return `\`\`\`mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pieTitleTextSize':'18px','pieLegendTextSize':'14px'}}}%%
pie showData
    title IEEE Registry Distribution (${fmt(s.ieeeTotal)} entries)
    "MA-L (Large, ~16M each)" : ${s.mal}
    "MA-S (Small, ~4K each)" : ${s.mas}
    "MA-M (Medium, ~1M each)" : ${s.mam}
    "IAB (Individual Block)" : ${s.iab}
    "CID (Company ID)" : ${s.cid}
\`\`\``;
}

function buildIeeeTable(s) {
  return `| REGISTRY | ENTRIES | BLOCK SIZE | TYPICAL USE |
|:--------:|:-------:|:----------:|:------------|
| **MA-L** | \`${fmt(s.mal)}\` | 24-bit (~16M MACs) | Large-scale manufacturers |
| **MA-S** | \`${fmt(s.mas)}\`  | 36-bit (~4K MACs) | IoT, niche hardware |
| **MA-M** | \`${fmt(s.mam)}\`  | 28-bit (~1M MACs) | Mid-volume vendors |
| **IAB**  | \`${fmt(s.iab)}\`  | Individual | Legacy individual blocks |
| **CID**  | \`${fmt(s.cid)}\`    | Company-only ID | Non-MAC company markers |`;
}

function buildDeviceCaveat(total, classified, unclassified) {
  const pct = total ? ((classified / total) * 100).toFixed(1) : '0';
  return `> ⚠ IEEE doesn't expose device category. Our classifier is a heuristic on company name +
> known-vendor lookups, so **only ${fmt(classified)} of ${fmt(total)} OUIs** (${pct}%) get a category. The
> remaining ${fmt(unclassified)} stay \`Unclassified\` rather than guessed.`;
}

function buildDevicePie(devices, total, classified) {
  const top = devices.slice(0, 11);
  const rest = devices.slice(11);
  const restCount = rest.reduce((a, r) => a + r.n, 0);
  const lines = top.map((r) => `    "${r.device_type}" : ${r.n}`);
  if (restCount > 0) {
    lines.push(`    "Other (${rest.length} cats)" : ${restCount}`);
  }
  return `\`\`\`mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pie6':'#1E3A8A','pie7':'#00D4FF','pie8':'#9FEF00','pie9':'#FF00FF','pie10':'#8B5CF6','pie11':'#FF6B6B','pie12':'#00FF88','pieTitleTextSize':'16px','pieLegendTextSize':'12px'}}}%%
pie showData
    title Classified Device Types (${fmt(classified)} of ${fmt(total)})
${lines.join('\n')}
\`\`\``;
}

function buildDeviceTable(devices) {
  // 2-column layout, largest first, the left column filled before the right
  const rows = [];
  const half = Math.ceil(devices.length / 2);
  const left = devices.slice(0, half);
  const right = devices.slice(half);
  rows.push('| CATEGORY | COUNT | CATEGORY | COUNT |');
  rows.push('|:---------|:-----:|:---------|:-----:|');
  for (let i = 0; i < half; i++) {
    const l = left[i];
    const r = right[i];
    const lCell = l ? `${l.device_type.padEnd(12)} | \`${fmt(l.n)}\`` : '              | ';
    const rCell = r ? `${r.device_type.padEnd(12)} | \`${fmt(r.n)}\`` : '              | ';
    rows.push(`| ${lCell} | ${rCell} |`);
  }
  return rows.join('\n');
}

function buildStatsTable(s, deviceCount, monthlyAvg) {
  return `| METRIC | COUNT | NOTES |
|:------:|:-----:|:-----:|
| **Total Unique OUIs** | \`${fmt(s.total)}\` | Deduplicated across 4 sources |
| **Cross-Validated** | \`${fmt(s.merged)}\` | Same OUI from multiple sources |
| **IEEE Registry Total** | \`${fmt(s.ieeeTotal)}\` | MA-L + MA-M + MA-S + IAB + CID |
| **Device Categories** | \`${deviceCount}\` | Auto-classified |
| **File Formats** | \`10\` | TXT to SQLite |
| **Monthly New OUIs** | \`~${fmt(monthlyAvg)}\` | Over the last six builds |`;
}

function buildWhatIsThis(s, built) {
  return `\`\`\`bash
ringmast4r@github:~$ cat oui-master-db.txt

  NAME:      OUI // Master Database
  DOES:      names the maker behind a MAC address from its first bytes (the OUI)
  MERGES:    IEEE (MA-L, MA-M, MA-S, IAB, CID) + Wireshark + Nmap + mac-tracker
  HOLDS:     ${fmt(s.total)} OUIs, each with its sources, status and history
  GIVES:     TXT, CSV, TSV, JSON, JSON-min, XML, SQLite, SQL, Kismet, Kismet.gz
  REBUILT:   the 1st, 11th and 21st of every month, by GitHub Actions
  STATUS:    [ LIVE ] last build ${longDate(built)}
\`\`\``;
}

// The ten files, in the order and with the sizes LISTS/stats.txt gives them.
const DOWNLOADS = [
  ['TXT', 'master_oui.txt', '`grep` and `awk`, older tools'],
  ['CSV', 'master_oui.csv', 'Spreadsheets and dataframes, every field'],
  ['TSV', 'master_oui.tsv', 'Excel and Sheets, no quoting trouble'],
  ['JSON', 'master_oui.json', 'Reading by eye, APIs'],
  ['JSON-min', 'master_oui.min.json', 'Scripts; the lookup page and the CLI read this one'],
  ['XML', 'master_oui.xml', 'Java, XSLT'],
  ['SQLite', 'master_oui.db', 'A database, indexed and ready to query'],
  ['SQL', 'import-to-d1.sql', 'A script that builds the same table (SQLite, Cloudflare D1)'],
  ['Kismet', 'kismet_manuf.txt', 'Kismet, and tools that read Wireshark\'s manuf notation'],
  ['Kismet.gz', 'kismet_manuf.txt.gz', 'The same, gzipped'],
];

function buildDownloads(s) {
  const rows = DOWNLOADS.map(
    ([format, file, use]) => `| **${format}** | \`${s.sizes[file] || '?'}\` | ${use} | [${file}](LISTS/${file}) |`
  );
  return ['| FORMAT | SIZE | BEST FOR | DOWNLOAD |', '|:-------|-----:|:---------|:---------|', ...rows].join('\n');
}

function buildFooter(s, built) {
  const dot = '&nbsp;&nbsp;·&nbsp;&nbsp;';
  return `<p align="center"><b>Last build</b> ${longDate(built)}${dot}<b>${fmt(s.total)}</b> OUIs${dot}maintained by <a href="https://github.com/Ringmast4r">@Ringmast4r</a></p>`;
}

function replaceBlock(readme, name, content) {
  const re = new RegExp(`<!-- AUTO:${name} -->[\\s\\S]*?<!-- /AUTO:${name} -->`);
  if (!re.test(readme)) {
    console.warn(`[warn] marker AUTO:${name} not found in README — skipping`);
    return readme;
  }
  // A function as the replacement, so that a "$" in the content is never read as a pattern.
  return readme.replace(re, () => `<!-- AUTO:${name} -->\n${content}\n<!-- /AUTO:${name} -->`);
}

function main() {
  const today = new Date().toISOString().slice(0, 10);

  const stats = parseStats(fs.readFileSync(STATS_PATH, 'utf8'));
  const built = stats.built || today;
  const { sourcesPie, devices, unclassified } = queryDb(DB_PATH);
  const classified = stats.total - unclassified;

  // The row is logged under the day the lists were built, not the day this script ran, so running it
  // again by hand between builds changes nothing.
  const history = updateHistory(built, stats);
  const monthlyAvg = growth(history).monthlyAvg || 365;

  let readme = fs.readFileSync(README_PATH, 'utf8');

  // --- Inline replacement: the OUIs badge under the hero (OUIs-NN%2CNNN-1E40AF) ---
  readme = readme.replace(/(OUIs-)[\d%2C]+(-1E40AF)/, `$1${urlEnc(fmt(stats.total))}$2`);

  // --- Block replacements ---
  readme = replaceBlock(readme, 'STATUS_LINE', buildStatusLine(stats, built));
  readme = replaceBlock(readme, 'WHAT_IS_THIS', buildWhatIsThis(stats, built));
  readme = replaceBlock(readme, 'DOWNLOADS', buildDownloads(stats));
  readme = replaceBlock(readme, 'STATS_TABLE', buildStatsTable(stats, devices.length, monthlyAvg));
  readme = replaceBlock(readme, 'GROWTH_CHART', buildGrowthChart(history, built));
  readme = replaceBlock(readme, 'SOURCES_PIE', buildSourcesPie(sourcesPie));
  readme = replaceBlock(readme, 'SOURCE_ROSTER', buildSourceRoster(stats));
  readme = replaceBlock(readme, 'IEEE_PIE', buildIeeePie(stats));
  readme = replaceBlock(readme, 'IEEE_TABLE', buildIeeeTable(stats));
  readme = replaceBlock(
    readme,
    'DEVICE_CAVEAT',
    buildDeviceCaveat(stats.total, classified, unclassified)
  );
  readme = replaceBlock(
    readme,
    'DEVICE_PIE',
    buildDevicePie(devices, stats.total, classified)
  );
  readme = replaceBlock(readme, 'DEVICE_TABLE', buildDeviceTable(devices));
  readme = replaceBlock(readme, 'FOOTER', buildFooter(stats, built));

  fs.writeFileSync(README_PATH, readme);
  console.log(`[update-readme] OK — total=${fmt(stats.total)}, build of ${built}, run on ${today}`);
}

main();
