# step37 daterange 文字列を Date に戻すパーサー（Phase F 完成）

> ゴール。`src/lib/supabase/utils/date-range-parser.ts` で、DB から返る `"[2026-05-01, 2026-05-05)"` 形式の文字列を JavaScript の Date オブジェクトに戻せる。Phase F（データ層）が完成する。

> 前提条件。step36 まで完了していて、listing-form.ts ができていること。

Phase F の最後です。小さなユーティリティですが、ダッシュボード（step53）で予約を表示するときに必須です。`duration` カラムは DB では daterange 型ですが、JS では文字列として来るので、逆変換が要ります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| 正規表現（regex）| 文字列パターンマッチの記法。たとえば `/^[[(](...)[)\]]$/` |
| `parseISO`（date-fns）| ISO 8601 文字列を Date に変換する関数 |
| 3 段階フォールバック | null、regex 不一致、parseISO 失敗の順で、throw しない堅牢設計 |

---

## 37-1. 文字列から日付を取り出す

DB が返す `duration` 列はこんな形です。

```
"[2026-05-01, 2026-05-05)"
```

目視なら 2026/5/1 から 2026/5/4 の 4 泊予約です。JS の Date にするには、2 つの Date オブジェクトに分解する必要があります。

正規表現で 2 つの日付文字列を取り出して、`parseISO` で Date に変換します。失敗時は null を返します。

> この比喩が対応する範囲。フォーマット変換、つまり string から Date × 2 への変換。
>
> 対応しない範囲。タイムゾーン変換は別途 `date-fns-tz` が必要ですが、本教材では不要です。

---

## 37-2. 実際にやってみる。`date-range-parser.ts`

`src/lib/supabase/utils/date-range-parser.ts` を次の内容で作ります。

```ts
import { parseISO } from "date-fns";

const DATERANGE_PATTERN = /^[[(]"?([^",]+)"?,\s*"?([^")\]]+)"?[)\]]$/;

export const parseDateRange = (
  durationStr: string | null,
): { startDate: Date | null; endDate: Date | null } => {
  if (!durationStr) return { startDate: null, endDate: null };

  const matches = durationStr.match(DATERANGE_PATTERN);

  if (!matches || matches.length < 3) {
    console.warn(`Invalid duration format: ${durationStr}`);
    return { startDate: null, endDate: null };
  }

  try {
    return {
      startDate: parseISO(matches[1].trim()),
      endDate: parseISO(matches[2].trim()),
    };
  } catch (error) {
    console.error("Error parsing date range:", error);
    return { startDate: null, endDate: null };
  }
};
```

---

## 37-3. このコードのポイント

### 37-3-1. 正規表現 `/^[[(]"?([^",]+)"?,\s*"?([^")\]]+)"?[)\]]$/`

複雑ですが、分解するとこうです。

| 部分 | 意味 |
|---|---|
| `^[[(]` | 先頭が `[` か `(` |
| `"?` | 任意のダブルクオート |
| `([^",]+)` | キャプチャ 1。カンマでないもの連続、つまり start date |
| `"?,\s*"?` | ダブルクオートとカンマと空白とダブルクオート |
| `([^")\]]+)` | キャプチャ 2。終端記号でないもの連続、つまり end date |
| `"?[)\]]$` | `)` か `]` で終わる |

PostgreSQL の daterange 出力には `["2026-05-01","2026-05-05")` のようにダブルクオート付きの場合もあるため、`"?` でオプショナルに対応します。

### 37-3-2. `parseISO` の挙動

```ts
parseISO("2026-05-01")  // → Date(2026, 4, 1)
parseISO("not-a-date")  // → Invalid Date（構文 OK、値が変）
```

正規表現でフォーマットが合っていれば parseISO は通常成功します。念のため try-catch で包みます。

### 37-3-3. 3 段階フォールバック

```ts
// 1. null input
if (!durationStr) return { startDate: null, endDate: null };
// 2. regex unmatch
if (!matches) return { startDate: null, endDate: null };
// 3. parseISO throws (rare)
try { ... } catch { return { startDate: null, endDate: null }; }
```

throw しない設計です。呼び出し側は常に `{ startDate, endDate }` オブジェクトを受け取れます。null チェックで分岐すれば OK です。

### 37-3-4. `date-fns` を使う理由

