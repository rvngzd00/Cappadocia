"""Regenerate checked-in WOFF2 subsets after npm ci. Requires fonttools and brotli."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from shutil import copyfile
out = Path("public/fonts")
out.mkdir(parents=True, exist_ok=True)
latin = 'ĀāČčĒēĢģĪīĶķĻļŅņŠšŪūŽžĞğİŞş'
for family, style in [('sans','normal'), ('cormorant-garamond','normal'), ('cormorant-garamond','italic')]:
    file_family = 'noto-sans' if family=='sans' else family
    package = Path('node_modules/@fontsource-variable/' + file_family)
    family = family.split('-')[0]
    copyfile(package / 'LICENSE', out / (family + '-OFL.txt'))
    coverage = set()
    for part in ['latin', 'latin-ext', 'cyrillic']:
        src = package / 'files' / f'{file_family}-{part}-wght-{style}.woff2'
        dest = out / f'{family}-{part}-{style}.woff2'
        if part == 'latin-ext':
            subset.main([str(src), '--text=' + latin, '--flavor=woff2', '--output-file=' + str(dest)])
        elif part == 'latin':
            # Keep full Latin-1 for visitor names, plus Turkish and UI punctuation.
            subset.main([str(src), '--unicodes=U+0020-007E,U+00A0-00FF,U+0131,U+2000-206F,U+20AC,U+2191,U+2193,U+2212', '--flavor=woff2', '--output-file=' + str(dest)])
        else:
            copyfile(src, dest)
        coverage.update(TTFont(dest).getBestCmap())
    missing = set(map(ord, latin+'ıÇçÖöÜüЁё')) | set(range(1040,1104))
    assert not missing - coverage, missing - coverage
    print(f'{family} {style} covers Latvian, Turkish and Russian')
