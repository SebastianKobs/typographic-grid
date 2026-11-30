"""The vertical metrics of a font, and the ascent-override and descent-override that fit it to the grid.

The grid centres the capitals of each line box that it doesn't trim (table cells): it needs the font's ascent less
its descent to equal its cap height, as Inter has. This prints the font's metrics, as fractions of its size, and the
overrides that keep the sum of ascent and descent and make their difference the cap height (README, Fonts).

    pip install fonttools brotli
    python3 font-metrics.py path/to/font.woff2 [more fonts ...]
"""
import sys

from fontTools.ttLib import TTFont


def metrics(path):
    font = TTFont(path)
    size = font["head"].unitsPerEm
    os2 = font["OS/2"]
    # browsers take the typographic metrics when USE_TYPO_METRICS (bit 7) is set, else those of hhea
    if os2.fsSelection & (1 << 7):
        ascent, descent = os2.sTypoAscender, -os2.sTypoDescender
    else:
        ascent, descent = font["hhea"].ascent, -font["hhea"].descent
    return ascent / size, descent / size, os2.sCapHeight / size


def main(paths):
    for path in paths:
        ascent, descent, cap = metrics(path)
        total = ascent + descent
        print(path)
        print(f"  ascent {ascent:.3f}  descent {descent:.3f}  ascent - descent {ascent - descent:.3f}  cap height {cap:.3f}")
        if abs((ascent - descent) - cap) < 0.002:
            print("  fits the grid as it is: no overrides needed")
            continue
        print(f"  ascent-override: {100 * (total + cap) / 2:.1f}%; descent-override: {100 * (total - cap) / 2:.1f}%; line-gap-override: 0%;")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
