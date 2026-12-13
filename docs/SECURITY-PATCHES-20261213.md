# 2026-12-13 パッチ確認とPWAアイコン修正

## パッチ確認

| 対象 | 確認結果と対応 |
| --- | --- |
| Node.js | 24系を維持し、`.nvmrc`、`.node-version`、`engines`の基準を24.24.0へ変更。12月9日のセキュリティリリースに対応する。 |
| Vite | 7.3.7から7.3.8へ更新。公式の開発サーバー向けRCE修正を取り込む。公開された開発サーバーが対象で、通常のVercel静的配信とは区別する。 |
| 依存パッケージ | `npm audit`の指摘は全依存12件から0件、本番依存6件から0件。件数は推移依存による連鎖を含むパッケージの指摘数で、固有CVE数ではない。 |
| React / React DOM | lockfileは19.3.1。ブラウザの`createRoot`を使うSPAで、調査したRSC系アドバイザリの対象となる`react-server-dom-*`は使用していない。 |
| esbuild | 0.28.2を維持。確認した既知の問題の修正版以降。 |

`npm update`と、`--force`を使わない`npm audit fix`で互換範囲内の依存経路を修正した。`cross-spawn`は7.0.6から7.1.2、`typescript-eslint`は8.72.0から8.75.0へ更新した。

GitHubのmainには`cross-spawn` 2件、`glob` 1件、`minimatch` 1件のDependabot警告も確認した。この変更のlockfileでは該当する影響バージョンを更新・除去している。mainへの反映後に警告の再評価を確認する。

`googleapis`本体は159.0.0を維持する。`googleapis-common`は許可された8系の範囲で8.0.3から8.0.1へ解決され、固定されていた古い`gaxios` 7.1.3と、そこから続く`rimraf` / `glob` / `minimatch`の経路が除去された。安全な既存`gaxios` 7.3.1へ統合されている。「全ライブラリを最新版へ上げた」という変更ではない。

Vite 8、Google APIs 191、MUI 9、ESLint 10などのメジャー移行は今回のパッチに含めない。ESLint 9はインストール時にサポート終了の警告が出るため、プラグインの対応を含む開発ツール更新は別途検討する。

## Node.jsと本番の確認範囲

検証は公式SHA256と照合したNode.js 24.24.0のポータブル環境で実施した。OS全体のNode.jsインストールは変更していない。

Vercelプロジェクトの実設定は24.xであることを読み取り確認した。Vercelはminor / patchを管理するため、このmajor設定やビルド基準の変更だけで、本番Functionsが正確に24.24.0で実行済みとは断定しない。関数内の`process.version`は今回実測していない。本番反映は、この変更をmainへマージした後のGit連携デプロイで行う。

## PWAアイコン

手描きの音符パスをFont Awesome Free 7.3.1のClassic Solid `music`へ置き換え、公式原本との一致を確認した。アプリの背景色と白い音符を使い、SVGから次の画像を生成した。

- 通常用: 192px、512px。manifestの`purpose`は`any`。
- Android切り抜き用: 512px、完全不透明な背景。音符をmaskableの安全円内へ配置。
- Apple touch用: 180px、完全不透明な背景。OSによる角丸処理を前提にする。

HTMLとmanifestのアイコンURL、およびmanifest参照へバージョンを付け、旧Service Workerキャッシュと区別する。アプリID、scope、音源・歌詞の私用キャッシュは変更しない。既存ホーム画面アイコンへのOS側の更新タイミングは実機未確認。

帰属と変更内容は`public/icons/LICENSE.fontawesome.txt`、PNGの再生成手順は`scripts/generate-pwa-icons.mjs`に記録した。生成時だけ既存の`sharp`を使い、アプリへのFont Awesomeフォント、CDN、画像処理ライブラリの依存追加はない。

## 検証

Node.js 24.24.0で、`npm ci --ignore-scripts`によるlockfileからの再構築、production build、ESLint、security/client 145件、lyrics 38件の全183件が成功した。全依存・本番依存の再監査はいずれも0件。SVG原本パス、PNG寸法、maskableの安全領域、不透明背景を検証し、生成画像を目視確認した。

## 一次資料

- [Node.js December 2026 Security Releases](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)
- [Node.js 24.24.0](https://nodejs.org/en/blog/release/v24.24.0)
- [Viteの公式アドバイザリ GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7)
- [Reactの公式RSCアドバイザリ](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3)
- [VercelのNode.jsバージョン管理](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
- [Font Awesome公式music SVG](https://github.com/FortAwesome/Font-Awesome/blob/7.3.1/svgs/solid/music.svg)
- [Font Awesome Freeのライセンス](https://fontawesome.com/license/free)
