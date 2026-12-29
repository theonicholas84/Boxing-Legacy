// Pixel sprites. All coordinates are in logical pixels.
const cv = document.createElement("canvas"),
  c = cv.getContext("2d");
const ink = "#110e22",
  white = "#fff5dd",
  gold = "#ffbf37",
  night = "#1c2042";
function box(k, x, y, w, h) {
  c.fillStyle = k;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function p(k, ...v) {
  for (
    let y = Math.min(...v.filter((_, i) => i % 2));
    y < Math.max(...v.filter((_, i) => i % 2));
    y++
  ) {
    let xs = [];
    for (let i = 0; i < v.length; i += 2) {
      let j = (i + 2) % v.length;
      if (v[i + 1] > y != v[j + 1] > y)
        xs.push(
          Math.round(
            v[i] + ((v[j] - v[i]) * (y - v[i + 1])) / (v[j + 1] - v[i + 1]),
          ),
        );
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2)
      box(k, xs[i], y, xs[i + 1] - xs[i], 1);
  }
}
function oval(k, x, y, w, h) {
  for (let i = -h; i <= h; i++) {
    let a = Math.round(w * Math.sqrt(1 - (i * i) / h / h));
    box(k, x - a, y + i, 2 * a + 1, 1);
  }
}
function at(x, y, fn, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, 1);
  fn();
  c.restore();
}
const colors = [
  "#82172c #ec2934 #ff7951",
  "#233593 #2669e8 #69dbff",
  "#086064 #04ae97 #95ffcc",
  "#992f14 #ff9820 #ffec72",
  "#332641 #604779 #c59fff",
  "#74789b #eee7d4 #ffffff",
].map((x) => x.split(" "));
const skins = [
  "#713042 #b95137 #e98850 #ffc27c",
  "#592239 #913c34 #c56242 #f89657",
  "#8a343c #cd6040 #fa9f69 #ffda99",
  "#431d32 #732e32 #a74733 #df7543",
];
function boxer(id, f) {
  let back = id === 0,
    [d, b, m, h] = skins[[0, 2, 1, 3, 2, 1, 3, 0][id]].split(" "),
    [a, g, l] = colors[[0, 1, 2, 3, 4, 5, 0, 0][id]],
    [u, t, z] = colors[[1, 0, 4, 2, 5, 3, 3, 1][id]];
  const body = f >= 18 && f <= 21,
    halfway = f >= 22 && f <= 25;
  if (body || halfway) f = [3, 4, 6, 8][(f - 18) % 4];
  let sign = f === 11 ? -1 : 1,
    lean =
      f === 11 || f === 12
        ? sign * 19
        : f === 13
          ? 10
          : f === 7
            ? -6
            : f === 5
              ? 5
              : 0;
  let dy =
    f === 1
      ? 2
      : f === 11 || f === 12 || f === 7
        ? 10
        : f === 14
          ? 31
          : f === 15
            ? 55
            : f === 17
              ? 14
              : f === 13
                ? -4
                : 0;
  if (f === 26 || f === 27) {
    lean = f === 26 ? -9 : 9;
    dy = 5;
  }
  if (f === 28) {
    lean = -10;
    dy = -4;
  }
  if (f === 29 || f === 30) {
    lean = f === 29 ? 7 : -7;
    dy = 12;
  }
  if (f === 31 || f === 32 || f === 35) {
    dy = f === 32 ? 10 : 6;
    lean = -3;
  }
  if (f === 0 || f === 1) {
    lean = [0, -3, 4, 0, 2, -4, 3, -2][id];
    dy += id === 3 ? 4 : 0;
  }
  if (body) dy += 6;
  if (f === 2 || f === 34) lean = f === 2 ? -4 : 4;
  function glove(x, y, s, big) {
    at(
      x,
      y,
      () => {
        let r = big ? 15 : 11;
        box(ink, -8, 4, 17, 13);
        box(a, -6, 5, 13, 10);
        box(white, -6, 10, 13, 4);
        box("#b8a9ae", -6, 10, 3, 4);
        oval(ink, 0, 0, r + 2, r + 1);
        oval(a, 0, 0, r, r - 1);
        oval(g, 2, -3, r - 3, r - 4);
        oval(l, 4, -6, 4, 2);
        box(white, 5, -7, 3, 1);
        oval(ink, -r + 2, 3, 5, 7);
        oval(a, -r + 2, 3, 4, 5);
        oval(g, -r + 2, 1, 3, 3);
        box(l, -r + 1, -1, 2, 2);
      },
      s,
    );
  }
  function limb(x, y, X, Y, r) {
    let ang = Math.atan2(Y - y, X - x),
      i = Math.round(Math.sin(ang) * r),
      j = Math.round(Math.cos(ang) * r);
    p(ink, x - i, y + j, X - i, Y + j, X + i, Y - j, x + i, y - j);
    oval(ink, X, Y, r, r);
    oval(ink, x, y, r, r);
    oval(d, x, y, r - 2, r - 2);
    oval(d, X, Y, r - 2, r - 2);
    for (let v = 0; v <= 10; v++)
      oval(b, x + ((X - x) * v) / 10, y + ((Y - y) * v) / 10, r - 3, r - 3);
    oval(m, x + 2, y - 2, r - 5, r - 5);
    oval(m, X + 2, Y - 3, r - 5, r - 5);
    oval(h, x + 4, y - 5, 3, 2);
  }
  if (f === 15) {
    at(0, 118, () => {
      oval(ink, 0, 8, 60, 12);
      oval(b, 2, 4, 44, 10);
      box(t, -29, -6, 22, 18);
      oval(ink, 30, 3, 16, 12);
      glove(49, -1, 1, false);
      glove(-40, 2, -1, false);
    });
    return;
  }
  for (let s of [-1, 1])
    at(
      0,
      dy / 3,
      () => {
        limb(14, 98, 23, 129, 11);
        box(white, 15, 124, 17, 11);
        box(ink, 12, 133, 28, 8);
        box(g, 16, 134, 20, 4);
      },
      s,
    );
  at(lean / 2, Math.floor(dy * 0.55), () => {
    p(ink, -23, 75, 23, 75, 31, 109, 4, 113, 0, 104, -4, 113, -31, 109);
    for (let s of [-1, 1])
      at(
        0,
        0,
        () => {
          p(u, 0, 81, 22, 81, 28, 107, 5, 110, 0, 100);
          p(t, 4, 84, 20, 83, 24, 105, 10, 108, 15, 102, 5, 103, 10, 95);
          p(z, 19, 85, 22, 85, 27, 106, 23, 106);
          box(white, 0, 78, 22, 6);
          box(ink, 0, 79, 7, 4);
        },
        s,
      );
  });
  at(lean, dy, () => {
    for (let s of [-1, 1])
      at(
        0,
        0,
        () => {
          p(
            ink,
            -1,
            24,
            10,
            24,
            15,
            31,
            33,
            37,
            35,
            52,
            24,
            70,
            22,
            78,
            -1,
            78,
          );
          p(d, 0, 26, 9, 26, 13, 33, 30, 38, 31, 54, 20, 74, 0, 76);
          p(b, 1, 36, 13, 34, 29, 41, 25, 56, 17, 65, 20, 67, 17, 74, 3, 73);
          p(m, 1, 42, 12, 34, 27, 39, 25, 50, 17, 55, 4, 54, 1, 51);
          p(h, 8, 39, 15, 35, 26, 39, 17, 39, 10, 42);
          if (back) {
            p(d, 0, 32, 20, 46, 5, 42, 1, 66);
            p(m, 3, 50, 20, 60, 7, 58, 3, 69);
          } else
            for (let j = 0; j < 3; j++) {
              box(m, 2, 57 + j * 6, 8, 4);
              box(d, 12, 58 + j * 6, 6, 2);
            }
        },
        s,
      );
    at(
      f === 28 ? -7 : f === 13 ? 7 : 0,
      f === 17 || f === 29 || f === 30 ? 7 : 0,
      () => {
        p(ink, -15, 10, -10, 3, 10, 3, 15, 10, 14, 26, 7, 35, -7, 35, -14, 26);
        oval(d, 0, 19, 13, 14);
        box(b, -10, 10, 21, 17);
        box(m, -7, 10, 16, 14);
        box(h, 6, 11, 4, 8);
        for (let s of [-1, 1])
          at(
            0,
            0,
            () => {
              box(b, 12, 18, 3, 6);
              box(d, 2, 18, 8, 4);
              box(white, 3, 19, 6, 2);
              box(ink, 4, 19, 2, 2);
              p(ink, 1, 18, 11, 15, 10, 18, 2, 20);
              box(m, 4, 23, 5, 2);
            },
            s,
          );
        box(d, -2, 23, 5, 2);
        box(h, 0, 21, 2, 3);
        box(ink, -5, 27, 11, 2);
        box(white, -3, 27, 7, 1);
        if ([2, 6, 3].includes(id)) {
          p(
            ink,
            -12,
            21,
            -6,
            26,
            6,
            26,
            12,
            21,
            10,
            30,
            5,
            34,
            -5,
            34,
            -10,
            29,
          );
          box(white, -4, 27, 8, 1);
        }
        let hair = id === 4 ? "#82361b" : ink,
          shine = id === 4 ? gold : "#40334c";
        if (id !== 3) {
          p(
            hair,
            -14,
            20,
            -17,
            9,
            -13,
            10,
            -15,
            4,
            -8,
            5,
            -6,
            0,
            1,
            3,
            8,
            0,
            8,
            3,
            15,
            3,
            13,
            7,
            17,
            7,
            13,
            20,
            10,
            13,
            4,
            13,
            6,
            10,
            -9,
            14,
            -11,
            20,
          );
          p(shine, -12, 7, -5, 6, -5, 4, 2, 6, 10, 4, 6, 8, 0, 7, -8, 10);
          if (id === 2)
            for (let j = -12; j <= 12; j += 6) oval(ink, j, 7, 5, 6);
          if (id === 5) box(g, -14, 10, 29, 4);
        }
        if (f === 31 || f === 32 || f === 35) {
          box(ink, -4, 26, 9, 5);
          box(white, -3, 26, 7, 1);
          box("#ed7564", -2, 29, 5, 1);
        }
        if (id === 6) {
          box(gold, -14, 11, 28, 2);
          box(white, -2, 11, 5, 2);
        }
        if (id === 1) {
          box(d, -10, 22, 5, 1);
          box(h, -8, 23, 4, 1);
        }
        if (back) {
          oval(ink, 0, 16, 14, 13);
          box(ink, -10, 20, 21, 10);
          p(shine, -12, 11, 3, 7, 11, 10, 1, 10, -5, 14, 0, 11);
        }
      },
    );
    for (let s of [-1, 1])
      at(
        0,
        0,
        () => {
          let hit =
            (s === -1 && (f === 3 || f === 6)) ||
            (s === 1 && (f === 4 || f === 8));
          let x = 23,
            y = 33 + (s === 1 ? 4 : 0),
            ex = 34,
            ey = 63;
          if (f === 0 || f === 1) {
            y += [0, 5, -5, 8, -8, 2, -4, 0][id] * s + (f === 1 ? 2 : 0);
            x += id === 4 ? -6 : id === 3 ? 4 : 0;
          }
          if (f === 31 || f === 32 || f === 35) {
            y = f === 35 ? 68 : f === 32 ? 56 : 50;
            x = 30;
            ey = 72;
          }
          if (f === 33) {
            y = s === 1 ? -10 : 30;
            x = 35;
            ex = 41;
            ey = s === 1 ? 18 : 52;
          }
          if (f === 34) {
            x = s === 1 ? 37 : 16;
            y = s === 1 ? 45 : 22;
          }
          if (f === 29 || f === 30) {
            y = 59;
            x = 14;
            ex = 23;
          }
          if (f === 9) {
            x = 18;
            y = 24;
            ex = 34;
            ey = 53;
          }
          if (f === 10) {
            x = 12;
            y = 17;
            ex = 19;
            ey = 49;
          }
          if (f === 16) {
            x = 43;
            y = 4;
            ex = 46;
            ey = 32;
          }
          if (f === 17 || f === 14) {
            x = 38;
            y = 81;
          }
          if (f === 2 || f === 5 || f === 7) {
            x = f === 5 ? 49 : 34;
            y = f === 7 ? 61 : 42;
            ex = 43;
            ey = 54;
          }
          if (hit) {
            x = f === 6 ? -4 : 9;
            y = back ? -15 : 20;
            ex = f === 6 ? 45 : 29;
            ey = back ? 18 : 46;
            if (f === 8) y -= 9;
            if (!back) {
              y += 17;
              ey += 6;
            }
          }
          if (hit && body) y += back ? 23 : 27;
          if (hit && halfway) {
            x = f === 6 ? 39 : 20;
            y = back ? 9 : 30;
            ex = f === 6 ? 46 : 33;
            ey = 43;
          }
          limb(31, 45, ex, ey, 12);
          limb(ex, ey, x, y + 8, 10);
          glove(x, y, 1, hit && !back && !halfway);
        },
        s,
      );
  });
}
function sheet(w, H, n, r, fn) {
  cv.width = w * n;
  cv.height = H * r;
  for (let i = 0; i < r; i++)
    for (let j = 0; j < n; j++) at(j * w, i * H, () => fn(i, j));
  return cv.toDataURL();
}
window.people = () =>
  sheet(144, 180, 18, 16, (i, j) => {
    c.save();
    c.beginPath();
    c.rect(0, 0, 144, 180);
    c.clip();
    at(72, 36, () => boxer(Math.floor(i / 2), j + (i % 2) * 18));
    c.restore();
  });
