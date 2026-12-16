// Canvas painters for Twin Harbors. Every scene is drawn from code alone —
// no images, fonts or network assets — twice per frame: once as the
// original and once as its twin, where `twin` flips exactly the details
// listed in scenes.js. Decorative scatter uses a seeded generator so both
// panels (and every replay) agree pixel for pixel.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, top, bottom, horizon) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, horizon);
}

function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function roundBox(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function stroke(ctx, points, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, colour) {
  blob(ctx, x, y, 42 * scale, 17 * scale, colour);
  blob(ctx, x - 30 * scale, y + 5 * scale, 28 * scale, 13 * scale, colour);
  blob(ctx, x + 32 * scale, y + 5 * scale, 30 * scale, 14 * scale, colour);
  blob(ctx, x + 2 * scale, y - 12 * scale, 26 * scale, 15 * scale, colour);
}

function gull(ctx, x, y, size, colour) {
  stroke(ctx, [[x - size, y], [x - size * 0.35, y - size * 0.55], [x, y]], colour, 3);
  stroke(ctx, [[x, y], [x + size * 0.35, y - size * 0.55], [x + size, y]], colour, 3);
}

function sparkle(ctx, x, y, r, colour) {
  poly(ctx, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y],
             [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28],
             [x - r, y], [x - r * 0.28, y - r * 0.28]], colour);
}

// ---------------------------------------------------------------- harbor

