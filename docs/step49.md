# step49 ReservationCelebration、予約完了演出

> ゴール。`src/components/reservation-celebration.tsx` が `?celebrated=1` を検知して 2.4 秒の朱印演出を表示し、自動退場で URL もクリーンアップする状態にする。

> 前提条件。step48 まで完了していて、createReservationAction が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `animate-celebration-backdrop` | step09 で定義した背景フェードの keyframe |
| `animate-celebration-line` | 朱色の横線がスライドインする keyframe |
| `router.replace` | URL を履歴に残さずに置き換える Next.js の機能 |
| InkStamp「結」 | 予約締結の印 |
| 自動退場 | 2.4 秒後に自動で消える。ユーザーの操作は不要 |

---

## 49-1. 予約成立の判子

旅館で予約が成立すると、朱色の判子、つまり「結」がドンと押される。その後すっと消えて日常に戻る、そんなイメージです。

> この比喩が対応する範囲。2.4 秒の祝福演出と、即座に次画面へ進む流れを扱う。
>
> 対応しない範囲。Toast やアラートのような継続通知はこの教材では扱わない。

---

## 49-2. 実際にやってみる

本体の `src/components/reservation-celebration.tsx` を配置します。`dashboard/page.tsx` で `?celebrated=1` を検知して表示します。

構成は次のとおり。

- backdrop。`washi-texture-sumi` と `animate-celebration-backdrop`
- 朱色の横線。`shu-rule` と `animate-celebration-line`
- InkStamp「結」と SplitText で「静けさに、送りました。」
- 2.4 秒後に `router.replace("/dashboard")` で `?celebrated=1` を消す

---

## 49-3. このコードのポイント

### 49-3-1. `useEffect` と `setTimeout`

```ts
useEffect(() => {
  const timer = setTimeout(() => {
    router.replace("/dashboard");
  }, 2400);
  return () => clearTimeout(timer);
}, [router]);
```

### 49-3-2. `router.replace` の意味

`push` だと履歴に残るので、ブラウザバックで祝福がまた出てしまいます。`replace` で URL を置き換えれば、バックしても `?celebrated=1` には戻りません。

### 49-3-3. 2.4 秒の根拠

- 0.5 秒、背景フェード in
- 1.0 秒、朱線と「結」印
- 0.5 秒、SplitText で文字出現
- 0.4 秒、フェード out

合計 2.4 秒。長すぎず短すぎずの絶妙なバランスで、step09 の keyframe と同期しています。

### 49-3-4. URL クエリパラメータで state 制御

React state ではなく URL で「祝福中かどうか」を表現しています。リロードで再発火せず、`router.replace` で自然に消せる。宣言的で扱いやすい構造です。

---

## 49-4. Q&A

### Q1. 2.4 秒は長すぎない？

ユーザーテストでは、1 秒未満は認知できず、3 秒を超えると飽きる、という傾向があります。2 秒から 2.5 秒が認知と余韻の黄金律です。

### Q2. `prefers-reduced-motion` への対応

keyframe 側で対応済みです。step09 参照。reduce モードでは静止画表示になります。

### Q3. URL パラメータで state 管理していい？

URL は「現在の画面状態を URL で表現する」という考え方に基づきます。React state より堅牢で、共有、ブックマーク、履歴のすべてで一貫した挙動になります。

### Q4. 祝福中にユーザーが他のリンクを押したら？

2.4 秒の間は `pointer-events-none` で backdrop がクリックを阻害しない設計です。他の画面に飛べます。タイマーは cleanup で止まります。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] ReservationCelebration が作られた
- [ ] `?celebrated=1` で起動する
- [ ] 2.4 秒後に `router.replace` で URL がクリーンになる
- [ ] InkStamp「結」と SplitText が出現する
- [ ] reduce-motion で静止化する

</details>

---

## よくあるつまずき

### 祝福が表示されない

dashboard/page.tsx で `searchParams.celebrated === "1"` を読んでいるか確認してください。

### 無限ループで祝福が出続ける

`router.replace` で URL を変えないと、リロードのたびに祝福が出てしまいます。

---

## 次のステップへ

次の step50 では Phase I のまとめを行います。予約フローの全体像を整理し、Phase J のダッシュボードへ橋渡しします。

次は [step50 Phase I まとめ、予約フロー全体像](./step50.md) へ。
