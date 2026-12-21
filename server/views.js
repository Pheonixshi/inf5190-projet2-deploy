
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function layout(title, body) {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)} – Pizzeria</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #f4f4f4; color: #222; margin: 0; }
      main { max-width: 420px; margin: 60px auto; background: #fff; border: 2px solid #222; padding: 24px 28px; }
      h1 { margin-top: 0; font-size: 1.4em; }
      label { display: block; margin: 14px 0 4px; font-weight: 600; }
      input[type=text], input[type=password] { width: 100%; padding: 8px; box-sizing: border-box; font-size: 1em; }
      button { margin-top: 18px; padding: 8px 18px; font-size: 1em; cursor: pointer; }
      .error { background: #fde2e2; border: 1px solid #c33; color: #900; padding: 8px 10px; }
      .success { background: #e2f6e3; border: 1px solid #393; color: #155; padding: 8px 10px; }
      .topbar { display: flex; justify-content: space-between; align-items: center; }
      .topbar form button { margin-top: 0; }
      ul { padding-left: 20px; }
      a { color: #224; }
    </style>
  </head>
  <body>
    <main>
${body}
    </main>
  </body>
</html>`
}

function messageBlock({ error, success } = {}) {
  if (error) return `<p class="error" role="alert">${escapeHtml(error)}</p>`
  if (success) return `<p class="success" role="status">${escapeHtml(success)}</p>`
  return ''
}

export function loginPage({ error, username = '' } = {}) {
  return layout(
    'Connexion',
    `      <h1>Connexion administrateur</h1>
      ${messageBlock({ error })}
      <form method="POST" action="/api/login">
        <label for="username">Nom d'utilisateur</label>
        <input id="username" name="username" type="text" autocomplete="username"
               value="${escapeHtml(username)}" required autofocus />
        <label for="password">Mot de passe</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required />
        <button type="submit">Se connecter</button>
      </form>
      <p><a href="/">← Retour à la pizzeria</a></p>`,
  )
}

export function gestionPage({ username, legumes, error, success, nom = '' }) {
  const items = legumes.length
    ? legumes.map((l) => `<li>${escapeHtml(l.nom)}</li>`).join('\n          ')
    : '<li>Aucune garniture légume.</li>'

  return layout(
    'Gestion',
    `      <div class="topbar">
        <h1>Gestion</h1>
        <form method="POST" action="/api/logout">
          <button type="submit">Se déconnecter</button>
        </form>
      </div>
      <p>Connecté en tant que <strong>${escapeHtml(username)}</strong>.</p>
      ${messageBlock({ error, success })}
      <form method="POST" action="/api/gestion">
        <label for="nom">Nouvelle garniture légume</label>
        <input id="nom" name="nom" type="text" maxlength="50" value="${escapeHtml(nom)}" required />
        <button type="submit">Ajouter</button>
      </form>
      <h2>Garnitures légumes actuelles</h2>
      <ul>
          ${items}
      </ul>
      <p><a href="/">← Retour à la pizzeria</a></p>`,
  )
}
