from pathlib import Path
p = Path("app/templates/index.html")
txt = p.read_text(encoding="utf-8")
print("found progressBar:", 'id="progressBar"' in txt)
print("found navbar-blur:", "navbar-blur" in txt)
print("found feature-card:", "feature-card" in txt)