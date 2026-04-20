# step27 Supabase クライアント 3 種と middleware

> ゴール。Client、Server、middleware 用の 3 つの Supabase クライアントが `src/lib/supabase/` に作られ、`src/middleware.ts` で `/dashboard` と `/host` の保護が動く。

> 前提条件。step26 まで完了していて、3 テーブルと EXCLUDE 制約が入っている。

Phase E の 4 つ目です。Supabase を Node.js や Next.js から使うためには環境ごとに違うクライアントが必要になります。なぜ 3 種類も？ Cookie の扱いが微妙に違うからです。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `@supabase/ssr` | Next.js App Router 向けの Supabase パッケージ |
| `createBrowserClient` | Client Component 用のクライアント |
| `createServerClient` | Server Component と Route Handler 用 |
| middleware | リクエストに先立って走る Next.js の仕組み |
| Cookie 二重書き | request と response の両方に Cookie を書くパターン |
| Route 保護 | 未ログインを `/login` にリダイレクトする |
| `matcher` | middleware が動く URL パターンの指定 |

---

## 27-1. 厨房への 3 つの入り口

Supabase、厨房にアクセスする場所は 3 つあります。

| 入り口 | 誰が使う | Cookie の扱い |
|---|---|---|
| Client Component | ブラウザの JavaScript | ブラウザが自動で Cookie を送受信 |
| Server Component、Route Handler | Next.js サーバー | `cookies()` で読む、書くは middleware 側で |
| middleware | Edge Runtime | request と response の両方に書く必要あり |

それぞれに別のクライアント関数を用意するのが `@supabase/ssr` の作法です。

> この比喩が対応する範囲。複数の経路で同じ DB を使う設計が、Cookie の取り回しで微妙に違うこと。
>
> 対応しない範囲。実際のお店の厨房は 1 つの空間ですが、Supabase のクライアントは別々の関数です。その違いがこの step の核心。

---

## 27-2. 実際にやってみる。`@supabase/ssr` をインストール

```powershell
npm install @supabase/ssr @supabase/supabase-js
```

- `@supabase/ssr` は Next.js App Router 向けの薄いラッパー
- `@supabase/supabase-js` はベースの JS クライアント

---

## 27-3. 実際にやってみる。Client 用の `client.ts`

`src/lib/supabase/client.ts` を作成します。

```ts
import { createBrowserClient } from "@supabase/ssr";
import { type Database } from "./types/database.types";

export const createClient = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
  );
```

> 💡 `Database` 型は step28 で作ります
> 今は `./types/database.types` が存在しないので、TypeScript がエラーを出します。step28 で型自動生成を実行すると解消します。一時的に `: any` にしてもよいですが、step28 まで待てば良いです。

### 使い方

```tsx
"use client";
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
const { data, error } = await supabase.from("listings").select("*");
```

---

## 27-4. 実際にやってみる。Server 用の `server.ts`

`src/lib/supabase/server.ts` を作成します。

```ts
import { createServerClient as createSupabaseServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { type Database } from "./types/database.types";

export const createServerClient = async () => {
  const cookieStore = await cookies();

  return createSupabaseServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Component からの呼び出し時は Cookie を set できないが、
            // middleware 側でセッション更新を行うため問題ない
          }
        },
      },
    }
  );
};
```

### 使い方

```tsx
// Server Component
import { createServerClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  return <div>Hello, {user?.email}</div>;
}
```

---

## 27-5. 実際にやってみる。middleware 用の `middleware.ts`

`src/lib/supabase/middleware.ts` を作成します。

```ts
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { type Database } from "./types/database.types";

const PROTECTED_ROUTES = ["/dashboard", "/host"];

const isProtectedRoute = (pathname: string) =>
  PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

export const updateSession = async (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtectedRoute(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
};
```

そして `src/middleware.ts`、プロジェクトルート配下、を作成します。

```ts
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export const middleware = async (request: NextRequest) => {
  return updateSession(request);
};

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

---

## 27-6. このコードのポイント

### 27-6-1. 3 つのクライアントの違い

| クライアント | Cookie の取得 | Cookie の設定 |
|---|---|---|
| client.ts | ブラウザ自動 | ブラウザ自動 |
| server.ts | `cookies()` API | try-catch。Server Component からは書き込み不可 |
| middleware.ts | `request.cookies` | request と response の両方に書き込み |

### 27-6-2. middleware の Cookie 二重書きの謎

```ts
setAll(cookiesToSet) {
  // ① request 側に書く
  cookiesToSet.forEach(({ name, value }) =>
    request.cookies.set(name, value)
  );
  // ② response を作り直す
  supabaseResponse = NextResponse.next({ request });
  // ③ response 側にも書く
  cookiesToSet.forEach(({ name, value, options }) =>
    supabaseResponse.cookies.set(name, value, options)
  );
}
```

なぜ 3 回書くのか。

- ①は、同じリクエストを処理する後続の Server Component に即座に反映させるため
- ②で新しい response を作って、①の更新が伝播
- ③で実際にブラウザに送る response に Cookie を載せる

この二重書きは `@supabase/ssr` 公式ドキュメントの推奨パターンです。意味を考えずに写しておけば OK。

### 27-6-3. `PROTECTED_ROUTES` と redirect

```ts
const PROTECTED_ROUTES = ["/dashboard", "/host"];

