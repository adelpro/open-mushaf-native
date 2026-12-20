import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// open-quran-view@1.0.0-rc.6 needs four mobile fixes in its RN view:
// 1. The surah-header slot painted a cream background (#faf9f6) and dark ink
//    (#25313d) regardless of page theme. The ornament PNG already has a
//    transparent slot; keep it transparent and follow the page theme.
// 2. Android mis-measures the content box of the ligature Text (notably QUL),
//    leaving the surah name off-centre. Centre the line box explicitly and
//    apply optical ink offsets computed from the bundled font glyph bounds.
// 3. Line never forwarded the page theme to SurahHeader.
// 4. Selecting QUL did not load the v4 fallback needed for surah 1.
//
// Runs from postinstall so every install/CI build gets the fix. The pinned
// version is asserted; update or remove this patch when upgrading.

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkgPath = resolve(root, 'node_modules/open-quran-view/package.json');
const target = resolve(
  root,
  'node_modules/open-quran-view/dist/view/rn/index.js',
);
const EXPECTED_VERSION = '1.0.0-rc.6';

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
if (pkg.version !== EXPECTED_VERSION) {
  throw new Error(
    'patch-open-quran-view expects open-quran-view@' +
      EXPECTED_VERSION +
      ', found ' +
      pkg.version +
      '. Check whether the fixes are upstream, then update or remove this patch.',
  );
}

let source = readFileSync(target, 'utf8');

if (
  source.includes('var SURAH_NAME_METRICS =') &&
  source.includes('textAlign: "center"') &&
  source.includes('fallbackAsset')
) {
  console.log('open-quran-view already patched.');
  process.exit(0);
}

const OLD_HEADER_BLOCK =
  '// src/view/rn/surah-header.tsx\nimport { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";\nfunction SurahHeader({\n  styleId,\n  surahNumber,\n  height,\n  fontFamily = "SurahNameFont",\n  code: codeProp\n}) {\n  const asset = styleId ? SURAH_HEADER_ASSETS[styleId] : void 0;\n  const code = codeProp ?? (surahNumber ? `surah${String(surahNumber).padStart(3, "0")}` : "");\n  if (!asset) {\n    return /* @__PURE__ */ jsx3(View3, { style: { flex: 1, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx3(\n      Text3,\n      {\n        allowFontScaling: false,\n        style: { fontFamily, fontSize: height * 0.4 },\n        children: code\n      }\n    ) });\n  }\n  const [viewWidth, viewHeight] = asset.viewBox;\n  const [slotX, slotY, slotWidth, slotHeightRaw] = asset.slot;\n  const inset = 0.05;\n  const slotHeight = slotHeightRaw * (1 - inset * 2) / viewHeight * height;\n  return /* @__PURE__ */ jsxs2(View3, { style: { width: "100%", height, position: "relative" }, children: [\n    /* @__PURE__ */ jsx3(\n      Image,\n      {\n        source: { uri: asset.uri },\n        resizeMode: "stretch",\n        style: {\n          position: "absolute",\n          left: 0,\n          top: 0,\n          width: "100%",\n          height: "100%"\n        }\n      }\n    ),\n    /* @__PURE__ */ jsx3(\n      View3,\n      {\n        style: {\n          position: "absolute",\n          left: `${(slotX + slotWidth * inset) / viewWidth * 100}%`,\n          top: `${(slotY + slotHeightRaw * inset) / viewHeight * 100}%`,\n          width: `${slotWidth * (1 - inset * 2) / viewWidth * 100}%`,\n          height: `${slotHeightRaw * (1 - inset * 2) / viewHeight * 100}%`,\n          alignItems: "center",\n          justifyContent: "center",\n          backgroundColor: "#faf9f6",\n          borderRadius: 2\n        },\n        children: /* @__PURE__ */ jsx3(\n          Text3,\n          {\n            allowFontScaling: false,\n            numberOfLines: 1,\n            style: {\n              fontFamily,\n              fontSize: slotHeight * 0.62,\n              color: "#25313d"\n            },\n            children: code\n          }\n        )\n      }\n    )\n  ] });\n}';
