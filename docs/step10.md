# step10 定数を一か所に集める、ROUTES と CATEGORIES

> ゴール。`src/constants/index.ts` に `ROUTES` と `LISTING_CATEGORIES`、`LISTING_CATEGORY_VALUES` が `as const` で定義され、アプリのどこからでも `import { ROUTES } from "@/constants"` で呼び出せる。

> 前提条件。step09 まで完了、CSS 系の土台一式。

ここから少し毛色が変わります。これまで見た目の CSS、フォント、アニメを整備してきました。次の 2 step、step10 と step11 はコードの裏方、定数ファイルを整えます。

本教材で星野さんに守ってほしいルールの 1 つが、文字列をハードコードしない、マジックナンバーを避ける、です。この step ではその土台を作ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| 定数ファイル | アプリ全体で使う変わらない値を 1 箇所にまとめたファイル |
| `as const` | TypeScript の強力な型指定。リテラル値を固定して書き換え不可にする |
| `ROUTES` | URL パスの一覧。`/listings` や `/dashboard` など |
| `LISTING_CATEGORIES` | 物件のカテゴリ選択肢。一軒家、マンション、個室、シェアルーム |
| `typeof X[keyof typeof X]` | オブジェクトから union 型を作る定石パターン |

---

## 10-1. 台本の登場人物リスト

映画の台本には、最初に登場人物リストと主なロケ地一覧が書かれます。本編で役者名や地名が出てくるたびに、リストと照らし合わせて、ああ、この人か、と理解できます。

アプリも同じです。URL、つまりロケ地や選択肢、登場人物を全部の tsx ファイルに散らばせると、後で全部 `/listings` を `/stays` に変えよう、となったとき、grep で 100 箇所直す羽目になります。定数を一か所に集約しておけば、その 1 箇所を直すだけで全体に反映されます。

### 集約前後の比較

| | ハードコード散らばし | 定数集約 |
|---|---|---|
| 例え | 登場人物の名前を台本の各場面で別々に書く | 最初に登場人物リストを用意してあとは役名だけ |
| 書き方 | `<Link href="/listings">宿を探す</Link>` | `<Link href={ROUTES.LISTINGS}>{HERO_COPY.guest.ctaPrimary}</Link>` |
| 変更の影響 | 100 箇所 grep | 1 箇所 |
| 利点 | 最初は書きやすい | タイポが減る、IDE 補完が効く、文言一覧性が上がる |

> この比喩が対応する範囲。同じ値を複数箇所で使うなら名前をつけて集約、という原則
>
> 対応しない範囲。1 回しか使わない値まで定数化する必要はない、そこまでやると逆に読みにくい。2 箇所以上で使うが目安

### CLAUDE.md の原則

本プロジェクトには `CLAUDE.md` というコーディング規約があり、絶対ルールとして以下が書かれています。

- 文字列をハードコードしない
- マジックナンバーを避ける
- 定数の重複定義をしない

この step で作る `src/constants/` フォルダがその受け皿になります。

---

## 10-2. 実際にやってみる。`src/constants/index.ts` を作る

### フォルダを作る

```powershell
mkdir src\constants
```

Git Bash なら `mkdir -p src/constants` です。

### `src/constants/index.ts` を作成

VS Code で `src/constants/index.ts` を新規作成し、以下を貼り付けて保存します。

```ts
export const LISTING_CATEGORIES = [
  { value: "一軒家", label: "一軒家" },
  { value: "マンション", label: "マンション" },
  { value: "個室", label: "個室" },
  { value: "シェアルーム", label: "シェアルーム" },
] as const;

export const LISTING_CATEGORY_VALUES = LISTING_CATEGORIES.map((c) => c.value);

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  LISTINGS: "/listings",
  LISTING_DETAIL: (id: string) => `/listings/${id}`,
  DASHBOARD: "/dashboard",
  HOST_DASHBOARD: "/host/dashboard",
  HOST_LISTING_NEW: "/host/listings/new",
  HOST_LISTING_EDIT: (id: string) => `/host/listings/${id}/edit`,
} as const;
```

### これで何ができる？

