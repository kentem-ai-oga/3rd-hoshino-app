# step50 Phase I まとめ、予約フロー全体像

> ゴール。Phase I、つまり予約の全体フローを通しで確認する。ReservationForm から Action、Celebration、Dashboard への連鎖を把握する。

> 前提条件。step49 まで完了していて、ReservationCelebration が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| エンドツーエンド | ユーザー視点で始点から終点までのフロー |
| 予約サイクル | 下書きから認証、登録、演出、確認までの一連の流れ |
| 状態の遷移図 | フォームの state、URL、DB の変化を図で示したもの |

---

## 50-1. 予約伝票の流れ

客が予約伝票を書き、フロントが確認印を押し、客の控えが発行され、予約台帳に記録される。Web でのこの一連の動きを整理します。

> この比喩が対応する範囲。予約フローの全体像を扱う。
>
> 対応しない範囲。決済はこの教材では扱わない。

---

## 50-2. 実際にやってみる。通しフロー

### シナリオ 1. ログイン済みの初回予約

1. `/listings/[id]` で ReservationForm に日程を入力
2. 予約を申し込むをクリック。createReservationAction が実行される
3. validation を通過し、createReservation で DB insert
4. `redirect(/dashboard?celebrated=1)` で dashboard に飛ぶ
5. ReservationCelebration が 2.4 秒の演出を出す
6. `router.replace(/dashboard)` で URL がクリーンになる
7. Dashboard に新しい予約が表示される。step51 で実装

### シナリオ 2. 未ログインからログインして予約

1. 未ログインで `/listings/[id]` の予約フォームを入力
2. 予約を申し込むをクリック。AUTH_REQUIRED が返る
3. Client が `saveIntent()` を呼んで localStorage に保存
4. `/login?next=/listings/[id]` に redirect
5. ログインが完了。`/listings/[id]` に戻る
6. `loadIntent()` で日程が自動復元される
7. 再度予約を申し込むで成功。シナリオ 1 の手順 4 から 7 へ

### シナリオ 3. 重複予約の拒否

1. 別のユーザー A が `[5/1, 5/5)` で予約済み
2. ユーザー B が `[5/3, 5/7)` で予約しようとする
3. DB の EXCLUDE 制約が拒否する
4. createReservationAction が「この日程は既に予約されています」を返す
5. Form にエラーメッセージが表示される

---

## 50-3. このフローのポイント

### 50-3-1. 3 層の validation

1. Client は日付必須、人数 1 から N、UX チェックを行う
2. Server Action は auth、listing、guest_count、人数上限、価格再計算を行う
3. DB は EXCLUDE 制約で重複を拒否する

### 50-3-2. URL で state を表現

- `/listings/[id]`、予約フォーム
- `/login?next=...`、ログイン待ち
- `/dashboard?celebrated=1`、祝福中
- `/dashboard`、平常

### 50-3-3. reservation-intent の役割

未ログインの一時下書きです。OAuth を経由して戻ってきたときに自動復元することで、離脱率を下げる UX を実現します。

### 50-3-4. EXCLUDE が最後の砦

Client と Server の validation を全部通っても、同時並行のリクエストは DB にしか止められません。

---

## 50-4. Q&A

### Q1. シナリオ 2 の自動復元は OAuth 経由でも動く？

localStorage は同一ドメイン内で永続です。OAuth で Google に飛んでも、戻ってきたときブラウザの localStorage はそのまま残っています。TTL 10 分以内に戻ってくれば問題なく復元できます。

### Q2. 同時予約のテストは？

DevTools で 2 タブを開いて同時送信してみてください。片方が成功、もう片方が「既に予約済み」エラーになります。

### Q3. 予約後の dashboard が空

step51 で dashboard を実装します。現時点では祝福は出ますが、dashboard 自体がまだ存在しないので、`/dashboard` に 404 が出るのは想定どおりです。

### Q4. `celebrated=1` が消えない

`router.replace` が呼ばれていません。step49 の useEffect を確認してください。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] 3 シナリオすべての動作確認ができた
- [ ] 3 層の validation を理解できた
- [ ] reservation-intent の役割を説明できる
- [ ] EXCLUDE 制約の重要性がわかる

</details>

---

## よくあるつまずき

### シナリオ 3 を試したいが 2 ユーザーを持っていない

DevTools で別ブラウザ、たとえば Chrome と Firefox を使うか、シークレットウィンドウで別ログインのユーザーを作成してください。

---

## 🎉 Phase I 完了

Phase I、つまり予約の 4 step が完成しました。次は Phase J、ダッシュボードです。マイページで自分の予約を「これから」と「過ぎた」で切り替え表示し、キャンセル機能を実装します。

---

## 次のステップへ

次は [step51 `/dashboard` ページと予約一覧](./step51.md) へ。
