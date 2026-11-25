#!/usr/bin/env python3
"""Zero-framework static site builder.

Reads:
  - config/site.json
  - content/posts/**/*.md (and non-markdown attachments)
  - src/styles/**, src/scripts/**, src/templates/**

Outputs:
  - dist/index.html
  - dist/posts/**/*.html
  - dist/assets/styles/**, dist/assets/scripts/**
  - dist/.nojekyll
"""
from __future__ import annotations

import datetime as dt
import hashlib
import html
import json
import pathlib
import shutil
import sys
import urllib.parse

try:
    import markdown
except ImportError:
    print("Missing dependency: run `pip install -r scripts/requirements.txt`", file=sys.stderr)
    raise SystemExit(1)

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
POSTS_DIR = ROOT / "content" / "posts"

SCHEMATICS = {
    "pipeline": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 44" aria-hidden="true">'
        '<line x1="0" y1="22" x2="220" y2="22" stroke="currentColor" stroke-width="0.7" opacity="0.35"/>'
        '<rect x="14" y="12" width="38" height="20" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.65"/>'
        '<rect x="88" y="12" width="44" height="20" fill="none" stroke="var(--red)" stroke-width="1"/>'
        '<rect x="166" y="12" width="38" height="20" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.65"/>'
        "</svg>"
    ),
    "graph": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 44" aria-hidden="true">'
        '<line x1="20" y1="8" x2="110" y2="36" stroke="currentColor" stroke-width="0.8" opacity="0.35"/>'
        '<line x1="20" y1="36" x2="110" y2="8" stroke="currentColor" stroke-width="0.8" opacity="0.35"/>'
        '<line x1="110" y1="8" x2="200" y2="36" stroke="var(--red)" stroke-width="0.9" opacity="0.8"/>'
        '<circle cx="20" cy="8" r="2.5" fill="currentColor" opacity="0.6"/>'
        '<circle cx="20" cy="36" r="2.5" fill="currentColor" opacity="0.6"/>'
        '<circle cx="110" cy="8" r="2.8" fill="var(--red)"/>'
        '<circle cx="110" cy="36" r="2.5" fill="currentColor" opacity="0.6"/>'
        '<circle cx="200" cy="36" r="2.5" fill="currentColor" opacity="0.6"/>'
        "</svg>"
    ),
    "matrix": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 44" aria-hidden="true">'
        '<rect x="18" y="6" width="32" height="32" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>'
        '<text x="64" y="26" font-size="11" fill="currentColor" opacity="0.5">→</text>'
        '<rect x="86" y="6" width="16" height="32" fill="none" stroke="var(--red)" stroke-width="1"/>'
        '<text x="114" y="26" font-size="11" fill="currentColor" opacity="0.5">→</text>'
        '<rect x="134" y="14" width="64" height="16" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.55"/>'
        "</svg>"
    ),
}


def parse_front_matter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    end = text.find("\n---", 3)
    if end == -1:
        return {}, text
    fm: dict = {}
    for line in text[3:end].strip().splitlines():
        if ":" in line and not line.lstrip().startswith("#"):
            k, _, v = line.partition(":")
            fm[k.strip()] = v.strip().strip('"').strip("'")
    return fm, text[end + 4:]


def compute_asset_hash() -> str:
    digest = hashlib.sha256()
    for folder in ("styles", "scripts"):
        src = ROOT / "src" / folder
        if not src.exists():
            continue
        for p in sorted(src.rglob("*")):
            if p.is_file():
                digest.update(p.relative_to(src).as_posix().encode())
                digest.update(p.read_bytes())
    return digest.hexdigest()[:8]


