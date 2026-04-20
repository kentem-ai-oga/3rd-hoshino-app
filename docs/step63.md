# step63 RLS ポリシー 14 個投入

> ゴール。3 テーブルと Storage に RLS、つまり Row Level Security を有効化して、14 個のポリシーを SQL で投入する。本番相当のアクセス制御に切り替える。

> 前提条件。step62 まで完了していて LP の DB 接続が動くこと。

これまでの開発では anon key で全操作が可能でした。RLS を入れることで、認証済みユーザーの権限を SQL レベルで強制します。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| RLS、Row Level Security | PostgreSQL の行ごとのアクセス制御 |
| Policy | RLS の具体的なルール。`USING` と `WITH CHECK` で条件を書く |
| `auth.uid()::text = user_id::text` | UUID と text を両辺キャストしてマッチさせる書き方 |
| `storage.foldername(name)[1]` | Storage のパスから 1 段目のフォルダ名を取り出す。配列は 1 始まり |

---

## 63-1. 関所を各棚に設置

これまで倉庫となる DB に誰でも入れました。各棚にあたるテーブルに関所を設置します。自分の荷物、つまり自分の行しか触れない状態にします。

> この比喩が対応する範囲。RLS 14 policy の意図と記法までが対象です。
>
> 対応しない範囲。RLS のパフォーマンスに関する詳細なチューニングは扱いません。

---

## 63-2. 実際にやってみる。SQL Editor で一括投入

```sql
-- RLS 有効化
alter table listings enable row level security;
alter table listing_images enable row level security;
alter table reservations enable row level security;

-- listings（4 polices）
create policy "listings_read_all" on listings for select using (true);
create policy "listings_insert_own" on listings for insert with check (auth.uid()::text = user_id::text);
create policy "listings_update_own" on listings for update using (auth.uid()::text = user_id::text);
create policy "listings_delete_own" on listings for delete using (auth.uid()::text = user_id::text);

-- listing_images（4 polices）
create policy "images_read_all" on listing_images for select using (true);
create policy "images_insert_own" on listing_images for insert with check (
  exists (select 1 from listings where id = listing_id and auth.uid()::text = user_id::text)
);
create policy "images_update_own" on listing_images for update using (
  exists (select 1 from listings where id = listing_id and auth.uid()::text = user_id::text)
);
create policy "images_delete_own" on listing_images for delete using (
  exists (select 1 from listings where id = listing_id and auth.uid()::text = user_id::text)
);

-- reservations（4 polices）
create policy "reservations_read_own_or_host" on reservations for select using (
  auth.uid()::text = user_id::text
  OR exists (select 1 from listings where id = listing_id and auth.uid()::text = user_id::text)
);
create policy "reservations_insert_own" on reservations for insert with check (auth.uid()::text = user_id::text);
create policy "reservations_update_own" on reservations for update using (auth.uid()::text = user_id::text);
create policy "reservations_delete_own" on reservations for delete using (auth.uid()::text = user_id::text);

-- Storage（2 polices）
create policy "storage_read_all" on storage.objects for select using (bucket_id = 'listing-images');
create policy "storage_write_own_folder" on storage.objects for insert with check (
  bucket_id = 'listing-images' AND (storage.foldername(name))[1] = auth.uid()::text
);
```

合計 14 policy です。内訳は listings 4、listing_images 4、reservations 4、Storage 2 です。

---

## 63-3. このコードのポイント

### 63-3-1. `auth.uid()::text = user_id::text` の両辺キャスト

`auth.uid()` は UUID、`user_id` も UUID ですが、型混合で予期しない挙動が出ることがあります。両辺を text にキャストすると、確実にマッチさせられます。

### 63-3-2. reservations の read は本人またはホスト

```sql
auth.uid()::text = user_id::text
OR exists (select 1 from listings where id = listing_id and auth.uid()::text = user_id::text)
```

予約者本人かその物件のホストが閲覧できる形です。1 つの policy で 2 つの条件を OR でつなげています。

### 63-3-3. `storage.foldername(name)[1]`

Storage のパス、たとえば `"userId/filename.jpg"` から `userId` を取り出します。PostgreSQL の配列は 1 始まりです。step33 で設計した `${userId}/${fileName}` のパスが、ここで効いてきます。

### 63-3-4. `for select using (true)` の意味

全員が閲覧できるという指定です。listings、listing_images、storage の読取に使います。物件情報は公開前提だからです。

---

## 63-4. Q&A

### Q1. RLS 投入後にアプリが壊れないか

middleware と Server Action の実装が正しければ問題ありません。未ログインが触れる範囲は listings と storage の public read だけです。

### Q2. RLS を途中で無効化できるか

`alter table listings disable row level security;` で無効化できます。本番では必須です。

### Q3. Admin として全部見たい

Supabase ダッシュボード経由なら service_role で全部見えます。アプリからは anon を使っているので RLS が適用されます。

### Q4. Windows と Mac で SQL の実行差はあるか

Supabase は Web UI なので OS 差はありません。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] 3 テーブルで RLS が有効化された
- [ ] 14 policy が投入された
- [ ] listings、images、reservations の read と write が揃った
- [ ] Storage の自分のフォルダ制限が効いている
- [ ] アプリが壊れずに動く

</details>

---

## よくあるつまずき

### 認証済みでも insert や update が失敗する

`auth.uid()::text = user_id::text` の両辺キャストを確認してください。型不一致で false 判定されることがあります。

### Storage で write が失敗する

パスが `${userId}/...` の形式になっているかを確認してください。step33 の実装を見直してください。

---

## 次のステップへ

次の step64 では本番ビルドを実行して、型エラーや build 警告がないかを確認します。Vercel デプロイ直前の最終チェックです。

次は [step64 本番ビルドの確認](./step64.md) へ。
