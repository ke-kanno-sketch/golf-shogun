const sharp = require('sharp');
const path = require('path');

// シンプル＆インパクト重視: 兜をかぶったゴルフボール
const makeSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="#1A1208"/>
      <stop offset="100%" stop-color="#050300"/>
    </radialGradient>
    <radialGradient id="ball" cx="38%" cy="32%" r="65%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="70%" stop-color="#E0E0E0"/>
      <stop offset="100%" stop-color="#BFBFBF"/>
    </radialGradient>
    <linearGradient id="helm" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#FFD84D"/>
      <stop offset="50%" stop-color="#D4A017"/>
      <stop offset="100%" stop-color="#8A6008"/>
    </linearGradient>
    <linearGradient id="helmDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#C09010"/>
      <stop offset="100%" stop-color="#6A4606"/>
    </linearGradient>
  </defs>

  <!-- 背景（角丸） -->
  <rect width="100" height="100" rx="22" fill="url(#bg)"/>

  <!-- 背景の金グロー -->
  <ellipse cx="50" cy="52" rx="38" ry="35" fill="#D4A017" fill-opacity="0.10"/>

  <!-- ━━━ ゴルフボール（下半分） ━━━ -->
  <circle cx="50" cy="66" r="28" fill="url(#ball)"/>
  <!-- ディンプル -->
  <circle cx="41" cy="56" r="2.2" fill="#C8C8C8" fill-opacity="0.7"/>
  <circle cx="50" cy="53" r="2.2" fill="#C8C8C8" fill-opacity="0.7"/>
  <circle cx="59" cy="56" r="2.2" fill="#C8C8C8" fill-opacity="0.7"/>
  <circle cx="37" cy="63" r="2.2" fill="#C8C8C8" fill-opacity="0.65"/>
  <circle cx="46" cy="61" r="2.2" fill="#C8C8C8" fill-opacity="0.65"/>
  <circle cx="54" cy="61" r="2.2" fill="#C8C8C8" fill-opacity="0.65"/>
  <circle cx="63" cy="63" r="2.2" fill="#C8C8C8" fill-opacity="0.65"/>
  <circle cx="36" cy="71" r="2.2" fill="#C0C0C0" fill-opacity="0.6"/>
  <circle cx="44" cy="69" r="2.2" fill="#C0C0C0" fill-opacity="0.6"/>
  <circle cx="56" cy="69" r="2.2" fill="#C0C0C0" fill-opacity="0.6"/>
  <circle cx="64" cy="71" r="2.2" fill="#C0C0C0" fill-opacity="0.6"/>
  <circle cx="42" cy="77" r="2.2" fill="#C8C8C8" fill-opacity="0.55"/>
  <circle cx="50" cy="76" r="2.2" fill="#C8C8C8" fill-opacity="0.55"/>
  <circle cx="58" cy="77" r="2.2" fill="#C8C8C8" fill-opacity="0.55"/>
  <!-- ボール光沢 -->
  <circle cx="42" cy="58" r="7" fill="white" fill-opacity="0.22"/>

  <!-- ━━━ 兜（カブト）- ボールの上にかぶっている ━━━ -->

  <!-- 鍬形（左角） -->
  <path d="M 30 42  L 18 10  L 24 13  L 33 44 Z" fill="url(#helm)" stroke="#FFD84D" stroke-width="0.5"/>
  <!-- 鍬形（右角） -->
  <path d="M 70 42  L 82 10  L 76 13  L 67 44 Z" fill="url(#helm)" stroke="#FFD84D" stroke-width="0.5"/>

  <!-- 兜ドーム本体（影） -->
  <path d="M 50 15 C 28 15, 17 28, 17 44 L 19 52 L 50 56 L 81 52 L 83 44 C 83 28, 72 15, 50 15 Z"
        fill="url(#helmDark)"/>
  <!-- 兜ドーム本体（メイン） -->
  <path d="M 50 16 C 29 16, 19 29, 19 44 L 21 51 L 50 54 L 79 51 L 81 44 C 81 29, 71 16, 50 16 Z"
        fill="url(#helm)"/>

  <!-- 兜ハイライト（光沢） -->
  <path d="M 30 21 C 24 27, 21 35, 21 42" stroke="#FFE870" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-opacity="0.45"/>

  <!-- 前立て（中央の飾り） -->
  <circle cx="50" cy="16" r="4.5" fill="#FFD84D" stroke="#8A6008" stroke-width="0.8"/>
  <circle cx="50" cy="16" r="2.2" fill="#0A0600"/>

  <!-- 兜の縦ライン -->
  <line x1="50" y1="18" x2="50" y2="54" stroke="#8A6008" stroke-width="1" stroke-opacity="0.4"/>

  <!-- 鋲（ビョウ） -->
  <circle cx="50" cy="25" r="1.4" fill="#FFE870" stroke="#8A6008" stroke-width="0.5"/>
  <circle cx="40" cy="27" r="1.1" fill="#FFE870" stroke="#8A6008" stroke-width="0.5"/>
  <circle cx="60" cy="27" r="1.1" fill="#FFE870" stroke="#8A6008" stroke-width="0.5"/>

  <!-- 錣（シコロ）- 兜のひさし部分 -->
  <path d="M 19 51 L 15 58 L 17 65 L 50 68 L 83 65 L 85 58 L 81 51 L 50 54 Z"
        fill="url(#helmDark)" stroke="#D4A017" stroke-width="0.8"/>
  <path d="M 15 58 L 12 66 L 15 73 L 50 76 L 85 73 L 88 66 L 85 58 L 50 68 Z"
        fill="#9A7010" stroke="#C8900A" stroke-width="0.6"/>

  <!-- 錣の横ライン -->
  <line x1="15" y1="58" x2="85" y2="58" stroke="#FFD84D" stroke-width="1.2" stroke-opacity="0.7"/>

  <!-- ━━━ テキスト ━━━ -->
  <!-- 将軍 -->
  <text x="50" y="93" font-family="serif" font-size="10" font-weight="900"
        fill="#FFD84D" text-anchor="middle"
        stroke="#050300" stroke-width="2.5" paint-order="stroke">将　軍</text>
</svg>`;

async function generate() {
  const tasks = [
    { file: 'icon.png',                    size: 1024 },
    { file: 'favicon.png',                 size: 64   },
    { file: 'splash-icon.png',             size: 512  },
    { file: 'android-icon-foreground.png', size: 1024 },
    { file: 'android-icon-monochrome.png', size: 1024 },
  ];

  for (const { file, size } of tasks) {
    const svg = makeSvg(size);
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile(path.join(__dirname, 'assets', 'images', file));
    console.log(`✅ ${file} (${size}x${size})`);
  }

  // Android背景（ダーク単色）
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 5, g: 3, b: 0, alpha: 1 } }
  }).png().toFile(path.join(__dirname, 'assets', 'images', 'android-icon-background.png'));
  console.log('✅ android-icon-background.png');

  console.log('\n🎉 完了！');
}

generate().catch(console.error);