def collect_posts() -> tuple[list[dict], list[tuple[pathlib.Path, pathlib.Path]]]:
    posts, attachments = [], []
    if not POSTS_DIR.exists():
        return posts, attachments
    for path in sorted(POSTS_DIR.rglob("*")):
        if path.is_dir() or path.name.startswith("_") or path.name.lower() == "readme.md":
            continue
        rel = path.relative_to(POSTS_DIR)
        if path.suffix.lower() not in (".md", ".markdown"):
            attachments.append((path, DIST / "posts" / rel))
            continue
        fm, body = parse_front_matter(path.read_text(encoding="utf-8", errors="replace"))
        if str(fm.get("draft", "")).strip().lower() in ("true", "yes", "1"):
            continue
        slug = (fm.get("slug") or rel.with_suffix("").as_posix()).strip("/")
        out_rel = f"posts/{slug}.html"
        date = (fm.get("date") or dt.date.fromtimestamp(path.stat().st_mtime).isoformat())[:10]
        words = len(body.strip())
        read_min = max(1, round(words / 450))
        posts.append({
            "title": fm.get("title") or path.stem,
            "type": fm.get("type") or "NOTE",
            "date": date,
            "summary": fm.get("summary", ""),
            "out_rel": out_rel,
            "body": body,
            "read_min": read_min,
        })
    posts.sort(key=lambda p: (p["date"], p["out_rel"]), reverse=True)
    return posts, attachments


def render_projects(projects: list[dict]) -> str:
    total = len(projects)
    cards = []
    for idx, item in enumerate(projects, 1):
        ext = ' target="_blank" rel="noopener noreferrer"' if item.get("external") else ""
        schematic = SCHEMATICS.get(item.get("schematic", "pipeline"), SCHEMATICS["pipeline"])
        cards.append(
            f'        <article class="exhibit-card">\n'
            f'          <div class="exhibit-counter"># <span>{idx:02d}</span> / {total:02d}</div>\n'
            f'          <a class="exhibit-frame" href="{html.escape(item["href"], quote=True)}"{ext}>\n'
            f'            <div class="exhibit-plate">\n'
            f'              <div class="exhibit-plate-top">\n'
            f'                <span class="exhibit-plate-tag">{html.escape(item["tag"])}</span>\n'
            f'                <span class="exhibit-plate-dot" aria-hidden="true"></span>\n'
            f'              </div>\n'
            f'              {schematic}\n'
            f'              <h3 class="exhibit-plate-title">{html.escape(item["plateTitle"])}</h3>\n'
            f'            </div>\n'
            f'          </a>\n'
            f'          <div class="exhibit-meta">\n'
            f'            <h3 class="exhibit-name">{html.escape(item["name"])}</h3>\n'
            f'            <a class="exhibit-cta" href="{html.escape(item["href"], quote=True)}"{ext}>{html.escape(item["cta"])}</a>\n'
            f'          </div>\n'
            f'          <p class="exhibit-desc">{html.escape(item["description"])}</p>\n'
            f'        </article>'
        )
    return "\n".join(cards)


