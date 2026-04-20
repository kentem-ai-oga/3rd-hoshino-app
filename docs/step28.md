# step28 `supabase gen types` で TypeScript 型を自動生成、Phase E 完成

> ゴール。Supabase CLI で DB スキーマから TypeScript 型を自動生成し、`src/lib/supabase/types/database.types.ts` に配置。step27 で参照していた `Database` 型のエラーが解決する。

> 前提条件。step27 まで完了していて、3 テーブルと 3 Supabase クライアントがある。

Phase E の最終 step です。DB スキーマを読んで型定義ファイルを自動生成します。これで TypeScript が次の 3 つを知るようになります。

- `supabase.from("listings").select()` の戻り値の型を知る
- `insert` 時に必要なカラムを warn してくれる
- typo を即座に検出

型安全な DB アクセスができるようになります。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| Supabase CLI | ローカルから Supabase を操作するコマンドラインツール |
| PAT、Personal Access Token | CLI が Supabase API を呼ぶための個人認証鍵 |
| `supabase link` | ローカルプロジェクトを remote プロジェクトと紐付け |
| `supabase gen types typescript` | DB スキーマから `.ts` 型定義を生成 |
| Database 型 | テーブル、カラム、リレーションを表現した TypeScript 型 |

---

## 28-1. DB の設計図を TypeScript に翻訳する

DB にはテーブルとカラムがあり、それぞれ型、`uuid`、`text`、`integer`、`daterange` などを持ちます。この情報を TypeScript の型定義に変換すれば、こう書けます。

```ts
const { data } = await supabase.from("listings").select("*");
// data の型: Listing[] （自動推論）

await supabase.from("listings").insert({
  title: "京都の町家",
  // price を忘れる → TS エラー！
});
```

書いた瞬間にエラーが見える、補完が効く、という開発体験ですね。手書きで型定義すると DB スキーマと乖離するリスクがありますが、自動生成なら常に同期します。

> この比喩が対応する範囲。DB と TypeScript のあいだに常に正確な翻訳機を挟む、という発想。
>
> 対応しない範囲。カスタム view や RPC 関数など、CLI が自動検出できない高度な要素は手動定義が必要な場合あり。本教材では使いません。

---

## 28-2. 実際にやってみる。Supabase CLI を入れる

本教材では `npx supabase` でその都度呼ぶのでインストール不要です。

```powershell
npx supabase --version
```

で実行可能です。初回のみパッケージがダウンロードされます。

---

## 28-3. 実際にやってみる。PAT を発行

Supabase CLI は個人アクセストークン、PAT で認証します。

1. Supabase ダッシュボードの右上のアバターから Account Preferences
2. 左メニューの Access Tokens
3. Generate new token で、名前「minpaku-app-cli」など
4. 生成された文字列をコピー、一度しか表示されない

---

## 28-4. 実際にやってみる。`supabase login` と `link`

```powershell
npx supabase login
```

対話で Access Token を入力と聞かれるので、28-3 でコピーした PAT を貼り付けます。

次にプロジェクトを紐付けます。

```powershell
npx supabase link --project-ref <Project Ref>
```

Project Ref は Supabase ダッシュボードで Project Settings、General の Reference ID から取得します。`.supabase.co` の前の文字列です。

例として、`https://xxxxxxxxx.supabase.co` なら Project Ref は `xxxxxxxxx` になります。

---

## 28-5. 実際にやってみる。型を生成

```powershell
npx supabase gen types typescript --linked > src/lib/supabase/types/database.types.ts
```

### コマンドの意味

| 部分 | 意味 |
|---|---|
| `npx supabase gen types` | 型生成コマンド |
| `typescript` | TypeScript 形式で出力 |
| `--linked` | `supabase link` した remote から取得 |
| `> src/lib/supabase/types/database.types.ts` | 標準出力をファイルに保存 |

実行すると、`src/lib/supabase/types/database.types.ts` に数百行の型定義が書き出されます。

### 中身の雰囲気、先頭

```ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      listings: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          category: string;
          location_value: string;
          price: number;
          guest_count: number;
          room_count: number;
          bathroom_count: number;
          created_at: string;
        };
        Insert: { /* ... */ };
        Update: { /* ... */ };
      };
      listing_images: { /* ... */ };
      reservations: { /* ... */ };
    };
    // ...
  };
};
```

- `Row` は SELECT の戻り値の型
- `Insert` は INSERT 時に渡す形。必須と任意がわかる
- `Update` は UPDATE 時に渡す形。すべて optional

---

## 28-6. このコードのポイント

