# つぎ、どの駅すむ？

自分だけが見るための駅比較サイトです。合言葉の入力画面はなく、Vercel の **Vercel Authentication（Deployment Protection → All Deployments）** で自分のアカウントだけが閲覧できるようにして使います。

## 中身

- `public/index.html`：つぎ、どの駅すむ？の画面とデータ（194駅）
- `public/icon.svg`：アイコン
- `public/robots.txt`：クローラ拒否設定
- `vercel.json`：Vercel の配信・検索除外ヘッダ設定

## 置き方

1. GitHub で新しいリポジトリを作り、必ず **「Private」** を選ぶ
2. このフォルダの中身を push する
3. Vercel の「Add New」→「Project」からこのリポジトリを Import して「Deploy」を押す（環境変数の設定は不要）
4. デプロイ後、Vercel のプロジェクト画面で **Settings → Deployment Protection → Vercel Authentication** を **「All Deployments」** に切り替えて保存する（無料 Hobby プランでも利用可）

これで自分の Vercel アカウントでログインしたブラウザからは合言葉なしでそのまま開き、第三者は URL を知っていても閲覧できません。

## 注意

SUUMO とホームメイトの家賃、利用条件が確認できていない時刻表の計算結果を含みます。リポジトリを公開に変えたり、Vercel Authentication（All Deployments）をオフにして第三者へ共有したりしないでください。
