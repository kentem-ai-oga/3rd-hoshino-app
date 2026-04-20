# step45 reservation-intent、予約下書きの一時保存

> ゴール。`src/lib/reservation-intent.ts` で localStorage に予約下書きを保存、復元できるようにする。保存する情報は物件 ID、日程、人数で、有効期限は 10 分。

> 前提条件。step44 まで完了していて、Header の認証連動が動くこと。

未ログインで予約ボタンを押したユーザーを `/login` へ送り、ログイン後に元の予約画面に戻ったときに入力値を復元するための仕組みです。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| localStorage | ブラウザ永続ストレージ。タブを閉じても残る |
| TTL | Time To Live の略で、データの有効期限。今回は 10 分 |
| 型ガード | `is T` 構文で unknown な JSON を安全に型付きデータに変換する関数 |
| `typeof window === "undefined"` | SSR 安全化。サーバー側では window が存在しないためのガード |
| 3 関数 API | save、load、clear のシンプルな抽象化 |

---

## 45-1. 伝票の下書きを机の引き出しに

予約伝票を書きかけてお茶を取りに離席したとします。10 分以内に戻れば下書きが引き出しに残っている。10 分を超えれば消える。そんなイメージの仕組みを作ります。

> この比喩が対応する範囲。一時的な入力保持で UX を向上させる仕組みを扱う。
>
> 対応しない範囲。サーバー側でのドラフト管理はこの教材では扱わない。

---

## 45-2. 実際にやってみる

`src/lib/reservation-intent.ts` を作ります。

```ts
type ReservationIntentPayload = {
  listingId: string;
  startDate: string;
  endDate: string;
  guestCount: number;
};

type ReservationIntent = ReservationIntentPayload & { savedAt: number };

const STORAGE_KEY = "reservationIntent";
const TTL_MS = 10 * 60 * 1000;

const isValidIntent = (value: unknown): value is ReservationIntent => {
  if (typeof value !== "object" || value === null) return false;
  return (
    "listingId" in value &&
    "startDate" in value &&
    "endDate" in value &&
    "guestCount" in value &&
    "savedAt" in value
  );
};

export const saveIntent = (payload: ReservationIntentPayload) => {
  if (typeof window === "undefined") return;
  const intent: ReservationIntent = { ...payload, savedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(intent));
};

export const loadIntent = (): ReservationIntentPayload | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isValidIntent(parsed)) return null;
    if (Date.now() - parsed.savedAt > TTL_MS) return null;
    const { savedAt: _, ...payload } = parsed;
    return payload;
  } catch {
    return null;
  }
};

export const clearIntent = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
};
```

---

## 45-3. このコードのポイント

### 45-3-1. 型ガード `isValidIntent`

`JSON.parse` の戻り値は `unknown` です。`as ReservationIntent` は禁止ルールなので、手作りの型ガードで安全に絞り込みます。`in` 演算子で必須プロパティの存在を確認します。

### 45-3-2. TTL チェック

```ts
if (Date.now() - parsed.savedAt > TTL_MS) return null;
```

10 分を超えたら無効扱いにします。古い下書きで誤動作することを防げます。

### 45-3-3. `typeof window === "undefined"` で SSR 安全

Server Component から誤って import されても、window 参照でエラーになりません。関数は早期 return します。

### 45-3-4. 3 関数と 2 型で完結

シンプルな API です。使う側は `saveIntent()`、`loadIntent()`、`clearIntent()` の 3 つだけ覚えれば足ります。

---

## 45-4. Q&A

### Q1. sessionStorage ではダメ？

sessionStorage はタブを閉じると消えます。OAuth で別タブや別ドメインを経由する構成だと消えてしまうリスクがあります。localStorage で永続化します。

### Q2. セキュリティは？

localStorage は同一オリジンの JS からのみアクセスできます。XSS で読まれる可能性はありますが、予約下書きは低リスクの情報で、機密ではありません。

### Q3. TTL 10 分は短い？ 長い？

OAuth 経由のログインで数分かかるのに加えて、人間の考慮時間を足すと 10 分が妥当な値になります。長すぎると古いデータで混乱し、短すぎると復元できません。

### Q4. Windows と Mac で localStorage の容量は違う？

どちらも 5MB、ブラウザ共通です。予約下書き 1 件は 300 バイト程度なので問題ありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/lib/reservation-intent.ts` が作られた
- [ ] 3 関数 saveIntent、loadIntent、clearIntent が export されている
- [ ] 型ガードで JSON parse 後の型安全化ができている
- [ ] 10 分 TTL チェックがある
- [ ] SSR 対応として `typeof window === "undefined"` チェックがある

</details>

---

## よくあるつまずき

### ログイン後も予約が復元されない

step47 の ReservationForm で `loadIntent` を呼ぶ実装が必要です。この step は下地作りのみ。

### 型ガード `isValidIntent` で型エラー

`in` 演算子の型絞り込みは TypeScript 4.9 以降で動きます。この教材は TS 5 系なので問題ありません。

---

## 次のステップへ

次の step46 では Phase H のまとめを行います。認証フロー全体を通しで確認し、保護ルート、OAuth、ログアウト、予約下書きがすべて連動する全体像を把握します。

次は [step46 Phase H まとめ、認証フロー全体像](./step46.md) へ。
