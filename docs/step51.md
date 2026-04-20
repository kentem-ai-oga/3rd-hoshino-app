# step51 `/dashboard` ページと予約一覧、Server Component

> ゴール。`/dashboard` で自分の予約が「これからの宿」と「過ぎた宿」のタブで表示される。プロフィールエリア、タブ、ReservationCard、celebrated 検知まで動く状態にする。

> 前提条件。step50 まで完了していて、Phase I の予約フローが終わっていること。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Tabs、shadcn | 複数画面を切り替える UI |
| `now` 基準の振り分け | 現在時刻で「これから」と「過ぎた」を分類する処理 |
| ReservationCard | 予約 1 件を表示するカード |
| プロフィールエリア | Avatar、email、登録月を並べる領域 |
| ダブル認証チェック | middleware と Server Component の `getUser()` を両方通す |

---

## 51-1. 宿帳の私の欄

宿帳の中で「自分が泊まったところ」と「これから泊まるところ」の 2 つの欄を切り替えて見る、そんなイメージです。

> この比喩が対応する範囲。個人予約の一覧表示を扱う。
>
> 対応しない範囲。金額順や地名絞り込みのような複雑なフィルタはこの教材では扱わない。

---

## 51-2. 実際にやってみる

本体の `src/app/(pages)/dashboard/page.tsx` を配置します。

主な要素は次のとおり。

- Server Component として `getUserReservations()` を呼ぶ
- `now` を基準に upcoming と past に振り分ける
- shadcn の `<Tabs>` で切り替え
- 各予約を `ReservationCard` で表示
- URL が `?celebrated=1` なら ReservationCelebration を表示
- プロフィールエリアで Avatar、email、登録月を出す

---

## 51-3. このコードのポイント

### 51-3-1. 二重防御、middleware と Server Component

middleware で `/dashboard` は保護済みですが、`page.tsx` でも次のようにチェックします。

```ts
const { data: { user } } = await supabase.auth.getUser();
if (!user) redirect("/login");
```

middleware をバイパスされたときの保険になります。

### 51-3-2. `now` 基準の振り分け

```ts
const reservations = await getUserReservations(user.id);
const now = new Date();
const upcoming = reservations.filter(r => parseDateRange(r.duration).endDate! >= now);
const past = reservations.filter(r => parseDateRange(r.duration).endDate! < now);
```

### 51-3-3. shadcn Tabs の和モダン化

デフォルトの `TabsTrigger` を下線スタイルにカスタマイズします。

### 51-3-4. `asString(user.user_metadata?.full_name)` で安全に取得

step35 の `asString`、つまり narrow 関数を使って、ユーザーメタデータの unknown を string に変換します。`as` 禁止ルールに従った書き方です。

---

## 51-4. Q&A

### Q1. リアルタイム更新は？

Supabase Realtime で購読すれば実現できます。ただしダッシュボードは開いた時の状態で十分なので、次回表示時に最新化する形で問題ありません。

### Q2. 予約がゼロの場合

EmptyReservations コンポーネントで「これから泊まる宿はまだありません」と「宿を探す」の CTA を表示します。

### Q3. `parseDateRange` が null を返す場合

step37 で作ったパーサーには 3 段階のフォールバックがあります。null のときは現在の日付扱いにして upcoming に入れる設計です。

### Q4. タブ切り替えで URL が変わらない

shadcn Tabs は内部 state で管理しています。URL に載せたいなら `router.replace("/dashboard?tab=past")` のように書く実装もできますが、この教材は内部 state で十分です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `src/app/(pages)/dashboard/page.tsx` が作られた
- [ ] middleware と page.tsx の二重認証が入っている
- [ ] upcoming と past で振り分けできている
- [ ] ReservationCard で表示できている
- [ ] `?celebrated=1` で祝福モーダルが出る

</details>

---

## よくあるつまずき

### 予約が全部 upcoming か past に寄る

`parseDateRange` のパース結果を確認します。DB の duration 形式が想定どおりか確かめてください。

### middleware で redirect されない

`PROTECTED_ROUTES` に `/dashboard` が含まれているか確認します。

---

## 次のステップへ

次の step52 では ReservationCard と cancelReservationAction、つまりキャンセル機能を実装します。朱印「解」の演出とキャンセル動作を連動させます。

次は [step52 ReservationCard と cancelReservationAction](./step52.md) へ。
