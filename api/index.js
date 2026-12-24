import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';

// 合言葉はVercelの環境変数 SITE_PASSWORD から読む。このファイルには書かない。
const COOKIE = '__Host-tsugi-dono-eki';
const DAYS = 30;
const MIN_LENGTH = 12;

const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const sha = (text) => createHash('sha256').update(text).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const sign = (expires, password) =>
  createHmac('sha256', password).update(`tsugi-dono-eki:${expires}`).digest('hex');

function signedIn(request, password) {
  const cookies = (request.headers.get('cookie') ?? '').split(/;\s*/);
  const value = cookies.find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const parts = (value ?? '').split('.');
  if (parts.length !== 2) return false;
  const [expires, signature] = parts;
  if (!/^\d+$/.test(expires) || !signature || Number(expires) < Date.now()) return false;
  return same(signature, sign(expires, password));
}

function loginPage(message, status) {
  const form = status === 503 ? '' : `<form method="post" action="/">
<label for="p">合言葉</label>
<input id="p" name="password" type="password" autocomplete="current-password" required autofocus>
<button>ひらく</button></form>`;
  const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>つぎ、どの駅すむ？</title><link rel="icon" href="/icon.svg"><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:#ffe94a radial-gradient(#ffd400 22%,transparent 23%) 0 0/26px 26px;color:#1b1464;font:700 16px/1.6 "Hiragino Maru Gothic ProN",system-ui,sans-serif}
main{width:min(380px,100%);background:#fff;border:4px solid #1b1464;border-radius:20px;padding:24px;box-shadow:0 8px 0 #1b1464}
h1{font-size:clamp(22px,6.5vw,28px);font-weight:800;line-height:1.1;margin:0;white-space:nowrap}h1 span{display:inline-grid;place-items:center;width:1.32em;height:1.32em;margin:0 .12em;background:#f0220f;color:#fff;border:3px solid #1b1464;border-radius:.3em;box-shadow:0 4px 0 #1b1464;transform:rotate(-7deg)}.copy{margin:12px 0 20px;font-size:15px}label{display:block;margin-bottom:6px}input,button{width:100%;font:inherit;min-height:48px;border:2px solid #1b1464;border-radius:14px;padding:0 14px}
button{margin-top:14px;background:linear-gradient(#ff6a4a,#f0220f 50%,#c90f00);color:#fff;cursor:pointer;border-width:3px;border-radius:999px;font-weight:800;font-size:19px;box-shadow:inset 0 3px 0 #ffffff80,0 5px 0 #1b1464}p{margin:0 0 12px}:focus-visible{outline:3px solid #0b6fd3;outline-offset:2px}
</style></head><body><main><h1>つぎ、どの<span>駅</span>すむ？</h1><p class="copy">あなたの「ちょうどいい」で途中下車。</p>${message ? `<p role="alert">${message}</p>` : ''}${form}</main></body></html>`;
  return new Response(html, { status, headers: HEADERS });
}

export default {
  async fetch(request) {
    const password = process.env.SITE_PASSWORD ?? '';
    // 設定を忘れたときは、中身を見せずに止める。
    if (password.length < MIN_LENGTH) {
      return loginPage(`合言葉が未設定か、${MIN_LENGTH}文字より短いため表示できません。`, 503);
    }

    if (request.method === 'POST') {
      const body = new URLSearchParams((await request.text()).slice(0, 2000));
      if (!same(body.get('password') ?? '', password)) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return loginPage('合言葉が違います。', 401);
      }
      const expires = Date.now() + DAYS * 86400000;
      return new Response(null, {
        status: 303,
        headers: {
          ...HEADERS,
          Location: '/',
          'Set-Cookie': `${COOKIE}=${expires}.${sign(expires, password)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }

    if (!signedIn(request, password)) return loginPage('', 401);
    return new Response(readFileSync(new URL('../private/index.html', import.meta.url)), { headers: HEADERS });
  },
};
