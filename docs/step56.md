# step56 画像アップロード UI、プレビューとドラッグアンドドロップ

> ゴール。フォームに画像アップロード UI を追加する。`URL.createObjectURL` でプレビューを作り、複数枚に対応し、削除もできるようにする。

> 前提条件。step55 まで完了していて、フォームの骨格が動くこと。

---

## この step で登場する新しい言葉

| 言葉 | ひとことで言うと |
|---|---|
| `URL.createObjectURL` | File オブジェクトから一時 URL を生成する |
| `URL.revokeObjectURL` | その URL を解放する。メモリリーク対策 |
| `useRef<string[]>` | 生成した URL を追跡して cleanup で解放するために使う |
| 非表示 file input | 見た目はカスタム、クリックで開くのは標準の input |
| MAX_IMAGES_PER_LISTING | step11 で定義した 5 枚上限 |

---

## 56-1. 写真を並べる棚

物件の写真を台に並べる感覚です。お客さんが物理的に棚に置くイメージでドラッグアンドドロップし、不要なら手でどける感覚で削除します。

> この比喩が対応する範囲。File 型の state 管理とプレビュー表示までが対象です。
>
> 対応しない範囲。画像の圧縮やリサイズは本教材では扱いません。

---

## 56-2. 実際にやってみる

`new-listing-form.tsx` に次の要素を追加します。

- `<input type="file" multiple accept="image/*" />` を非表示で置く
- カスタムボタンで click をトリガーする
- `onChange` で File[] を state に入れる
- プレビューは `URL.createObjectURL(file)` で各ファイルの URL を生成する
- 削除ボタンは state から除外して `URL.revokeObjectURL` で URL も解放する

---

## 56-3. このコードのポイント

### 56-3-1. `URL.createObjectURL` と revoke のペア

```ts
const previewUrls = useRef<string[]>([]);
const handleFiles = (files: File[]) => {
  const urls = files.map(f => URL.createObjectURL(f));
  previewUrls.current = urls;
};

useEffect(() => {
  return () => {
    previewUrls.current.forEach(url => URL.revokeObjectURL(url));
  };
}, []);
```

作った URL は必ず revoke する。これがメモリリーク対策です。cleanup で一括解放します。

### 56-3-2. 非表示 file input

```tsx
<input type="file" ref={inputRef} hidden multiple accept="image/*" onChange={...} />
<button onClick={() => inputRef.current?.click()}>画像を選ぶ</button>
```

標準 input の見た目はブラウザ依存で汚く見えます。非表示にしてカスタムボタンで開くことで、OS ごとの統一感が出ます。

### 56-3-3. `MAX_IMAGES_PER_LISTING = 5` の上限

state に追加する前にチェックします。

```ts
if (files.length + currentFiles.length > MAX) {
  alert("画像は最大 5 枚まで");
  return;
}
```

### 56-3-4. 削除時も revokeObjectURL

```ts
const handleRemove = (index: number) => {
  URL.revokeObjectURL(previewUrls[index]);
  setFiles(files.filter((_, i) => i !== index));
};
```

---

## 56-4. Q&A

### Q1. `createObjectURL` を revoke しないとどうなるか

ブラウザがメモリに URL を保持し続けます。数枚程度なら無害ですが、何百枚も扱う長時間のサイトでは問題になります。良い習慣として、常にペアで扱ってください。

### Q2. ドラッグアンドドロップの実装

`onDrop` と `onDragOver` の event handler で File を抽出します。`e.dataTransfer.files` から取得できます。本教材のコードに含まれています。

### Q3. File の状態管理は useState で十分か

十分です。`File[]` を state に入れれば、React の差分レンダリングでプレビューが自動更新されます。

### Q4. Safari で file input の挙動差

挙動はほぼ同じです。iOS Safari はカメラとフォトライブラリ選択ダイアログも出します。accept=image/\* を指定しておくのが無難です。

---

<details>
<summary>✅ 振り返りチェック</summary>

- [ ] 画像選択ボタンで file input が起動する
- [ ] 複数枚選択できる
- [ ] プレビューが表示される
- [ ] 削除ボタンで 1 枚だけ除外できる
- [ ] 5 枚を超えると alert で拒否される
- [ ] Console にメモリリーク警告が出ていない

</details>

---

## よくあるつまずき

### プレビューが表示されない

`URL.createObjectURL(file)` の結果を `<img src={url}>` に正しく渡しているか確認してください。

### アンマウントでメモリリーク警告が出る

cleanup で revokeObjectURL の呼び出しを忘れています。

---

## 次のステップへ

次の step57 では、このフォームの submit action、つまり `createListingAction` を実装します。画像を API Route にアップロードして URL を取得してから DB insert する流れです。

次は [step57 createListingAction、Server Action](./step57.md) へ。
