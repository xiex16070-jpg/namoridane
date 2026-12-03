# Namori Diary · 絵日記の閲覧と整理

[English](README.md) · [中文](README.zh-CN.md) · [日本語](README.ja.md)

Namori Diary は、なもりが Instagram に投稿した『ゆるゆり』の手描き絵日記をまとめた、非公式・非営利のファンアーカイブです。[なもりの Instagram](https://www.instagram.com/namoridane)

[公開サイトを見る](https://xiex16070-jpg.github.io/namoridane/) · [このサイトについて・更新内容](https://xiex16070-jpg.github.io/namoridane/about/)

## サイトの成り立ちと運営

このサイトは MIT ライセンスで公開された PayayaKamo/namoridane のソースコードをもとに開発され、Akari Akaza（@xiex16070-jpg）が独立して運営しています。元のプロジェクトとの同期は終了しており、サイトと収録内容の更新はこのリポジトリから公開します。[元のオープンソースプロジェクト](https://github.com/PayayaKamo/namoridane) · [運営者のプロフィール](https://github.com/xiex16070-jpg)

## オンライン管理画面

サイトメニューの**管理者ログイン**から、このリポジトリの管理者用 GitHub fine-grained token でログインします。対象は `xiex16070-jpg/namoridane` のみにし、**Contents → Read and write** を選択してください。**この端末でログイン状態を保持する**を選ぶと、ブラウザーがトークンを保存し、次回も利用できます。選択を外すと、保存期間は今のタブのセッション中に限られます。ログアウトすると保存したトークンが消去されます。[管理画面を開く](https://xiex16070-jpg.github.io/namoridane/admin/)

タイトル、ID、本文で項目を探し、絵日記の情報や翻訳、イラストと出典、ストーリー、人物紹介、相関図、サイトの文章を編集できます。イラストの差し替えでは JPEG・PNG・WebP の元ファイルを保存し、サムネイルを生成します。保存すると `main` にコミットされ、ビルド成功後に GitHub Pages へ反映されます。

## 収録内容

- **絵日記**は2期で全1,037日分を収録しています。日付・登場人物・タグから探したり、日付順に読んだりできます。
- **3言語での閲覧**に対応しています。日本語の原文、中国語と英語の訳文に加え、場面の補足や言葉遊びの注釈も3言語で読めます。
- **41本の連続ストーリー**と20人の登場人物、29の関係を収録。数か月を隔てて繰り返される台詞を読み比べたり、なもりの投稿から絵日記がLINEスタンプになるまでをたどったりできます。
- **その他のイラスト**には、『ゆるゆり』『大室家』の単行本の表紙、コラボイラスト、映画の宣伝ビジュアルを収録しています。横浜で開催のなもり画業20周年記念作品展「七森中美術部」と、一迅社20周年に寄せたなもりのお祝いイラストは、それぞれ公式の出典とクレジットを添えて紹介しています。[調査中の作品と出典（中国語）](docs/artwork-source-leads.zh-CN.md)
- **サイト**はパソコンとスマートフォンに対応し、ライトとダークのテーマを選べます。リポジトリの管理者は公開サイトから内容を更新できます。

---

## スクリーンショット

公開版で撮影した、デスクトップとスマートフォンの画面です。

| ホーム | カレンダー |
| --- | --- |
| ![ホーム](docs/screenshots/home.webp) | ![カレンダー](docs/screenshots/calendar.webp) |

| ギャラリー | 詳細（原文キャプション + 元投稿） |
| --- | --- |
| ![ギャラリー](docs/screenshots/gallery.webp) | ![詳細](docs/screenshots/detail.webp) |

| 日付で探す | 閲覧 |
| --- | --- |
| ![日付で探す](docs/screenshots/datefind.webp) | ![閲覧](docs/screenshots/reader.webp) |

| キャラクター図鑑 | ストーリー一覧 |
| --- | --- |
| ![キャラクター](docs/screenshots/characters.webp) | ![ストーリーライン](docs/screenshots/storylines.webp) |

| admin · データと書き戻し | スマホ · ホーム | スマホ · カレンダー |
| --- | --- | --- |
| ![admin データ](docs/screenshots/admin-data.webp) | ![スマホ ホーム](docs/screenshots/mobile-home.webp) | ![スマホ カレンダー](docs/screenshots/mobile-calendar.webp) |

> 管理用データ画面には、ローカル環境でリポジトリへの書き戻しを行う初期版の画面写真を使用しています。

---

## クイックスタート

```bat
:: Windows ワンクリック起動（初回は依存関係のインストール、インデックス生成、ブラウザ起動）
start.cmd
```

または手動で：

```bash
npm install
npm run dev          # インデックスを増分生成して http://localhost:5173/ を起動
npm run lint         # src/・scripts/・tests/ を ESLint で検査
npm run typecheck    # tsc -b
npm test             # Vitest を実行
npm run build:admin  # ローカル admin -> dist/
npm run build:public # 管理者ログインを含む公開サイト -> dist/
npm run preview      # 直前のビルドをプレビュー
```

ローカル開発とビルドには Node.js 24 を使用します。公開サイトとローカル管理画面には Preact 10 を採用しています。Vite でアプリをビルドし、公開用には各コーナー、絵日記、ストーリーごとに静的 HTML を生成します。

GitHub Pages 用のビルドは `/namoridane/` 以下で、Cloudflare Pages 用のビルドはドメインのルートで公開できます。[Cloudflare の設定とローカルでの確認手順（中国語）](docs/cloudflare.zh-CN.md) · [リニューアルの参考資料とライセンスの調査（中国語）](docs/design-resource-review.zh-CN.md) · [刷新内容と性能比較（中国語）](docs/frontend-renovation.zh-CN.md) · [SNS用紹介文](docs/share-copy.md)

`images/original/` にアーカイブがコミット済みのため、そのまま完全なサイトが生成されます。空のフォルダでも両方のビルドは成功し、取り込みコマンド付きの「画像はまだありません」空状態を表示します。

### npm スクリプト

| コマンド | 用途 |
| --- | --- |
| `npm run data` | 原本を走査し、サムネイル・大画像・`index.json`・シードを増分生成 |
| `npm run data:force` | キャッシュを無視してすべて再生成 |
| `npm run import -- "<dir>"` | 新しい画像フォルダを取り込み（ハッシュ重複排除・追跡可能な命名） |
| `npm run import:data -- <file.json> --target=public\|review` | エクスポートした JSON を `data/public.json` または `data/userdata.json` へ書き戻す（検証 + バックアップ） |
| `npm run ocr` | 任意・Windows 専用の OCR。レビュー画面の日付候補を事前入力（`data/ocr.json`） |
| `npm run dev` | `data` を実行してから Vite 開発サーバー（admin モード）を起動 |
| `npm run lint` | `src/`・`scripts/`・`tests/` を ESLint で検査 |
| `npm run typecheck` | TypeScript のプロジェクト検査（`tsc -b`、出力なし） |
| `npm test` / `npm run test:watch` | Vitest：絞り込み・ユーザーデータ・索引日付・公開データの間引き |
| `npm run build:admin` | admin ビルド：`data` + 型チェック + `vite build --mode admin` |
| `npm run build:public` | public ビルド：`data --mode=public` + 型チェック + `vite build --mode public` + プリレンダー、sitemap、`404.html` |
| `npm run purge` | `images/_trash/` の原本を完全削除 |
| `npm run preview` | `dist/` をプレビュー |
| `npm run deploy` | `build:public` 後に `dist/` を `gh-pages` ブランチへ push |

---

## 2 つのビルド、1 つのコードベース

`vite build` は `--mode admin|public` を受け取り、モードはコンパイル時定数 `__APP_MODE__` として公開されます。

| | `build:admin` | `build:public`（一般閲覧時） |
| --- | --- | --- |
| 対象 | ローカルの自分用 | GitHub Pages の訪問者 |
| レビュー・手動日付・人物タグ付け | あり | なし |
| タグ / キャラクター / 翻訳の編集 | あり | 読み取り専用 |
| ストーリーライン構築（shortcode 入力含む） | あり | 読み取り専用 |
| コレクション、入出力、除外エリア、一括操作 | あり | なし |
| ローカル JSON 書き戻し | dev サーバーのみ | ビルドに含まれない |
| 絵日記ギャラリーの索引 | 保管画像 1,123 枚 | 確認済みの絵日記 1,037 枚 |
| UI 言語 | 中国語 / 日本語 / 英語 | 中国語 / 日本語 / 英語 |
| 深いリンク | dev サーバーのフォールバック | 各ルート・各作品のプリレンダー HTML と `404.html` |
| 未確認の日付 | 推測としてレビュー用に表示 | 確認済みの日付のみ表示 |

ローカルのレビュー機能とファイル書き戻し用 API はローカル管理ビルドで使用します。公開サイトのオンラインエディターは管理者が開いたときに読み込まれます。

public の空状態は常に訪問者向けの文言（「準備中です。しばらくお待ちください」）で、管理者向けの案内は表示しません。

---

## インターフェース言語

公開画面の中国語・日本語・英語の文言は `data/site-copy.json` で管理します。言語は保存済みの `namori.locale`、次に `navigator.languages`、最後に中国語へフォールバック、の順で決まります。切り替えると `<html lang>` とドキュメントタイトルが即座に更新され、`localStorage` に記憶されます。完全な切り替えはサイドバー下部、上部バーには素早く切り替えるためのコンパクトな循環ボタンがあります。

中国語 UI のサイト名は「水母绘日记」、日本語と英語 UI は **Namori Diary** を表示します。数値と日付は現在の言語で `Intl` により整形され、admin と public で同じ言語設定を共有します。

---

## URL・静的ページ・SEO

ナビゲーションには History API を使い、絵日記ごとに固有の `/item/<id>/` があります。主な公開ページは `/`、`/calendar`、`/gallery`、`/reader`、`/search`、`/characters`、`/relations`、`/extras`、`/stats`、`/storylines`、`/about` です。管理用ビルドには `/tags`、`/collections`、`/diary-review`、`/review`、`/data` が加わります。

旧形式の `#/item/<id>` や `#/gallery` リンクは開いた時点で `history.replaceState` により新しい URL へ書き換えられ（履歴は増えません）、`href="#/…"` も横取りされるため、過去の共有リンクもそのまま使えます。

`npm run build:public` は各ルートと各作品のディレクトリ（作品ページ 1,037 件）へビルド済みシェルを複製し、ルートごとの `title`・`description`・canonical・Open Graph・JSON-LD を書き込みます。さらに `sitemap.xml`（ホーム、主要ルート、全作品、画像エントリ付き）を出力し、同じシェルを `404.html` として複製します。GitHub Pages では未知のパスに対してこれが返され、その後クライアントルーターが引き継ぎます。

---

## public サイトへのデータ公開

公開ビルドでは、コミット済みの `data/public.json` に `data/overlay.json` の絵日記の補足データを組み合わせます。その他のイラストの一覧には `data/extras.json` と `data/extras-locales.json` を使います。

### 方法 A：admin でエクスポートして書き戻す

1. admin の **データと設定** を開く。
2. **公開データ public.json をエクスポート** で公開用データのみをダウンロード（画像・キャプション・permalink・公開タグ・確認済み日付・Xiaohongshu / WeChat リンク）。
3. 同じページの **data/public.json へ書き込み** でリポジトリへ直接書き込み。`npm run dev`（admin モード）でのみ利用でき、本番ビルドではボタンと dev エンドポイントがコンパイル時に除去されます。
4. **レビューデータを書き込み** は完全なレビューデータを `data/userdata.json` に書き込みます（gitignore 済み・非公開内容を含む）。

書き込み前に必ず `.cache/data-backups/` へバックアップし、検証後にアトミックに書き込みます。書き込み先は `data/` 配下のみで、任意のパスは拒否されます。

### 方法 B：コマンドライン

```bash
npm run import:data -- "C:\Users\me\Downloads\public.json" --target=public
npm run import:data -- "C:\Users\me\Downloads\namori-diary-review.json" --target=review
```

不正または不一致のデータは上書きせずエラーで停止し、書き込み前にバックアップを作成します。

`data/public.json` は公開フィールドのみを保持します。メモ・分解メモ・翻訳下書きは除去され、日付も確認済みのみが出力されます。絵日記以外と確認した 86 枚は `excludedIds` に記録されるため、public ビルドの索引は 1,123 件ではなく 1,037 件となり、残り 86 枚は公開側へ出ません。ローカルデータが最後のエクスポートより新しい場合、admin に **未公開の変更あり** が表示されます。

---

## ディレクトリ構成

```
namoridane/
├─ images/
│  ├─ original/             # 画像アーカイブ（npm run import で置き換え）
│  └─ _trash/               # 削除済みで purge 待ちの原本（gitignored）
├─ data/
│  ├─ public.json           # build:public が使う公開シード（コミット済み）
│  ├─ userdata.json         # 完全なローカルレビューデータ（gitignored）
│  ├─ userdata.example.json # admin シード用の空スキーマ例
│  └─ ocr.json              # 任意の OCR 出力（コミット済み・admin のみ）
├─ docs/screenshots/        # README 用の実スクリーンショット（WebP）
├─ public/
│  ├─ namori_icon.webp      # サイトアイコン（PNG 32/48/180/192 と ICO のフォールバック付き）
│  ├─ characters/           # プリセットキャラクターの 512×512 プレースホルダー
│  ├─ og-cover.jpg          # Open Graph カバー画像
│  ├─ robots.txt            # クローラー向けルール
│  ├─ sitemap.xml           # 基本 sitemap（build:public で書き換え）
│  ├─ images/thumb/         # 480px WebP サムネイル（生成・gitignored）
│  ├─ images/large/         # 1400px WebP 大画像（生成・gitignored）
│  ├─ images/original/      # ダウンロード用の原本コピー（生成・gitignored）
│  └─ data/index.json       # アイテム索引（生成・gitignored）
├─ scripts/
│  ├─ build-index.mjs       # 原本 → 派生画像 → 索引 → シード
│  ├─ build-static-pages.mjs # ルート/作品の HTML、メタ情報、sitemap、404.html
│  ├─ import-images.mjs     # 新しい画像バッチの増分取り込み
│  ├─ import-data.mjs       # エクスポート JSON → data/*.json（検証 + バックアップ）
│  ├─ ocr-dates.mjs         # 任意の日付 OCR（Windows のみ）
│  └─ purge-trash.mjs       # images/_trash を完全削除
├─ src/
│  ├─ components/           # Layout / LocaleSwitch / SearchBar / ItemCard / 各ピッカー
│  ├─ i18n/                 # 言語判定と中国語 / 日本語 / 英語のメッセージ
│  ├─ lib/                  # router、dates、filtering、storage、publish、trash、canvas、
│  │                        # search、ストリーミング ZIP、SEO
│  ├─ state/store.tsx       # グローバル状態 + localStorage 永続化
│  ├─ views/                # home、calendar、gallery、detail、review、date-find、characters、
│  │                        # storylines、translations、stats、data、search、about
│  ├─ styles.css
│  └─ styles-views.css
├─ tests/                   # Vitest：絞り込み・ユーザーデータ・索引日付・公開データ
├─ vite.config.ts           # ローカル書き戻し用の dev 専用ミドルウェア
└─ .github/workflows/       # ci.yml（品質ゲート）と deploy.yml（Pages）
```

---

## 機能

| モジュール | 説明 |
| --- | --- |
| ブランドとテーマ | サイトアイコンは `namori_icon.webp` で、PNG/ICO の代替もあります。既定はライトで、選択したテーマはブラウザに保存されます。 |
| インターフェース言語 | 中国語 / 日本語 / 英語の完全なメッセージカタログ。言語は保存済みの選択またはブラウザ設定から決定し、サイドバーの切り替えと上部バーのコンパクトな循環ボタンで変更でき、ブラウザごとに記憶。`<html lang>`・タイトル・`Intl` 書式も追従 |
| URL と共有 | History ルーティングで各作品に `/item/<id>/`。旧 `#/…` リンクはその場で書き換え。プリレンダー HTML に canonical・Open Graph・JSON-LD、加えて `sitemap.xml` と `404.html` フォールバック |
| ホーム | 総数と対象年。**今日の一枚は同じ月日・年は不問**（同じ日は決定的に選択）で、カードに「YYYY 年 M 月 D 日」を表示。同月同日がなければ確認済み絵日記の最新へフォールバック。年・タグの概要 |
| カレンダー | サムネイル付き月グリッド。タイトル両側の前年 / 翌年ボタンと `←` / `→` で年を切り替え（月は下のセレクターで指定、入力欄フォーカス時は無効）。月タイトルと統計行をスティッキー表示。最古のデータ年から現在年までの連続した年タブ。初回は内容のある月へ自動移動（まず同月の近い年、次に最も近い月）。手動選択は常に優先 |
| ギャラリー | 月ごとの遅延読み込みメイソンリー。有効日付順。お気に入り / 未確認 / 翻訳状態の絞り込み。複数選択の一括操作（タグ・人物・コレクション・ストーリーライン）と、進捗表示・キャンセル対応のストリーミング原本 ZIP（最大 100 枚または 100 MB で自動分割） |
| 詳細 | 大きな画像と前後移動。公開日と日記日付を分離。原文キャプションと permalink。Xiaohongshu / WeChat リンクは値があるときだけ表示。サイズ・容量・ファイル名・shortcode。ダウンロード。タグ・メモ・お気に入り。人物チップ選択 |
| 人物タグ付け | `character` タグ次元を再利用：検索可能なチップ、クリックで付け外し、選択済みは先頭でハイライト、`↑`/`↓` + `Enter` のキーボード操作、その場で新規キャラクター作成。ギャラリーの複数選択で同じ人物を一括追加 / 削除。キャラクターページの登場回数は即時更新 |
| キャラクター図鑑 | 20人の人物紹介、登場回数、登場する作品の一覧。管理画面では人物の追加、表紙画像の切り抜き、アバターのアップロードができます。 |
| 相関図 | 部活や家族、学校での立場ごとに29の関係を掲載し、一緒に登場する絵日記を探せます。 |
| その他のイラスト | 単行本の表紙、イベント用イラスト、アニメの宣伝ビジュアルを、日付・出典・クレジットとともに掲載しています。 |
| 閲覧 | 全画面の連続閲覧、UI 自動非表示、Fullscreen API。セグメント **すべて / 絵日記** は既定が「絵日記」で、手動変更後は記憶。範囲切替時は最も近い項目へ移動し、空白になりません |
| 日付で探す | 検索欄に `20261117`、`2026-11-17`、`11-17`、`11/17` を入力、またはカレンダーの日をクリック。結果は縦 1 列のカード：日付と曜日、公開日、コピー可能な shortcode、permalink、折りたたみ可能なキャプション、Xiaohongshu / WeChat リンク。同年同日が複数年にまたがる場合は年ごとに縦並び。複数選択と、日付・年フォーカス・推定日の表示・タグ絞り込みを保持する共有リンク |
| ストーリーライン | カバー・タイトル・説明・枚数・日付範囲・最終更新のカード。**shortcode でストーリーライン作成**（改行・空白・カンマ・完全な Instagram リンク、重複は警告、作成前に順序と未一致をプレビュー、作成後に並べ替え可能）。章メモ・カバー・タグ・連続 / スライド閲覧・JSON/HTML 出力 |
| 絵日記レビュー | 未審査 / 絵日記 / 非絵日記 / すべてのキュー。大画像レビュー。OCR 候補と切り抜きプレビュー。推定日付 = 公開日 − 1 日。ワンキー確認。`N` で非絵日記。`←`/`→` でページ送り。進捗と残数。レビュー JSON のエクスポート。`/diary-review` は実際の URL |
| OCR | `npm run ocr` が画面に書かれた日付を読み取り `data/ocr.json` を生成。レビュー画面に最大 3 候補と信頼度を表示。Windows のみ・任意で、明瞭な日付文字に限られます |
| 検索と絞り込み | 複数フィールド検索（キャプション・shortcode・タグ・人物・メモ・翻訳・日付・模写メモ・コレクション・ファイル名）。最大 6 キーワードを空白や句読点で分割し、既定は AND、ヒットなし時は緩和案を提示。誤字を許容するあいまい一致。ヒット箇所のハイライト。`↑`/`↓` + `Enter` + `Esc`。最近の検索 8 件（クリア可能）。日付範囲・年 / 月・コレクション・お気に入り・翻訳状態と組み合わせ可能で、public ではメモ系と「未校正のみ」のコントロールを非表示 |
| タグ | 5 つの組み込み次元 + カスタム次元。作成・編集・削除、色、使用数、一括タグ付け |
| 翻訳 | 公開サイトでは原文・訳文・注釈を閲覧できます。管理画面には言語別の訳文欄、OCR の下書き、CSV/JSON の入出力があります。 |
| コレクション | 名前付きコレクション、複数選択で追加、ドラッグ並べ替え、カバー、閲覧、md/json/csv 出力 |
| 模写分解 | 構図 / 配色 / 線 / 表情のメモ、自動パレット、類似画像の提案 |
| インサイト | 概要カード（作品数・作画日数・最長連続・レビュー進捗）。月別バー、年別概要、タグ分布。キャラクターランキング。**人物の組み合わせ** はドーナツグラフで「単独 / ペア / グループ」タブと集計ルールを明示。**キャラクター共起** マトリクスは「主要キャラクター（全絵日記の 5% 以上に登場）/ 全キャラクター」を切り替え可能で、濃いセルほど共起が多く、最多ペアの要約とクリック絞り込み付き。10 体を超えると自動でコンパクト表示に。**関係ヒート** は登場数順のリングで、線が太いほど共通登場が多く、ホバーで強調・クリックで絞り込み；各キャラクターの **初登場と最新登場** から作品へ移動可能。**タグの変遷** は年別に各次元の上位 8。**テキストプロファイル** はキャプション長・頻出語・絵文字を集計。**データ信頼度** は確認済み / 推定 / 欠損の割合と月・年またぎのヒントを表示 |
| このサイトと連絡先 | サイトの成り立ちと独立運営、更新内容、作品のクレジット、リポジトリ、運営者のプロフィール、メールアドレス、サイト統計を掲載しています。 |
| データと設定 | 完全な注釈 JSON の入出力（マージまたは置換）、レビュー JSON、翻訳 CSV/JSON、公開シードのエクスポート、**dev 専用の書き戻し**、ストレージ使用量、クリーンアップ待ち一覧、リセット、スキーマとショートカット。保存容量不足・破損・利用不可のときは理由を示すバナーと **注釈 JSON をすべてエクスポート** / **保存を再試行** を表示 |
| スマホ向けレイアウト | 折りたたみ可能な上部検索、サムネイルが見えるコンパクトなカレンダー、全幅で等分される閲覧セグメント、固定 100vh を使わない、タップ時の青いハイライトなし |

### キーボードショートカット

| キー | 動作 |
| --- | --- |
| `←` / `→` | 詳細と閲覧で前 / 次。カレンダーで前年 / 翌年（入力欄フォーカス時は無効） |
| `Esc` | 詳細・モーダル・スマホ検索パネルを閉じる |
| `/` | グローバル検索にフォーカス |
| `↑` / `↓` | 検索候補が開いているときに上下移動 |
| `R` | ランダムに 1 枚 |
| `F` | 管理画面で現在の画像をお気に入りに登録 |
| `Enter` | レビューで確認して次へ。選択 UI では入力名で作成 / 追加 |
| `N` | レビューで非絵日記としてマーク |
| `1` / `2` | 公開サイトの作品詳細で情報と翻訳を開きます。管理画面では `2` で模写分解を開きます。 |
| `?` | ショートカットパネル |

---

## 画像の出所と命名

`scripts/build-index.mjs` は次の順でソースディレクトリを解決します：

1. CLI 引数：`--src="D:\path\to\images"`
2. 環境変数：`NAMORI_SRC`
3. リポジトリのアーカイブ：`images/original/`（空なら自動作成）

ファイル名は追跡可能である必要があります：

```
YYYY-MM-DD-<11 文字の shortcode>[-n].jpg
unknown-<元のファイル名>.jpg
```

接頭辞は Instagram の **公開日**（`publishedAt`）。複数画像の投稿は `-0 / -1 / …` の接尾辞を使い、`postCount` と安定した `id` を計算します。原文キャプションは `caption`、元投稿リンクは shortcode から生成します。

### 日付ルール

- 公開日はファイル名から取得します。
- 画面に手書きされた日記の日付は **人が確認** します。黙って推測しません。
- OCR は信頼度付きの候補を最大 3 つ提示し、年は公開日に最も近い値で推定します。OCR はヒントであり事実ではありません。
- 有効な OCR 結果がない場合、レビュー画面は **公開日 − 1 日** を **推定** として事前入力します（月・年の境界も正しく繰り上げ）。
- 確認済みの日付のみが `data/public.json` に入ります。public は推測を日付として提示しません。

---

## データ構造

### 1. アイテム索引 — `public/data/index.json`

ビルドが生成し、フロントエンドは読み取り専用：

```jsonc
{
  "version": 9,
  "generatedAt": "2026-11-17T00:00:00.000Z",
  "datasetId": "…",
  "count": 1123,
  "years": { "2021": 258, "2022": 401, "2023": 155, "2024": 308, "2025": 1 },
  "items": [
    {
      "id": "2021-06-01-CPlLQUStuZq",
      "shortcode": "CPlLQUStuZq",
      "file": "2021-06-01-CPlLQUStuZq.jpg",
      "postIndex": 0,
      "postCount": 1,
      "category": "diary",                 // diary = 確認済み絵日記、other = 絵日記以外と確認済み
      "includedInPublic": true,            // 絵日記以外の 86 枚は false
      "publishedAt": "2021-06-01",
      "dateKnown": true,
      "inferredYear": 2021,
      "inferredMonth": 5,
      "inferredDay": 31,
      "caption": "#ゆるゆり活動日記 …",
      "thumb": "images/thumb/2021-06-01-CPlLQUStuZq.webp",
      "large": "images/large/2021-06-01-CPlLQUStuZq.webp",
      "original": "images/original/2021-06-01-CPlLQUStuZq.jpg",
      "w": 1080,
      "h": 1350,
      "color": "#e8dccb",
      "ocr": { "rawText": "5月31日", "candidates": [] },
      "suggestedDiaryDate": { "year": 2021, "month": 5, "day": 31 }
    }
  ]
}
```

`category` / `includedInPublic` は `data/public.json` のレビュー結論（`excludedIds`）に由来します。admin ビルドは 1,123 件すべてを保持し、public ビルドは `includedInPublic: false` の項目を除外するため、確認済み絵日記の 1,037 件だけを索引します。

public モードでは `inferred*`・`ocr`・`suggestedDiaryDate` を除去しますが、`caption` と `shortcode` は詳細ページ用に残します。

### 2. ユーザーデータ v2 — `localStorage` / 入出力

ストレージキー：`namori.diary.userdata.v2`。型定義は [`src/types.ts`](src/types.ts)。

```jsonc
{
  "version": 2,
  "datasetId": "…",
  "dimensions": [{ "id": "character", "name": "人物/キャラクター", "order": 0, "builtIn": true }],
  "tags": [{ "id": "t_xxx", "name": "赤座灯里", "dimensionId": "character", "color": "#c96f4a" }],
  "characters": [{ "id": "t_xxx", "avatarItemId": "…", "avatarCrop": { "cx": 0.5, "cy": 0.5 } }],
  "collections": [{ "id": "c_xxx", "name": "模写参考", "itemIds": ["…"] }],
  "storylines": [{
    "id": "story_xxx",
    "title": "夏の一週間",
    "blocks": [
      { "id": "block_1", "type": "image", "itemId": "…" },
      { "id": "block_2", "type": "note", "text": "第 2 章：雨の日" }
    ],
    "published": true
  }],
  "items": {
    "2021-06-01-CPlLQUStuZq": {
      "tags": ["t_xxx"],
      "favorite": true,
      "reviewed": true,
      "excluded": false,
      "note": "非公開メモ",
      "date": { "year": 2021, "month": 5, "day": 31, "confirmed": true, "source": "manual" },
      "study": { "composition": "", "palette": "", "memo": "" }
    }
  }
}
```

- レビュー状態は `reviewed` + `excluded`：`false/false` 未審査、`true/false` 絵日記、`true/true` 非絵日記。
- `deleted` はすべてのビューと公開シードから除外し、原本は `images/_trash/` へ移動します。
- `date.source` は `inferred` / `published` / `manual`。`confirmed: true` のみ public に表示されます。
- 登場人物は `character` 次元の通常タグで、並行する別データはありません。

上記のサンプル値は説明用です。実際のデータには入力した名前がそのまま入ります。

### データセットのバージョンとリセット

`index.json` はファイル一覧とバイト数から作られた `datasetId` を持ちます。id が変わると（新しい取り込み・画像削除）、アプリは以前の注釈を破棄して新規に開始します。**データと設定 → ローカル注釈を消去** でいつでもリセットできます。公開シードに `datasetId` はなく、public 側が読み込み後に公開索引へ紐づけます。

---

## 増分ビルド

- キャッシュ：`.cache/images.json`、キーは `file:target-size:mtime`。
- `npm run data` を再実行すると未変更の画像を再利用し、通常 1 秒程度で完了します。
- `npm run data:force` で強制再生成。
- レビューや注釈は画像アーカイブに触れません。索引が変わるのはソースファイルを増減したときだけです。

---

## 新しい画像バッチの追加

```bash
npm run import -- "C:\path\to\new\images"
```

通常の画像フォルダと **Instagram 保存ページのディレクトリ** の両方に対応します。

1. `.jpg` / `.jpeg` を再帰走査し、ページ資材や PNG/WebP の UI 画像は無視します。
2. 埋め込みページ JSON、GraphQL レスポンス、base64 `_DataURI` から `shortcode`・`taken_at`・画像 URL・キャプションを解析します。
3. 重複排除はファイル内容の SHA-256。既存ファイルやバッチ内重複はスキップします。
4. 日付を復元できない画像は `unknown-<shortcode>.jpg` となり、手入力待ちとして残ります。
5. ファイルをコピーするだけで、ソースディレクトリは変更しません。同じフォルダの再取り込みは冪等です。

その後 `npm run data`（またはビルド）で派生画像を生成し、索引を更新します。

---

## 絵日記の日付レビュー（原本は変更しません）

1. admin で **絵日記レビュー**（`/diary-review`）を開く。旧 `#/diary-review` は自動的に書き換えられます。
2. OCR 結果があれば候補を、なければ **公開日 − 1 日** を **推定** として事前入力。
3. `Enter` で確認して次へ、`N` で非絵日記、`←` / `→` でページ送り。
4. 進捗行に確認済み / 総数と残数を表示。
5. レビュー JSON をエクスポートしてバックアップ・復元できます。インポートはレビュー状態と確認済み日付のみを更新します。
6. 結果は **data/public.json へ書き込み** / **レビューデータを書き込み**（dev）または `npm run import:data` で書き戻します。

この流れで原本を切り抜く・改名する・上書きする・削除することはありません。

---

## 無関係な画像の削除

1. 詳細ページまたはギャラリーの複数選択で **削除** を押す。
2. 確認モーダルの後、すべてのビューと公開シードから即座に消え、原本は `images/_trash/` へ移動します。
3. 短期間は **元に戻す** トーストで復元できます。
4. **データと設定 → クリーンアップ待ちの原本** で個別に **復元**、または **クリーンアップを実行** で完全削除（`npm run purge` でも可）。

public ビルドには削除エンドポイントも削除コードパスも含まれません。

---

## 品質ゲート

次の 4 コマンドはローカルと CI で同一です：

| コマンド | 検査内容 |
| --- | --- |
| `npm run lint` | アプリ・スクリプト・テストを ESLint で検査 |
| `npm run typecheck` | TypeScript のプロジェクト検査（出力なし） |
| `npm test` | Vitest でギャラリーの絞り込み、ユーザーデータ、日付、公開・補足データ、その他のイラスト、相関図を確認します。 |
| `npm run build:public` | 実際のデプロイ産物そのもの（データ間引き・プリレンダー・sitemap を含む） |

`.github/workflows/ci.yml` はすべての Pull Request と `main` 以外のブランチへの push でこの流れを実行します。`.github/workflows/deploy.yml` は `main` で同じ検査を再度通してから Pages の成果物をアップロードするため、失敗するとデプロイされません。

---

## GitHub Pages へのデプロイ

[当サイトのリポジトリ](https://github.com/xiex16070-jpg/namoridane)からデプロイします。

`vite.config.ts` では公開ビルドのベースパスを `/namoridane/` に設定しています。

`.github/workflows/deploy.yml` は品質ゲートを実行し、`npm run build:public` でビルドして `dist/` を Pages の成果物としてアップロードし、`actions/deploy-pages` で公開します。成果物には各ルートと各作品の HTML、`sitemap.xml`、`robots.txt`、`404.html` フォールバックが含まれます。

1. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択。
2. `main` を push してワークフローの完了を待つ。
3. [公開サイト](https://xiex16070-jpg.github.io/namoridane/)を開く。

push 前に `data/public.json` がコミットされていることを確認してください。ない場合 public ビルドにデータが入りません。

---

## 注意と制限

- OCR は任意かつ Windows 専用（PowerShell WinRT、追加依存なし）。レビュー補助であり、日付は必ず人が確認します。
- Instagram のコメントは取得していません。コメントを捏造せず、空のコメント欄も残しません。
- 日付は確認後にのみ公開され、推測が事実として表示されることはありません。
- 言語は保存済みの選択（`namori.locale`）またはブラウザ設定で決まり、サーバー側の言語ネゴシエーションはありません。
- 注釈データはブラウザの `localStorage` 容量に制限されます。admin は現在の使用量を表示し、保存に失敗したときは案内と JSON バックアップを提供します。データが多い場合は定期的にエクスポートして整理してください。
- デプロイ成果物は原本と WebP 派生画像を含み約 260 MB です。軽くしたい場合は `scripts/build-index.mjs` で大画像サイズを下げるか原本を外してください（ダウンロード機能は失われます）。

---

## 著作権

絵日記のイラストの著作権は、なもりに帰属します。単行本の表紙、コラボイラスト、アニメの宣伝ビジュアルの著作権は、それぞれの権利者に帰属します。このサイトは個人の非営利の閲覧・学習を目的としており、各作品の詳細ページに出典とクレジットを掲載しています。

## ライセンス

MIT ライセンスは当サイトのソースコードにのみ適用されます。元の著作権表示は `Copyright (c) 2026 PayayaKamo` です。[MIT ライセンス全文](LICENSE)
