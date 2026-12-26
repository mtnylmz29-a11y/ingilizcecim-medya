import json
Z = json.load(open(__file__.replace("timeline.py", "../src/videos/halic/zaman.json"), encoding="utf-8"))
DUR = round(Z["dur"] * 30) / 30
FLASH = 4.5  # only feeds music.py SECTIONS labels