JS 標準の `new Date("2026-05-01")` でも動きますが、ブラウザと Node で解釈が微妙に違う問題があります。タイムゾーン絡みの挙動が揃いません。失敗時も `Invalid Date` オブジェクトを返すだけで、エラーにならないので気づきにくいです。

`date-fns` の `parseISO` は ISO 8601 を厳格にパースするので、標準化された挙動になります。他の date-fns 関数（`format`、`addDays` など）とも統一運用できます。

---

## 37-4. Q&A

### Q1. 正規表現を使わず `durationStr.split(",")` ではダメ？

書けばこうなります。

```ts
const [start, end] = durationStr.slice(1, -1).split(",").map((s) => s.trim());
```

動きますが、`[` や `)` の前後のクオートに未対応で、`[start, end)` の `[` や `)` も残ってしまい、柔軟性がありません。正規表現の方が堅牢です。

### Q2. タイムゾーンの扱いは？

`parseISO("2026-05-01")` はローカル時刻の 00:00:00 として解釈されます。Supabase 側は UTC です。日付のみの比較なら問題ありません。本教材は日付単位で扱うのでタイムゾーン変換は不要です。

### Q3. `matches.length < 3` の 3 って何？

`.match()` の戻り値はこうです。`[0]` がマッチ全体、`[1]` がキャプチャ 1（start）、`[2]` がキャプチャ 2（end）です。なので 3 要素必要です。2 つのキャプチャを取るには最低 3 要素の配列が返ります。

### Q4. Windows で date-fns のインストールが遅い

`react-day-picker` 経由で自動インストールされているはずです（step04）。`npm list date-fns` で確認してください。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/supabase/utils/date-range-parser.ts` が作られた
- [ ] 正規表現で daterange 文字列を 2 日付に分解している
- [ ] `parseISO` で Date 化している
- [ ] 3 段階フォールバックで throw しない
- [ ] TypeScript エラーが出ない

</details>

---

## よくあるつまずき

### regex が一致しない

PostgreSQL の出力形式が想定と違います。`console.log(durationStr)` で実値を確認してください。ダブルクオートあり無し、スペースの有無などを見ます。

### `parseISO` が Invalid Date を返す

日付文字列の形式が違います。`"2026-05-01"` が期待形式です。年月日のみで OK です。

### date-fns の typing エラー

バージョンが古い可能性があります。`npm update date-fns` を試してください。

---

## 🎉 Phase F 完了

Phase F（データ層）の 9 step が完了しました。

| step | 作ったもの |
|---|---|
| step29 | listings 読み取り（get、getById）|
| step30 | listings 書き込みと host |
| step31 | reservations（daterange と EXCLUDE 連動） |
| step32 | images CRUD |
| step33 | Storage アップロード |
| step34 | validation 3 段防御 |
| step35 | FormData ヘルパー |
| step36 | listing-form バリデーション |
| step37 | date-range-parser |

### Phase F の要点

`"use server"` で Server Actions 化しました。`Tables<"xxx">` や `TablesInsert`、`TablesUpdate` の型ヘルパーを活用しました。所有者チェック、つまり `.eq("user_id", ownerId)` の多層防御を入れました。daterange と EXCLUDE で race condition に対応しました。MIME とサイズと magic number の 3 段 validation を書きました。`as` 禁止を徹底して、`typeof` や `isString` などの型絞り込みで乗り切りました。

### 本体 `src/` との成果物比較

Phase F で作ったファイルは、本体 `src/` のデータ層とバイト単位で同じです。本教材のコードブロックを貼り付ければそのまま動きます。

---

## 次のステップへ

次は Phase G（一覧、詳細）に入ります。step38 から step40 の 3 step で `/listings`（一覧と FilterBar）と `/listings/[id]`（詳細）を実装します。ここで初めて、DB からのデータをブラウザに見せるページができます。

> 💡 番号シフト
> 当初 spec では Phase F が step29 から step39（区切り step を 2 つ追加）の予定でしたが、実装効率のため区切り step を step37 の末尾に統合し、Phase F を step29 から step37 の 9 step に圧縮しました。Phase G 以降は当初予定より 2 番小さい番号になっています。spec の step40 から step42 が実際の step38 から step40 に対応します。

次は [step38 /listings 一覧ページと FilterBar（前半）](./step38.md) へ。
