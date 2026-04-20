# step46 Phase H まとめ、認証フロー全体像

> ゴール。Phase H で作った認証の要素がすべて連動する全体フローを把握し、通しで動作確認する。

> 前提条件。step45 まで完了していて、reservation-intent が動くこと。

Phase H のまとめです。コードは書かず、フロー整理と動作確認が中心になります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| フロー図 | 認証ステップの順序を視覚化したもの |
| 通し動作確認 | 複数機能を跨いで動かすエンドツーエンドテスト |
| エッジケース | 通常フローから外れる稀なケース |

---

## 46-1. 祭りのリハーサル

祭り当日の前に、全員で通しリハーサルをやる、そんなイメージです。神輿担ぎにあたる Header、花火にあたる `/auth/callback`、提灯にあたる `/login`、記帳にあたる reservation-intent が順に連動することを確かめます。

> この比喩が対応する範囲。複数コンポーネントの統合確認を扱う。
>
> 対応しない範囲。実際の本番デプロイ環境での確認は step65 で行う。

---

## 46-2. 実際にやってみる。通しフロー

### シナリオ 1. 初回訪問からログインまで

1. `/` にアクセスする。Header は未ログイン状態で、ログインボタンが見える
2. ログインをクリックする。`/login` へ遷移
3. Google でログインをクリックする。Google の認証画面が開く
4. Google 認証が完了する。`/auth/callback?code=...` に戻ってくる
5. code を session に交換する。`/` に redirect
6. Header が再描画され、アバターとログアウトボタンに切り替わる

### シナリオ 2. 保護ルートへの未ログインアクセス

1. 未ログインで `/dashboard` にアクセスする
2. middleware が 307 redirect を返し、`/login` に送る
3. ログインすると元の `/dashboard` に戻る。`?next=/dashboard` 経由

### シナリオ 3. 予約下書きの復元

1. 未ログインで `/listings/[id]` の予約フォームに日程を入力する
2. 予約を申し込むをクリックする。AUTH_REQUIRED が返るので `saveIntent()` を呼び、`/login?next=/listings/[id]` へ
3. ログインが完了する。`/listings/[id]` に戻る
4. `loadIntent()` で日程が復元される

---

## 46-3. このフローのポイント

### 46-3-1. middleware が関所

認証チェックを一元化しています。`/dashboard` や `/host/...` は middleware で自動的に保護されます。

### 46-3-2. Cookie で session を維持

Supabase Auth が Cookie を管理します。`@supabase/ssr` がブラウザとサーバーと middleware で適切に扱ってくれます。

### 46-3-3. `router.refresh()` で即時 UI 更新

Client Component の Header がログアウト時に呼び出します。新しい session 状態を Server Component に伝えるためです。

### 46-3-4. 3 層の UX

middleware はサーバーに到達する前の安全弁です。Server Component は認証済み前提で画面を描画します。Client Component はログイン状態をリアルタイムで反映し、予約下書きを扱います。

---

## 46-4. Q&A

### Q1. ログイン後にすぐログアウトされる

Cookie が保存されていないケースです。ブラウザのプライベートモードや Cookie ブロックの設定を確認してください。Safari の ITP も要注意。

### Q2. `/auth/callback` で真っ白になる

code 交換のエラーです。Supabase ダッシュボードの URL Configuration を再確認します。Redirect URLs に `localhost:3000/auth/callback` と Vercel の URL の両方を入れているか確かめます。

### Q3. プライベートブラウジングで予約下書きが消える

正常な挙動です。localStorage はプライベートモードでタブを閉じるとクリアされます。この機能はあくまで通常モードを前提にしています。

### Q4. Windows と Mac 間で認証状態が引き継がれない

別マシンは別 Cookie です。別途ログインが必要で、想定どおりの動作です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] 3 シナリオすべての動作確認ができた
- [ ] middleware の 307 redirect を観察できた
- [ ] `?next=...` が URL に乗っていることを確認できた
- [ ] ログイン後にアバターが出ることを確認できた
- [ ] ログアウトで即座にログインボタンに戻る

</details>

---

## よくあるつまずき

### シナリオ 3 が動かない。下書きが復元されない

step47 の ReservationForm を実装したあとで初めて動作します。Phase I で実装します。

### 認証後の画面が更新されない

`router.refresh()` が呼ばれていません。Header の handleLogout や LoginButton を確認してください。

---

## 🎉 Phase H 完了

Phase H、つまり認証の 6 step、5 機能に本まとめを加えた構成が完成しました。次の Phase I で予約フローの本体を実装し、reservation-intent との連動を完成させます。

---

## 次のステップへ

次は Phase I の予約です。step47 で ReservationForm、step48 で createReservation Server Action、step49 で ReservationCelebration 演出、step50 で Phase I のまとめを行います。

次は [step47 ReservationForm、予約フォーム](./step47.md) へ。
