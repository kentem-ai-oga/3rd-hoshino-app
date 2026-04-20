# step44 Header の Client 化と認証連動

> ゴール。step17 の Server Component 版 Header を `"use client"` に書き直し、Supabase Auth のセッション購読と、ログイン状態に応じた UI 切替、モバイルハンバーガーが動く状態にする。

> 前提条件。step43 まで完了していて、`/login` が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `onAuthStateChange` | Supabase Auth の状態変化を購読するイベント |
| `router.refresh()` | 現在のルートをサーバー側から再取得する Next.js の機能 |
| `useRef` と `useCallback` | createClient をシングルトン化するパターン |
| モバイルハンバーガー | モバイル画面でメニューを開閉するボタン |

---

## 44-1. 看板を状況で書き換える

店の入口の案内板を、お客様のステータス、たとえば初来店、リピーター、ホストといった区別に応じて書き換える、という発想です。ログイン状態を検知して表示をリアルタイムで更新します。

> この比喩が対応する範囲。Client Component と Supabase 購読で即時に UI を更新する仕組みを扱う。
>
> 対応しない範囲。admin や mod といった複雑な権限管理はこの教材では扱わない。

---

## 44-2. 実際にやってみる

step17 で作った `src/components/header.tsx` を、本体の 225 行版に置き換えます。主な変化は次のとおり。

- 先頭に `"use client"` を付ける
- `useState` でユーザー情報を保持する
- `useEffect` で `supabase.auth.getUser()` と `onAuthStateChange` の購読を行う
- ログイン中はアバターとマイページとログアウトボタンを出す
- 未ログインは既存のログインと無料ではじめるボタンを出す
- モバイルはハンバーガーで開閉する

---

## 44-3. このコードのポイント

### 44-3-1. `useRef` で createClient をシングルトン化

```ts
const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
const getClient = useCallback(() => {
  if (!clientRef.current) clientRef.current = createClient();
  return clientRef.current;
}, []);
```

毎回 createClient を呼ぶと Supabase の内部状態がリセットされてしまいます。useRef で 1 回だけ作成する形にしておきます。

### 44-3-2. `onAuthStateChange` の購読とクリーンアップ

```ts
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    setUser(session?.user ?? null);
  });
  return () => subscription.unsubscribe();
}, []);
```

ログインやログアウトのタイミングで state が自動で更新されます。

### 44-3-3. `router.refresh()` でログアウト後に再描画

```ts
const handleLogout = async () => {
  await supabase.auth.signOut();
  router.refresh();  // Server Component を再取得
};
```

これがないとログアウト後も古いデータが残ります。

### 44-3-4. モバイルハンバーガー

`useState` で open と close を管理します。shadcn の `Sheet` を使うか、自前の `<div>` で実装します。

---

## 44-4. Q&A

### Q1. なぜ Server Component で完結できない？

`useEffect` や `useState`、Supabase のブラウザ側購読は Server ではできません。ログイン状態をリアルタイムで反映するには Client 化が必須です。

### Q2. Server Component の `auth.getUser()` と Client の `auth.getUser()` の違い

両方とも同じ結果を返します。Server は `cookies()` 経由で、Client は内部ストレージ経由で取得する、という内部実装の違いです。step44 の Header は Client 側で購読と state 管理を行います。

### Q3. `router.refresh()` と `router.push()` の違い

push は URL を変更して新しい画面に遷移します。refresh は現在の URL を保ったまま Server Component を再取得して再描画します。ログアウト後は URL を変えずに再描画したいので refresh を使います。

### Q4. `router.refresh()` は重い？

中身は現 URL の再フェッチです。画面サイズや DB クエリ次第。ログアウト 1 回あたりなら許容範囲内に収まります。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `header.tsx` に `"use client"` が付いている
- [ ] ログイン中はアバターとログアウトが出る
- [ ] 未ログインはログインと無料ではじめるが出る
- [ ] モバイルハンバーガーが動く
- [ ] ログアウト後に画面が更新される。`router.refresh` が効いている

</details>

---

## よくあるつまずき

### ログアウト後もアバターが残る

`router.refresh()` が抜けています。

### `onAuthStateChange` が複数回走る

useEffect のクリーンアップで `unsubscribe` を忘れずに呼んでください。

---

## 次のステップへ

次の step45 では `reservation-intent.ts` を作ります。未ログイン時の予約下書きを localStorage で保持する仕組みです。step47 の ReservationForm で活用する伏線になります。

次は [step45 reservation-intent、予約下書きの一時保存](./step45.md) へ。