function paintHarbor(ctx, twin) {
  sky(ctx, "#7fb2d9", "#f7d9a8", 300);
  disc(ctx, 528, 88, 52, "rgba(255,214,120,0.35)");
  disc(ctx, 528, 88, 34, "#ffd76e");
  cloud(ctx, 196, 66, 1, "rgba(255,250,240,0.92)");
  cloud(ctx, 372, 44, 0.75, "rgba(255,250,240,0.85)");
  cloud(ctx, 596, 150, 0.6, "rgba(255,250,240,0.8)");

  // distant headland and sea
  poly(ctx, [[0, 300], [0, 262], [120, 240], [250, 268], [360, 300]], "#5d8296");
  poly(ctx, [[640, 300], [640, 252], [540, 238], [450, 272], [400, 300]], "#6d92a6");
  const sea = ctx.createLinearGradient(0, 292, 0, 480);
  sea.addColorStop(0, "#3e8fa8");
  sea.addColorStop(1, "#1f5f7a");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 292, 640, 188);
  const rnd = seeded(7101);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 620 + 8, y = 306 + rnd() * 160, w = 12 + rnd() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  // sun path on the water
  ctx.fillStyle = "rgba(255,215,110,0.28)";
  for (let i = 0; i < 9; i++) {
    const y = 304 + i * 19, w = 26 + i * 9;
    ctx.fillRect(528 - w / 2 + (i % 2 ? 7 : -7), y, w, 5);
  }

  // lighthouse on its rock
  poly(ctx, [[34, 348], [52, 306], [132, 306], [154, 348]], "#4a5a63");
  poly(ctx, [[58, 348], [70, 310], [116, 310], [128, 348]], "#5d707a");
  const bands = ["#f4efe2", "#d84f3d", "#f4efe2", "#d84f3d", "#f4efe2", "#d84f3d"];
  for (let i = 0; i < bands.length; i++) {
    const y0 = 160 + i * 25, y1 = y0 + 25;
    const inset0 = 16 - i * 1.6, inset1 = 16 - (i + 1) * 1.6;
    let colour = bands[i];
    if (twin && i === 2) colour = "#2e8f86"; // the stripe that changed
    poly(ctx, [[92 - 26 + inset0, y0], [92 + 26 - inset0, y0],
               [92 + 26 - inset1, y1], [92 - 26 + inset1, y1]], colour);
  }
  box(ctx, 64, 152, 56, 10, "#37474f");
  box(ctx, 70, 118, 44, 36, "#37474f");
  disc(ctx, 92, 136, 14, twin ? "#5a6a72" : "#ffe9a3"); // lamp lit or dark
  if (!twin) disc(ctx, 92, 136, 26, "rgba(255,233,163,0.30)");
  poly(ctx, [[62, 120], [92, 92], [122, 120]], "#b23a2c");
  box(ctx, 84, 262, 16, 34, "#37474f");

  // the big sailboat
  stroke(ctx, [[332, 176], [332, 338]], "#5d4037", 5);
  poly(ctx, [[338, 186], [338, 326], [404, 326]], "#fdf8ec");
  if (!twin) poly(ctx, [[338, 238], [338, 268], [376, 268], [362, 238]], "#e2725b");
  poly(ctx, [[326, 200], [326, 326], [272, 326]], "#f3e5c8");
  poly(ctx, [[262, 332], [414, 332], [388, 366], [288, 366]], "#8a4b32");
  box(ctx, 262, 326, 152, 9, "#a85f3f");
  disc(ctx, 312, 348, 7, "#f4ecd8"); disc(ctx, 344, 348, 7, "#f4ecd8"); disc(ctx, 376, 348, 7, "#f4ecd8");

  // the little boat, flag and all
  stroke(ctx, [[456, 196], [456, 346]], "#5d4037", 4);
  if (!twin) poly(ctx, [[456, 188], [486, 198], [456, 210]], "#d84f3d");
  poly(ctx, [[462, 216], [462, 340], [508, 340]], "#fdf8ec");
  poly(ctx, [[450, 228], [450, 340], [414, 340]], "#cfe3ea");
  poly(ctx, [[406, 346], [516, 346], [496, 374], [426, 374]], "#2e6f79");
  box(ctx, 406, 340, 110, 8, "#3b8a96");

  // buoy and jumping fish
  blob(ctx, 208, 420, 30, 8, "rgba(255,255,255,0.35)");
  poly(ctx, [[188, 420], [196, 388], [220, 388], [228, 420]], twin ? "#f2c531" : "#d84f3d");
  box(ctx, 194, 400, 28, 8, "#f4efe2");
  disc(ctx, 208, 382, 7, "#37474f");
  if (!twin) {
    ctx.save();
    ctx.translate(148, 356);
    ctx.rotate(-0.5);
    blob(ctx, 0, 0, 26, 11, "#9fc6d8");
    poly(ctx, [[22, 0], [40, -13], [40, 13]], "#7fb2c9");
    disc(ctx, -15, -3, 3.5, "#17384c");
    ctx.restore();
    stroke(ctx, [[118, 384], [134, 372], [150, 384]], "rgba(255,255,255,0.7)", 3);
    stroke(ctx, [[140, 392], [156, 380], [172, 392]], "rgba(255,255,255,0.5)", 3);
  }

  // dock with crates, bottom right
  box(ctx, 470, 414, 170, 14, "#7a5230");
  for (let i = 0; i < 5; i++) box(ctx, 478 + i * 34, 414, 4, 66, "#5d3d22");
  box(ctx, 470, 428, 170, 52, "#6b472a");
  const crate = (x, y) => {
    box(ctx, x, y, 46, 42, "#b07a45");
    ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, 42, 38);
    stroke(ctx, [[x + 3, y + 3], [x + 43, y + 39]], "#7a5230", 3);
    stroke(ctx, [[x + 43, y + 3], [x + 3, y + 39]], "#7a5230", 3);
  };
  crate(500, 372); crate(552, 372);
  if (!twin) crate(526, 330);
  blob(ctx, 492, 404, 16, 20, "#8a4b32");
  box(ctx, 478, 392, 28, 6, "#5d3d22"); box(ctx, 478, 408, 28, 6, "#5d3d22");

  // gulls — one extra in the twin
  gull(ctx, 268, 96, 17, "#33566b");
  gull(ctx, 316, 72, 13, "#33566b");
  gull(ctx, 420, 118, 15, "#33566b");
  gull(ctx, 150, 132, 12, "#33566b");
  if (twin) gull(ctx, 472, 74, 16, "#33566b");
}

// ---------------------------------------------------------------- market