### 28-6-1. 生成されたファイルを直接編集しない

`database.types.ts` は自動生成ファイルです。手で編集しても、次回 `supabase gen types` で上書きされます。

DB スキーマを変えたら、こういうフローを回します。

1. SQL Editor で `ALTER TABLE` を実行
2. `npx supabase gen types ... > database.types.ts` で再生成
3. コミット

### 28-6-2. `Database` 型が解決

step27 で `import { type Database } from "./types/database.types"` を書きましたが、type error が出ていたはずです。この step で自動生成完了すると、エラーが消えます。

dev サーバーを再起動すれば、Next.js が新しい型定義を読み込みます。

### 28-6-3. `supabase.from("listings")` の型補完

```ts
const { data } = await supabase.from("listings").select("*");
//  data: Database["public"]["Tables"]["listings"]["Row"][] | null

data?.forEach((listing) => {
  listing.title  // ✓ 補完される
  listing.titel  // ❌ typo → TS エラー
});
```

VSCode の補完も効くようになります。型の力で typo を防ぎます。

### 28-6-4. `--linked` と `--db-url` の違い

```powershell
# --linked: supabase link した remote から
npx supabase gen types typescript --linked > ...

# --db-url: DB 接続文字列を直接指定
npx supabase gen types typescript --db-url "postgresql://..." > ...
```

`--linked` の方が楽です。link 済みなら接続情報を覚えなくていい。

---

## 28-7. Q&A

### Q1. PAT を紛失した

Supabase ダッシュボードで Account Preferences、Access Tokens から該当トークンを Revoke して、新しく生成します。CLI で `npx supabase logout` してから `npx supabase login` で再登録。

### Q2. `link` で project not found エラー

Project Ref のスペルミスか、別の Org のプロジェクトです。ダッシュボードで Project Settings、General の Reference ID を再確認します。

### Q3. 型生成後も `Database` が `any` として扱われる

dev サーバー再起動しましたか？ TypeScript Language Server も再起動します。VSCode なら Ctrl+Shift+P から TypeScript: Restart TS Server です。

### Q4. Windows で `>` リダイレクトが効かない、PowerShell の文字エンコーディング問題

PowerShell で標準出力をファイルに書くと、UTF-16 LE + BOM で保存されることがあります。これが TypeScript に読まれると「不明な文字」エラーが出る可能性があります。

対策はこうです。

```powershell
npx supabase gen types typescript --linked | Out-File -Encoding utf8 src/lib/supabase/types/database.types.ts
```

`-Encoding utf8` で UTF-8 保存。または Git Bash でやれば最初から UTF-8 です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] Supabase ダッシュボードで PAT を発行
- [ ] `npx supabase login` で PAT 登録
- [ ] `npx supabase link --project-ref ...` で remote 紐付け
- [ ] `npx supabase gen types typescript --linked > src/lib/supabase/types/database.types.ts` で型生成
- [ ] `src/lib/supabase/types/database.types.ts` が数百行で作成される
- [ ] step27 の 3 クライアントで `Database` 型エラーが消える
- [ ] dev サーバーが compile エラーなく起動

</details>

---

## よくあるつまずき

### `> file.ts` で文字化け

Q4 を参照。PowerShell エンコーディング問題です。`| Out-File -Encoding utf8 file.ts` で代用します。

### `link` 時に no access

組織、Organization が違うプロジェクトを指定しています。Dashboard で現在の org を確認してください。

### 生成後 `database.types.ts` が 0 byte

リダイレクトがうまく動いていません。Git Bash なら OK。PowerShell なら `Out-File` を使います。

### TypeScript が型を認識しない

dev サーバーと TS server の両方を再起動してください。

---

## 🎉 Phase E 完了

Phase E の 5 step が完了しました。Supabase の箱とクライアントが揃います。

| step | 内容 |
|---|---|
| step24 | Supabase プロジェクトと `.env.local` |
| step25 | listings テーブル |
| step26 | listing_images、reservations、EXCLUDE |
| step27 | 3 クライアントと middleware |
| step28 | 型自動生成 |

次の Phase F から、このクライアントを使ってデータ層、Server Actions を組み立てます。

---

## 次のステップへ

次の step29 から Phase F、データ層に入ります。11 step かけて、listings、reservations、images、storage、validation、helpers、parser の 7 ファイルを作ります。最重 Phase なので、集中できる時間帯にじっくり進めてください。

まずは `listings.ts` の読み取り関数、`getListings` と `getListingById` から。

次は [step29 `listings` の読み取り関数、getListings と getById](./step29.md) へ。