const NEW_HEADER_BLOCK =
  '// src/view/rn/surah-header.tsx\nimport { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";\nvar SURAH_NAME_METRICS = {"SurahNameFont":[null,[0,-0.063],[0,-0.0425],[0,0.0093],[0,-0.022],[0,-0.062],[0,0.0093],[0,-0.0103],[0,0.0137],[0,-0.0391],[0,-0.0532],[0,-0.0273],[0,-0.0703],[0,-0.0269],[0,-0.021],[0,-0.0386],[0,0.0049],[-0.1167,-0.0029],[0,-0.0264],[0,-0.0308],[0,-0.0347],[0,0.0146],[0,-0.0273],[0,-0.0566],[0,-0.0405],[0,-0.0483],[0,-0.0425],[0,-0.0342],[0,-0.0376],[0,-0.0532],[0,-0.0381],[0,0.0073],[0,-0.0474],[0,0.0098],[0,-0.0249],[0,-0.0327],[0,-0.0679],[0,-0.0454],[0,-0.0376],[0,-0.0396],[0,-0.0469],[0,-0.0225],[0,-0.043],[0,-0.0288],[0,-0.0303],[0,-0.0532],[0,-0.0215],[0,-0.0239],[0,-0.0068],[0,-0.0347],[0,-0.0884],[0,-0.0083],[0,-0.043],[0,-0.0469],[0,-0.0586],[0,-0.0469],[0,-0.0537],[0,-0.0547],[0,-0.0112],[0,-0.0498],[0,-0.042],[0,-0.0605],[0,-0.063],[0,-0.0415],[0,-0.043],[0,-0.0249],[0,-0.0352],[0,-0.001],[0,0.0054],[0,-0.0474],[0,-0.0425],[0,-0.0444],[0,-0.0015],[0,0.002],[0,-0.0635],[0,-0.0396],[0,-0.0249],[0,-0.0239],[0,-0.0269],[0,-0.0454],[0,-0.0742],[0,0.0068],[0,-0.0273],[0,-0.043],[0,-0.0527],[0,-0.0552],[0,-0.0439],[0,0.002],[0,-0.0508],[0,-0.0493],[0,-0.0122],[0,-0.0444],[0,-0.0049],[0,-0.0303],[0,-0.0527],[0,-0.0293],[0,0],[0,-0.0493],[-0.1167,-0.0098],[0,0.0171],[0,-0.0479],[0,-0.0566],[0,-0.0571],[0,-0.0503],[0,-0.0474],[0,-0.0498],[0,-0.0405],[0,-0.0337],[0,-0.0337],[0,-0.0142],[0,-0.0376],[0,-0.0522],[0,0.0103],[-0.1167,0.0137],[0,-0.061]],"SurahNameV2":[null,[-0.0015,0.0254],[-0.0015,0.0249],[-0.0015,0.0273],[-0.0015,0.0249],[-0.0015,0.0273],[0,0.0254],[-0.0015,0.0181],[-0.0015,0.0273],[-0.0015,0.0249],[-0.001,0.0265],[-0.0015,0.0249],[-0.0015,0.0249],[0,0.0273],[0,0.0273],[-0.0015,0.0273],[-0.0015,0.0254],[-0.001,0.0249],[-0.0015,0.0239],[-0.001,0.0273],[-0.001,0.0262],[-0.0015,0.0273],[0,0.0249],[-0.0015,0.0239],[-0.001,0.0249],[0,0.0229],[-0.0015,0.0215],[0,0.0225],[-0.0015,0.0229],[-0.0015,0.0225],[-0.0015,0.0273],[0,0.0273],[-0.001,0.0239],null,[-0.001,0.0273],[0,0.0254],[-0.001,0.0254],[-0.0015,0.0249],[-0.0015,0.0238],[-0.001,0.0229],[-0.0015,0.0229],[-0.0015,0.0262],[-0.0015,0.0243],[-0.0015,0.0254],[-0.0005,0.0249],[-0.0005,0.0229],[-0.0015,0.0249],[-0.001,0.0273],[-0.0015,0.0254],[-0.0015,0.0254],[-0.0015,0.0254],[-0.0015,0.0225],[-0.0015,0.0249],[0,0.0249],[-0.001,0.0229],[-0.0015,0.0215],[-0.0015,0.0229],[-0.0015,0.0254],[-0.0005,0.022],[-0.0015,0.022],[-0.0015,0.0249],[-0.0015,0.0229],[-0.0015,0.0249],[-0.0015,0.0225],[0,0.0249],[-0.0005,0.0229],[-0.0015,0.0229],[-0.0005,0.0229],[0,0.0229],[-0.001,0.0249],[-0.001,0.0225],[0,0.0229],[-0.001,0.022],[-0.0015,0.0229],[0,0.0249],[-0.0015,0.0205],[-0.0015,0.0273],[-0.0015,0.022],[0,0.0254],[-0.0015,0.0229],[-0.001,0.021],[-0.0015,0.0229],[-0.0015,0.0249],[-0.0015,0.0225],[-0.0015,0.0249],[-0.0015,0.0229],[-0.0015,0.0205],[-0.0015,0.0229],[-0.0005,0.0229],[0,0.0229],[-0.0015,0.0249],[-0.0015,0.0229],[-0.001,0.0249],[0,0.0254],[0,0.0254],[-0.001,0.0249],[0,0.0254],[-0.001,0.0254],[-0.001,0.0249],[0,0.0273],[-0.0015,0.0273],[-0.0005,0.0273],[0,0.0229],[-0.0015,0.0249],[-0.0005,0.0254],[-0.001,0.0254],[-0.0015,0.0249],[-0.0015,0.0254],[-0.001,0.0225],[0,0.0229],[-0.0015,0.0249],[-0.0015,0.021],[-0.0015,0.0229],[-0.0015,0.0254],[-0.0015,0.0229]],"SurahNameQul":[null,null,[0.018,0.0266],[0.0363,0.0031],[0.0166,0.0151],[0.0179,0.0161],[0.0182,0.0822],[0.0207,0.072],[0.0268,0.0652],[0.0223,0.0417],[0.031,0.0484],[0.0168,0.0181],[0.0233,0.0201],[0.0189,0.0198],[0.0185,0.0071],[0.0167,-0.0044],[0.0268,-0.0134],[0.0162,-0.0266],[0.0325,0.0298],[0.0168,0.0132],[0.0223,0.0266],[0.018,0.0458],[0.0231,-0.05],[0.0311,0.0208],[0.018,-0.0002],[0.0359,0.0198],[0.0173,0.0657],[0.0263,-0.0176],[0.0405,0.0085],[0.0169,0.0571],[0.0187,0.0163],[0.0359,0.0645],[0.0168,0.0271],[0.0171,0.0175],[0.0181,-0.046],[0.0163,-0.024],[0.0384,0.0167],[0.0169,0.0453],[0.0182,0.0266],[0.0163,0.0096],[0.0163,-0.0363],[0.0235,0.0481],[0.0326,0.0777],[0.0305,0.0546],[0.0359,0.0281],[0.0181,0.0033],[0.0252,0.0677],[0.0208,0.0076],[0.0262,-0.0521],[0.0171,0.0116],[0.0169,0.0266],[0.0151,0.0332],[0.0187,0.0598],[0.0173,0.014],[0.0164,-0.0338],[0.0403,0.0219],[0.0181,0.0368],[0.0187,0.0266],[0.0181,0.0647],[0.0164,-0.0318],[0.018,0.0271],[0.0233,0.0175],[0.0179,0.0266],[0.0337,0.0339],[0.038,0.0003],[0.0184,0.042],[0.0167,-0.0157],[0.0258,0.0268],[0.0187,0.0169],[0.018,0.068],[0.025,-0.0365],[0.0251,-0.0289],[0.0416,-0.0329],[0.027,-0.0288],[0.0164,0.0104],[0.018,0.0167],[0.0357,-0.04],[0.0169,0.0208],[0.0181,-0.03],[0.0178,0.0037],[0.0384,0.0243],[0.0165,0.0025],[0.0187,-0.009],[0.0394,0.0276],[0.0185,0.0091],[0.0246,-0.0234],[0.0184,0.0267],[0.0297,0.0452],[0.0176,0.0271],[0.0165,-0.0236],[0.0181,0.0124],[0.0405,0.0382],[0.0277,0.033],[0.0304,0.0743],[0.025,-0.041],[0.0412,-0.0269],[0.0194,0.0012],[0.0187,0.0125],[0.0181,-0.0319],[0.0176,0.0412],[0.0171,0.0262],[0.018,-0.0015],[0.0164,-0.01],[0.0164,-0.0425],[0.0181,0.0192],[0.0274,-0.0385],[0.0378,-0.0072],[0.0359,0.0231],[0.0164,-0.0022],[0.0358,0.0606],[0.0165,-0.0167],[0.0175,0.0271],[0.0419,-0.0309],[0.0192,0.001],[0.0403,0.0356]]};\nfunction SurahHeader({\n  styleId,\n  surahNumber,\n  height,\n  fontFamily = "SurahNameFont",\n  code: codeProp,\n  theme = "light"\n}) {\n  const asset = styleId ? SURAH_HEADER_ASSETS[styleId] : void 0;\n  const code = codeProp ?? (surahNumber ? `surah${String(surahNumber).padStart(3, "0")}` : "");\n  const color = theme === "dark" ? "#f5f5f5" : "#25313d";\n  if (!asset) {\n    return /* @__PURE__ */ jsx3(View3, { style: { flex: 1, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx3(\n      Text3,\n      {\n        allowFontScaling: false,\n        numberOfLines: 1,\n        style: {\n          width: "100%",\n          textAlign: "center",\n          fontFamily,\n          fontSize: height * 0.4,\n          lineHeight: height * 0.4,\n          color,\n          ...Platform.OS === "android" ? { includeFontPadding: false } : null\n        },\n        children: code\n      }\n    ) });\n  }\n  const [viewWidth, viewHeight] = asset.viewBox;\n  const [slotX, slotY, slotWidth, slotHeightRaw] = asset.slot;\n  const inset = 0.05;\n  const slotHeight = slotHeightRaw * (1 - inset * 2) / viewHeight * height;\n  const fontSize = slotHeight * 0.62;\n  const ink = surahNumber != null ? SURAH_NAME_METRICS[fontFamily]?.[surahNumber] : void 0;\n  return /* @__PURE__ */ jsxs2(View3, { style: { width: "100%", height, position: "relative" }, children: [\n    /* @__PURE__ */ jsx3(\n      Image,\n      {\n        source: { uri: asset.uri },\n        resizeMode: "stretch",\n        style: {\n          position: "absolute",\n          left: 0,\n          top: 0,\n          width: "100%",\n          height: "100%"\n        }\n      }\n    ),\n    /* @__PURE__ */ jsx3(\n      View3,\n      {\n        style: {\n          position: "absolute",\n          left: `${(slotX + slotWidth * inset) / viewWidth * 100}%`,\n          top: `${(slotY + slotHeightRaw * inset) / viewHeight * 100}%`,\n          width: `${slotWidth * (1 - inset * 2) / viewWidth * 100}%`,\n          height: `${slotHeightRaw * (1 - inset * 2) / viewHeight * 100}%`,\n          alignItems: "center",\n          justifyContent: "center"\n        },\n        children: /* @__PURE__ */ jsx3(\n          Text3,\n          {\n            allowFontScaling: false,\n            numberOfLines: 1,\n            style: {\n              width: "100%",\n              textAlign: "center",\n              fontFamily,\n              fontSize,\n              lineHeight: fontSize,\n              color,\n              ...Platform.OS === "android" ? { includeFontPadding: false } : null,\n              transform: ink ? [\n                { translateX: ink[0] * fontSize },\n                { translateY: ink[1] * fontSize }\n              ] : void 0\n            },\n            children: code\n          }\n        )\n      }\n    )\n  ] });\n}';
