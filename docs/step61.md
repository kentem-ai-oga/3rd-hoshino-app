# step61 deleteListingAction と edit/loading.tsx、Phase K 完成

> ゴール。物件削除アクションが動き、edit ページに loading.tsx が配置される。これで Phase K のホスト機能が完成する。

> 前提条件。step60 まで完了していて updateListingAction が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| deleteListingAction | 物件削除の Server Action |
| CASCADE 削除 | listings を削除すると listing_images と reservations も自動で削除される。step26 で設定済み |
| Storage 孤児ファイル | 削除された listing に紐付いていた画像ファイル |

---

## 61-1. 宿を取り壊す

建物を取り壊すときを想像してください。土台にあたる listings の行を撤去すれば、付属設備である画像の DB 行と予約の DB 行は CASCADE で一緒に撤去されます。写真そのもの、つまり Storage 側は別途問題になります。

> この比喩が対応する範囲。DB の CASCADE、window.confirm、revalidate までが対象です。
>
> 対応しない範囲。Storage 孤児ファイルの自動削除は本教材では省略します。実装は可能ですが複雑になります。

---

## 61-2. 実際にやってみる

### deleteListingAction の配置場所

step54 の `src/app/(pages)/host/dashboard/actions.ts` にすでに含まれている想定です。本体で確認してください。

### delete-listing-button.tsx（Client）

```tsx
"use client";
const handleDelete = async () => {
  if (!window.confirm("この宿を削除しますか？")) return;
  await deleteListingAction(listing.id);
};
```

### edit/loading.tsx

```tsx
import { Skeleton } from "@/components/washi-skeleton";
export default function Loading() {
  return <Skeleton className="h-96 w-full" />;
}
```

---

## 61-3. このコードのポイント

### 61-3-1. CASCADE の効果

step26 で設定した ON DELETE CASCADE により、次のような動きになります。

- listings から 1 件削除すると listing_images の該当レコードも自動削除される
- reservations も自動削除される

SQL 1 行の `DELETE FROM listings WHERE id = ...` で関連データが全部消えます。

### 61-3-2. Storage 孤児ファイル問題

DB は CASCADE で綺麗になりますが、Supabase Storage の画像ファイルは残ります。本教材は割り切って放置します。実運用では次のような対策を取ります。

- cron batch で孤児ファイルをスキャンして削除する
- trigger で DB delete のタイミングで Storage も削除する

### 61-3-3. window.confirm と shadcn AlertDialog

本教材は `window.confirm` で簡素化しています。shadcn の `AlertDialog` を使えば美しい UI も作れます。

### 61-3-4. loading.tsx で UX を整える

edit 画面で `getListingById` が 200ms を超えて走るなら、loading.tsx で骨格を表示します。Fetch 前の白画面を防げます。

---

## 61-4. Q&A

### Q1. 削除で他人の予約も消えるのか

CASCADE により reservations も削除されます。他人がキャンセルする前に宿主が削除すると、その予約も消えます。本来であればメール通知を足すのが筋ですが、本教材では省略しています。

### Q2. 削除した物件の URL にアクセスしたらどうなるか

`getListingById` が失敗して notFound() が呼ばれます。404 ページが表示されます。

### Q3. Storage 孤児ファイルは問題ではないのか

ストレージ容量を消費し続けます。無料枠は 1GB なので数百枚は余裕です。実運用で大量になると課題になります。

### Q4. 削除後に dashboard に戻るのか

revalidatePath と redirect で /host/dashboard に戻ります。削除対象が消えた状態で再表示されます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] delete-listing-button.tsx で window.confirm が動く
- [ ] deleteListingAction で所有者チェックが効く
- [ ] CASCADE で関連データも削除される
- [ ] edit/loading.tsx で skeleton が出る
- [ ] 削除後に /host/dashboard に戻る

</details>

---

## よくあるつまずき

### 削除後も listing が表示される

revalidatePath の書き忘れか、キャッシュの問題です。`router.refresh()` を併用する手もあります。

### Storage 容量が圧迫される

本教材では対処しません。実運用では孤児ファイル削除バッチを用意してください。

---

## 🎉 Phase K 完了

Phase K、ホスト機能の 8 step が完成しました。本教材で最も重い Phase を突破しました。

| step | 作ったもの |
|---|---|
| step54 | /host/dashboard |
| step55 | 新規フォーム骨格 |
| step56 | 画像 UI |
| step57 | createListingAction |
| step58 | /api/upload |
| step59 | 編集ページ |
| step60 | updateListingAction |
| step61 | delete と loading |

---

## 次のステップへ

次は Phase L、仕上げの 4 step で完走です。

- step62 は LP の DB 接続、featured-listings
- step63 は RLS 投入、14 policies
- step64 は本番ビルド
- step65 は Vercel デプロイ

次は [step62 LP のダミーデータを DB に接続する](./step62.md) へ。
