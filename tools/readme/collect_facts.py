"""Reads what the README's pictures show out of the repository itself, so that nothing in them is typed by hand.

  py -3.13 -B collect_facts.py      run it after a new build of the lists, before capture_tiles.py and render_hero.py

Writes, next to this script:
  facts.json      lines of LISTS/stats.txt and .github/oui-history.csv as they stand, rows SQLite returns from LISTS/master_oui.db,
                  and what "CLI TOOL/oui-lookup.js" prints (needs Node.js)
  prefixes.txt    sixteen 24-bit prefixes for the cards of the moving picture, each one checked against LISTS/master_oui.txt
"""
import json
import re
import sqlite3
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LISTS = ROOT / "LISTS"
WANTED = "3C:D9:2B 00:00:0C B8:27:EB 00:1A:11 F4:5C:89 00:50:56 DC:A6:32 00:1B:63 28:6F:B9 38:E2:CA E8:0A:B9 78:46:5F 90:75:DE AC:DE:48 00:0C:29 00:16:3E".split()
SQL = {
    "names": ["SELECT registrant_raw, COUNT(*) FROM oui_registry WHERE manufacturer = 'Nintendo' GROUP BY 1;"],
    "status": ["SELECT status, COUNT(*) FROM oui_registry GROUP BY 1;",
               "SELECT oui, manufacturer, registrant_history FROM oui_registry WHERE oui = '00:00:17';",
               "SELECT oui, status, deregistered_date FROM oui_registry WHERE status = 'deregistered' ORDER BY 3 DESC LIMIT 2;"],
}


def block(lines, first, last=None):
    """The lines from the one that starts with `first` to the next empty line (or to the one that starts with `last`)."""
    start = next(i for i, line in enumerate(lines) if line.startswith(first))
    out = []
    for line in lines[start:]:
        if (not line.strip() and last is None) or (last and line.startswith(last)):
            break
        out.append(line)
    while out and not out[-1].strip():
        out.pop()
    return out


def cli(*args):
    run = subprocess.run(["node", str(ROOT / "CLI TOOL" / "oui-lookup.js"), *args], capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    if run.returncode:
        sys.exit("the CLI failed: " + run.stderr[-400:])
    return re.sub(r"\x1b\[[0-9;]*m", "", run.stdout).rstrip("\n").split("\n")


def main():
    stats = (LISTS / "stats.txt").read_text(encoding="utf-8").split("\n")
    listed = {line.split("\t")[0] for line in (LISTS / "master_oui.txt").read_text(encoding="utf-8").split("\n") if line and line[0] != "#"}
    prefixes = [p for p in WANTED if p in listed]
    prefixes += sorted(p for p in listed if len(p) == 8 and p not in prefixes)[: 16 - len(prefixes)]
    (HERE / "prefixes.txt").write_text(" ".join(prefixes) + "\n", encoding="utf-8", newline="\n")

    db = sqlite3.connect(f"file:{(LISTS / 'master_oui.db').as_posix()}?mode=ro", uri=True)
    rows = lambda q: ["|".join("" if v is None else str(v) for v in r) for r in db.execute(q)]
    devices = db.execute("SELECT device_type, COUNT(*) FROM oui_registry WHERE device_type IS NOT NULL AND device_type != '' GROUP BY 1 ORDER BY 2 DESC").fetchall()
    total = db.execute("SELECT COUNT(*) FROM oui_registry").fetchone()[0]
    workflow = (ROOT / ".github" / "workflows" / "update-database.yml").read_text(encoding="utf-8").split("\n")
    history = (ROOT / ".github" / "oui-history.csv").read_text(encoding="utf-8").strip().split("\n")
    facts = {
        "built": re.search(r"Generated: (\d{4}-\d\d-\d\d)", "\n".join(stats)).group(1),
        "total": total,
        "sources": block(stats, "IEEE Registries Processed:", "Registry Status"),
        "names": block(stats, "Vendor Names"),
        "files": block(stats, "Output Files:"),
        "devices": devices[:9],
        "device_types": len(devices),
        "unclassified": total - sum(n for _, n in devices),
        "sql": {name: [{"q": q, "rows": rows(q)} for q in queries] for name, queries in SQL.items()},
        "cli": cli("3C:D9:2B:12:34:56"),
        "cron": next(line.strip() for line in workflow if "cron:" in line),
        "history": [history[0]] + history[-6:],
    }
    (HERE / "facts.json").write_text(json.dumps(facts, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"facts.json: the build of {facts['built']}, {total:,} blocks, {facts['device_types']} device types; prefixes.txt: {len(prefixes)} prefixes")


if __name__ == "__main__":
    main()
