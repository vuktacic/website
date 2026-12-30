// Light studies for the Panorama Ridge photo. All coordinates are in source pixels.
// Each patch follows a break of slope. Leave the east wall of the plug and the
// foreground outside the light, even where they're bright in the summer photo.
import sharp from "sharp";
import { clamp, smooth } from "./render.mjs";

const facets = [
    // Narrow upturned edges on the columnar face and the cap under it.
    [0.64, "M1278 92L1277 119 1272 126 1275 150 1269 161 1271 131 1268 118Z"],
    [0.53, "M1280 151L1285 167 1281 179 1293 205 1276 187Z"],
    [0.42, "M1215 107L1217 130 1204 150Z"],
    [0.62, "M1237 112L1231 138 1222 151 1228 132Z"],
    [0.55, "M1165 152L1161 137 1188 121 1174 140Z"],
    [0.59, "M1238 155L1244 170 1240 187 1248 200 1235 187Z"],
    [0.52, "M1214 157L1217 167 1209 180 1216 194 1204 184Z"],
    [0.61, "M1188 161L1183 187 1166 202 1175 179Z"],
    [0.43, "M1148 182L1125 205 1123 223 1118 208Z"],
    [0.51, "M1097 198L1083 219 1085 238 1077 225 1078 218Z"],
    [0.66, "M1037 218L1040 229 1036 252 1030 235 1013 253Z"],
    [0.59, "M1058 215L1062 242 1050 258 1055 238Z"],
    // The sloping top of the plug, fluted west face and steep corner.
    [0.32, "M1128 166L1136 135 1278 78 1260 108 1251 108 1240 127 1222 132 1206 147 1175 143 1160 159Z"],
    [0.64, "M1131 166L1140 135 1269 80 1247 99 1236 101 1228 112 1211 110 1194 127 1184 126 1168 146 1157 140 1151 157Z"],
    [0.86, "M1255 96L1275 86 1265 110 1254 121 1250 142 1249 126Z"],
    [0.48, "M1255 138L1264 127 1260 156 1265 175 1254 160Z"],
    [0.33, "M1195 153L1239 148 1250 153 1264 206 1252 192 1240 162Z"],
    // The ascending ridge and foreshortened ledges immediately below it.
    [0.33, "M890 287L1187 105 1207 160 1160 172 1105 203 1072 210 1035 237 1018 234 985 261 937 275Z"],
    [0.62, "M923 281L1137 141 1144 166 1125 172 1088 197 1082 194 1040 223 1028 216 1000 249 988 245Z"],
    [0.54, "M1065 224L1126 177 1169 157 1202 156 1158 170 1135 183Z"],
    [0.43, "M926 304L989 268 1021 246 1078 227 1030 251 1016 254 1006 267Z"],
    [0.62, "M874 310L934 273 955 277 923 282 918 290Z"],
    [0.66, "M916 305L961 265 995 248 970 274 953 276 938 294Z"],
    [0.43, "M962 295L999 255 1003 273 997 267Z"],
    // Main snow apron below the summit. Its right edge disappears behind the dark spur.
    [0.54, "M914 348L983 300 1022 282 1086 246 1122 217 1140 212 1190 182 1266 207 1215 250 1165 263 1105 312 1026 331Z"],
    [0.83, "M1001 324L1040 284 1092 258 1130 223 1126 248 1162 235 1193 193 1212 208 1228 235 1200 244 1164 245 1101 285Z"],
    [0.94, "M1217 234L1248 203 1267 207 1234 239 1185 255Z"],
    [0.63, "M941 336L1028 280 1050 278 1009 316 949 351Z"],
    [0.64, "M1060 320L1151 253 1187 215 1211 241 1248 222 1206 263 1122 294Z"],
    [0.56, "M1188 258L1245 236 1202 270 1182 272 1139 305 1052 349 1069 312Z"],
    [0.42, "M1214 271L1256 262 1236 270 1204 296 1214 282 1193 305 1170 306Z"],
    [0.34, "M1252 282L1278 255 1340 248 1308 266 1298 261Z"],
    [0.28, "M1002 325L1039 327 1012 346 944 371Z"],
    // Separated pinnacles on the right. Keep the notch legible.
    [0.46, "M1316 221L1335 185 1341 204 1331 244 1327 221Z"],
    [0.34, "M1345 211L1387 180 1422 188 1400 208 1387 207 1374 246 1374 219Z"],
    [0.55, "M1371 226L1384 184 1394 186 1384 209Z"],
    [0.26, "M1420 206L1430 193 1439 212 1432 253 1424 230Z"],
    [0.24, "M1288 215L1329 235 1374 245 1404 260 1342 247Z"],
    [0.4, "M1406 197L1409 225 1401 235 1415 261 1394 238Z"],
    [0.38, "M1450 216L1467 210 1459 227 1473 256 1454 239Z"],
    [0.38, "M1345 205L1352 236 1344 230 1342 248Z"],
    [0.5, "M1367 240L1372 219 1380 226 1384 216 1393 252Z"],
    [0.4, "M1340 274L1375 250 1412 265 1399 275 1380 258Z"],
    // A quiet shoulder and the approach to the saddle.
    [0.16, "M411 338L688 199 700 218 670 261 654 260 618 295 579 286Z"],
    [0.31, "M661 275L682 212 694 214 685 241Z"],
    [0.48, "M560 282L670 220 658 237 626 248 600 269Z"],
    [0.34, "M754 344L815 331 864 312 872 322 911 310 954 273 991 266 970 289 908 326 866 332Z"],
    [0.3, "M849 342L908 326 857 362 794 363Z"],
    [0.24, "M694 225L689 251 663 294Z"],
    [0.2, "M733 337L815 326 876 300 946 271 894 328 831 336Z"],
];