```tsx
// 他のファイルから:
import { ROUTES, LISTING_CATEGORY_VALUES } from "@/constants";

<Link href={ROUTES.LISTINGS}>宿を探す</Link>
<Link href={ROUTES.LISTING_DETAIL("abc-123")}>詳細</Link>
// → /listings/abc-123

console.log(LISTING_CATEGORY_VALUES);
// → ["一軒家", "マンション", "個室", "シェアルーム"]
```

---

## 10-3. このコードのポイント。`as const` の 3 重効能

`as const` は TypeScript の強力な型指定で、3 つの効能があります。

### 効能 1、リテラル型の固定

`as const` なしの場合はこう。

```ts
const ROUTES = { HOME: "/" };
// 型: { HOME: string }
```

`as const` あり。

```ts
const ROUTES = { HOME: "/" } as const;
// 型: { readonly HOME: "/" }   ← "/" というリテラルまで記憶
```

違いはこう。

- なしでは `ROUTES.HOME` の型は `string`。他の文字列を代入できるし、`/` という具体的な値は型レベルでは忘れられている
- ありでは `ROUTES.HOME` の型は `"/"` というリテラル型。`/` であると型が記憶し続ける

### 効能 2、readonly 化、書き換え不可

```ts
const ROUTES = { HOME: "/" } as const;
ROUTES.HOME = "/new";
// TS エラー: Cannot assign to 'HOME' because it is a read-only property.
```

意図せず定数が書き換わる事故を型レベルで防ぎます。

### 効能 3、union 型の派生が楽

```ts
type Route = typeof ROUTES[keyof typeof ROUTES];
//   ^ "/" | "/login" | "/listings" | ((id: string) => string) | ...
```

`typeof X[keyof typeof X]` というパターンで、オブジェクトの値全部を union 型にできます。後で、ROUTES のどれかを引数に取る関数を書くとき、型が強く効きます。step21 以降でこのパターンを活用します。

---

## 10-4. 関数プロパティも OK

`ROUTES.LISTING_DETAIL` を注目してください。

```ts
LISTING_DETAIL: (id: string) => `/listings/${id}`,
```

これは関数ですが、`ROUTES` オブジェクトの中に入れる書き方です。使うときはこう。

```tsx
<Link href={ROUTES.LISTING_DETAIL("abc-123")}>
  詳細を見る
</Link>
// → href = "/listings/abc-123"
```

テンプレートリテラル、`` ` ` `` で動的に組み立てる URL を、型安全に扱えます。

> 💡 なぜ `/listings/` と id を手書きしないの？
> `"/listings/" + id` と書くのでも動きますが、`ROUTES.LISTING_DETAIL(id)` なら次のメリットがあります。URL 形式が 1 箇所で管理される、将来 `/stays/${id}` に変えるのも容易。ID を渡し忘れるミスを防げる、`ROUTES.LISTING_DETAIL()` だと TS エラー。IDE 補完が効く。

---

## 10-5. `LISTING_CATEGORY_VALUES` の狙い

```ts
export const LISTING_CATEGORY_VALUES = LISTING_CATEGORIES.map((c) => c.value);
// => ["一軒家", "マンション", "個室", "シェアルーム"]
```

`LISTING_CATEGORIES` は `{ value, label }` のオブジェクト配列ですが、値だけの配列が欲しい場面があります。

- フォームのバリデーション。入力された category が定められた値のどれかかチェック
- データベース操作。value だけを WHERE 句に渡す

これを事前に `.map` で派生させておくことで、使う側がシンプルになります。後の step36、`listing-form.ts` で使います。

---

## 10-6. Q&A

### Q1. `as const` と `readonly` の違いは？

`readonly` はオブジェクトの個々のプロパティに付与する型修飾子です。

```ts
type Route = { readonly path: string; readonly name: string; };
```

`as const` は値の推論を変える演算子。リテラル型にして、かつすべてを readonly に。

`as const` はリテラル値まで固定してくれるのが強みです。`readonly` だけだと型の幅は縮まりません。

```ts
const A = { path: "/" } as { readonly path: string };
// A.path の型: string

const B = { path: "/" } as const;
// B.path の型: "/"
```

union 型を派生させるなら `as const` 必須です。

### Q2. `typeof X[keyof typeof X]` でエラーが出る

