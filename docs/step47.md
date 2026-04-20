# step47 ReservationForm、予約フォーム

> ゴール。`/listings/[id]` の予約フォームが動く。Calendar で日付の期間を選び、人数を選択し、合計額がリアクティブに計算され、reservation-intent から復元できる状態にする。

> 前提条件。step46 まで完了していて、Phase H が終わっていること。

Phase I の予約の初回です。step40 で作った PriceCardPlaceholder を本物の ReservationForm に差し替えます。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `mode="range"` | react-day-picker のカレンダーを期間選択モードにする指定 |
| `differenceInDays` | date-fns が提供する、2 日付の差分を日数で返す関数 |
| `AUTH_REQUIRED` | 予約 action が未ログイン時に返すエラーコード |
| リアクティブ合計額 | 日数と料金を `useMemo` で自動計算する仕組み |

---

## 47-1. 予約伝票を書く

旅館のフロントで予約伝票を書く、そんなイメージです。日付を選び、人数を決め、合計を見て、送信する。未ログインなら「ログインが必要」と差し戻され、ログイン後は下書きが復元される。そんな流れを組みます。

> この比喩が対応する範囲。Calendar、人数、合計、送信までの全体フローを扱う。
>
> 対応しない範囲。週末割増のような複数日の価格変動はこの教材では扱わない。

---

## 47-2. 実際にやってみる

`src/app/(pages)/listings/[id]/_components/reservation-form.tsx` を本体からコピーします。`listings/[id]/page.tsx` の `PriceCardPlaceholder` を `<ReservationForm />` に差し替えます。

主な要素は次のとおり。

- shadcn の `<Calendar mode="range">`
- shadcn の `<Select>` で人数選択
- `useMemo` で合計額を計算
- reservation-intent の復元。useEffect で `loadIntent` を呼ぶ
- step48 で作る `createReservationAction` を呼び出す Server Action 連動

---

## 47-3. このコードのポイント

### 47-3-1. `mode="range"` の扱い

```tsx
const [range, setRange] = useState<DateRange | undefined>();
<Calendar mode="range" selected={range} onSelect={setRange} />
```

`DateRange = { from?: Date; to?: Date }` の形です。from と to の両方が揃ってから合計額を計算します。

### 47-3-2. `differenceInDays` で泊数

```ts
const nights = range?.from && range?.to
  ? differenceInDays(range.to, range.from)
  : 0;
const total = nights * listing.price;
```

### 47-3-3. AUTH_REQUIRED なら /login に飛ばして saveIntent

```ts
const result = await createReservationAction({ ... });
if (result.code === "AUTH_REQUIRED") {
  saveIntent({ listingId, startDate, endDate, guestCount });
  router.push(`/login?next=/listings/${listingId}`);
}
```

### 47-3-4. loadIntent で復元

```ts
useEffect(() => {
  const intent = loadIntent();
  if (intent && intent.listingId === listing.id) {
    setRange({ from: new Date(intent.startDate), to: new Date(intent.endDate) });
    setGuestCount(intent.guestCount);
    clearIntent();  // 復元したら削除
  }
}, [listing.id]);
```

---

## 47-4. Q&A

### Q1. Calendar の UI が崩れる

`react-day-picker` の CSS を読み込み忘れています。Tailwind v4 なら shadcn の設定で自動で読まれます。

### Q2. 日付が過去のものも選べる

`disabled={{ before: new Date() }}` で過去を disabled にします。この教材の実装もこれを含んでいます。

### Q3. `useMemo` を使わずに直接計算ではダメ？

再レンダリングのたびに計算が走ります。`useMemo` を使えば、依存配列の range や listing.price が変わったときだけ再計算されます。

### Q4. Mobile で Calendar の操作が難しい

`react-day-picker` はタッチに対応しています。ただし小さい画面だと窮屈です。`numberOfMonths={1}` でモバイル時は 1 か月表示に切り替えます。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `reservation-form.tsx` が作られた
- [ ] Calendar で日付の期間を選択できる
- [ ] 人数選択の Select が動く
- [ ] 合計額がリアルタイムで更新される
- [ ] 未ログインで送信すると `/login` に redirect される
- [ ] reservation-intent で復元できる

</details>

---

## よくあるつまずき

### `loadIntent` が常に null

localStorage に保存されていないか、TTL 切れです。step45 の saveIntent を経由しているか確認してください。

### AUTH_REQUIRED ではなく他のエラーが返る

createReservationAction の実装を確認します。step48 を参照。

---

## 次のステップへ

次の step48 では `createReservationAction` の Server Action を実装します。多段 validation、DB insert、`?celebrated=1` 付きの redirect までを組みます。

次は [step48 createReservation Server Action](./step48.md) へ。