let seed = 43;
function rnd(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function arena(frame) {
  seed = 45;
  box(ink, 0, 0, 480, 270);
  for (let i = 0; i < 12; i++)
    box(
      "rgb(" + (18 + i * 3) + "," + (19 + i * 3) + "," + (47 + i * 6) + ")",
      0,
      i * 12,
      480,
      12,
    );
  for (let s of [-1, 1])
    at(
      240,
      0,
      () => {
        for (let j = 0; j < 3; j++) {
          let x = 73 + j * 56;
          p(
            "#80bcff17",
            x,
            35,
            x + 21,
            35,
            x + 5,
            150,
            x - 118 + frame * 9,
            150,
          );
          for (let i = 0; i < 5; i++) {
            let X = x + i * 7,
              Y = 40 - j * 5;
            box("#95ceff44", X - 2, Y - 2, 10, 11);
            box("#bae7ff", X, Y, 6, 7);
            box(white, X + 1, Y, 4, 6);
          }
        }
      },
      s,
    );
  for (let j = 0; j < 4; j++) {
    box(night, 0, 83 + j * 16, 480, 6);
    for (let i = 0; i < 45; i++) {
      let x = i * 11 + rnd(5),
        y = 82 + j * 16 + rnd(7) - (i % 3 === frame ? 3 : 0);
      let k = ["#464975", "#323561", "#784261", "#435684"][rnd(4)];
      oval(ink, x, y, 5, 7);
      box(k, x - 3, y - 2, 6, 5);
      box("#bc7791", x - 2, y - 2, 3, 2);
      oval(ink, x, y + 11, 8, 6);
      box(k, x - 4, y + 6, 7, 4);
      if (i % 4 === 0) {
        box(k, x - 8, y - 5 - frame, 3, 15);
        box("#d28a79", x - 8, y - 7 - frame, 3, 3);
      }
      if (i % 7 === 1) {
        box(k, x + 6, y - 3, 3, 12);
        box(frame === 2 ? white : gold, x + 6, y - 10, 2, 8);
      }
    }
  }
  for (let i = 0; i < 14; i++) {
    let x = rnd(480),
      y = rnd(55) + 77;
    if (i % 3 === frame) {
      box(white, x - 3, y, 7, 1);
      box(white, x, y - 3, 1, 7);
    }
  }
  for (let i = 0; i < 480; i += 6) {
    box(i % 18 === frame * 6 ? "#ffd471" : "#b04655", i, 70, 5, 2);
  }
  box("#374372", 0, 149, 480, 121);
  p("#596ba1", 51, 151, 429, 151, 480, 213, 480, 270, 0, 270, 0, 213);
  p("#748ac0", 99, 158, 381, 158, 480, 270, 0, 270);
  for (let s of [-1, 1])
    at(
      240,
      0,
      () => {
        p("#abbdec", 80, 158, 85, 158, 202, 270, 190, 270);
        box(ink, 181, 82, 15, 78);
        box(s === 1 ? "#1851bd" : "#bf2745", 183, 84, 11, 73);
        box(white, 184, 85, 3, 67);
        ["#fa3945", "#fff2dc", "#3771f5"].forEach((k, i) => {
          let y = 99 + 21 * i;
          box(ink, 0, y, 184, 6);
          box(k, 0, y, 184, 4);
          box("#ffffff88", 0, y, 184, 1);
          p(
            ink,
            192,
            y,
            240,
            y + 24 + i * 17,
            240,
            y + 32 + i * 17,
            192,
            y + 6,
          );
          p(k, 192, y, 240, y + 24 + i * 17, 240, y + 29 + i * 17, 192, y + 4);
        });
      },
      s,
    );
  at(352 + frame * 2, 90, () => {
    oval("#313666", 0, 78, 27, 4);
    for (let s of [-1, 1])
      at(
        0,
        0,
        () => {
          p(ink, 0, 37, 10, 37, 16, 76, 6, 76, 1, 51);
          box(ink, 5, 74, 16, 4);
          box("#a9533c", 12, 32, 6, 13);
          box("#bfdafa", 0, 17, 16, 18);
          box("#7293c0", 11, 26, 6, 9);
          box(white, 0, 17, 9, 21);
        },
        s,
      );
    box(ink, -8, 0, 16, 12);
    box("#dc8659", -7, 5, 13, 11);
    box(ink, -5, 9, 3, 2);
    box(ink, 2, 9, 3, 2);
    box(ink, -5, 18, 10, 4);
  });
}
function gym() {
  box("#391f36", 0, 0, 480, 270);
  for (let j = 0; j < 19; j++)
    for (let i = 0; i < 22; i++)
      box(
        ["#804043", "#6d363e", "#71373e"][rnd(3)],
        i * 24 - (j % 2) * 12,
        j * 10,
        23,
        9,
      );
  for (let i = 0; i < 4; i++)
    at(i * 114 + 23, 51, () => {
      box(ink, 0, 0, 89, 92);
      box("#fc7654", 4, 4, 81, 84);
      box("#ffbc66", 4, 39, 81, 49);
      for (let j = 0; j < 10; j++) {
        let y = rnd(40) + 48;
        box("#813456", 4 + j * 8, y, 9, 88 - y);
        box(gold, 6 + j * 8, y + 3, 2, 3);
      }
      for (let x of [28, 57]) box(night, x, 0, 4, 92);
      box(night, 0, 36, 89, 5);
      p("#ffde7722", 4, 88, 85, 88, 120, 216, 0, 216);
    });
  box(night, 0, 151, 480, 120);
  for (let j = 0; j < 9; j++) {
    box("#59405a", 0, 185 + j * 11, 480, 10);
    for (let i = 0; i < 6; i++)
      box(night, i * 97 - (j % 3) * 32, 185 + j * 11, 2, 11);
  }
  for (let i = 0; i < 4; i++) {
    let x = 68 + i * 114;
    oval("#291c38", x, 194, 42, 6);
    box(ink, x - 2, 0, 4, 95);
  }
  for (let [x, y, w, H] of [
    [68, 78, 22, 55],
    [182, 85, 12, 19],
  ]) {
    oval(ink, x, y + H - 5, w + 2, 14);
    box(ink, x - w - 2, y, 2 * w + 4, H);
    box("#8f2039", x - w, y, w * 2, H);
    box("#ed3934", x - w + 6, y, w, H);
    box("#ff8960", x - w + 6, y, 4, H);
    box(white, x - w, y + 10, 2 * w, 5);
  }
  box(ink, 150, 78, 64, 6);
  for (let i = 0; i < 3; i++) box(white, 352, 128 + i * 21, 128, 3);
  at(409, 76, () => boxer(1, 0));
  at(296, 66, () => boxer(7, 16));
  for (let i = 0; i < 90; i++)
    box(
      gold,
      296 + Math.cos(i * 0.07) * 52,
      111 + Math.sin(i * 0.07) * 80,
      3,
      5,
    );
}
window.env = () =>
  sheet(480, 270, 4, 1, (_, j) => (j === 3 ? gym() : arena(j)));
window.icon = () =>
  sheet(512, 512, 1, 1, () => {
    box(ink, 0, 0, 512, 512);
    c.translate(256, 156);
    c.scale(6, 6);
    boxer(7, 0);
  });