function lantern(ctx, x, y, colour) {
  stroke(ctx, [[x, y - 26], [x, y - 14]], "#2b2b3a", 2);
  blob(ctx, x, y, 17, 15, colour);
  blob(ctx, x, y, 9, 15, "rgba(255,255,255,0.20)");
  box(ctx, x - 7, y - 17, 14, 5, "#8a6d2f");
  box(ctx, x - 7, y + 13, 14, 5, "#8a6d2f");
  stroke(ctx, [[x, y + 18], [x, y + 28]], "#c9a227", 3);
}

function paintMarket(ctx, twin) {
  sky(ctx, "#141c3a", "#3a2c55", 480);
  const rnd = seeded(4207);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 640, y = rnd() * 240, r = rnd() * 1.8 + 0.6;
    disc(ctx, x, y, r, "rgba(255,250,220,0.85)");
  }
  if (twin) sparkle(ctx, 88, 58, 15, "#fff3b0"); // the new star
  // moon: crescent in the original, full in the twin
  disc(ctx, 566, 64, 30, "#f7ead0");
  if (!twin) disc(ctx, 582, 54, 26, "#1b2447");
  disc(ctx, 556, 74, 5, "rgba(200,180,140,0.5)");
  disc(ctx, 574, 48, 4, "rgba(200,180,140,0.45)");

  // rooftops behind the stalls
  poly(ctx, [[0, 300], [0, 210], [90, 170], [180, 210], [180, 300]], "#232038");
  poly(ctx, [[180, 300], [180, 226], [300, 190], [420, 226], [420, 300]], "#2a2444");
  poly(ctx, [[420, 300], [420, 204], [530, 164], [640, 204], [640, 300]], "#211d36");
  const win = seeded(991);
  for (let i = 0; i < 20; i++) {
    const x = 16 + win() * 600, y = 198 + win() * 40;
    box(ctx, x, y, 12, 15, win() > 0.35 ? "#ffd98a" : "#3c3660");
  }

  // lantern strings
  const stringRow = (yBase, sag, xs, skip, recolour) => {
    ctx.strokeStyle = "rgba(20,16,34,0.9)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, yBase - 34);
    ctx.quadraticCurveTo(320, yBase + sag, 646, yBase - 34);
    ctx.stroke();
    const colours = ["#e85447", "#f2a541", "#4dd0c4", "#e87fb0", "#f7d154"];
    xs.forEach((x, i) => {
      const t = x / 640;
      const y = (1 - t) * (1 - t) * (yBase - 34) + 2 * (1 - t) * t * (yBase + sag) + t * t * (yBase - 34);
      if (skip === i) return;
      lantern(ctx, x, y + 26, recolour === i ? "#4dd0c4" : colours[i % colours.length]);
    });
  };
  stringRow(96, 44, [58, 158, 262, 372, 482, 582], twin ? 4 : -1, twin ? 1 : -1);
  stringRow(168, 36, [104, 216, 428, 536], -1, -1);

  // hanging sign between the stalls
  stroke(ctx, [[320, 128], [320, 152]], "#17142a", 4);
  roundBox(ctx, 284, 150, 72, 64, 10, "#5d3d22");
  roundBox(ctx, 290, 156, 60, 52, 8, "#7a5230");
  if (twin) {
    disc(ctx, 320, 182, 17, "#f7ead0");
    disc(ctx, 329, 176, 14, "#7a5230");
  } else {
    sparkle(ctx, 320, 182, 19, "#ffd76e");
  }

  // left stall with fruit
  poly(ctx, [[44, 268], [70, 222], [236, 222], [262, 268]], "#c94f42");
  for (let i = 0; i < 6; i++) {
    if (i % 2) poly(ctx, [[62 + i * 32, 258], [78 + i * 32, 222], [94 + i * 32, 222], [94 + i * 32, 258]], "#f4ecd8");
  }
  box(ctx, 58, 268, 10, 162, "#4a3220"); box(ctx, 238, 268, 10, 162, "#4a3220");
  box(ctx, 48, 392, 210, 16, "#6b472a");
  box(ctx, 58, 408, 190, 44, "#54371f");
  const pile = (cx, cy, colour) => {
    const rows = [5, 4, 3];
    rows.forEach((n, row) => {
      for (let i = 0; i < n; i++) {
        disc(ctx, cx + (i - (n - 1) / 2) * 21, cy - row * 17, 11, colour);
        disc(ctx, cx + (i - (n - 1) / 2) * 21 - 3, cy - row * 17 - 4, 3.5, "rgba(255,255,255,0.45)");
      }
    });
  };
  pile(148, 384, twin ? "#8fc94f" : "#f28c28"); // the fruit that changed
  pile(84, 388, "#c94f42");
  pile(216, 388, "#7a4fa3");

  // right stall with jars and cloth
  poly(ctx, [[356, 272], [384, 226], [556, 226], [584, 272]], "#2e8f86");
  for (let i = 0; i < 6; i++) {
    const colour = twin && i === 2 ? "#e85447" : "#f4ecd8";
    if (i % 2 === 0) poly(ctx, [[372 + i * 34, 262], [390 + i * 34, 226], [406 + i * 34, 226], [406 + i * 34, 262]], colour);
  }
  box(ctx, 372, 272, 10, 158, "#4a3220"); box(ctx, 556, 272, 10, 158, "#4a3220");
  box(ctx, 362, 392, 216, 16, "#6b472a");
  box(ctx, 372, 408, 196, 44, "#54371f");
  const jarColours = ["#e87fb0", "#f2a541", "#4dd0c4", "#f7d154", "#e85447", "#9b7ede"];
  jarColours.forEach((c, i) => {
    const x = 392 + i * 32;
    roundBox(ctx, x, 352, 24, 40, 7, c);
    box(ctx, x + 3, 344, 18, 9, "#8a6d2f");
  });
  box(ctx, 396, 300, 60, 34, "#e87fb0");
  box(ctx, 466, 300, 60, 34, "#f2a541");
  box(ctx, 396, 300, 60, 8, "rgba(255,255,255,0.35)");
  box(ctx, 466, 300, 60, 8, "rgba(255,255,255,0.35)");

  // shoppers and ground
  box(ctx, 0, 430, 640, 50, "#241d3d");
  const cobble = seeded(313);
  for (let i = 0; i < 40; i++) blob(ctx, cobble() * 640, 438 + cobble() * 36, 16, 5, "rgba(255,255,255,0.07)");
  const person = (x, coat, skin) => {
    disc(ctx, x, 356, 13, skin);
    poly(ctx, [[x - 16, 434], [x - 11, 372], [x + 11, 372], [x + 16, 434]], coat);
    box(ctx, x - 15, 398, 30, 7, "rgba(0,0,0,0.25)");
  };
  person(300, "#4a6fa5", "#e8b48c");
  person(338, "#a54a6f", "#c98a5e");

  // the patient cat
  if (!twin) {
    blob(ctx, 522, 424, 24, 17, "#2b2b3a");
    disc(ctx, 506, 402, 15, "#2b2b3a");
    poly(ctx, [[494, 394], [496, 380], [506, 390]], "#2b2b3a");
    poly(ctx, [[508, 390], [518, 380], [520, 394]], "#2b2b3a");
    disc(ctx, 501, 402, 2.6, "#ffd76e"); disc(ctx, 512, 402, 2.6, "#ffd76e");
    stroke(ctx, [[544, 428], [564, 420], [566, 398]], "#2b2b3a", 7);
  }
}

