"""Build the public edition with pip install -r requirements.txt && python publish.py."""
from html import escape
from pathlib import Path
import re
import shutil

import markdown

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "website"
URL = "https://the-world-we-could-have.joshszep.com"
AUTHOR = "Joshua Szepietowski"
TITLE = "The World We Could Have"
SUBTITLE = "An account of human civilization in 2046"


def page(path, title, description, body):
    canonical = URL + path
    target = OUT / path.lstrip("/") / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="author" content="{AUTHOR}">
<meta name="description" content="{escape(description)}">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(description)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{URL}/cover.png">
<meta property="og:image:alt" content="Friends picnic under an oak overlooking Los Angeles.">
<link rel="stylesheet" href="/reading.css">
</head>
<body>
<header>
<a href="https://joshszep.com/#books">{AUTHOR}</a>
<a class="label" href="/#contents">Contents <span aria-hidden="true">&#9776;</span></a>
</header>
<main>{body}</main>
</body>
</html>
""", encoding="utf-8")


def build():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    entries = re.findall(r"^\d+\. \[(.+?)\]\(essays/([\w-]+)\.md\) (.+)$", readme, re.M)
    if len(entries) != 9 or len({slug for _, slug, _ in entries}) != 9:
        raise ValueError("Expected nine distinct essays in README.md")
    OUT.mkdir(exist_ok=True)
    shutil.copyfile(ROOT / "creative/cover.png", OUT / "cover.png")
    shutil.copyfile(ROOT / "reading.css", OUT / "reading.css")
    rows = []
    for i, (title, slug, blurb) in enumerate(entries):
        source = (ROOT / "essays" / (slug + ".md")).read_text(encoding="utf-8")
        heading, subtitle, text = source.strip().split("\n\n", 2)
        number, heading_title = heading.removeprefix("# ").split(". ", 1)
        if heading_title != title or subtitle != f"*{TITLE} | {SUBTITLE}*":
            raise ValueError(f"Check heading of {slug}")
        text = text.partition("\n\n---\n\n[Continue to ")[0]
        rows.append(f"""<li><a href="/{slug}/"><span class="number">{number}</span>
<span><strong>{escape(title)}</strong><small>{escape(blurb)}</small></span>
<span class="arrow" aria-hidden="true">&rarr;</span></a></li>""")
        prev = f"/{entries[i-1][1]}/" if i else "/"
        label = "Previous" if i else "Cover"
        if i + 1 < len(entries):
            next_title, next_slug, _ = entries[i + 1]
            onward = f'<a href="/{next_slug}/"><span class="label">Next essay &rarr;</span>{escape(next_title)}</a>'
        else:
            onward = '<a href="/#contents">Back to contents &uarr;</a>'
        page(f"/{slug}/", f"{title} | {TITLE}", blurb, f"""
<article>
<div class="title"><a href="/">{TITLE}</a><span>{SUBTITLE}</span></div>
<div class="number">{number}</div>
<h1>{escape(title)}</h1>
<div class="prose">{markdown.markdown(text)}</div>
<nav aria-label="Essay navigation">
<a href="{prev}" class="label">&larr; {label}</a>{onward}
</nav>
</article>""")

    question = next(p for p in readme.split("\n\n") if p.startswith("Suppose we got through"))
    page("/", f"{TITLE} | {AUTHOR}", question, f"""
<section class="opening">
<img width="1024" height="1536" src="/cover.png" alt="Cover of {TITLE}. Friends picnic under an oak overlooking Los Angeles.">
<div>
<p class="label">Speculative fiction &nbsp; / &nbsp; Nine essays</p>
<h1>The World<br>We Could <em>Have</em></h1>
<p class="subtitle">{SUBTITLE}</p>
<p class="question">{escape(question)}</p>
<a class="start" href="/{entries[0][1]}/">Read the first essay <span aria-hidden="true">&rarr;</span></a>
</div>
</section>
<section id="contents">
<h2>Contents</h2>
<ol>{''.join(rows)}</ol>
</section>""")


if __name__ == "__main__":
    build()
