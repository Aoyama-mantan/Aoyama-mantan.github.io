#!/usr/bin/env python3
"""Zero-framework Material 3 Expressive + Botanical Woodcut static site builder.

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
import posixpath
import re
import shutil
import sys
import urllib.parse


def render_markdown(text: str) -> str:
    try:
        import markdown
        return markdown.Markdown(extensions=["extra", "sane_lists"]).convert(text)
    except ImportError:
        try:
            from markdown_it import MarkdownIt
            return MarkdownIt("commonmark").enable("table").render(text)
        except ImportError:
            print("Missing dependency: run `pip install -r scripts/requirements.txt`", file=sys.stderr)
            raise SystemExit(1)


ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
POSTS_DIR = ROOT / "content" / "posts"

SCHEMATICS = {
    "rose_pipeline": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 68" aria-hidden="true" fill="none">'
        '<line x1="12" y1="34" x2="208" y2="34" stroke="currentColor" stroke-width="1.2" opacity="0.22"/>'
        '<rect x="16" y="21" width="38" height="26" rx="8" fill="var(--surface-solid)" stroke="currentColor" stroke-width="1" opacity="0.65"/>'
        '<rect x="166" y="21" width="38" height="26" rx="8" fill="var(--surface-solid)" stroke="currentColor" stroke-width="1" opacity="0.65"/>'
        '<g style="color:var(--red)">'
        '<use href="#emblem-labour-rose" x="83" y="7" width="54" height="54"/>'
        "</g>"
        "</svg>"
    ),
    "cosmos_graph": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 68" aria-hidden="true" fill="none">'
        '<line x1="28" y1="14" x2="110" y2="34" stroke="var(--sky)" stroke-width="1.4"/>'
        '<line x1="28" y1="54" x2="110" y2="34" stroke="var(--lavender)" stroke-width="1.4"/>'
        '<line x1="110" y1="34" x2="192" y2="14" stroke="var(--apricot)" stroke-width="1.4"/>'
        '<line x1="110" y1="34" x2="192" y2="54" stroke="var(--red)" stroke-width="1.4"/>'
        '<circle cx="28" cy="14" r="5" fill="var(--sky)"/>'
        '<circle cx="28" cy="54" r="5" fill="var(--lavender)"/>'
        '<circle cx="192" cy="14" r="5" fill="var(--apricot)"/>'
        '<circle cx="192" cy="54" r="5" fill="var(--red)"/>'
        '<g style="color:var(--apricot)">'
        '<use href="#emblem-cosmos" x="84" y="8" width="52" height="52"/>'
        "</g>"
        "</svg>"
    ),
    "herbarium_matrix": (
        '<svg class="exhibit-schematic" viewBox="0 0 220 68" aria-hidden="true" fill="none">'
        '<g style="color:var(--sky)">'
        '<use href="#emblem-floret" x="18" y="16" width="36" height="36"/>'
        "</g>"
        '<text x="66" y="38" font-size="12" fill="currentColor" opacity="0.5">→</text>'
        '<g style="color:var(--lavender)">'
        '<use href="#emblem-labour-rose" x="82" y="12" width="44" height="44"/>'
        "</g>"
        '<text x="134" y="38" font-size="12" fill="currentColor" opacity="0.5">→</text>'
        '<rect x="150" y="18" width="54" height="32" rx="8" fill="var(--surface-solid)" stroke="currentColor" stroke-width="1" opacity="0.65"/>'
        '<line x1="158" y1="28" x2="190" y2="28" stroke="var(--red)" stroke-width="2" stroke-linecap="round"/>'
        '<line x1="158" y1="38" x2="196" y2="38" stroke="var(--lavender)" stroke-width="2" stroke-linecap="round"/>'
        "</svg>"
    ),
}
SCHEMATICS["pipeline"] = SCHEMATICS["rose_pipeline"]
SCHEMATICS["graph"] = SCHEMATICS["cosmos_graph"]
SCHEMATICS["matrix"] = SCHEMATICS["herbarium_matrix"]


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


def estimate_read_minutes(body: str) -> int:
    """Estimate reading time combining CJK characters, Latin words, and code lines."""
    code_blocks = re.findall(r"```[\s\S]*?```", body)
    code_lines = sum(block.count("\n") for block in code_blocks)
    prose = re.sub(r"```[\s\S]*?```", " ", body)
    prose = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", prose)
    prose = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", prose)
    cjk_chars = len(re.findall(r"[\u4e00-\u9fff\u3400-\u4dbf]", prose))
    latin_words = len(re.findall(r"[A-Za-z0-9_]+", prose))
    minutes = cjk_chars / 380.0 + latin_words / 220.0 + code_lines / 35.0
    return max(1, round(minutes))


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
        posts.append({
            "src_rel": rel.as_posix(),
            "title": fm.get("title") or path.stem,
            "type": fm.get("type") or "NOTE",
            "date": date,
            "summary": fm.get("summary", ""),
            "out_rel": out_rel,
            "body": body,
            "read_min": estimate_read_minutes(body),
        })
    posts.sort(key=lambda p: (p["date"], p["out_rel"]), reverse=True)
    return posts, attachments


def rewrite_md_links(body_html: str, post: dict, post_map: dict[str, str], unresolved: list[str]) -> str:
    """Rewrite relative .md links inside post content to rendered .html routes."""
    src_dir = pathlib.PurePosixPath(post["src_rel"]).parent
    out_dir = pathlib.PurePosixPath(post["out_rel"]).parent

    def repl(match: re.Match) -> str:
        attr, raw_href = match.group(1), match.group(2)
        if re.match(r"^(?:[a-zA-Z][a-zA-Z0-9+.-]*:|#|//)", raw_href):
            return match.group(0)
        path_part, sep, frag = raw_href.partition("#")
        if not path_part.lower().endswith((".md", ".markdown")):
            return match.group(0)
        target = posixpath.normpath((src_dir / urllib.parse.unquote(path_part)).as_posix())
        if target in post_map:
            new_rel = posixpath.relpath(post_map[target], out_dir.as_posix())
            quoted = urllib.parse.quote(new_rel)
            return f'{attr}="{quoted}{sep}{frag}"'
        unresolved.append(f'{post["src_rel"]} -> {raw_href}')
        return match.group(0)

    return re.sub(r'(href)="([^"]+)"', repl, body_html)


def render_projects(projects: list[dict]) -> str:
    total = len(projects)
    cards = []
    for idx, item in enumerate(projects, 1):
        ext = ' target="_blank" rel="noopener noreferrer"' if item.get("external") else ""
        schematic = SCHEMATICS.get(item.get("schematic", "rose_pipeline"), SCHEMATICS["rose_pipeline"])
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
            f'          <div class="exhibit-caption">\n'
            f'            <div class="exhibit-meta">\n'
            f'              <h3 class="exhibit-name">{html.escape(item["name"])}</h3>\n'
            f'              <a class="exhibit-cta" href="{html.escape(item["href"], quote=True)}"{ext}>{html.escape(item["cta"])}</a>\n'
            f'            </div>\n'
            f'            <p class="exhibit-desc">{html.escape(item["description"])}</p>\n'
            f'          </div>\n'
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
    post_map = {p["src_rel"]: p["out_rel"] for p in posts}
    unresolved: list[str] = []

    # Copy post attachments
    for src, dst in attachments:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)

    # Render individual post pages
    post_tpl = (ROOT / "src" / "templates" / "post.html").read_text(encoding="utf-8")
    for post in posts:
        body_html = render_markdown(post["body"])
        body_html = rewrite_md_links(body_html, post, post_map, unresolved)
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

    # Render interactive slide deck page (dist/slides/index.html)
    slides_tpl_path = ROOT / "src" / "templates" / "slides.html"
    if slides_tpl_path.exists():
        slides_tpl = slides_tpl_path.read_text(encoding="utf-8")
        slides_html = (
            slides_tpl
            .replace("{{root}}", "../")
            .replace("{{v}}", asset_v)
            .replace("{{site_name}}", html.escape(site["name"]))
            .replace("{{site_name_upper}}", html.escape(site["name"].upper()))
            .replace("{{year}}", html.escape(site["year"]))
        )
        slides_out = DIST / "slides" / "index.html"
        slides_out.parent.mkdir(parents=True, exist_ok=True)
        slides_out.write_bytes(slides_html.encode("utf-8"))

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
        seed_attr = ' data-telemetry-palette' if row["label"].upper() == "PALETTE" else ""
        telemetry_rows_list.append(
            f'              <div class="telemetry-row">'
            f'<span class="telemetry-label">{beacon}{html.escape(row["label"])}</span>'
            f'<span class="telemetry-val"{seed_attr}>{html.escape(row["value"])}</span></div>'
        )
    telemetry_rows_list.append(
        f'              <div class="telemetry-row">'
        f'<span class="telemetry-label">ARCHIVE</span>'
        f'<span class="telemetry-val">{len(posts)} SPECIMENS</span></div>'
    )
    telemetry_rows = "\n".join(telemetry_rows_list)

    # M3 Filter Chips + post rows
    types = sorted({p["type"] for p in posts})
    if len(types) >= 1:
        btns = [
            '<button type="button" class="filter-btn is-active" data-filter="all">'
            '<span class="chip-check" aria-hidden="true">✓</span><span>ALL</span></button>'
        ]
        for t in types:
            btns.append(
                f'<button type="button" class="filter-btn" data-filter="{html.escape(t, quote=True)}">'
                f'<span class="chip-check" aria-hidden="true">✓</span><span>{html.escape(t)}</span></button>'
            )
        filter_bar = f'<div class="filter-bar" role="group" aria-label="按分类筛选">{"".join(btns)}</div>'
    else:
        filter_bar = (
            '<div class="filter-bar" role="group" aria-label="归档排序">'
            '<span class="m3-assist-chip">✿ SORTED BY DATE</span>'
            '</div>'
        )

    if not posts:
        post_rows = (
            '          <li class="is-empty">\n'
            '            <span class="d">✿</span>\n'
            '            <span class="t">繁花归档尚待采撷。将 Markdown 笔记放入 <code>content/posts/</code> 并推送即可自动成页。</span>\n'
            '            <span class="k">BLOOM</span>\n'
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
    if unresolved:
        print("Warning: unresolved markdown links: " + "; ".join(sorted(set(unresolved))), file=sys.stderr)
    print(f"Built dist/ successfully ({len(posts)} posts, {len(attachments)} attachments, asset hash {asset_v})")


if __name__ == "__main__":
    build()
