import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors())

const DEFAULT_SETTINGS = {
  main_headline: '고요한 확신, 흔들리지 않는 유산',
  main_subcopy: 'Quiet Confidence, Unwavering Legacy',
  philosophy_body: '부의 완성은 숫자가 아닌, 가치의 전승에 있습니다.',
  contact_email: '<EMAIL_ADDRESS>',
}

async function getSettings(db: D1Database) {
  try {
    const { results } = await db
      .prepare('SELECT key, value FROM site_settings')
      .all<{ key: string; value: string }>()

    const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
    for (const row of results ?? []) {
      settings[row.key] = row.value
    }
    return settings
  } catch {
    return DEFAULT_SETTINGS
  }
}

function renderPage(settings: Record<string, string>, sent = false) {
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Eopé Family Office</title>
  <meta name="description" content="가족 재산의 전승과 자산관리를 위한 프라이빗 패밀리 오피스" />
  <style>
    :root {
      --bg: #0f0f0f;
      --panel: #171717;
      --panel-2: #1f1f1f;
      --gold: #c8a96a;
      --text: #ede7da;
      --muted: #a9a298;
      --line: rgba(255,255,255,0.12);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(circle at top, #202010 0%, var(--bg) 55%);
      color: var(--text);
      font-family: Georgia, 'Times New Roman', serif;
    }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
    header {
      position: sticky; top: 0; z-index: 10;
      backdrop-filter: blur(16px);
      background: rgba(15,15,15,.72);
      border-bottom: 1px solid var(--line);
    }
    nav { height: 72px; display: flex; align-items: center; justify-content: space-between; }
    .logo { letter-spacing: .35em; color: var(--gold); font-size: 14px; }
    .navlinks a { color: var(--muted); text-decoration: none; margin-left: 28px; font-size: 14px; }
    .navlinks a:hover { color: var(--text); }
    .hero { min-height: 82vh; display: grid; align-items: center; padding: 80px 0; }
    .eyebrow { color: var(--gold); letter-spacing: .25em; font-size: 12px; text-transform: uppercase; }
    h1 { font-size: clamp(44px, 8vw, 88px); line-height: 1.05; margin: 22px 0; font-weight: 400; }
    .sub { font-size: 20px; color: var(--muted); max-width: 680px; line-height: 1.7; }
    .cta { display: inline-block; margin-top: 34px; padding: 15px 24px; border: 1px solid var(--gold); color: var(--gold); text-decoration: none; letter-spacing: .08em; }
    .section { padding: 92px 0; border-top: 1px solid var(--line); }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .card { background: linear-gradient(180deg, var(--panel-2), var(--panel)); border: 1px solid var(--line); border-radius: 18px; padding: 26px; }
    .card h3 { color: var(--gold); font-weight: 400; margin-top: 0; }
    .philosophy { font-size: clamp(26px, 4vw, 48px); line-height: 1.35; max-width: 900px; }
    form { display: grid; gap: 12px; max-width: 720px; }
    input, textarea {
      background: #111; color: var(--text); border: 1px solid var(--line);
      border-radius: 12px; padding: 14px 16px; font: inherit;
    }
    button { background: var(--gold); color: #111; border: 0; padding: 15px 20px; border-radius: 12px; cursor: pointer; letter-spacing: .05em; }
    .notice { border: 1px solid rgba(200,169,106,.45); background: rgba(200,169,106,.12); padding: 14px 16px; border-radius: 12px; }
    footer { padding: 32px 0; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; }
    @media (max-width: 800px) {
      .grid { grid-template-columns: 1fr; }
      .navlinks { display: none; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <nav>
        <div class="logo">EOPÉ</div>
        <div class="navlinks">
          <a href="#philosophy">철학</a>
          <a href="#capabilities">역량</a>
          <a href="#contact">문의</a>
        </div>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="wrap">
        <div class="eyebrow">Private Family Office</div>
        <h1>${settings.main_headline}</h1>
        <p class="sub">${settings.main_subcopy}</p>
        <a class="cta" href="#contact">상담 문의하기</a>
      </div>
    </section>

    <section id="philosophy" class="section">
      <div class="wrap">
        <div class="eyebrow">Philosophy</div>
        <p class="philosophy">${settings.philosophy_body}</p>
      </div>
    </section>

    <section id="capabilities" class="section">
      <div class="wrap">
        <div class="eyebrow">Capabilities</div>
        <div class="grid" style="margin-top:28px">
          <div class="card">
            <h3>자산 구조 설계</h3>
            <p>가문의 자산 구조, 지배구조, 승계 전략을 정교하게 설계합니다.</p>
          </div>
          <div class="card">
            <h3>투자 자문</h3>
            <p>위험, 유동성, 세대 간 목적을 고려한 장기 투자 원칙을 세웁니다.</p>
          </div>
          <div class="card">
            <h3>가문 거버넌스</h3>
            <p>가족헌장, 의사결정 원칙, 다음 세대 교육을 통해 지속가능한 승계를 돕습니다.</p>
          </div>
        </div>
      </div>
    </section>

    <section id="contact" class="section">
      <div class="wrap">
        <div class="eyebrow">Contact</div>
        <h2 style="font-weight:400; font-size:42px;">비공개 상담 문의</h2>
        ${sent ? '<div class="notice">문의가 접수되었습니다. 확인 후 연락드리겠습니다.</div>' : ''}
        <form method="POST" action="/api/contact">
          <input name="name" placeholder="성함" required />
          <input name="email" type="email" placeholder="이메일" required />
          <textarea name="message" rows="5" placeholder="문의 내용을 적어주세요" required></textarea>
          <button type="submit">문의 보내기</button>
        </form>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">© Eopé Family Office. All inquiries are handled confidentially.</div>
  </footer>
</body>
</html>
  `
}

app.get('/', async (c) => {
  const settings = await getSettings(c.env.DB)
  const sent = c.req.query('sent') === '1'
  return c.html(renderPage(settings, sent))
})

app.post('/api/contact', async (c) => {
  const body = await c.req.parseBody()
  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim()
  const message = String(body.message ?? '').trim()

  if (!name || !email || !message) {
    return c.text('필수 입력값이 누락되었습니다', 400)
  }

  await c.env.DB
    .prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)')
    .bind(name, email, message)
    .run()

  return c.redirect('/?sent=1#contact', 303)
})

app.get('/api/settings', async (c) => {
  const settings = await getSettings(c.env.DB)
  return c.json({ success: true, data: settings })
})

app.get('/api/messages', async (c) => {
  const { results } = await c.env.DB
    .prepare('SELECT id, name, email, message, created_at FROM contact_messages ORDER BY id DESC LIMIT 50')
    .all()
  return c.json({ success: true, data: results ?? [] })
})

app.notFound((c) => c.text('페이지를 찾을 수 없습니다', 404))

export default app
