<p align="center">
  <img src="docs/media/hero.webp" width="100%" alt="OUI // Master Database: the Ringmast4r top hat turns above a database drum of three platters while four streams of MAC address prefixes wind down into it, one stream for each source">
</p>

<!-- AUTO:STATUS_LINE -->
<p align="center"><b>RINGMAST4R</b>&nbsp;&nbsp;·&nbsp;&nbsp;59,655 OUIS&nbsp;&nbsp;·&nbsp;&nbsp;4 SOURCES MERGED&nbsp;&nbsp;·&nbsp;&nbsp;10 FORMATS&nbsp;&nbsp;·&nbsp;&nbsp;BUILT DECEMBER 11, 2026</p>
<!-- /AUTO:STATUS_LINE -->

<p align="center">
<a href="LISTS/master_oui.csv"><img src="https://img.shields.io/badge/OUIs-59%2C655-1E40AF?style=for-the-badge&labelColor=000000" alt="Number of OUIs in the list"></a>
<a href="#-the_numbers"><img src="https://img.shields.io/badge/Sources-4_merged-1E40AF?style=for-the-badge&labelColor=000000" alt="4 sources merged"></a>
<a href="#-ls-lists"><img src="https://img.shields.io/badge/Formats-10-000000?style=for-the-badge&labelColor=000000" alt="10 formats"></a>
<a href="#-update_schedule"><img src="https://img.shields.io/badge/Rebuilt-3_times_a_month-000000?style=for-the-badge&labelColor=000000" alt="Rebuilt 3 times a month"></a>
<a href="https://ringmast4r.github.io/OUI-Master-Database/"><img src="https://img.shields.io/badge/Lookup-live_in_your_browser-000000?style=for-the-badge&labelColor=000000" alt="The lookup page is live"></a>
<a href="#-credits"><img src="https://img.shields.io/badge/Code-MIT-000000?style=for-the-badge&labelColor=000000" alt="The code is MIT"></a>
</p>

<p align="center">
<a href="https://github.com/Ringmast4r/OUI-Master-Database/stargazers"><img src="https://img.shields.io/github/stars/Ringmast4r/OUI-Master-Database?style=flat-square&color=1E40AF&labelColor=000000&label=stars" alt="Stars"></a>
<a href="https://github.com/Ringmast4r/OUI-Master-Database/network/members"><img src="https://img.shields.io/github/forks/Ringmast4r/OUI-Master-Database?style=flat-square&color=1E40AF&labelColor=000000&label=forks" alt="Forks"></a>
<a href="https://github.com/Ringmast4r/OUI-Master-Database/commits/master"><img src="https://img.shields.io/github/last-commit/Ringmast4r/OUI-Master-Database?style=flat-square&color=1E40AF&labelColor=000000&label=last%20commit" alt="Last commit"></a>
</p>

<br>

## `> what_is_this`

<!-- AUTO:WHAT_IS_THIS -->
```bash
ringmast4r@github:~$ cat oui-master-db.txt

  NAME:      OUI // Master Database
  DOES:      names the maker behind a MAC address from its first bytes (the OUI)
  MERGES:    IEEE (MA-L, MA-M, MA-S, IAB, CID) + Wireshark + Nmap + mac-tracker
  HOLDS:     59,655 OUIs, each with its sources, status and history
  GIVES:     TXT, CSV, TSV, JSON, JSON-min, XML, SQLite, SQL, Kismet, Kismet.gz
  REBUILT:   the 1st, 11th and 21st of every month, by GitHub Actions
  STATUS:    [ LIVE ] last build December 11, 2026
```
<!-- /AUTO:WHAT_IS_THIS -->

