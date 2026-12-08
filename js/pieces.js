/* Chess4kids artwork: original cartoon chess pieces, mascots and decorations, drawn as inline SVG. */
(function (root) {
  'use strict';

  var COLORS = {
    kids: {
      w: { fill: '#FFF8EE', stroke: '#6B4E3D', cheek: '#FFB3C7', mane: '#F48FB1', pupil: '#3B2A20', crown: '#FFD54A', crownStroke: '#C99700' },
      b: { fill: '#7E5BD0', stroke: '#3A2470', cheek: '#FF9EC4', mane: '#4DD0E1', pupil: '#1E1240', crown: '#FFD54A', crownStroke: '#C99700' }
    },
    teens: {
      w: { fill: 'url(#tgw)', stroke: '#1C2333', cheek: 'none', mane: '#AAB6C8', pupil: '#1C2333', crown: 'url(#tgw)', crownStroke: '#1C2333' },
      b: { fill: 'url(#tgb)', stroke: '#05070C', cheek: 'none', mane: '#5A6578', pupil: '#E5E7EB', crown: 'url(#tgb)', crownStroke: '#05070C' }
    }
  };

  var DEFS = '<defs>' +
    '<linearGradient id="tgw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9D3E0"/></linearGradient>' +
    '<linearGradient id="tgb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55607A"/><stop offset="1" stop-color="#0E1320"/></linearGradient>' +
    '</defs>';

  function face(cx, cy, s, c, dark) {
    var eyeW = dark ? '#FFFFFF' : '#FFFFFF';
    var dx = 6.5 * s, r = 4.6 * s, pr = 2.6 * s;
    return '<g class="face">' +
      '<g class="eyes">' +
      '<ellipse cx="' + (cx - dx) + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 1.15) + '" fill="' + eyeW + '" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
      '<ellipse cx="' + (cx + dx) + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 1.15) + '" fill="' + eyeW + '" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
      '<circle class="pupil" cx="' + (cx - dx + 0.6 * s) + '" cy="' + (cy + 0.8 * s) + '" r="' + pr + '" fill="' + c.pupil + '"/>' +
      '<circle class="pupil" cx="' + (cx + dx + 0.6 * s) + '" cy="' + (cy + 0.8 * s) + '" r="' + pr + '" fill="' + c.pupil + '"/>' +
      '<circle cx="' + (cx - dx + 1.6 * s) + '" cy="' + (cy - 0.6 * s) + '" r="' + (0.9 * s) + '" fill="#fff"/>' +
      '<circle cx="' + (cx + dx + 1.6 * s) + '" cy="' + (cy - 0.6 * s) + '" r="' + (0.9 * s) + '" fill="#fff"/>' +
      '</g>' +
      '<ellipse cx="' + (cx - dx - 3 * s) + '" cy="' + (cy + 7 * s) + '" rx="' + (3 * s) + '" ry="' + (1.8 * s) + '" fill="' + c.cheek + '" opacity=".8"/>' +
      '<ellipse cx="' + (cx + dx + 3 * s) + '" cy="' + (cy + 7 * s) + '" rx="' + (3 * s) + '" ry="' + (1.8 * s) + '" fill="' + c.cheek + '" opacity=".8"/>' +
      '<path d="M' + (cx - 4 * s) + ' ' + (cy + 7 * s) + ' Q' + cx + ' ' + (cy + 11.5 * s) + ' ' + (cx + 4 * s) + ' ' + (cy + 7 * s) + '" fill="none" stroke="' + c.stroke + '" stroke-width="' + (1.8 * s) + '" stroke-linecap="round"/>' +
      '</g>';
  }

  function shape(d, c, extra) {
    return '<path d="' + d + '" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3" stroke-linejoin="round" ' + (extra || '') + '/>';
  }

  var PEDESTAL = 'M20 92 Q20 81 32 79 H68 Q80 81 80 92 Z';

  function draw(type, color, style) {
    var c = COLORS[style][color], kids = style === 'kids', dark = color === 'b', out = '';
    var faceOn = kids;
    switch (type) {
      case 'p':
        out += shape('M33 81 Q35 63 43 57 H57 Q65 63 67 81 Z', c);
        out += '<ellipse cx="50" cy="57" rx="14" ry="4.5" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        out += '<circle cx="50" cy="39" r="17" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        if (faceOn) out += face(50, 38, 0.95, c, dark);
        break;
      case 'r':
        out += shape('M30 81 L34 41 H66 L70 81 Z', c);
        out += shape('M26 43 V17 H37 V25 H45 V17 H55 V25 H63 V17 H74 V43 Z', c);
        if (faceOn) out += face(50, 56, 1.05, c, dark);
        else out += '<path d="M36 52 H64 M35 66 H65" stroke="' + c.stroke + '" stroke-width="2.5" opacity=".5"/>';
        break;
      case 'n':
        out += shape('M71 81 H31 Q29 70 37 62 L43 56 Q33 58 25 54 Q14 49 19 41 Q24 33 36 29 L41 15 L49 25 Q57 19 65 23 Q81 33 79 56 Q77 70 71 81 Z', c);
        out += '<path d="M64 23 Q80 32 78.5 55 Q77.5 69 71 81" fill="none" stroke="' + c.mane + '" stroke-width="7" stroke-linecap="round" opacity=".9"/>';
        out += '<path d="M60 22 Q67 18 72 26 M68 33 Q76 32 78 40 M70 47 Q78 47 79 55" fill="none" stroke="' + c.stroke + '" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
        out += '<circle cx="24.5" cy="45" r="2.2" fill="' + c.stroke + '"/>';
        if (faceOn) {
          out += '<g class="face"><g class="eyes"><ellipse cx="43" cy="36" rx="5.2" ry="6" fill="#fff" stroke="' + c.stroke + '" stroke-width="1.4"/>' +
            '<circle class="pupil" cx="42" cy="37" r="3" fill="' + c.pupil + '"/><circle cx="43.4" cy="35" r="1" fill="#fff"/></g>' +
            '<ellipse cx="34" cy="47" rx="3.4" ry="2" fill="' + c.cheek + '" opacity=".8"/>' +
            '<path d="M22 51 Q27 55 32 52" fill="none" stroke="' + c.stroke + '" stroke-width="1.8" stroke-linecap="round"/></g>';
        } else {
          out += '<circle cx="43" cy="36" r="3" fill="' + c.stroke + '"/>';
        }
        break;
      case 'b':
        out += shape('M33 81 Q35 65 43 59 H57 Q65 65 67 81 Z', c);
        out += '<ellipse cx="50" cy="59" rx="15" ry="4.5" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        out += shape('M50 13 Q71 32 65 47 Q59 58 50 58 Q41 58 35 47 Q29 32 50 13 Z', c);
        out += '<circle cx="50" cy="11" r="5" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        out += '<path d="M58 24 L50 35" stroke="' + c.stroke + '" stroke-width="3" stroke-linecap="round"/>';
        if (faceOn) out += face(50, 43, 0.82, c, dark);
        break;
      case 'q':
        out += shape('M29 81 Q33 66 42 62 H58 Q67 66 71 81 Z', c);
        out += '<circle cx="50" cy="50" r="15" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        out += '<path d="M34 38 L29 16 L41 28 L50 11 L59 28 L71 16 L66 38 Z" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="3" stroke-linejoin="round"/>';
        out += '<circle cx="29" cy="15" r="4" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="2"/>';
        out += '<circle cx="50" cy="10" r="4" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="2"/>';
        out += '<circle cx="71" cy="15" r="4" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="2"/>';
        if (kids) out += '<circle cx="50" cy="31" r="3" fill="#FF6FA8"/>';
        if (faceOn) out += face(50, 49, 0.85, c, dark);
        break;
      case 'k':
        out += shape('M29 81 Q33 67 42 63 H58 Q67 67 71 81 Z', c);
        out += '<circle cx="50" cy="51" r="15" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="3"/>';
        out += '<path d="M35 40 V21 L43 30 L50 19 L57 30 L65 21 V40 Z" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="3" stroke-linejoin="round"/>';
        out += '<path d="M47 3 H53 V8 H58 V14 H53 V20 H47 V14 H42 V8 H47 Z" fill="' + c.crown + '" stroke="' + c.crownStroke + '" stroke-width="2.4" stroke-linejoin="round"/>';
        if (kids) out += '<circle cx="50" cy="33" r="3" fill="#4FC3F7"/>';
        if (faceOn) out += face(50, 50, 0.85, c, dark);
        break;
    }
    out = shape(PEDESTAL, c) + out;
    return '<svg class="piece-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + (style === 'teens' ? DEFS : '') + out + '</svg>';
  }

  var cache = {};
  /** SVG markup for a FEN piece letter, e.g. 'N' or 'q'. style: 'kids' | 'teens' */
  function pieceSVG(p, style) {
    style = style || 'kids';
    var key = p + style;
    if (!cache[key]) cache[key] = draw(p.toLowerCase(), p < 'a' ? 'w' : 'b', style);
    return cache[key];
  }

  /** Professor Hoot — the kids' owl tutor. */
  function owlSVG() {
    return '<svg class="mascot-svg owl" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M30 30 L24 6 L46 22 Z M90 30 L96 6 L74 22 Z" fill="#8D6E63" stroke="#4E342E" stroke-width="3" stroke-linejoin="round"/>' +
      '<g class="wing-l"><path d="M22 70 Q6 86 16 108 Q30 100 34 82 Z" fill="#795548" stroke="#4E342E" stroke-width="3"/></g>' +
      '<g class="wing-r"><path d="M98 70 Q114 86 104 108 Q90 100 86 82 Z" fill="#795548" stroke="#4E342E" stroke-width="3"/></g>' +
      '<ellipse cx="60" cy="72" rx="40" ry="46" fill="#A1887F" stroke="#4E342E" stroke-width="3"/>' +
      '<ellipse cx="60" cy="92" rx="25" ry="24" fill="#FFE0B2"/>' +
      '<path d="M48 86 q4 4 8 0 M64 86 q4 4 8 0 M52 98 q4 4 8 0 M60 98 q4 4 8 0" fill="none" stroke="#D7A86E" stroke-width="2"/>' +
      '<g class="eyes"><circle cx="44" cy="58" r="15" fill="#fff" stroke="#4E342E" stroke-width="3"/><circle cx="76" cy="58" r="15" fill="#fff" stroke="#4E342E" stroke-width="3"/>' +
      '<circle class="pupil" cx="46" cy="60" r="7" fill="#3E2723"/><circle class="pupil" cx="74" cy="60" r="7" fill="#3E2723"/>' +
      '<circle cx="48" cy="57" r="2.5" fill="#fff"/><circle cx="76" cy="57" r="2.5" fill="#fff"/></g>' +
      '<path d="M54 70 L66 70 L60 80 Z" fill="#FFA726" stroke="#E65100" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="30" cy="74" rx="5" ry="3" fill="#FF8A80" opacity=".7"/><ellipse cx="90" cy="74" rx="5" ry="3" fill="#FF8A80" opacity=".7"/>' +
      '<path d="M46 117 l-4 8 M52 117 l0 9 M58 117 l4 8 M64 117 l-4 8 M70 117 l0 9 M76 117 l4 8" stroke="#FB8C00" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 26 L60 14 L90 26 L60 38 Z" fill="#37474F" stroke="#263238" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="46" y="28" width="28" height="8" rx="2" fill="#37474F"/>' +
      '<path d="M88 26 Q92 34 90 42" fill="none" stroke="#FFD54A" stroke-width="2.5"/><circle cx="90" cy="44" r="3.5" fill="#FFD54A"/>' +
      '</svg>';
  }

  /** Coach Byte — the teens' robot coach. */
  function robotSVG() {
    return '<svg class="mascot-svg robot" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">' +
      '<line x1="60" y1="8" x2="60" y2="24" stroke="#94A3B8" stroke-width="4"/><circle class="antenna" cx="60" cy="8" r="6" fill="#22D3EE"/>' +
      '<rect x="18" y="24" width="84" height="62" rx="18" fill="#1E293B" stroke="#22D3EE" stroke-width="3"/>' +
      '<rect x="28" y="34" width="64" height="40" rx="10" fill="#0B1220"/>' +
      '<g class="eyes"><rect x="38" y="44" width="14" height="14" rx="4" fill="#22D3EE"/><rect x="68" y="44" width="14" height="14" rx="4" fill="#22D3EE"/></g>' +
      '<path d="M50 66 Q60 72 70 66" fill="none" stroke="#A78BFA" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="8" y="46" width="10" height="20" rx="4" fill="#334155"/><rect x="102" y="46" width="10" height="20" rx="4" fill="#334155"/>' +
      '<rect x="32" y="90" width="56" height="34" rx="10" fill="#1E293B" stroke="#A78BFA" stroke-width="3"/>' +
      '<circle cx="48" cy="107" r="5" fill="#F472B6"/><circle cx="60" cy="107" r="5" fill="#FACC15"/><circle cx="72" cy="107" r="5" fill="#34D399"/>' +
      '</svg>';
  }

  function starSVG() {
    return '<svg class="star-svg" viewBox="0 0 100 100"><path d="M50 6 L62 36 L95 38 L69 58 L78 91 L50 72 L22 91 L31 58 L5 38 L38 36 Z" fill="#FFD54A" stroke="#F59E0B" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="41" cy="50" r="4" fill="#5D4037"/><circle cx="59" cy="50" r="4" fill="#5D4037"/><path d="M42 61 Q50 67 58 61" fill="none" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/></svg>';
  }

  function rockSVG() {
    return '<svg class="rock-svg" viewBox="0 0 100 100"><path d="M14 80 Q8 56 26 42 Q34 22 56 26 Q80 26 86 50 Q96 72 82 82 Z" fill="#9E9E9E" stroke="#616161" stroke-width="4"/><path d="M30 50 Q38 44 46 48 M58 40 Q66 38 70 46" fill="none" stroke="#757575" stroke-width="3"/></svg>';
  }

  root.Art = { pieceSVG: pieceSVG, owlSVG: owlSVG, robotSVG: robotSVG, starSVG: starSVG, rockSVG: rockSVG };
})(window);