// ---------------------------------------------------------------- orchard

function appleTree(ctx, cx, groundY, scale, clusterColour, extraApples) {
  poly(ctx, [[cx - 13 * scale, groundY], [cx - 6 * scale, groundY - 96 * scale],
             [cx + 6 * scale, groundY - 96 * scale], [cx + 13 * scale, groundY]], "#6b472a");
  stroke(ctx, [[cx, groundY - 84 * scale], [cx - 44 * scale, groundY - 128 * scale]], "#6b472a", 9 * scale);
  stroke(ctx, [[cx, groundY - 84 * scale], [cx + 44 * scale, groundY - 128 * scale]], "#6b472a", 9 * scale);
  const cy = groundY - 158 * scale;
  disc(ctx, cx, cy, 66 * scale, "#4e8f3f");
  disc(ctx, cx - 52 * scale, cy + 26 * scale, 44 * scale, "#5da34c");
  disc(ctx, cx + 52 * scale, cy + 26 * scale, 44 * scale, "#579a47");
  disc(ctx, cx - 20 * scale, cy - 34 * scale, 40 * scale, "#68b356");
  disc(ctx, cx + 26 * scale, cy - 28 * scale, 38 * scale, "#62ab50");
  const spots = [[-46, 6], [-24, -34], [4, -52], [34, -36], [54, 2], [-8, -8], [22, 22], [-38, 34], [48, 36], [0, 40]];
  spots.forEach(([dx, dy], i) => {
    const inCluster = dx < 6 && dy > -20;
    disc(ctx, cx + dx * scale, cy + dy * scale, 9 * scale,
         inCluster && clusterColour ? clusterColour : "#d84f3d");
    disc(ctx, cx + dx * scale - 3 * scale, cy + dy * scale - 3 * scale, 3 * scale, "rgba(255,255,255,0.5)");
    if (i === 0) stroke(ctx, [[cx + dx * scale, cy + dy * scale - 9 * scale],
                              [cx + dx * scale + 4 * scale, cy + dy * scale - 15 * scale]], "#4a3220", 2.5);
  });
  if (extraApples) {
    [[-58, -18], [64, -22], [-16, 52], [38, 52], [12, -64]].forEach(([dx, dy]) => {
      disc(ctx, cx + dx * scale, cy + dy * scale, 9 * scale, "#d84f3d");
      disc(ctx, cx + dx * scale - 3 * scale, cy + dy * scale - 3 * scale, 3 * scale, "rgba(255,255,255,0.5)");
    });
  }
}