An OUI is the first three bytes of a MAC address, the part that IEEE assigns to a manufacturer. Most lookup lists carry one source. This one merges four (IEEE's own registries, the community lists of Wireshark and Nmap, and mac-tracker's history of IEEE's changes) into one list and publishes it in ten formats.

Each row says which sources carry it, whether IEEE still lists it, every registrant the block has had, and a device type where one is known. A lookup page and a command-line tool come with it.

`Cross-platform` [`JavaScript`](https://developer.mozilla.org/en-US/docs/Web/JavaScript) [`Node.js`](https://nodejs.org/) [`SQLite`](https://sqlite.org/) `Dataset` `Networking` `MAC address` `OUI` - MAC address manufacturer lookup database combining IEEE, Nmap, Wireshark and HDM Mac-Tracker, with downloadable formats and a browser lookup.

<br>

## `> screens`

<p align="center"><a href="https://ringmast4r.github.io/OUI-Master-Database/"><img src="docs/media/demo.webp" width="100%" alt="The lookup page in use: a full MAC address typed in finds HP Inc. with its block, device type and registration date; then the name raspberry pi finds eleven blocks; then two more prefixes are looked up"></a></p>

The [lookup page](https://ringmast4r.github.io/OUI-Master-Database/) at work. The film is this repository's own `index.html` reading its own `LISTS/master_oui.min.json`, with one picture taken after every key. Type a MAC address or a maker's name; the list is searched in your browser.

<br>

## `> what_it_does`

<p align="center"><img src="docs/media/tile-four-sources.webp" width="100%" alt="Four sources, one list: the build's own count of what IEEE's five registries, Wireshark, Nmap and mac-tracker each brought, and how many OUIs came out"></p>
<p align="center"><img src="docs/media/tile-lookup.webp" width="100%" alt="Look up any MAC address: the lookup page showing the maker, block, device type and registration date for one address"></p>
<p align="center"><img src="docs/media/tile-ten-formats.webp" width="100%" alt="Ten formats, ready to pull: the ten files of the LISTS folder with their sizes"></p>
<p align="center"><img src="docs/media/tile-cli.webp" width="100%" alt="A lookup tool for the terminal: what node oui-lookup.js prints for one MAC address"></p>
<p align="center"><img src="docs/media/tile-one-name.webp" width="100%" alt="One name for each maker: two spellings of one registrant in the registry, counted by SQLite, and the build's count of spellings before and organizations after"></p>
<p align="center"><img src="docs/media/tile-status.webp" width="100%" alt="Current, deregistered or legacy: SQLite counts the blocks by status and shows one block's four registrants, oldest first"></p>
<p align="center"><img src="docs/media/tile-device-types.webp" width="100%" alt="A device type, where one is known: bars for the nine largest device types and for the blocks that have none"></p>
<p align="center"><img src="docs/media/tile-auto-update.webp" width="100%" alt="Rebuilt three times a month: the schedule line of the workflow and the last six rows of the build history"></p>

The figures in the tiles are those of the build named in each window. The live figures are in [`> the_numbers`](#-the_numbers), which is rewritten at every build.

<br>

## `> architecture`

```mermaid
%%{init: {'theme':'dark', 'themeVariables': {'primaryColor':'#0b1530','primaryBorderColor':'#3B82F6','primaryTextColor':'#ffffff','lineColor':'#60A5FA','clusterBkg':'#060b1a','clusterBorder':'#1E40AF'}}}%%
flowchart LR
    subgraph S["sources"]
        I["IEEE Registration Authority<br/>MA-L, MA-M, MA-S, IAB, CID"]
        W["Wireshark<br/>manuf"]
        N["Nmap<br/>nmap-mac-prefixes"]
        H["mac-tracker<br/>history of IEEE's changes"]
    end
    D["download-sources.sh"]
    O["data/organizations.json<br/>one name per organization"]
    M["merge-oui-databases.js"]
    L["LISTS/<br/>ten formats and stats.txt"]
    P["index.html<br/>lookup page"]
    C["CLI TOOL/oui-lookup.js"]
    R["raw URLs<br/>curl, cron, Kismet"]
    U["scripts/update-readme.js<br/>the numbers in this README"]
    I --> D
    W --> D
    N --> D
    H --> D
    D --> M
    O --> M
    M --> L
    L --> P
    L --> C
    L --> R
    L --> U
```

1. **Fetch.** `download-sources.sh` pulls IEEE's five registry files, Wireshark's `manuf`, Nmap's `nmap-mac-prefixes` and mac-tracker's history into `sources/` (which is not committed).
2. **Merge.** `merge-oui-databases.js` keys every block by its IEEE form, so the same assignment spelled three ways by three sources becomes one row, and notes on each row which sources carry it. It gives each registrant one name from `data/organizations.json` and keeps the registry's own text in `registrant_raw`.
3. **Write.** The same rows go out as ten files in `LISTS/`, with `stats.txt` beside them.
4. **Check and publish.** On GitHub Actions the build is checked before it is committed: see [`> update_schedule`](#-update_schedule). Then `scripts/update-readme.js` rewrites the numbers in this README.
5. **Use.** The lookup page and the CLI read `LISTS/master_oui.min.json`. Everything else is a file to download.

<br>

## `> tech_stack --full`

| Layer | What | Version here | What it does |
|:--|:--|:--|:--|
| Sources | [IEEE Registration Authority](https://standards-oui.ieee.org/) | Five CSV files: MA-L, MA-M, MA-S, IAB, CID | The registry itself |
| | [Wireshark `manuf`](https://www.wireshark.org/download/automated/data/manuf.gz) | Fetched at every build | Community list, with short names |
| | [Nmap `nmap-mac-prefixes`](https://github.com/nmap/nmap/blob/master/nmap-mac-prefixes) | Fetched at every build | Community list |
| | [hdm/mac-tracker](https://github.com/hdm/mac-tracker) | `data/macs.json`, fetched at every build | Registration dates, deletions and every earlier registrant |
| Fetch | Bash, curl | | [`download-sources.sh`](download-sources.sh) |
| Merge | [Node.js](https://nodejs.org/) | 24 in the workflow | [`merge-oui-databases.js`](merge-oui-databases.js): one script, writes all ten formats |
| | [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) | 12.5.0 | Writes `master_oui.db`; the only package the build installs |
| Names | [`data/organizations.json`](data/organizations.json) | Curated, refreshed between builds | The map from every registrant spelling to one organization |
| Lookup page | HTML, CSS and JavaScript in one file, no library | | [`index.html`](index.html): five colour themes, searches in the browser |
| Hosting | [GitHub Pages](https://pages.github.com/) | From the `master` branch | Serves the lookup page and the lists |
| CLI | Node.js, built-in modules only | | [`CLI TOOL/oui-lookup.js`](CLI%20TOOL/oui-lookup.js) |
| Automation | [GitHub Actions](https://docs.github.com/actions), `actions/checkout` v5, `actions/setup-node` v5 | cron `0 3 1,11,21 * *` | [`update-database.yml`](.github/workflows/update-database.yml): fetch, merge, check, commit |
| README numbers | Node.js | | [`scripts/update-readme.js`](scripts/update-readme.js) rewrites every block between `AUTO` marks |
| Pictures | [three.js](https://threejs.org/) r180, [Playwright](https://playwright.dev/python/) 1.60, Pillow 13, NumPy 2.4 | Python 3.13 | [`tools/readme/`](tools/readme): the moving picture, the tiles and the film, all drawn offline from files in this repository |

**Files worth opening**

| File | What is in it |
|:--|:--|
| [`merge-oui-databases.js`](merge-oui-databases.js) | The whole build: parsing, merging, naming, device types, the ten writers |
| [`LISTS/stats.txt`](LISTS/stats.txt) | What the last build counted |
| [`.github/workflows/update-database.yml`](.github/workflows/update-database.yml) | The schedule and every check a build must pass |
| [`.github/oui-history.csv`](.github/oui-history.csv) | The count after every build |
| [`QUICK-START.md`](QUICK-START.md) | A shorter way in |
| [`tools/readme/collect_facts.py`](tools/readme/collect_facts.py) | Reads what the pictures show out of the lists, so none of it is typed by hand |

**How it is built and checked.** There is nothing to compile. `bash download-sources.sh && node merge-oui-databases.js` is the build. The workflow refuses to publish a build whose count fell more than 2% below the last one, whose formats are not all there, whose CSV and TXT row counts differ from the reported total, or whose `/28` and `/36` blocks went missing. The pictures are made with `collect_facts.py`, `capture_demo.py`, `capture_tiles.py` and `render_hero.py` in `tools/readme/`.

<br>

## `> ls LISTS/`

<!-- AUTO:DOWNLOADS -->
| FORMAT | SIZE | BEST FOR | DOWNLOAD |
|:-------|-----:|:---------|:---------|
| **TXT** | `1.79 MB` | `grep` and `awk`, older tools | [master_oui.txt](LISTS/master_oui.txt) |
| **CSV** | `10.61 MB` | Spreadsheets and dataframes, every field | [master_oui.csv](LISTS/master_oui.csv) |
| **TSV** | `6.63 MB` | Excel and Sheets, no quoting trouble | [master_oui.tsv](LISTS/master_oui.tsv) |
| **JSON** | `27.99 MB` | Reading by eye, APIs | [master_oui.json](LISTS/master_oui.json) |
| **JSON-min** | `22.07 MB` | Scripts; the lookup page and the CLI read this one | [master_oui.min.json](LISTS/master_oui.min.json) |
| **XML** | `18.32 MB` | Java, XSLT | [master_oui.xml](LISTS/master_oui.xml) |
| **SQLite** | `18.08 MB` | A database, indexed and ready to query | [master_oui.db](LISTS/master_oui.db) |
| **SQL** | `12.73 MB` | A script that builds the same table (SQLite, Cloudflare D1) | [import-to-d1.sql](LISTS/import-to-d1.sql) |
| **Kismet** | `1.79 MB` | Kismet, and tools that read Wireshark's manuf notation | [kismet_manuf.txt](LISTS/kismet_manuf.txt) |
| **Kismet.gz** | `0.61 MB` | The same, gzipped | [kismet_manuf.txt.gz](LISTS/kismet_manuf.txt.gz) |
<!-- /AUTO:DOWNLOADS -->

Raw URLs, for curl and cron:

```bash
https://raw.githubusercontent.com/Ringmast4r/OUI-Master-Database/master/LISTS/master_oui.txt
https://raw.githubusercontent.com/Ringmast4r/OUI-Master-Database/master/LISTS/master_oui.csv
https://raw.githubusercontent.com/Ringmast4r/OUI-Master-Database/master/LISTS/master_oui.json
https://raw.githubusercontent.com/Ringmast4r/OUI-Master-Database/master/LISTS/master_oui.db
```

<br>

## `> data_fields`

The values below are the list's own row for `3C:D9:2B`.

| FIELD | TYPE | EXAMPLE |
|:------|:----:|:--------|
| `oui` | string | `3C:D9:2B` (24-bit). Smaller blocks are longer: `F0:40:AF:9` (28-bit), `8C:1F:64:34:A` (36-bit) |
| `manufacturer` | string | `HP Inc.` (canonical: one name per organization) |
| `registrant_raw` | string | `Hewlett Packard` (the literal registry text) |
| `short_name` | string | `HewlettPacka` |
| `registry` | enum | `MA-L`, `MA-M`, `MA-S`, `IAB`, `CID` |
| `device_type` | enum | `Printer`. Others: `Router`, `Phone`, `Camera`, `IoT`, ... or empty |
| `address` | string | `11445 Compaq Center Drive Houston  US 77070` |
| `country` | iso2 | `US` (in the two JSON files) |
| `registered_date` | date | `2011-03-30` |
| `status` | enum | `current` (IEEE lists it today), `deregistered` (IEEE deleted it), `legacy` (only Wireshark or Nmap still carry it) |
| `deregistered_date` | date | Only for `deregistered`, for example `2018-01-05` |
| `registrant_history` | string | `Hewlett Packard \| Hewlett-Packard Company \| Hewlett Packard` (every registrant the block has had, oldest first; only when it changed) |
| `sources` | array | `["IEEE","Wireshark","Nmap"]` |

The CSV, the SQLite database, the SQL script and the JSON files carry every field. The TSV and the XML leave out `address` and `device_type`. The TXT and Kismet files are prefix and name only.

`manufacturer` is unified per organization: IEEE keeps every spelling a registrant ever typed (`Nintendo Co., Ltd.` and `Nintendo Co.,Ltd` are more than 100 blocks under two names), so the build resolves each registry string through the curated organization map in `data/organizations.json` and falls back to the most common spelling in the build. `registrant_raw` always carries the registry's own text, so nothing is lost.

Every source spells a block its own way (`00:55:DA:0` at IEEE, `00:55:DA:00/28` in Wireshark, `0055DA0` in Nmap), so the merge keys everything by the IEEE form; the same assignment does not appear twice. `status` says whether IEEE lists a block today, has deleted it (`deregistered_date`), or whether only the community lists still carry it: old captures need those rows, but they are not current registrations. `registrant_history` comes from runZero's mac-tracker, which has tracked every IEEE add, change and delete since 1998.

<br>

## `> usage`

### `python`

```python
import json

with open('LISTS/master_oui.min.json', encoding='utf-8') as f:
    db = json.load(f)

def lookup(mac):
    return db.get(mac[:8].upper(), {'manufacturer': 'Unknown'})

hit = lookup('00:00:0c:12:34:56')
print(hit['manufacturer'], hit['device_type'], hit['country'])
# Cisco Access Point US
```

### `node.js`

```javascript
const db = require('./LISTS/master_oui.min.json');
const lookup = mac => db[mac.substring(0, 8).toUpperCase()] || { manufacturer: 'Unknown' };
console.log(lookup('b8:27:eb:12:34:56').manufacturer);
// Raspberry Pi
```

Both look at the first three bytes, which finds every 24-bit block. A 28-bit or 36-bit block has a longer key (see `oui` above), so for those try the longer prefixes first.

### `sqlite3`

```bash
sqlite3 LISTS/master_oui.db "SELECT oui, manufacturer, device_type FROM oui_registry WHERE oui = '00:00:0C';"
sqlite3 LISTS/master_oui.db "SELECT device_type, COUNT(*) FROM oui_registry GROUP BY 1 ORDER BY 2 DESC;"
```

### `grep` (TXT)

```bash
grep "^3C:D9:2B" LISTS/master_oui.txt
grep -i "raspberry" LISTS/master_oui.txt
```

### `curl` (one-liner)

```bash
curl -s https://raw.githubusercontent.com/Ringmast4r/OUI-Master-Database/master/LISTS/master_oui.txt | grep "^00:00:0C"
```

<br>

## `> cli_tool`

A Node.js command-line tool in [`CLI TOOL/`](CLI%20TOOL/), for Windows, Linux and macOS. It needs Node.js and nothing else.

```bash
cd "CLI TOOL"
node oui-lookup.js 3C:D9:2B:12:34:56      # one lookup
node oui-lookup.js --search cisco         # search by manufacturer
node oui-lookup.js --file macs.txt        # look up every MAC in a file
node oui-lookup.js --arp                  # the local ARP table, with makers
node oui-lookup.js --wifi                 # nearby Wi-Fi networks, with makers
node oui-lookup.js --bluetooth            # Bluetooth devices, with makers
node oui-lookup.js --stats                # what is in the list
node oui-lookup.js --interactive          # ask again and again
```

| FEATURE | WINDOWS | LINUX | MACOS |
|:--------|:---:|:-----:|:---:|
| Wi-Fi scan | `netsh wlan` | `nmcli` | `airport` |
| Bluetooth | PowerShell | `bluetoothctl` | `system_profiler` |
| ARP table | `arp -a` | `arp -a` | `arp -a` |

<br>

## `> generate --fresh`

```bash
git clone https://github.com/Ringmast4r/OUI-Master-Database.git
cd OUI-Master-Database
npm install

bash download-sources.sh        # IEEE, Wireshark, Nmap and mac-tracker into sources/
node merge-oui-databases.js     # merges them into LISTS/master_oui.*
```

**Windows:** double-click [`update-database.bat`](update-database.bat) (it needs Node.js and Git for Windows).

<br>

## `> update_schedule`

GitHub Actions rebuilds the lists **three times a month**:

```
.github/workflows/update-database.yml -> 03:00 UTC on the 1st, 11th and 21st
```

IEEE publishes new assignments every day, so a monthly build left the lists up to 31 days behind; three builds a month cap that at about ten days. GitHub starts scheduled jobs late when it is busy, so a build may land some hours after 03:00.

Before a build is committed the workflow checks it, and refuses to publish when:

- the count fell more than 2% below the last published count (a cut-off download, or an error page served as data);
- one of the ten formats is missing or smaller than 100 KB;
- the row counts of the CSV and the TXT differ from the reported total;
- the `/28` and `/36` blocks are missing from the TXT or the Kismet file.

To run it on your own schedule:

```cron
0 3 1,11,21 * * cd /path/to/OUI-Master-Database && bash download-sources.sh && node merge-oui-databases.js
```

<br>

## `> the_numbers`

Everything in this section is rewritten by [`scripts/update-readme.js`](scripts/update-readme.js) at every build.

<div align="center">

<!-- AUTO:STATS_TABLE -->
| METRIC | COUNT | NOTES |
|:------:|:-----:|:-----:|
| **Total Unique OUIs** | `59,655` | Deduplicated across 4 sources |
| **Cross-Validated** | `111,126` | Same OUI from multiple sources |
| **IEEE Registry Total** | `59,560` | MA-L + MA-M + MA-S + IAB + CID |
| **Device Categories** | `25` | Auto-classified |
| **File Formats** | `10` | TXT to SQLite |
| **Monthly New OUIs** | `~322` | Over the last six builds |
<!-- /AUTO:STATS_TABLE -->

</div>

### `> growth`

<div align="center">

<!-- AUTO:GROWTH_CHART -->
```mermaid
%%{init: {'theme':'dark', 'themeVariables': {'xyChart': {'backgroundColor':'#00000000','plotColorPalette':'#1E40AF','titleColor':'#1E40AF','xAxisLabelColor':'#ffffff','yAxisLabelColor':'#ffffff'}}}}%%
xychart-beta
    title "OUI Count Growth (Last 6 Auto-Updates)"
    x-axis ["2026-10-21", "2026-11-01", "2026-11-11", "2026-11-21", "2026-12-01", "2026-12-11"]
    y-axis "Total OUIs" 59000 --> 59800
    bar [59134, 59237, 59320, 59424, 59526, 59655]
    line [59134, 59237, 59320, 59424, 59526, 59655]
```

**+521 OUIs in ~7 weeks** · roughly **322 more each month** · next rebuild: **December 21, 2026**
<!-- /AUTO:GROWTH_CHART -->

</div>

### `> sources --breakdown`

<div align="center">

<!-- AUTO:SOURCES_PIE -->
```mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pie6':'#1E3A8A','pieTitleTextSize':'18px','pieLegendTextSize':'14px'}}}%%
pie showData
    title Where Each OUI Comes From
    "All 3 (IEEE+Wireshark+Nmap)" : 51666
    "IEEE+Wireshark" : 7376
    "IEEE+Nmap" : 415
    "IEEE only" : 100
    "mac-tracker" : 94
    "Nmap only" : 4
```

**51,666 OUIs (87%)** are confirmed by all three primary sources. The remaining single-source entries
fill gaps that *no individual database* would catch on its own. That's the point.
<!-- /AUTO:SOURCES_PIE -->

</div>

<!-- AUTO:SOURCE_ROSTER -->
| SOURCE | ENTRIES | LICENSE | URL |
|:-------|:-------:|:-------:|:----|
| ![IEEE](https://img.shields.io/badge/IEEE-Official-1E40AF?style=flat-square) | `59,560` | Public Domain | [standards-oui.ieee.org](https://standards-oui.ieee.org/) |
| ![Wireshark](https://img.shields.io/badge/Wireshark-Community-1679A7?style=flat-square&logo=wireshark&logoColor=white) | `59,042` | GPLv2 | [wireshark.org](https://www.wireshark.org/download/automated/data/manuf.gz) |
| ![Nmap](https://img.shields.io/badge/Nmap-Community-7B68EE?style=flat-square&logo=nmap&logoColor=white) | `52,085` | GPLv2 (mod.) | [nmap-mac-prefixes](https://github.com/nmap/nmap/raw/master/nmap-mac-prefixes) |
| ![HDM](https://img.shields.io/badge/HDM%20Mac--Tracker-Historical-FFD700?style=flat-square) | `59,670` | MIT | [hdm/mac-tracker](https://github.com/hdm/mac-tracker) |
<!-- /AUTO:SOURCE_ROSTER -->

### `> registries --ieee`

<div align="center">

<!-- AUTO:IEEE_PIE -->
```mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pieTitleTextSize':'18px','pieLegendTextSize':'14px'}}}%%
pie showData
    title IEEE Registry Distribution (59,560 entries)
    "MA-L (Large, ~16M each)" : 40680
    "MA-S (Small, ~4K each)" : 7344
    "MA-M (Medium, ~1M each)" : 6729
    "IAB (Individual Block)" : 4575
    "CID (Company ID)" : 232
```
<!-- /AUTO:IEEE_PIE -->

<!-- AUTO:IEEE_TABLE -->
| REGISTRY | ENTRIES | BLOCK SIZE | TYPICAL USE |
|:--------:|:-------:|:----------:|:------------|
| **MA-L** | `40,680` | 24-bit (~16M MACs) | Large-scale manufacturers |
| **MA-S** | `7,344`  | 36-bit (~4K MACs) | IoT, niche hardware |
| **MA-M** | `6,729`  | 28-bit (~1M MACs) | Mid-volume vendors |
| **IAB**  | `4,575`  | Individual | Legacy individual blocks |
| **CID**  | `232`    | Company-only ID | Non-MAC company markers |
<!-- /AUTO:IEEE_TABLE -->

</div>

### `> classification --devices`

<!-- AUTO:DEVICE_CAVEAT -->
> ⚠ IEEE doesn't expose device category. Our classifier is a heuristic on company name +
> known-vendor lookups, so **only 31,430 of 59,655 OUIs** (52.7%) get a category. The
> remaining 28,225 stay `Unclassified` rather than guessed.
<!-- /AUTO:DEVICE_CAVEAT -->

<div align="center">

<!-- AUTO:DEVICE_PIE -->
```mermaid
%%{init: {'theme':'dark', 'themeVariables': {'pie1':'#1E40AF','pie2':'#3B82F6','pie3':'#60A5FA','pie4':'#93C5FD','pie5':'#FFD700','pie6':'#1E3A8A','pie7':'#00D4FF','pie8':'#9FEF00','pie9':'#FF00FF','pie10':'#8B5CF6','pie11':'#FF6B6B','pie12':'#00FF88','pieTitleTextSize':'16px','pieLegendTextSize':'12px'}}}%%
pie showData
    title Classified Device Types (31,430 of 59,655)
    "Phone" : 6763
    "Industrial" : 4081
    "Router" : 3849
    "IoT" : 2300
    "Access Point" : 2222
    "Smart Home" : 2199
    "Automotive" : 1208
    "Laptop" : 1155
    "Camera" : 1082
    "Medical" : 872
    "Audio" : 850
    "Other (14 cats)" : 4849
```
<!-- /AUTO:DEVICE_PIE -->

</div>

<details>
<summary><b>Every device type, with its count</b></summary>

<!-- AUTO:DEVICE_TABLE -->
| CATEGORY | COUNT | CATEGORY | COUNT |
|:---------|:-----:|:---------|:-----:|
| Phone        | `6,763` | Modem        | `599` |
| Industrial   | `4,081` | Media Player | `504` |
| Router       | `3,849` | Printer      | `460` |
| IoT          | `2,300` | Switch       | `420` |
| Access Point | `2,222` | VoIP         | `342` |
| Smart Home   | `2,199` | Appliance    | `302` |
| Automotive   | `1,208` | Gaming       | `253` |
| Laptop       | `1,155` | Storage      | `219` |
| Camera       | `1,082` | Server       | `158` |
| Medical      | `872` | Wearable     | `150` |
| Audio        | `850` | Tablet       | `54` |
| TV           | `700` | Thermostat   | `36` |
| Computer     | `652` |               |  |
<!-- /AUTO:DEVICE_TABLE -->

</details>

<br>

## `> use_cases`

- Find devices on your network that should not be there
- Sort Wi-Fi access points by maker while wardriving
- Find the IoT devices, cameras and printers on a subnet
- Spot a spoofed MAC address: the block's registrant against the vendor the device claims to be
- Put a maker's name beside every address in a capture or a log

<br>

## `> credits`

Four sources, each under its own licence:

- **IEEE Registration Authority** · public domain · [standards-oui.ieee.org](https://standards-oui.ieee.org/)
- **Wireshark manufacturer database** · GPLv2 · [wireshark.org](https://www.wireshark.org/)
- **Nmap MAC prefixes** · modified GPLv2 · [nmap.org](https://nmap.org/)
- **HDM Mac-Tracker** · MIT · [hdm/mac-tracker](https://github.com/hdm/mac-tracker)

This project is **MIT**: use it commercially, modify it, redistribute it, embed it in proprietary tools. The pictures in `docs/media/` are not: see [`docs/media/LICENSE.txt`](docs/media/LICENSE.txt). They are made with [three.js](https://threejs.org/) (MIT) and the typefaces Cinzel Decorative and DM Mono (SIL Open Font License), whose licences are in [`tools/readme/vendor/`](tools/readme/vendor).

<br>

## `> contributing`

Issues and pull requests are welcome. Most wanted:

- Better device-type rules: about half of the list still has no type (the live figure is under [`> classification --devices`](#-classification---devices))
- Country codes derived from address strings
- More authoritative sources beyond the current four
- Wrapper libraries (Go, Rust, Ruby)

<br>

## `> related_projects`

| Project | What it is |
|:--|:--|
| [Huginn-Muninn](https://github.com/Ringmast4r/Huginn-Muninn) | Crowdsourced device identification |
| [MAC-SPOOFER](https://github.com/Ringmast4r/MAC-SPOOFER) | A Windows MAC address tool with an offline OUI list |
| [FLOCK](https://github.com/Ringmast4r/FLOCK) | A map of a surveillance camera network |
| [Tower-Hunter](https://github.com/Ringmast4r/Tower-Hunter) | A cell tower logger and anomaly detector for Linux mobile devices |
| [wardriving-converter](https://github.com/Ringmast4r/wardriving-converter) | Converts wardriving files between formats |
| [WiGLE-Vault](https://github.com/Ringmast4r/WiGLE-Vault) | Backs up your WiGLE wardriving data |
| [WiFi Mothership](https://wifimothership.com/) | A wardriving network (sign-in needed) |

<br>

<!-- AUTO:FOOTER -->
<p align="center"><b>Last build</b> December 11, 2026&nbsp;&nbsp;·&nbsp;&nbsp;<b>59,655</b> OUIs&nbsp;&nbsp;·&nbsp;&nbsp;maintained by <a href="https://github.com/Ringmast4r">@Ringmast4r</a></p>
<!-- /AUTO:FOOTER -->

<p align="center"><img src="docs/media/foot.webp" width="100%" alt="OUI // Master Database · Ringmast4r · look it up, pull the list"></p>
