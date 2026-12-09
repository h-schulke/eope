import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors())

app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ko">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Family Office</title>
      </head>
      <body>
        <h1>가족 사무실 웹사이트</h1>
        <p>TypeScript + Hono + Cloudflare D1</p>
      </body>
    </html>
  `)
})

app.get('/api/settings', async (c) => {
  try {
    const { results } = await c.env.DB
      .prepare('SELECT key, value FROM site_settings')
      .all<{ key: string; value: string }>()

    return c.json({ success: true, data: results ?? [] })
  } catch (error) {
    return c.json({ success: false, error: 'DB Error' }, 500)
  }
})

app.notFound((c) => c.text('페이지를 찾을 수 없습니다', 404))

export default app