const cuts = [
    // Places where ribs interrupt the apron, tapering to a point downhill.
    "M1267 192L1255 213 1209 241 1243 212Z",
    "M1220 240L1153 286 1184 258Z",
    "M1090 228L1076 263 1046 281 1069 255Z",
    "M1134 208L1189 182 1168 197 1151 233 1143 230 1082 275 1126 236Z",
    "M1184 181L1204 186 1196 211 1180 232 1186 207 1177 215Z",
    "M1202 178L1227 190 1223 208 1220 202 1211 215Z",
    "M1161 217L1164 235 1142 260 1149 240Z",
    "M1195 194L1200 210 1190 226 1192 211Z",
    "M1230 190L1248 198 1234 212 1226 215Z",
    "M1130 290L1165 247 1144 251 1122 275 1066 318Z",
    "M1006 331L1074 278 1032 303 973 328Z",
    "M1145 170L1199 147 1181 133 1175 149Z",
    "M1206 111L1201 128 1185 151Z",
    "M1238 94L1232 127 1221 143Z",
];

// Light on the upturned lips of the ledges. Broken, not a stroke around the silhouette.
const edges = [
    "M1161 162L1156 187 1141 212 1147 192 1154 185Z",
    "M1138 196L1138 219 1149 234 1134 224Z",
    "M1099 214L1094 235 1103 257 1090 240Z",
    "M1076 219L1079 249 1075 253 1072 238Z",
    "M1219 158L1216 173 1221 183 1211 174Z",
    "M1237 188L1241 204 1233 199 1229 186Z",
    "M1178 135L1176 158 1169 142Z",
    "M1270 91L1274 99 1266 115 1267 133 1263 148 1262 116Z",
    "M1271 145L1277 158 1275 179 1283 197 1271 185Z",
    "M1233 109L1229 130 1217 143 1224 129Z",
    "M1191 123L1188 134 1173 149 1180 133Z",
    "M1151 167L1190 154 1211 156 1190 158Z",
    "M1247 161L1253 179 1251 190 1247 181Z",
    "M1180 177L1176 195 1161 215 1164 204Z",
    "M1193 186L1191 201 1198 214 1186 204Z",
    "M1130 188L1126 213 1134 226 1122 216Z",
    "M1108 190L1097 206 1094 217 1089 205Z",
    "M1072 216L1066 242 1062 231Z",
    "M1011 248L999 270 982 280Z",
    "M963 296L1004 268 995 278Z",
    "M927 287L949 271 945 278Z",
    "M790 342L814 330 838 334 861 329 856 335 836 337Z",
    "M852 336L886 314 910 312 929 300 906 320 874 325Z",
    "M891 296L910 282 942 275 932 283Z",
    "M1021 320L1092 273 1063 296Z",
    "M1086 304L1122 274 1152 255 1120 282Z",
    "M1144 289L1198 256 1187 267 1161 278Z",
    "M1204 262L1235 239 1219 255Z",
    "M1259 259L1289 253 1268 264 1248 287Z",
    "M1329 198L1335 194 1327 221 1331 237 1323 227Z",
    "M1388 193L1381 213 1383 225 1377 219 1379 203Z",
    "M1423 202L1430 211 1427 226 1421 216Z",
    "M1456 219L1457 235 1472 255 1452 239Z",
];

