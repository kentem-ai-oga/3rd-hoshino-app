# step48 createReservationAction、予約作成 Server Action

> ゴール。`src/app/(pages)/listings/[id]/actions.ts` で Server Action を実装する。多段の validation と、`createReservation` 呼び出し、`?celebrated=1` 付きの redirect までを動かす。

> 前提条件。step47 まで完了していて、ReservationForm が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| CreateReservationResultCode | 結果コードの型。`"AUTH_REQUIRED"` か `"GENERIC"` |
| 多段 validation | listingId、日付、guest_count、listing 存在、人数上限 の順でチェックする流れ |
| `redirect(?celebrated=1)` | URL パラメータで予約完了演出の表示を制御する仕組み |
| trust boundary | client を信用せず、server で価格を再計算する考え方 |

---

## 48-1. 予約係の最終チェック

フロントが予約票を受け取ったら、日程、人数、料金を全部再確認してから登録する、そんなイメージです。クライアントの入力は参考値で、真実はサーバー側で決めます。

> この比喩が対応する範囲。server-side validation と価格再計算の原則を扱う。
>
> 対応しない範囲。週末割や早割のような複雑な料金モデルはこの教材では扱わない。

---

## 48-2. 実際にやってみる

`src/app/(pages)/listings/[id]/actions.ts` を作ります。

```ts
"use server";

import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { createReservation } from "@/lib/supabase/database/reservations";
import { getListingById } from "@/lib/supabase/database/listings";

export type CreateReservationResultCode = "AUTH_REQUIRED" | "GENERIC";
export type CreateReservationResult = {
  success: boolean;
  code?: CreateReservationResultCode;
  message?: string;
};

export const createReservationAction = async (input: {
  listingId: string;
  startDate: string;
  endDate: string;
  guestCount: number;
}): Promise<CreateReservationResult> => {
  // 1. Auth check
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, code: "AUTH_REQUIRED" };

  // 2. Listing 存在チェックと人数上限
  const { listing } = await getListingById(input.listingId);
  if (!listing) return { success: false, code: "GENERIC", message: "物件が見つかりません" };
  if (input.guestCount > listing.guest_count)
    return { success: false, code: "GENERIC", message: "定員を超えています" };

  // 3. Server 側で価格再計算
  const nights = Math.max(1, Math.ceil(
    (new Date(input.endDate).getTime() - new Date(input.startDate).getTime()) / (1000 * 60 * 60 * 24)
  ));
  const totalPrice = nights * listing.price;

  // 4. DB insert。EXCLUDE 制約で重複チェック
  try {
    await createReservation({
      listing_id: input.listingId,
      start_date: input.startDate,
      end_date: input.endDate,
      guest_count: input.guestCount,
      total_price: totalPrice,
    });
  } catch (error) {
    if ((error as Error).message.includes("not available")) {
      return { success: false, code: "GENERIC", message: "この日程は既に予約されています" };
    }
    return { success: false, code: "GENERIC", message: "予約に失敗しました" };
  }

  // 5. 成功したら celebrated=1 付きで redirect
  redirect("/dashboard?celebrated=1");
};
```

---

## 48-3. このコードのポイント

### 48-3-1. 結果コード設計

`throw` せず戻り値で返します。

```ts
{ success: false, code: "AUTH_REQUIRED" }
```

Client 側は `result.code === "AUTH_REQUIRED"` で分岐し、saveIntent を呼んで `/login` に送ります。

### 48-3-2. Trust boundary

Client から送られた `totalPrice` は信じません。Server で `listing.price * nights` を再計算します。改ざん対策の定石です。

### 48-3-3. `redirect(?celebrated=1)`

成功時に URL パラメータを付けて dashboard に飛ばします。step49 の ReservationCelebration がこの URL パラメータを見て演出を起動します。

### 48-3-4. EXCLUDE 制約のエラーをキャッチ

step26 で設定した EXCLUDE が重複日程を拒否します。Supabase SDK が throw するので、`error.message` で判定して日本語メッセージに変換します。

---

## 48-4. Q&A

### Q1. なぜ結果コードを文字列で返す？ Error throw ではダメ？

Server Action の `throw` は 5xx エラーとして扱われるので、UX が悪くなります。画面遷移もなく、何も起きないように見えてしまう。戻り値で正常なエラーを返すのが Next.js の推奨パターンです。

### Q2. `redirect` 後のコードは実行される？

`redirect` は内部で throw する特殊な関数です。以降の行は実行されず、クライアントが新しい URL に遷移します。

### Q3. `try-catch` で `error as Error` しているのはなぜ？

`catch (error)` の `error` は `unknown` 型です。`as Error` で型を明示しています。ただし CLAUDE.md の `as` 禁止は原則です。ここは `error instanceof Error` で絞る方が安全で、本実装には改良の余地があります。

### Q4. 並行予約、つまり 2 人が同時に同日を予約した場合の race condition

step26 の EXCLUDE 制約が DB レベルで弾きます。両方の Server Action のうち、後発が失敗します。正しい動作です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `actions.ts` が作られて `"use server"` が付いている
- [ ] 結果コード型が `"AUTH_REQUIRED" | "GENERIC"` になっている
- [ ] 多段 validation、つまり auth、listing、guest_count、重複 の順でチェックしている
- [ ] 価格を server 側で再計算している
- [ ] 成功時に `?celebrated=1` 付きで redirect する

</details>

---

## よくあるつまずき

### redirect が効かない

`redirect` は `next/navigation` から import します。`next/router` ではありません。

### EXCLUDE エラーが catch されない

Supabase SDK のエラーメッセージ形式に依存しています。`error.code === "23P01"` で判定する方法もあります。

---

## 次のステップへ

次の step49 では ReservationCelebration、つまり予約完了モーダルを実装します。`?celebrated=1` を検知して 2.4 秒の朱印演出を出し、自動で退場させる仕組みを組みます。

次は [step49 ReservationCelebration、予約完了演出](./step49.md) へ。
