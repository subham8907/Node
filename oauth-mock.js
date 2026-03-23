const express = require('express')
const app = express()

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

const users = { test: 'password' }
const sessions = {}

// Step 1 - Show login page
app.get('/oauth/authorize', (req, res) => {
  const { redirect_uri, client_id, state } = req.query
  console.log('→ Authorize hit:', { redirect_uri, client_id, state })
  res.send(`
    <html>
      <body style="font-family:sans-serif;max-width:300px;margin:100px auto">
        <h2>Mock OAuth Login</h2>
        <form method="POST" action="/oauth/authorize">
          <input name="username" placeholder="Username" style="display:block;margin:8px 0;padding:8px;width:100%"/><br/>
          <input name="password" type="password" placeholder="Password" style="display:block;margin:8px 0;padding:8px;width:100%"/><br/>
          <input type="hidden" name="redirect_uri" value="${redirect_uri}"/>
          <input type="hidden" name="state" value="${state || ''}"/>
          <button type="submit" style="padding:10px 20px;background:green;color:white;border:none;cursor:pointer">
            Login
          </button>
        </form>
      </body>
    </html>
  `)
})

// Step 2 - Handle login and redirect back to app
app.post('/oauth/authorize', (req, res) => {
  const { username, password, redirect_uri, state } = req.body
  console.log('→ Login attempt:', username)

  if (users[username] === password) {
    const code = Math.random().toString(36).substring(7)
    sessions[code] = username
    console.log('✓ Login success, code:', code)
    const redirect = `${redirect_uri}?code=${code}&state=${state}`
    console.log('→ Redirecting to:', redirect)
    res.redirect(redirect)
  } else {
    console.log('✗ Wrong credentials')
    res.send('<h2>Wrong credentials</h2><a href="javascript:history.back()">Try again</a>')
  }
})

// Step 3 - Exchange code for token
app.post('/oauth/token', (req, res) => {
  const { code } = req.body
  console.log('→ Token exchange, code:', code)

  if (sessions[code]) {
    const token = 'mocktoken_' + sessions[code] + '_' + Date.now()
    console.log('✓ Token issued:', token)
    res.json({
      access_token: token,
      token_type: 'bearer',
      scope: 'repo'
    })
  } else {
    console.log('✗ Invalid code')
    res.status(400).json({ error: 'invalid_code' })
  }
})

// Health check
app.get('/', (req, res) => {
  res.send('Mock OAuth server running 🟢')
})

const PORT = 3000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mock OAuth server running on http://0.0.0.0:${PORT}`)
  console.log(`Test credentials: username=test password=password`)
  console.log(`From your phone use: http://YOUR_MAC_IP:${PORT}`)
})