async function mask(width, height, patches, radius) {
    const paths = patches.map(([level, d]) => `<path d="${d}" fill="white" opacity="${level}"/>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${paths}</svg>`;
    return sharp(Buffer.from(svg)).extractChannel("alpha").blur(radius).raw().toBuffer();
}

export async function illuminate({ shape, solid, width, height, bright, close }) {
    if (width !== 2000 || height !== 1207) throw new Error("Lighting masks require the 2000 × 1207 Panorama Ridge photo.");
    const planes = new Float32Array(shape.length);
    const relief = new Float32Array(shape.length);
    const engraving = new Float32Array(shape.length);
    // Log intensity makes changes on the dark tower comparable to pale scree.
    const log = shape.map((v) => Math.log(0.07 + v));
    const broad = await mask(width, height, facets, 4);
    const sharpFaces = await mask(width, height, facets, 0.65);
    const shade = await mask(width, height, cuts.map((d) => [1, d]), 0.8);
    const ridges = await mask(width, height, edges.map((d) => [1, d]), 0.6);
    const skyline = Int32Array.from({ length: width }, (_, x) => {
        let y = 0;
        while (y < height && solid[y * width + x] < 0.5) y++;
        return y;
    });

    // The painted region and its feathered edges fit inside this crop.
    for (let x = 305; x < 1570; x++) {
        const top = skyline[x];
        const exposure = smooth(-0.2, 0.53, (skyline[x - 9] - skyline[x + 9]) / 18);
        const broken = 0.35 + 0.65 * smooth(-0.8, 1.5, skyline[x - 4] - top);
        const approach = smooth(500, 1000, x);
        for (let y = top; y < 480; y++) {
            const k = y * width + x;
            if (!solid[k]) continue;
            const sample = (i, j) => log[Math.max(skyline[x + i], y + j) * width + x + i];
            const avg = (r) => (sample(r, 0) + sample(-r, 0) + sample(0, r) + sample(0, -r)) / 4;
            const detail = log[k] - avg(7);
            const mass = log[k] - avg(21);
            const vertical = y < 204 || x > 1280;
            const step = vertical ? 0 : -6;
            const seam = (sample(step, 5) + log[k] + sample(-step, -5)) / 3 - avg(12);
            const value = Math.tanh(3 * detail + 1.4 * mass);
            // Let the boundaries of the light bend with the underlying rock.
            const grit = (bright[k] - close[k]) / (0.1 + close[k]);
            const slope = (close[k] - shape[k]) / (0.1 + shape[k]);
            const fissure = Math.tanh(5 * slope + 2 * detail + 0.6 * grit);
            const offset = Math.round(4 * value + 2 * fissure);
            const index = k + offset + width * Math.round(3 * Math.tanh(3 * seam) + 3 * fissure);
            const face = broad[index] / 255;
            const facet = sharpFaces[index] / 255;
            const cut = shade[index] / 255;
            const falloff = smooth(390, 269, y) * smooth(1530, 1410, x) * (1 + 0.3 * smooth(1010, 770, x));
            const base = (0.012 + 0.02 * approach) * smooth(402, 265, y) * smooth(310, 580, x);
            const edge = ridges[k + Math.round(offset * 0.45) + width * Math.round(fissure)] / 255;
            const glint = edge * (0.48 + 0.23 * value + 0.37 * fissure) * smooth(366, 288, y) * smooth(1500, 1320, x);
            const rim = broken * exposure * (0.25 + 0.75 * approach) * smooth(4, 0, y - top) * (0.55 + 0.39 * value + 0.39 * fissure);

            // A. Group local contrast into large masses with a soft transition across each facet.
            planes[k] = base + rim + 0.46 * glint + falloff * face * (0.83 + 0.17 * value + 0.12 * fissure) * (1 - 0.68 * cut);

            // B. Approximate normals at two scales, then light the inferred relief from the upper left.
            const dx = (sample(3, 0) - sample(-3, 0)) * 3 + (sample(10, 0) - sample(-10, 0)) * 1.6;
            const dy = (sample(0, 3) - sample(0, -3)) * 3 + (sample(0, 10) - sample(0, -10)) * 1.6;
            const sun = (0.47 + 0.8 * dx + 0.38 * dy) / Math.hypot(1, dx, dy);
            const diffuse = 0.14 + 0.76 * smooth(0, 0.8, sun) + 0.23 * fissure;
            relief[k] = base + rim + glint * 0.74 + falloff * (0.038 + 1.02 * face) * diffuse * (1 - 0.72 * cut);

            // C. Follow the columns on the plug, and the diagonal run of gullies on the apron.
            const rib = Math.tanh(5 * seam);
            const across = (d) => (sample(d + step, 5) + 2 * sample(d, 0) + sample(d - step, -5)) / 4;
            const lip = Math.tanh(5 * (across(2) - across(-2)) + 2 * (across(5) - across(-5)));
            const snow = smooth(183, 235, y) * smooth(966, 1070, x) * smooth(1275, 1220, x);
            const light = 0.44 + 0.33 * snow + 0.17 * rib + 0.25 * fissure + (0.45 - snow * 0.32) * lip;
            const flutes = smooth(0.32, 0.95, lip) * (0.2 + 0.26 * fissure) * (1 - snow);
            const illuminated = (facet * 0.82 + face * 0.18) * light + flutes * smooth(0.02, 0.21, face);
            // Snow bridges narrow gaps in the lower ribs. Dark stone stays exposed higher up.
            const apron = snow * smooth(213, 266, y) * smooth(332, 273, y) * smooth(0, 0.42, face);
            const bounce = apron * (0.43 + 0.14 * value + 0.22 * fissure) * (1 - 0.73 * cut);
            const direct = illuminated * (1 - cut * (0.94 - 0.38 * apron));
            engraving[k] = clamp(base + rim + glint + falloff * Math.max(bounce, direct));
        }
    }
    return { planes, relief, engraving };
}
