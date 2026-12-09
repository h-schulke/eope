import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors())

// 관리자 설정
const ADMIN_ID = 'admin'
const ADMIN_PW = 'init123'

const DEFAULT_SETTINGS = {
  main_headline: '고요한 확신, 흔들리지 않는 유산',
  main_subcopy: 'Quiet Confidence, Unwavering Legacy',
  philosophy_body: '부의 완성은 숫자가 아닌, 가치의 전승에 있습니다.',
}

async function getSettings(db: D1Database) {
  try {
    const { results } = await db.prepare('SELECT key, value FROM site_settings').all<{ key: string; value: string }>()
    const settings: Record<string, string> = { ...DEFAULT_SETTINGS }
    for (const row of results ?? []) { settings[row.key] = row.value }
    return settings
  } catch { return DEFAULT_SETTINGS }
}

// --- UI 렌더링 함수 ---

function renderPage(settings: Record<string, string>, sent = false) {
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Eopé Family Office</title>
  <style>
    :root { 
      --bg: #ffffff; 
      --bg-soft: #fbfbf9; 
      --gold: #b39252; 
      --gold-dark: #8e713d; 
      --text-main: #1a1a1a; 
      --text-muted: #666666; 
      --line: #e5e5e0; 
    }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--text-main); font-family: 'Pretendard', Georgia, serif; line-height: 1.6; }
    .wrap { max-width: 1100px; margin: 0 auto; padding: 0 24px; }
    
    header { 
      position: sticky; top: 0; z-index: 100; 
      background: rgba(255,255,255,0.8); backdrop-filter: blur(10px); 
      border-bottom: 1px solid var(--line); 
    }
    nav { height: 80px; display: flex; align-items: center; justify-content: space-between; }
    .logo { letter-spacing: 0.3em; color: var(--gold); font-size: 18px; font-weight: 500; }
    .nav-right { display: flex; align-items: center; gap: 20px; }
    .navlinks a { color: var(--text-muted); text-decoration: none; margin-left: 20px; font-size: 14px; transition: color 0.3s; }
    .navlinks a:hover { color: var(--gold); }
    .admin-btn { 
      background: #f0f0eb; color: #888; text-decoration: none; 
      font-size: 11px; padding: 4px 8px; border-radius: 4px; transition: all 0.3s; 
    }
    .admin-btn:hover { background: var(--gold); color: white; }

    .hero { min-height: 85vh; display: grid; align-items: center; padding: 100px 0; text-align: center; }
    .eyebrow { color: var(--gold); letter-spacing: 0.2em; font-size: 13px; text-transform: uppercase; margin-bottom: 20px; }
    h1 { font-size: clamp(40px, 7vw, 72px); line-height: 1.1; margin: 0 0 30px 0; font-weight: 400; color: var(--text-main); }
    .sub { font-size: 22px; color: var(--text-muted); max-width: 700px; margin: 0 auto 40px auto; line-height: 1.6; }
    .cta { 
      display: inline-block; padding: 18px 36px; background: var(--gold); color: white; 
      text-decoration: none; border-radius: 2px; letter-spacing: 0.05em; font-size: 15px; 
      transition: background 0.3s; 
    }
    .cta:hover { background: var(--gold-dark); }

    .section { padding: 120px 0; border-top: 1px solid var(--line); }
    .section-bg { background: var(--bg-soft); }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; margin-top: 40px; }
    .card { background: white; border: 1px solid var(--line); padding: 40px; border-radius: 4px; transition: transform 0.3s; }
    .card:hover { transform: translateY(-5px); }
    .card h3 { color: var(--gold); font-weight: 400; margin-bottom: 15px; font-size: 20px; }
    .card p { color: var(--text-muted); font-size: 15px; margin: 0; }
    
    .philosophy { font-size: clamp(24px, 3vw, 36px); line-height: 1.5; max-width: 800px; margin: 0 auto; text-align: center; font-weight: 300; }
    
    form { display: grid; gap: 15px; max-width: 600px; margin: 40px auto 0; }
    input, textarea { 
      width: 100%; padding: 15px; border: 1px solid var(--line); 
      border-radius: 4px; font-family: inherit; font-size: 15px; 
    }
    button { 
      background: var(--gold); color: white; border: 0; padding: 18px; 
      border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: 500; 
    }
    .notice { background: #fdfcf0; border: 1px solid var(--gold); color: #8a743e; padding: 15px; border-radius: 4px; margin-bottom: 20px; text-align: center; }
    
    footer { padding: 60px 0; border-top: 1px solid var(--line); color: var(--text-muted); font-size: 13px; text-align: center; }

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
        <div class="nav-right">
          <div class="navlinks">
            <a href="#philosophy">철학</a>
            <a href="#capabilities">역량</a>
            <a href="#contact">문의</a>
          </div>
          <a href="/admin" class="admin-btn">Admin</a>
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

    <section id="philosophy" class="section section-bg">
      <div class="wrap">
        <div class="eyebrow" style="text-align:center">Philosophy</div>
        <p class="philosophy">${settings.philosophy_body}</p>
      </div>
    </section>

    <section id="capabilities" class="section">
      <div class="wrap">
        <div class="eyebrow" style="text-align:center">Capabilities</div>
        <div class="grid">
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

    <section id="contact" class="section section-bg">
      <div class="wrap">
        <div class="eyebrow" style="text-align:center">Contact</div>
        <h2 style="text-align:center; font-weight:400; font-size:36px; margin-bottom:40px;">비공개 상담 문의</h2>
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

function renderAdmin(settings: Record<string, string>, messages: any[], error = '') {
  return `
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Eopé Admin</title>
  <style>
    body { font-family: sans-serif; background: #f5f5f5; color: #333; padding: 2rem; }
    .container { max-width: 900px; margin: 0 auto; }
    .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); margin-bottom: 2rem; }
    h2 { margin-top: 0; border-bottom: 2px solid #c8a96a; padding-bottom: 10px; }
    .field { margin-bottom: 1rem; display: grid; grid-template-columns: 200px 1fr; align-items: center; gap: 10px; }
    input, textarea { padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
    textarea { width: 100%; }
    button { background: #c8a96a; color: white; border: 0; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; padding: 12px; border-bottom: 1px solid #eee; font-size: 14px; }
    th { background: #fafafa; }
    .error { color: red; margin-bottom: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Eopé Management</h1>
    ${error ? `<div class="error">${error}</div>` : ''}
    <div class="card">
      <h2>사이트 문구 설정</h2>
      <form method="POST" action="/admin/update-settings">
        <input type="hidden" name="admin_id" value="${ADMIN_ID}" />
        <input type="hidden" name="admin_pw" value="${ADMIN_PW}" />
        <div class="field"><label>메인 헤드라인</label><input name="main_headline" value="${settings.main_headline || ''}" required /></div>
        <div class="field"><label>메인 서브카피</label><input name="main_subcopy" value="${settings.main_subcopy || ''}" required /></div>
        <div class="field"><label>철학 본문</label><textarea name="philosophy_body" rows="3">${settings.philosophy_body || ''}</textarea></div>
        <button type="submit">설정 저장하기</button>
      </form>
    </div>
    <div class="card">
      <h2>접수된 문의 내역</h2>
      <table>
        <thead><tr><th>이름</th><th>이메일</th><th>내용</th><th>날짜</th></tr></thead>
        <tbody>
          ${messages.map(m => `<tr><td>${m.name}</td><td>${m.email}</td><td>${m.message}</td><td>${m.created_at}</td></tr>`).join('')}
          ${messages.length === 0 ? '<tr><td colspan="4" style="text-align:center">문의 내역이 없습니다.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
    <a href="/" style="display:block; text-align:center; margin-top:20px; color:#666;">← 사이트 확인하러 가기</a>
  </div>
</body>
</html>
  `
}

// --- 라우트 정의 ---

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
  if (!name || !email || !message) return c.text('필수 입력값이 누락되었습니다', 400)
  await c.env.DB.prepare('INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)').bind(name, email, message).run()
  return c.redirect('/?sent=1#contact', 303)
})