function sunflower(ctx, x, groundY, height, faced) {
  stroke(ctx, [[x, groundY], [x + 4, groundY - height]], "#4e8f3f", 6);
  blob(ctx, x - 16, groundY - height * 0.45, 18, 8, "#5da34c");
  blob(ctx, x + 18, groundY - height * 0.62, 18, 8, "#579a47");
  const cy = groundY - height;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    blob(ctx, x + 4 + Math.cos(a) * 26, cy + Math.sin(a) * 26, 13, 8, "#f7c948");
  }
  disc(ctx, x + 4, cy, 21, faced ? "#6b472a" : "#e8dcc0");
  if (faced) {
    const rnd = seeded(55);
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, rr = rnd() * 16;
      disc(ctx, x + 4 + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, "#4a3220");
    }
  }
}

function paintOrchard(ctx, twin) {
  sky(ctx, "#8ec9e8", "#eaf6e0", 330);
  disc(ctx, 74, 66, 46, "rgba(255,224,130,0.4)");
  disc(ctx, 74, 66, 30, "#ffe082");
  cloud(ctx, 262, 58, 0.9, "rgba(255,255,255,0.95)");
  cloud(ctx, 482, 74, 1, "rgba(255,255,255,0.95)");
  if (twin) blob(ctx, 536, 48, 30, 20, "rgba(255,255,255,0.95)"); // new puff

  poly(ctx, [[0, 330], [0, 268], [180, 232], [360, 268], [640, 240], [640, 330]], "#8fbf6f");
  const grass = ctx.createLinearGradient(0, 318, 0, 480);
  grass.addColorStop(0, "#79b45c");
  grass.addColorStop(1, "#4e8f3f");
  ctx.fillStyle = grass;
  ctx.fillRect(0, 318, 640, 162);

  // winding path with stepping stones
  poly(ctx, [[300, 480], [352, 480], [338, 372], [316, 372]], "#e3d3ac");
  const stones = [[326, 388, 20], [330, 414, 24], [392, 432, 26], [322, 452, 30]];
  stones.forEach(([x, y, r], i) => {
    if (twin && i === 2) return; // the sunken stone
    blob(ctx, x, y, r, r * 0.42, "#b8ab8c");
    blob(ctx, x - 4, y - 3, r * 0.7, r * 0.3, "#cabd9e");
  });

  appleTree(ctx, 138, 356, 1.05, twin ? "#f2c531" : null, false);
  appleTree(ctx, 508, 350, 0.95, null, twin);

  // fence across the middle — one plank missing in the twin
  box(ctx, 0, 338, 640, 8, "#a87c50");
  box(ctx, 0, 366, 640, 8, "#a87c50");
  for (let x = 18; x < 640; x += 46) {
    if (twin && Math.abs(x + 9 - 248) < 24) continue; // the fallen plank
    poly(ctx, [[x, 382], [x, 326], [x + 9, 316], [x + 18, 326], [x + 18, 382]], "#c49a68");
  }

  sunflower(ctx, 548, 452, 126, !twin);
  sunflower(ctx, 600, 458, 96, true);
  sunflower(ctx, 40, 456, 88, true);

  // bucket and watering can
  poly(ctx, [[74, 384], [118, 384], [110, 428], [82, 428]], twin ? "#7a4fa3" : "#c94f42");
  box(ctx, 72, 378, 48, 9, twin ? "#5e3c80" : "#a53d31");
  stroke(ctx, [[78, 384], [96, 362], [114, 384]], "#5a6a72", 4);
  disc(ctx, 88, 372, 10, "#d84f3d"); disc(ctx, 104, 370, 10, "#f2c531");
  poly(ctx, [[150, 428], [150, 398], [186, 398], [186, 428]], "#2e8f86");
  stroke(ctx, [[186, 406], [214, 390]], "#2e8f86", 8);
  disc(ctx, 218, 388, 8, "#25756d");

  // bee, butterfly, flowers
  if (!twin) {
    blob(ctx, 302, 148, 15, 11, "#f7c948");
    box(ctx, 296, 138, 5, 20, "#33302a"); box(ctx, 306, 138, 5, 20, "#33302a");
    blob(ctx, 298, 132, 11, 6, "rgba(255,255,255,0.75)");
    blob(ctx, 312, 132, 11, 6, "rgba(255,255,255,0.6)");
    stroke(ctx, [[268, 164], [282, 150], [268, 138]], "rgba(90,90,90,0.45)", 2);
  }
  const wing = twin ? "#4a9eda" : "#e87fb0";
  blob(ctx, 444, 128, 15, 10, wing);
  blob(ctx, 472, 128, 15, 10, wing);
  blob(ctx, 447, 148, 12, 9, wing);
  blob(ctx, 469, 148, 12, 9, wing);
  blob(ctx, 458, 138, 4, 15, "#33302a");
  const rnd = seeded(2024);
  const petals = ["#ffffff", "#f7d154", "#e87fb0", "#c9a7eb"];
  for (let i = 0; i < 60; i++) {
    const x = rnd() * 640, y = 392 + rnd() * 82;
    disc(ctx, x, y, 3.4, petals[i % petals.length]);
    disc(ctx, x, y, 1.5, "#f2a541");
  }
}

