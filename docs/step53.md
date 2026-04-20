# step53 Phase J まとめ、ダッシュボード全体像

> ゴール。Phase J 全体を整理し、loading.tsx で UX を向上させる。ホスト機能の Phase K への橋渡しまで行う。

> 前提条件。step52 まで完了していて、ReservationCard とキャンセルが動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `loading.tsx` | Next.js の規約ファイル。遷移中に自動で表示されるスケルトン |
| Skeleton UI | コンテンツのプレースホルダとして使う軽い表示 |
| `Suspense` 境界 | 非同期コンポーネントを待つための境界 |

---

## 53-1. 宿帳を読む前の茶

宿帳を開く前にお茶を一服、そんなイメージです。その間、準備中の静かな画面が表示されて、焦らずに待てる。そんな体験を作ります。

> この比喩が対応する範囲。ローディング体験の基本を扱う。
>
> 対応しない範囲。高度な progressive hydration はこの教材では扱わない。

---

## 53-2. 実際にやってみる

`src/app/(pages)/dashboard/loading.tsx` を本体から配置します。プロフィールエリア、タブ、3 カード分の skeleton を並べます。

```tsx
import { Skeleton } from "@/components/washi-skeleton";

export default function Loading() {
  return (
    <div>
      <Skeleton className="h-20 w-full" />  {/* プロフィール */}
      <Skeleton className="h-10 w-64" />    {/* タブ */}
      <Skeleton className="h-32" />          {/* カード 1 */}
      <Skeleton className="h-32" />          {/* カード 2 */}
      <Skeleton className="h-32" />          {/* カード 3 */}
    </div>
  );
}
```

---

## 53-3. Phase J の全体フロー

### ログイン済みユーザーの dashboard 訪問

1. `/dashboard` にアクセス
2. middleware が Cookie を確認する。OK なら通過
3. Next.js が loading.tsx をまず表示
4. page.tsx で `getUserReservations()` を実行
5. 結果をタブで「これから」と「過ぎた」に分類
6. ReservationCard が並ぶ

### 予約キャンセル

1. キャンセルボタンを押すと window.confirm が出る
2. YES なら `isDissolving = true` に切り替わる
3. 600ms の animate-card-dissolve が走る
4. 600ms 後に cancelReservationAction が呼ばれる
5. revalidatePath で dashboard を再フェッチ
6. 該当の予約が消えた状態で再表示

---

## 53-4. Q&A

### Q1. loading.tsx は必須？

必須ではありませんが、UX が大幅に向上します。DB クエリで 1 秒かかる場合、白画面のまま待つのと、骨格が見えているのでは体感がかなり違います。

### Q2. loading.tsx と Suspense 境界の違い

loading.tsx は Next.js 規約で、route レベルで自動的に適用されます。Suspense は手動で配置するもので、コンポーネント単位で細かく制御できます。

この教材は route レベルで十分です。

### Q3. skeleton の見た目を和モダンにしたい

`washi-skeleton.tsx`、step33 にあるものを使います。shimmer アニメ付きで、既存の shimmer class、step08 のものを使っています。

### Q4. dashboard のロードが遅い

`getUserReservations` のネスト JOIN、listings と listing_images の結合が重い可能性があります。実運用で 100 件以上の予約があって遅延が目立つなら、pagination を検討します。この教材では省略します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] loading.tsx が作られた
- [ ] skeleton が和紙感のある shimmer になっている
- [ ] dashboard の遷移時に skeleton が表示される
- [ ] 全体フロー 2 シナリオが動作する

</details>

---

## よくあるつまずき

### loading.tsx が表示されない

page.tsx が重くないと表示されません。100ms 未満なら飛ばされます。DevTools で throttle をかけて確認してください。

---

## 🎉 Phase J 完了

Phase J、つまりダッシュボードの 3 step が完成しました。次の Phase K はホスト機能で、この教材の最重 Phase、8 step の構成になります。

---

## 次のステップへ

次の step54 から Phase K、ホスト機能に入ります。step54 で `/host/dashboard`、つまり物件一覧と予約数の表示を作ります。step55 から step57 で新規物件登録を 3 分割で実装し、step58 で画像アップロード API、step59 と step60 で編集、step61 で削除と loading を扱います。

次は [step54 `/host/dashboard` ページ](./step54.md) へ。