app.get('/admin', async (c) => {
  const auth_id = c.req.query('id')
  const auth_pw = c.req.query('pw')
  if (auth_id === ADMIN_ID && auth_pw === ADMIN_PW) {
    const settings = await getSettings(c.env.DB)
    const { results: messages } = await c.env.DB.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all()
    return c.html(renderAdmin(settings, messages ?? []))
  }
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
    <head><meta charset="UTF-8" /><title>Admin Login</title>
    <style>
      body { font-family: sans-serif; background: #f5f5f5; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
      .login-card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); width: 300px; text-align: center; }
      input { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; }
      button { width: 100%; background: #c8a96a; color: white; border: 0; padding: 10px; border-radius: 4px; cursor: pointer; font-weight: bold; }
    </style>
    </head>
    <body>
      <div class="login-card">
        <h2>Eopé Admin</h2>
        <form method="GET" action="/admin">
          <input name="id" placeholder="ID" required />
          <input name="pw" type="password" placeholder="Password" required />
          <button type="submit">Login</button>
        </form>
      </div>
    </body>
    </html>
  `)
})

app.post('/admin/update-settings', async (c) => {
  const body = await c.req.parseBody()
  const id = String(body.admin_id ?? '')
  const pw = String(body.admin_pw ?? '')
  if (id !== ADMIN_ID || pw !== ADMIN_PW) return c.text('권한이 없습니다', 403)
  try {
    const updates = [
      { key: 'main_headline', value: String(body.main_headline ?? '') },
      { key: 'main_subcopy', value: String(body.main_subcopy ?? '') },
      { key: 'philosophy_body', value: String(body.philosophy_body ?? '') },
    ]
    for (const { key, value } of updates) {
      await c.env.DB.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)')
        .bind(key, value)
        .run()
    }
    return c.redirect(`/admin?id=${ADMIN_ID}&pw=${ADMIN_PW}`, 303)
  } catch (e) {
    return c.text('저장 중 오류가 발생했습니다', 500)
  }
})

app.get('/api/settings', async (c) => {
  const settings = await getSettings(c.env.DB)
  return c.json({ success: true, data: settings })
})

app.notFound((c) => c.text('페이지를 찾을 수 없습니다', 404))

export default app