// ---------------------------------------------------------------- station

function pine(ctx, x, groundY, height, starred) {
  box(ctx, x - 6, groundY - 26, 12, 26, "#5d4037");
  const tiers = [[0.52, 0], [0.4, 0.3], [0.28, 0.58]];
  tiers.forEach(([w, lift]) => {
    const baseY = groundY - 18 - lift * height;
    poly(ctx, [[x - height * w, baseY], [x, baseY - height * 0.52], [x + height * w, baseY]], "#2f5d46");
    poly(ctx, [[x - height * w * 0.55, baseY - height * 0.16], [x, baseY - height * 0.52],
               [x + height * w * 0.55, baseY - height * 0.16]], "rgba(255,255,255,0.55)");
  });
  if (starred) sparkle(ctx, x, groundY - 18 - height * 1.1, 15, "#ffd76e");
}

function paintStation(ctx, twin) {
  sky(ctx, "#5a6fa8", "#d9b8c9", 360);
  const rnd = seeded(808);
  for (let i = 0; i < 40; i++) disc(ctx, rnd() * 640, rnd() * 150, 1.6, "rgba(255,255,255,0.8)");
  disc(ctx, 84, 62, 26, "#f7ead0");
  disc(ctx, 96, 54, 22, "#66779f");
  poly(ctx, [[0, 360], [0, 250], [130, 168], [250, 252], [360, 196], [480, 262], [640, 210], [640, 360]], "#8d9bb8");
  poly(ctx, [[92, 196], [130, 168], [168, 196], [146, 190], [130, 202], [114, 190]], "#ffffff");
  poly(ctx, [[326, 220], [360, 196], [394, 220], [374, 214], [360, 226], [346, 214]], "#ffffff");
  box(ctx, 0, 352, 640, 128, "#eef3f8");
  blob(ctx, 120, 392, 150, 26, "#ffffff");
  blob(ctx, 520, 398, 160, 28, "#ffffff");

  pine(ctx, 52, 386, 128, false);
  pine(ctx, 576, 392, 168, !twin);
  pine(ctx, 624, 388, 110, false);

  // station building with clock tower
  box(ctx, 232, 238, 176, 122, "#8a5a44");
  poly(ctx, [[218, 242], [320, 196], [422, 242]], "#5d4037");
  box(ctx, 292, 128, 56, 84, "#9c6a50");
  poly(ctx, [[284, 132], [320, 96], [356, 132]], "#4a3220");
  disc(ctx, 320, 162, 25, "#fdf8ec");
  ctx.strokeStyle = "#37474f"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(320, 162, 25, 0, Math.PI * 2); ctx.stroke();
  const hourA = twin ? -2.2 : -0.9, minA = twin ? 0.7 : 2.6;
  stroke(ctx, [[320, 162], [320 + Math.sin(hourA) * 14, 162 - Math.cos(hourA) * 14]], "#37474f", 5);
  stroke(ctx, [[320, 162], [320 + Math.sin(minA) * 20, 162 - Math.cos(minA) * 20]], "#37474f", 3.5);
  disc(ctx, 320, 162, 3.5, "#c94f42");
  // destination board
  roundBox(ctx, 262, 206, 116, 34, 6, "#2b3a4a");
  ctx.fillStyle = "#f4ecd8";
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(twin ? "SOUTH" : "NORTH", 320, 230);
  // door, wreath, windows
  box(ctx, 300, 288, 40, 72, "#4a3220");
  if (!twin) {
    ctx.strokeStyle = "#2f7d46"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(320, 308, 14, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, 308, 298, 4, "#d84f3d"); disc(ctx, 332, 298, 4, "#d84f3d"); disc(ctx, 320, 322, 4, "#d84f3d");
  }
  disc(ctx, 332, 326, 3.5, "#ffd76e");
  [252, 362].forEach((x) => {
    box(ctx, x, 272, 30, 42, "#ffd98a");
    box(ctx, x + 13, 272, 4, 42, "#8a5a44");
    box(ctx, x, 290, 30, 4, "#8a5a44");
  });

  // platform lamp
  box(ctx, 92, 300, 8, 92, "#37474f");
  if (!twin) disc(ctx, 96, 292, 30, "rgba(255,217,138,0.4)");
  disc(ctx, 96, 292, 13, twin ? "#7d8a94" : "#ffe9a3");
  poly(ctx, [[78, 286], [96, 268], [114, 286]], "#37474f");

  // the train, foreground
  box(ctx, 30, 404, 540, 8, "#5a6a72");
  for (let x = 40; x < 570; x += 34) box(ctx, x, 412, 20, 6, "#8a6d4f");
  // carriage
  roundBox(ctx, 56, 306, 226, 82, 12, "#7a3b4f");
  box(ctx, 56, 306, 226, 14, "#5e2c3d");
  [76, 128, 232].forEach((x) => { box(ctx, x, 330, 36, 34, "#ffe9a3"); box(ctx, x + 16, 330, 4, 34, "#7a3b4f"); });
  box(ctx, 180, 330, 36, 34, twin ? "#4a3a44" : "#ffe9a3"); // window dark or lit
  if (!twin) box(ctx, 196, 330, 4, 34, "#7a3b4f");
  disc(ctx, 102, 398, 17, "#37474f"); disc(ctx, 238, 398, 17, "#37474f");
  disc(ctx, 102, 398, 7, "#8d9bb8"); disc(ctx, 238, 398, 7, "#8d9bb8");
  // engine
  roundBox(ctx, 300, 322, 150, 66, 14, "#2f5d46");
  box(ctx, 300, 322, 150, 12, "#234636");
  box(ctx, 404, 272, 52, 66, "#2f5d46");
  box(ctx, 414, 284, 32, 30, "#ffe9a3");
  poly(ctx, [[446, 338], [492, 388], [446, 388]], "#c94f42");
  box(ctx, 420, 288, 16, 36, "#37474f");
  poly(ctx, [[414, 288], [442, 288], [436, 272], [420, 272]], "#37474f");
  disc(ctx, 342, 398, 19, "#37474f"); disc(ctx, 412, 398, 19, "#37474f");
  disc(ctx, 342, 398, 8, "#8d9bb8"); disc(ctx, 412, 398, 8, "#8d9bb8");
  disc(ctx, 458, 352, 9, "#ffe9a3");
  // smoke puffs — one more in the twin
  blob(ctx, 428, 248, 17, 13, "rgba(255,255,255,0.92)");
  blob(ctx, 452, 226, 22, 16, "rgba(255,255,255,0.85)");
  if (twin) blob(ctx, 484, 202, 27, 19, "rgba(255,255,255,0.78)");

  // snowman and sled
  disc(ctx, 522, 430, 34, "#ffffff");
  disc(ctx, 522, 380, 24, "#ffffff");
  disc(ctx, 522, 342, 17, "#ffffff");
  disc(ctx, 516, 338, 2.6, "#263238"); disc(ctx, 528, 338, 2.6, "#263238");
  poly(ctx, [[522, 344], [544, 348], [522, 350]], "#f28c28");
  box(ctx, 502, 356, 40, 11, twin ? "#4a9eda" : "#c94f42"); // the scarf
  box(ctx, 532, 364, 11, 30, twin ? "#4a9eda" : "#c94f42");
  stroke(ctx, [[500, 384], [466, 362]], "#6b472a", 5);
  stroke(ctx, [[544, 384], [574, 364]], "#6b472a", 5);
  disc(ctx, 522, 386, 3.4, "#263238"); disc(ctx, 522, 402, 3.4, "#263238");

  const sled = twin ? "#2e8f86" : "#c94f42";
  poly(ctx, [[104, 424], [196, 424], [188, 440], [112, 440]], sled);
  box(ctx, 118, 406, 64, 18, sled);
  stroke(ctx, [[100, 452], [200, 452]], "#8a6d4f", 5);
  stroke(ctx, [[196, 452], [212, 438]], "#8a6d4f", 5);
  box(ctx, 128, 440, 7, 12, "#6b472a"); box(ctx, 172, 440, 7, 12, "#6b472a");
  roundBox(ctx, 130, 382, 42, 26, 6, "#f2a541");
  box(ctx, 147, 382, 8, 26, "#c94f42");

  // falling snow, same in both panels
  const flakes = seeded(4711);
  for (let i = 0; i < 110; i++) disc(ctx, flakes() * 640, flakes() * 480, flakes() * 2.4 + 1, "rgba(255,255,255,0.85)");
}

const PAINTERS = {
  harbor: paintHarbor,
  market: paintMarket,
  orchard: paintOrchard,
  station: paintStation,
};

export function paintScene(ctx, sceneId, twin) {
  ctx.clearRect(0, 0, 640, 480);
  PAINTERS[sceneId](ctx, twin);
}
