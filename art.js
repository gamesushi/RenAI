// 侦探的现场草图。所有图形均为本地矢量路径。
function drawing(area) {
  let seed = 123 + area
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  let forest = '',
    water = '',
    hills = '',
    lines = ''
  for (let i = 0; i < 96; i++) {
    let x = rand() * 700,
      y = rand() * 510
    if (area === 0 && x > 61 && x < 642 && y > 118) continue
    if (area === 1 && Math.abs(x - 330) < 65) continue
    if (area === 2 && y > 190 && y < 300) continue
    forest +=
      '<use href="#pine" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      (0.42 + rand() * 0.78) +
      ')" opacity="' +
      (0.32 + rand() * 0.55) +
      '"/>'
  }
  for (let i = 0; i < 145; i++) {
    let x = rand() * 710,
      y = rand() * 510
    water +=
      '<path d="M' +
      x +
      ' ' +
      y +
      'q6 -3 12 0t12 0h' +
      rand() * 36 +
      '" stroke-width=".9" opacity=".36"/>'
  }
  for (let i = 0; i < 5; i++) {
    let x = 135 + i * 100,
      y = 100 - rand() * 33
    hills +=
      '<use href="#hill" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      (0.6 + rand() * 0.45) +
      ')" />'
  }
  const block = (x, y, w, h) =>
    '<g transform="translate(' +
    x +
    ' ' +
    y +
    ')"><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="#a58c60" opacity=".36" transform="translate(4 5)"/><rect width="' +
    w +
    '" height="' +
    h +
    '" fill="url(#roof)" stroke-width="1.6"/><path d="M0 0l16 ' +
    h / 2 +
    'L0 ' +
    h +
    'M' +
    w +
    ' 0l-16 ' +
    h / 2 +
    'L' +
    w +
    ' ' +
    h +
    'M12 ' +
    h / 2 +
    'h' +
    (w - 24) +
    '" stroke-width="3"/></g>'
  if (area === 0) {
    lines =
      '<path fill="#e8dfc5" d="M80 130H630V390H543V468H158V390H80Z"/><path d="M90 140H624V382H531V459H168V382H90Z" stroke-width="2"/><path d="M105 175H216V366H105ZM542 177H610V364H542ZM232 178H524V364H232Z" stroke-dasharray="4 4"/><path stroke-width="15" stroke="#baaa84" opacity=".42" d="M371 96V439M159 301H598M184 396H519"/>'
    ;[
      [101, 169, 107, 74],
      [101, 254, 107, 66],
      [101, 331, 107, 43],
      [538, 162, 75, 83],
      [538, 259, 75, 69],
      [538, 333, 75, 53],
      [259, 168, 239, 57],
      [264, 237, 125, 57],
      [412, 238, 111, 57],
      [275, 310, 115, 59],
      [417, 312, 106, 53],
      [180, 399, 120, 45],
      [399, 399, 116, 45],
      [304, 119, 135, 23],
    ].forEach((b) => (lines += block(...b)))
    lines +=
      '<text x="358" y="203" stroke="none" fill="#645a45" font-size="16" letter-spacing="9">课堂</text>'
  } else if (area === 1) {
    lines =
      '<path d="M358 530 Q230 472 221 360 T267 166 Q425 14 548 141 M250 197Q359 250 395 260T492 398" fill="none" stroke="#eee2bd" stroke-width="14"/><path d="M358 530 Q230 472 221 360 T267 166 Q425 14 548 141 M250 197Q359 250 395 260T492 398" stroke-width="2" stroke-dasharray="7 6"/>' +
      block(305, 209, 125, 75) +
      block(396, 338, 135, 79) +
      '<use href="#hill" transform="translate(133 200) scale(1.45)"/>'
  } else
    lines =
      block(160, 75, 190, 74) +
      block(447, 157, 132, 73) +
      block(147, 335, 150, 82) +
      '<path stroke-width="2" stroke-dasharray="6 6" d="M214 370L198 260L260 103L515 172L491 242L515 460"/>'
  const coast =
    area === 0
      ? 'M-10 30Q120 153 252 90T459 91T725 17L725 -20H-10Z'
      : area === 1
        ? 'M-10 302Q20 240 127 293T125 437T276 526H-10Z'
        : 'M-10 191Q109 265 222 221T418 233T733 230V342Q577 288 404 315T211 281T-10 304Z'
  return `<svg viewBox="0 0 700 510" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#4e6254">
 <defs>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="3" stitchTiles="stitch"/></filter>
 <radialGradient id="page"><stop stop-color="#f0e6ca"/><stop offset="1" stop-color="#cdbd96"/></radialGradient>
 <pattern id="roof" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" stroke="none" fill="#d4bb92"/><path d="M1 0v5" stroke="#746346" opacity=".6"/></pattern>
 <g id="pine" stroke-width="1.4"><path d="M0 2V-43m0 1Q-2 -29 -9 -28l6 -1 -10 12 7 -2 -10 12 7 -2 -9 8 18 -4 18 4 -10 -9 7 3 -10 -13 7 3 -9 -12 6 1Z" fill="#77886b"/><path d="M0 -33V2M-12 -5l12 -9 13 9M-9 -15l9 -8 8 8M-4 -26l4 -5 5 6"/></g>
 <g id="hill"><path d="M-100 14Q-41 4 -20 -29L-9 -27L0 -45L26 -21L37 -24Q56 1 102 12" fill="#b2b393"/><path d="M-61 5l42 -25 -12 14L-4 -35L-13 -11L2 -26L9 -17L4 -36L23 -14L34 -17L57 4M-26 1l31 -14 -9 12" opacity=".74"/></g>
 <clipPath id="lake"><path d="${coast}"/></clipPath>
 </defs>
 <rect width="700" height="510" fill="url(#page)"/>
 <circle cx="479" cy="69" r="42" fill="#f9edc7" stroke="none"/>
 ${hills}${forest}
 <path d="${coast}" fill="#8aa79c" stroke-width="2"/><g clip-path="url(#lake)">${water}</g>
 ${lines}
 <g transform="translate(631 63)" stroke="#484535"><circle r="21" fill="#ddceab"/><path d="M-20 0H20M0 -24V24M-5 8L0 -22L6 8L0 3Z" fill="#414b42"/><text x="-7" y="-27" font-size="14">北</text></g>
 <rect width="700" height="510" style="mix-blend-mode:multiply" opacity=".32" filter="url(#grain)"/>
 </svg>`
}
