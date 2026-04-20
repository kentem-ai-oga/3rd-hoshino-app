# step52 ReservationCard と cancelReservationAction

> ゴール。`reservation-card.tsx` を Client Component として、`actions.ts` を Server Action として実装する。予約カードとキャンセル機能が動き、朱印「解」の 600ms アニメが付く状態にする。

> 前提条件。step51 まで完了していて、`/dashboard` が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `animate-card-dissolve` | カードが 600ms でフェード、ぼかし、回転しながら消える keyframe。step09 |
| `animate-solve-float` | 「解」の朱印が浮上する keyframe |
| `isDissolving` state | アニメ中フラグ。二重クリック防止に使う |
| `revalidatePath` | Server キャッシュを無効化する Next.js の API |

---

## 52-1. 予約を解く

旅館の予約帳から該当の行を墨で消す、そんなイメージです。ただし即座ではありません。朱印の「解」がゆっくり浮かび上がって消える演出で、重みのある動作を表現します。

> この比喩が対応する範囲。キャンセル演出、DB 削除、画面再取得を扱う。
>
> 対応しない範囲。料金発生のようなキャンセルポリシーはこの教材では扱わない。

---

## 52-2. 実際にやってみる

本体から次のファイルを配置します。

- `src/app/(pages)/dashboard/_components/reservation-card.tsx`
- `src/app/(pages)/dashboard/_components/empty-reservations.tsx`
- `src/app/(pages)/dashboard/actions.ts`

---

## 52-3. このコードのポイント

### 52-3-1. 3 点セットの演出

```
1. [CSS animation] card-dissolve で 600ms のフェード
2. [CSS animation] 解 InkStamp が solve-float で浮上
3. [setTimeout] 600ms 後に cancelReservationAction を呼ぶ
```

### 52-3-2. `isDissolving` state で二重クリック防止

```ts
const [isDissolving, setIsDissolving] = useState(false);
const handleCancel = async () => {
  if (isDissolving) return;
  setIsDissolving(true);
  // 演出
  setTimeout(async () => {
    await cancelReservationAction(reservation.id);
  }, 600);
};
```

### 52-3-3. `revalidatePath(ROUTES.DASHBOARD)` で再フェッチ

```ts
"use server";
export const cancelReservationAction = async (id: string) => {
  // ...
  await cancelReservation(id, user.id);
  revalidatePath(ROUTES.DASHBOARD);
};
```

Server Component のキャッシュを無効化するので、ページが新しいデータで再描画されます。

### 52-3-4. window.confirm で最終確認

```ts
if (!window.confirm("予約をキャンセルしますか？")) return;
```

シンプルですが機能的です。shadcn の AlertDialog のような高度な UI はこの教材では省略します。

---

## 52-4. Q&A

### Q1. 演出 600ms の長さ

card-dissolve が 600ms。solve-float も 600ms で同期させています。速すぎると事故的な印象になり、遅すぎると待たされている感が出る。そのバランスを取った長さです。

### Q2. `revalidatePath` 後に古いデータが残る

Next.js のキャッシュ設計の影響です。通常は `revalidatePath` 後のナビゲーションで新しいデータを取得します。場合によっては `router.refresh()` を追加することもあります。

### Q3. 他人の予約をキャンセルできてしまう？

`cancelReservation(id, ownerId)` で所有者チェックをしています。step31 参照。他人の予約は弾かれます。

### Q4. キャンセル後に予約演出が誤動作する？

URL の `?celebrated=1` は予約成立時のみ付きます。キャンセルでは起動しません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] reservation-card.tsx に `"use client"` が付いている
- [ ] キャンセルボタンで window.confirm が出る
- [ ] 600ms のアニメと「解」の朱印が動く
- [ ] cancelReservationAction で DB 削除される
- [ ] revalidatePath で再フェッチされる

</details>

---

## よくあるつまずき

### 「解」の印が出ない

solve-float keyframe が step09 で定義されているか確認してください。

### 二重クリックで 2 回キャンセルされる

`isDissolving` state が働いていません。クリック前の state を確認します。

---

## 次のステップへ

次の step53 では Phase J のまとめを行います。ダッシュボード全体とキャンセルフローを通しで確認し、Phase K のホスト機能へ橋渡しします。

次は [step53 Phase J まとめ、ダッシュボード全体像](./step53.md) へ。
