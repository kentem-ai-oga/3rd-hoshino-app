# step54 `/host/dashboard`、ホスト物件一覧

> ゴール。`/host/dashboard` でホスト自身の物件一覧、つまり画像数と予約数を表示する。新規登録 CTA と、各物件の編集、削除リンクが動く状態にする。

> 前提条件。step53 まで完了していて、Phase J が終わっていること。

Phase K のホスト機能の初回です。この教材で最重量の Phase、8 step の始まりで、ホスト向けの機能を実装します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| getHostListingsWithDetails | step30 で作ったネスト JOIN の関数 |
| `grid-cols-[auto_1fr_auto]` | 3 カラムのグリッド。自動、残り、自動の幅指定 |
| empty state | 物件ゼロ時に「無」の漢字を出す空き状態 |
| delete-listing-button.tsx | Client Component で、`window.confirm` 付き |

---

## 54-1. 宿の台帳、ホスト用

宿主が自分の宿の台帳を見る画面、そんなイメージです。画像数と予約数が一目でわかり、編集と削除もここから行えます。

> この比喩が対応する範囲。ホスト専用のリスト表示を扱う。
>
> 対応しない範囲。収益グラフやアナリティクスはこの教材では扱わない。

---

## 54-2. 実際にやってみる

本体から次のファイルを配置します。

- `src/app/(pages)/host/dashboard/page.tsx`
- `src/app/(pages)/host/dashboard/actions.ts`
- `src/app/(pages)/host/dashboard/loading.tsx`
- `src/app/(pages)/host/dashboard/_components/delete-listing-button.tsx`

---

## 54-3. このコードのポイント

### 54-3-1. `getHostListingsWithDetails` で 1 回に情報 3 つ

物件、画像、予約の 3 つの情報をネスト JOIN で一括取得します。N+1 問題は発生しません。

### 54-3-2. Empty State に「無」の漢字

予約ゼロ時に大きな「無」の明朝体と、「最初の一軒を」のボタンを出します。和モダンの詩的な空き状態を作ります。

### 54-3-3. Grid 3 カラムのヘッダー

`grid-cols-[auto_1fr_auto]` の構成は次のとおり。

- `auto`、画像サムネイル。最小幅
- `1fr`、タイトルとスペック。残り全部
- `auto`、編集と削除のボタン。最小幅

### 54-3-4. DeleteListingButton は Client

`window.confirm` と `form action` で削除します。HTML だけでも動きますが、confirm を挟むために Client 化しています。

---

## 54-4. Q&A

### Q1. /host ルートは保護されている？

はい、middleware で `/host` を含めて保護しています。step27 参照。未ログインは `/login` にリダイレクトされます。

### Q2. 他人の物件が表示されることは？

`getHostListingsWithDetails(user.id)` で user_id フィルタをかけているので、自分の物件のみが表示されます。

### Q3. 物件ゼロでも empty state が出ない

データ取得が成功して空配列を返しているか確認してください。エラー時は throw で 500 画面になります。

### Q4. 画像数と予約数がおかしい

ネスト JOIN の `.map` で `listing_images ?? []` に正規化しています。step30 参照。null の混入を避けるためです。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `/host/dashboard` で自分の物件一覧が見える
- [ ] 画像数、予約数が表示される
- [ ] Empty state が物件ゼロ時に出る
- [ ] 編集、削除のリンクが動く
- [ ] 新規登録 CTA が出る

</details>

---

## よくあるつまずき

### `/host/dashboard` に行けない、404 になる

page.tsx のパスを確認します。`src/app/(pages)/host/dashboard/page.tsx` です。

### 他人の物件が出る

middleware の認証と、getHostListingsWithDetails の user_id フィルタの両方を確認してください。

---

## 次のステップへ

次の step55 から `/host/listings/new`、つまり新規物件登録の実装を 3 分割で進めます。step55 でフォームの骨格、step56 で画像アップロード UI、step57 で submit の action を組みます。

次は [step55 新規物件登録フォームの骨格](./step55.md) へ。