const replacements = [
  [
    'loadSurahNameFont fallback',
    'async function loadSurahNameFont(id) {\n  const font = getSurahNameFont(id);\n  const asset = surahNameAssets[font.id];\n  if (!asset) throw new Error(`No surah-name asset for ${font.id}`);\n  return loadOnce(font.family, asset);\n}',
    'async function loadSurahNameFont(id) {\n  const font = getSurahNameFont(id);\n  const asset = surahNameAssets[font.id];\n  if (!asset) throw new Error(`No surah-name asset for ${font.id}`);\n  const fallback = getSurahNameFont();\n  if (fallback.id === font.id) return loadOnce(font.family, asset);\n  const fallbackAsset = surahNameAssets[fallback.id];\n  if (!fallbackAsset) {\n    throw new Error(`No surah-name asset for ${fallback.id}`);\n  }\n  await Promise.all([\n    loadOnce(font.family, asset),\n    loadOnce(fallback.family, fallbackAsset)\n  ]);\n}',
  ],
  [
    'Platform import',
    'import { Image, Text as Text3, View as View3 } from "react-native";',
    'import { Image, Platform, Text as Text3, View as View3 } from "react-native";',
  ],
  [
    'SurahHeader theme, metrics and centring',
    OLD_HEADER_BLOCK,
    NEW_HEADER_BLOCK,
  ],
  [
    'Line forwards theme',
    '            fontFamily: name.family,\n            code: name.code\n          }',
    '            fontFamily: name.family,\n            code: name.code,\n            theme\n          }',
  ],
];

let appliedCount = 0;
for (const [label, from, to] of replacements) {
  if (source.includes(to)) {
    continue;
  }
  const matches = source.split(from).length - 1;
  if (matches !== 1) {
    throw new Error(
      'open-quran-view patch failed at "' +
        label +
        '": expected 1 match, found ' +
        matches +
        '.',
    );
  }
  source = source.replace(from, to);
  appliedCount += 1;
}

if (appliedCount === 0) {
  console.log('open-quran-view already patched.');
  process.exit(0);
}

writeFileSync(target, source);
console.log(
  'Patched open-quran-view RN view (' +
    appliedCount +
    ' change(s)): themed surah header, optical centring, QUL fallback font.',
);