エラー例は、`Type '[keyof typeof X]' cannot be used to index type 'X'`。

原因の多くはこう。

- `X` の宣言が `const` ではなく `let` になっている
- `as const` が付いていない
- `X` の中にメソッドが混ざっている。関数型を union に含めると期待と違う型になる

対処として、純粋な値だけのオブジェクトなら `as const` で OK。関数プロパティがあるときは、値だけ別定数に抽出します。

```ts
const ROUTE_PATHS = {
  HOME: "/",
  LOGIN: "/login",
  // 関数以外
} as const;
type RoutePath = typeof ROUTE_PATHS[keyof typeof ROUTE_PATHS];
//   ^ "/" | "/login" | ...
```

### Q3. `const` の値を上書きしたい場面、テスト時など

本番コードでは上書きしない方針ですが、テストやローカル動作確認で一時的に上書きしたいときがあります。

`as const` は型レベルで readonly にしているだけで、実行時には書き換え可能です。ただし TS コンパイラが許さない。本当に上書きしたいならこう。

```ts
// 型チェックを一時的にすり抜ける（本教材では非推奨）
(ROUTES as any).HOME = "/new";
```

ただし、本教材では `as`、`any`、`!` を禁止ルールにしているので、この書き方は使いません。テスト時の URL 変更が必要なら、テスト用の別定数を用意するのが正攻法。

### Q4. TypeScript のバージョンで `as const` の挙動差がある？

TS 4.9 以降を推奨します。TS 3.4 からサポートはされていますが、古いバージョンでは一部のエッジケース、ネストしたリテラル型の推論などで動作が異なります。

本教材は `create-next-app@15.5` で TypeScript 5 系が自動インストールされるので、気にしなくて OK。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/constants/index.ts` に `LISTING_CATEGORIES`、`LISTING_CATEGORY_VALUES`、`ROUTES` が書かれている
- [ ] `ROUTES` の末尾に `as const` が付いている
- [ ] VS Code で `ROUTES.HOME` にカーソルを当てると、型が `readonly "/"` と出る。リテラル型が保持されている
- [ ] `ROUTES.LISTING_DETAIL("abc")` と書くと、戻り値の型が `string`。`/listings/${string}` のように詳細型推論されるかはバージョン依存

</details>

---

## よくあるつまずき

### `import { ROUTES } from "@/constants"` が `Cannot find module` エラー

`src/constants/index.ts` がないか、保存されていません。ファイル名とパスを再確認してください。`index.ts` という名前なので、import 時は `"@/constants"` で OK。`"@/constants/index"` と書かなくて良い。

### `ROUTES.HOME = "/new"` を書いたら TS エラー

正常動作です。`as const` で書き換え禁止になっています。本当に変えたいなら `ROUTES` 自体を書き換えるか、別の定数を用意してください。

### `typeof ROUTES[keyof typeof ROUTES]` が予期せぬ union 型になる

ROUTES に関数プロパティの `LISTING_DETAIL` や `HOST_LISTING_EDIT` が含まれているため、関数型も union に混ざります。文字列だけの union が欲しいならこう。

```ts
type RouteValue = typeof ROUTES[keyof typeof ROUTES];
// 含まれる型: "/" | "/login" | ... | ((id: string) => string)

// 関数型を除外したい場合
type RouteStringValue = Extract<RouteValue, string>;
// 含まれる型: "/" | "/login" | ... (関数除外)
```

### 日本語ファイル名やキーで Windows ファイル保存エラー

キー名、`LISTING_CATEGORIES` などは英語で書くのが安全です。value には日本語を入れても問題なし。Windows 独自の環境依存エンコーディング問題は、通常 UTF-8 で保存していれば起きません。

---

## 次のステップへ

ルートとカテゴリの定数ができました。次の step11 では、数値系の定数、色、アニメ時間、画像数上限などを `src/constants/theme.ts` に、全日本語コピー、Brand 名、Hero 見出し、エッセイ本文などを `src/constants/copy.ts` にまとめます。2 ファイル書き終えれば Phase A、土台は完了です。

次は [step11 テーマ定数とコピー定数を定義する](./step11.md) へ。