def build() -> None:
    cfg = json.loads((ROOT / "config" / "site.json").read_text(encoding="utf-8"))
    site = cfg["site"]
    about = cfg["about"]
    asset_v = compute_asset_hash()

    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    # Copy static assets
    shutil.copytree(ROOT / "src" / "styles", DIST / "assets" / "styles")
    shutil.copytree(ROOT / "src" / "scripts", DIST / "assets" / "scripts")
    (DIST / ".nojekyll").write_bytes(b"")

    posts, attachments = collect_posts()

    # Copy post attachments
    for src, dst in attachments:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)

    # Render individual post pages
    post_tpl = (ROOT / "src" / "templates" / "post.html").read_text(encoding="utf-8")
    for post in posts:
        body_html = markdown.Markdown(extensions=["extra", "sane_lists"]).convert(post["body"])
        depth = len(pathlib.PurePosixPath(post["out_rel"]).parts) - 1
        root_rel = "../" * depth
        meta = f"{post['date']} · {post['type']} · {post['read_min']} MIN READ"
        rendered = (
            post_tpl
            .replace("{{root}}", root_rel)
            .replace("{{v}}", asset_v)
            .replace("{{title}}", html.escape(post["title"]))
            .replace("{{site_name}}", html.escape(site["name"]))
            .replace("{{site_name_upper}}", html.escape(site["name"].upper()))
            .replace("{{summary}}", html.escape(post["summary"], quote=True))
            .replace("{{meta}}", html.escape(meta))
            .replace("{{year}}", html.escape(site["year"]))
            .replace("{{body}}", body_html)
        )
        out_path = DIST / post["out_rel"]
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(rendered.encode("utf-8"))

    # Render index sections
    about_paragraphs = "\n".join(f"              <p>{p}</p>" for p in about["paragraphs"])
    trace_items = "\n".join(
        f'                <li><span class="trace-place">{html.escape(t["title"])}</span>'
        f'<span class="trace-meta">{html.escape(t["meta"])}</span></li>'
        for t in about["trace"]
    )
    telemetry_rows_list = []
    for row in about["telemetry"]:
        beacon = '<span class="beacon" aria-hidden="true"></span>' if row.get("beacon") else ""
        telemetry_rows_list.append(
            f'              <div class="telemetry-row">'
            f'<span class="telemetry-label">{beacon}{html.escape(row["label"])}</span>'
            f'<span class="telemetry-val">{html.escape(row["value"])}</span></div>'
        )
    telemetry_rows_list.append(
        f'              <div class="telemetry-row">'
        f'<span class="telemetry-label">ARCHIVE</span>'
        f'<span class="telemetry-val">{len(posts)} POSTS</span></div>'
    )
    telemetry_rows = "\n".join(telemetry_rows_list)

    # Filter bar + post rows
    types = sorted({p["type"] for p in posts})
    if len(types) > 1:
        btns = ['<button type="button" class="filter-btn is-active" data-filter="all">ALL</button>']
        for t in types:
            btns.append(f'<button type="button" class="filter-btn" data-filter="{html.escape(t, quote=True)}">{html.escape(t)}</button>')
        filter_bar = f'<div class="filter-bar" role="group" aria-label="按分类筛选">{"".join(btns)}</div>'
    else:
        filter_bar = '<span class="micro">SORTED BY DATE DESCENDING</span>'

    if not posts:
        post_rows = (
            '          <li class="is-empty">\n'
            '            <span class="d">—</span>\n'
            '            <span class="t">暂无已发布归档。将 Markdown 放入 <code>content/posts/</code> 并推送即可自动生成。</span>\n'
            '            <span class="k">EMPTY</span>\n'
            '          </li>'
        )
    else:
        post_rows = "\n".join(
            f'          <li data-type="{html.escape(p["type"], quote=True)}">\n'
            f'            <span class="d">{html.escape(p["date"])}</span>\n'
            f'            <span class="t"><a href="{urllib.parse.quote(p["out_rel"])}">{html.escape(p["title"])}</a></span>\n'
            f'            <span class="k">{html.escape(p["type"])}</span>\n'
            f'          </li>'
            for p in posts
        )

    index_tpl = (ROOT / "src" / "templates" / "index.html").read_text(encoding="utf-8")
    index_html = (
        index_tpl
        .replace("{{v}}", asset_v)
        .replace("{{title}}", html.escape(site["title"]))
        .replace("{{name}}", html.escape(site["name"]))
        .replace("{{name_upper}}", html.escape(site["name"].upper()))
        .replace("{{description}}", html.escape(site["description"], quote=True))
        .replace("{{kicker}}", html.escape(site["kicker"]))
        .replace("{{tagline}}", html.escape(site["tagline"]))
        .replace("{{github}}", html.escape(site["github"], quote=True))
        .replace("{{year}}", html.escape(site["year"]))
        .replace("{{about_paragraphs}}", about_paragraphs)
        .replace("{{trace_items}}", trace_items)
        .replace("{{telemetry_rows}}", telemetry_rows)
        .replace("{{project_cards}}", render_projects(cfg["projects"]))
        .replace("{{post_count}}", str(len(posts)))
        .replace("{{filter_bar}}", filter_bar)
        .replace("{{post_rows}}", post_rows)
    )
    (DIST / "index.html").write_bytes(index_html.encode("utf-8"))
    print(f"Built dist/ successfully ({len(posts)} posts, {len(attachments)} attachments, asset hash {asset_v})")


if __name__ == "__main__":
    build()
