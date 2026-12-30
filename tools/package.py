"""Build a portable local HTML copy. Python standard library only."""
import json
import re
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parents[1]

def data(name, mime):
    content = (root / "assets" / name).read_bytes()
    return f"data:{mime};base64,"+b64encode(content).decode("ascii")

html = (root / "index.html").read_text(encoding="utf8")
html = re.sub(r'\?v=\d+(?=")', '', html)
html = html.replace("assets/wing.svg", data("wing.svg","image/svg+xml"))
css = (root / "game.css").read_text(encoding="utf8")
for name in ("cn.woff2","en.woff2"):
    css = css.replace("assets/"+name, data(name,"font/woff2"))
html = html.replace('<link rel="stylesheet" href="game.css">',"<style>\n"+css+"\n</style>")

def inline(match):
    code=(root / match.group(1)).read_text(encoding="utf8")
    return "<script>\n"+code+"\n</script>"

html = re.sub('<script src="(js/[^"]+)"></script>', inline, html)
music = {k:data(k+".mp3","audio/mpeg") for k in ("flight","cafe","night","knock","bell")}
html = html.replace("</head>","<script>window.localTracks="+json.dumps(music)+"</script>\n</head>")
license_text = (root / "assets/FusionPixel-LICENSE.txt").read_text(encoding="utf8")
html = html.replace("</body>", "<!--\n"+license_text.replace("--","- -")+"\n-->\n</body>")
dst = root / "落日航线.html"
dst.write_text(html,encoding="utf8")
print("Offline file ready:",dst.stat().st_size,"bytes")
