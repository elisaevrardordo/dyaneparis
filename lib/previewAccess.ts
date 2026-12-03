export function previewAccess(headers: Headers, env = process.env): 'allowed' | 'unauthorized' | 'unconfigured' {
  if (env.DYANE_DEPLOYMENT_ENV !== 'preview' || env.DYANE_PREVIEW_PROTECTED !== 'true') return 'allowed'
  const password = env.DYANE_SANDBOX_HTTP_PASSWORD || ''
  if (password.length < 16) return 'unconfigured'
  const authorization = headers.get('authorization') || ''
  if (!authorization.startsWith('Basic ') || authorization.length > 1024) return 'unauthorized'
  let actual = ''
  try { actual = atob(authorization.slice(6)) } catch { return 'unauthorized' }
  const expected = `dyane:${password}`
  let difference = actual.length ^ expected.length
  for (let i = 0; i < expected.length; i++) difference |= (actual.charCodeAt(i) || 0) ^ expected.charCodeAt(i)
  return difference === 0 ? 'allowed' : 'unauthorized'
}
