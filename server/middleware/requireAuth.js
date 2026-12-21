
export function isAuthenticated(req) {
  return Boolean(req.session?.adminId)
}

export function requireAuthPage(req, res, next) {
  if (isAuthenticated(req)) return next()
  return res.redirect('/api/login')
}

export function requireAuthApi(req, res, next) {
  if (isAuthenticated(req)) return next()
  return res.status(401).json({ error: 'Authentification requise.' })
}

export function requireAuthForWrites(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next()
  return requireAuthApi(req, res, next)
}
