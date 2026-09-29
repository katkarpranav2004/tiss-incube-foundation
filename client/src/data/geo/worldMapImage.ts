// GENERATED — calibration of /public/map/world-glass-*.webp (an artistic, non-standard
// world map). Positions come from a Gall-stereographic fit refined by local
// alignments around each pin region; do not hand-edit, regenerate instead.
export const WORLD_IMAGE = { width: 1551, height: 812 } as const;

const GLOBAL = {"sx":244,"sy":339.875,"tx":754,"ty":534,"lon0":7.25};
const LOCAL = [{"cx":705.026,"cy":226.409,"dx":-3,"dy":0,"kx":1.047,"ky":1.106},{"cx":362.932,"cy":356.448,"dx":16,"dy":-22,"kx":1.138,"ky":0.913},{"cx":1086.384,"cy":390.952,"dx":2,"dy":8,"kx":1.097,"ky":0.85},{"cx":406.711,"cy":510.697,"dx":7.5,"dy":-32.5,"kx":1.103,"ky":1.056},{"cx":1035.536,"cy":232.03,"dx":4,"dy":6,"kx":1.038,"ky":0.981},{"cx":1027.189,"cy":256.013,"dx":2.5,"dy":6,"kx":1.028,"ky":0.981},{"cx":1059.555,"cy":418.59,"dx":0.5,"dy":4,"kx":1.056,"ky":0.897}];

const RAD = 180 / Math.PI;
const GALL_K = 1 + Math.SQRT2 / 2;

/** [lon, lat] → pixel position on the world image (width × height space). */
export function projectToImage([lon, lat]: [number, number]): [number, number] {
  const x = GLOBAL.tx + GLOBAL.sx * ((lon - GLOBAL.lon0) / RAD);
  const y = GLOBAL.ty - GLOBAL.sy * GALL_K * Math.tan(lat / RAD / 2);
  let l = LOCAL[0];
  let best = Infinity;
  for (const c of LOCAL) {
    const d = (c.cx - x) ** 2 + (c.cy - y) ** 2;
    if (d < best) { best = d; l = c; }
  }
  return [l.cx + l.kx * (x - l.cx) + l.dx, l.cy + l.ky * (y - l.cy) + l.dy];
}

/**
 * Invisible hover / click target for India on the world image. The artwork draws a
 * stylised, narrower India than the real outline, so this polygon is fitted to the
 * artwork's land instead of using the true border (no outline is ever painted).
 */
export const INDIA_HIT =
  'M1040 352L1062 352L1075 368L1100 384L1128 392L1143 400L1140 412L1112 414L1094 420L1084 428L1077 436L1067 444L1066 460L1063 468L1058 484L1052 490L1050 476L1043 460L1040 444L1035 428L1030 415L1021 404L1017 396L1030 384Z';