if (!user && isProtectedRoute(request.nextUrl.pathname)) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  return NextResponse.redirect(url);
}
```

未ログインで `/dashboard` や `/host/...` にアクセスすると `/login` に 307 redirect します。middleware が認証の関所の役割です。

### 27-6-4. `matcher` の正規表現

```ts
matcher: [
  "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|...)).*)",
  "/(api|trpc)(.*)",
]
```

複雑ですが意味はこうです。

- `_next` などの Next.js 内部ルートは除外、画像最適化や静的ファイル
- `.css`、`.jpg` などの拡張子は除外、静的アセット
- `/api/...` と `/trpc/...` は含める、API も保護対象

これで画面遷移のたびに middleware が走って、画像やアセットには走らない、効率的な設定になります。

### 27-6-5. `await cookies()` の理由

```ts
const cookieStore = await cookies();
```

Next.js 15+ で `cookies()` が `async` 化されました。従来は同期だったのですが、Server Component 内での cookie 読み取りタイミングが厳密化された結果です。忘れず `await` を付けます。

---

## 27-7. Q&A

### Q1. なぜ 3 種類のクライアントを 1 つに統合できない？

Cookie の扱いが実行環境で根本的に違うためです。

- Client はブラウザが自動で送受信
- Server Component は読み書きタイミングが限定
- middleware は Edge Runtime で request と response 両方の制御

統合しようとすると、使えない機能のためのダミーコードが増えて逆に複雑化します。環境ごとに最小構成のクライアントを分けるのが `@supabase/ssr` の設計思想です。

### Q2. `database.types` が無いと TS エラー

step28 で自動生成するまで未解決のまま放置で OK です。dev サーバーは動くはず、TypeScript の strict チェックを迂回します。もし本当に困るなら、一時的にこうします。

```ts
import { createBrowserClient } from "@supabase/ssr";

export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
  );
// ↑ Database 型なしで型付けなし版
```

として step28 完了後に戻します。

### Q3. middleware が走ってない、Cookie が反映されない

確認してください。

1. `src/middleware.ts` の場所は、`src/app/` でも `src/pages/` でもなく `src/middleware.ts` 直下
2. `matcher` が正しい、上のコード通り
3. dev サーバー再起動

### Q4. `/api` を保護しない方がいい？

本教材では `/api/host/listings/upload` など認証必須の API があるので、middleware で保護しています。一方、公開 API、`/api/listings` など、本教材にはありませんが、を作るなら `matcher` から除外するか `PROTECTED_ROUTES` で管理します。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] `@supabase/ssr` と `@supabase/supabase-js` がインストール済み
- [ ] `src/lib/supabase/client.ts` が作られた、`createBrowserClient`
- [ ] `src/lib/supabase/server.ts` が作られた、`cookies()` と `await`
- [ ] `src/lib/supabase/middleware.ts` が作られた、`updateSession`
- [ ] `src/middleware.ts`、ルートが作られた、`config.matcher`
- [ ] dev を再起動して Console エラーなし、`database.types` 未解決は許容

</details>

---

## よくあるつまずき

### `Cannot find module '@supabase/ssr'`

`npm install @supabase/ssr @supabase/supabase-js` を再実行します。

### `cookies is not a function`

`import { cookies } from "next/headers"` の位置を確認してください。Next.js 15+ では async 化されているので `await cookies()` です。

### `database.types` の型エラー

Q2 を参照。step28 まで放置で OK。

### `/dashboard` にアクセスしても redirect しない

middleware が走っていません。Q3 を参照。

### Turbopack で middleware のホットリロードが効かない

本体コードを編集したら dev サーバーを手動で再起動してください。middleware は HMR の対象外です。

---

## 次のステップへ

次の step28 では、Supabase CLI を使って TypeScript 型を自動生成します。DB のテーブル構造から `.ts` 型定義を作って、`src/lib/supabase/types/database.types.ts` に配置。step27 で参照している `Database` 型が解決され、この Phase E が完了します。

次は [step28 `supabase gen types` で型を自動生成](./step28.md) へ。
