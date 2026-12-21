#!/usr/bin/env python3
"""Make the fonts of the work-English PDFs (scripts/work-pdf/fonts/*.woff2). Run only when the fonts change.

WHY: Chromium's PDF writer stores the two letters of a ligature («لا», «في») as one unit, and text extractors
(pdftotext, search in a PDF reader) then give them back reversed: «الأقسام» is extracted as «األقسام». So:
  - every optional ligature is removed (the letters join normally);
  - lam + alef, which must look joined, is drawn by the SAME ligature shape placed on the lam, followed by an
    empty zero-width glyph on the alef: one glyph per letter, so the text comes out right;
  - the presentation-form code points (U+FB50-FEFF) leave the cmap, so copied text is ordinary Arabic.
The sources are the site's own OFL fonts (Readex Pro, Kufam) from public/fonts; the changed copies are renamed.

    python3 -m venv /tmp/v && /tmp/v/bin/pip install fonttools brotli && /tmp/v/bin/python scripts/work-pdf/fonts.py
"""
import unicodedata
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph
from fontTools.otlLib.builder import ChainContextSubstBuilder, ChainContextualRule, SingleSubstBuilder
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / "public" / "fonts", Path(__file__).parent / "fonts"
ALEFS = set("\u0627\u0622\u0623\u0625\u0671")


def letters_of(glyph, cmap_rev):
    """The plain Arabic letters a (shaped) glyph stands for."""
    name = glyph.split(".")[0]
    cp = cmap_rev.get(glyph)
    if cp is None and name.startswith("uni") and len(name) >= 7:
        cp = int(name[3:7], 16)
    if cp is None:
        return ""
    return "".join(c for c in unicodedata.normalize("NFKD", chr(cp)) if unicodedata.category(c) == "Lo")


def lam_alef_form(glyph, cmap_rev, kind):
    letters = letters_of(glyph, cmap_rev)
    if kind == "lam":
        return letters == "\u0644" or glyph.startswith(("uni0644", "uni06B5"))
    return (letters[:1] in ALEFS) or glyph.startswith(("uni0627", "uni0622", "uni0623", "uni0625", "uni0671"))


def patch(src, out, family, weight=None):
    font = TTFont(SRC / src)
    if "fvar" in font:
        font = instancer.instantiateVariableFont(font, {"wght": weight})
    cmap_rev = {}
    for cp, g in sorted(font.getBestCmap().items(), reverse=True):
        cmap_rev[g] = cp
    gsub = font["GSUB"].table
    lookups = gsub.LookupList.Lookup

    order = font.getGlyphOrder()
    empty = "fl.empty"
    font.setGlyphOrder(order + [empty])
    font["glyf"].glyphOrder = font.getGlyphOrder()
    font["glyf"].glyphs[empty] = Glyph()
    font["hmtx"].metrics[empty] = (0, 0)
    if "GDEF" in font and font["GDEF"].table.GlyphClassDef:
        font["GDEF"].table.GlyphClassDef.classDefs[empty] = 1
    font.getReverseGlyphMap(rebuild=True)

    made = 0
    for index, lookup in enumerate(list(lookups)):
        kind, subtables = lookup.LookupType, lookup.SubTable
        if kind == 7:
            kind, subtables = subtables[0].ExtensionLookupType, [s.ExtSubTable for s in subtables]
        if kind != 4:
            continue
        pairs, marks_only = [], True
        for sub in subtables:
            for first, ligs in sub.ligatures.items():
                for lig in ligs:
                    comps = [first] + lig.Component
                    classes = font["GDEF"].table.GlyphClassDef.classDefs
                    if all(classes.get(c) == 3 for c in comps):
                        continue  # a ligature of vowel marks (shadda + fatha): harmless, kept
                    marks_only = False
                    if len(comps) == 2 and lam_alef_form(first, cmap_rev, "lam") and lam_alef_form(comps[1], cmap_rev, "alef"):
                        pairs.append((first, comps[1], lig.LigGlyph))
        if marks_only:
            continue
        chain = ChainContextSubstBuilder(font, None)
        chain.lookupflag = lookup.LookupFlag
        hide = SingleSubstBuilder(font, None)
        by_alef = {}
        for lam, alef, joined in pairs:
            by_alef.setdefault(alef, {})[lam] = joined
            hide.mapping[alef] = empty
        swaps = {}
        for alef, mapping in by_alef.items():
            swaps[alef] = SingleSubstBuilder(font, None)
            swaps[alef].mapping.update(mapping)
        extra = list(swaps.values()) + ([hide] if pairs else [])
        for builder in extra:
            builder.lookup_index = len(lookups)
            lookups.append(builder.build())
        for alef, mapping in by_alef.items():
            chain.rules.append(ChainContextualRule([], [sorted(mapping), [alef]], [], [[swaps[alef]], [hide]]))
        if chain.rules:
            lookups[index] = chain.build()
        else:  # nothing required here: the ligatures just go
            for sub in subtables:
                sub.ligatures = {}
        made += len(pairs)
    gsub.LookupList.LookupCount = len(lookups)

    for table in font["cmap"].tables:
        if hasattr(table, "cmap"):
            table.cmap = {cp: g for cp, g in table.cmap.items() if not (0xFB50 <= cp <= 0xFDFF or 0xFE70 <= cp <= 0xFEFC)}

    style = {400: "Regular", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}[weight]
    for record in font["name"].names:
        if record.nameID in (1, 16):
            record.string = family
        elif record.nameID in (3, 4):
            record.string = f"{family} {style}"
        elif record.nameID == 6:
            record.string = f"{family.replace(' ', '')}-{style}"
    font.flavor = "woff2"
    font.save(OUT / out)
    print(f"{out}: {made} lam-alef forms, {(OUT / out).stat().st_size // 1024} KB")


def latin(src, out, family, weight):
    """The Latin half: only instanced to one weight (a variable font is embedded badly in a PDF)."""
    font = TTFont(SRC / src)
    if "fvar" in font:
        font = instancer.instantiateVariableFont(font, {"wght": weight})
    font.flavor = "woff2"
    font.save(OUT / out)
    print(f"{out}: {(OUT / out).stat().st_size // 1024} KB")


OUT.mkdir(exist_ok=True)
for w in (400, 600, 700):
    patch("readex-pro-v27-arabic.woff2", f"text-{w}.woff2", "Fluentia PDF Text", w)
    latin("readex-pro-v27-latin.woff2", f"text-{w}-latin.woff2", "Fluentia PDF Text", w)
patch("kufam-800-arabic.woff2", "display-800.woff2", "Fluentia PDF Display", 800)
latin("kufam-800-latin.woff2", "display-800-latin.woff2", "Fluentia PDF Display", 800)
