import { db } from './db'

// Auth disabled - using default user

const DEFAULT_EMAIL = 'demo@example.com'

interface SessionPayload {
  userId: string
  email: string
}

async function getOrCreateDefaultUser(): Promise<{ id: string; email: string }> {
  let user = await db.user.findUnique({ where: { email: DEFAULT_EMAIL } })

  if (!user) {
    user = await db.user.create({
      data: { email: DEFAULT_EMAIL },
    })
  }

  return { id: user.id, email: user.email }
}

export async function getSession(): Promise<SessionPayload | null> {
  // Always return the default user
  const user = await getOrCreateDefaultUser()
  return { userId: user.id, email: user.email }
}

export async function requireAuth(): Promise<SessionPayload> {
  // Always return the default user (no auth check)
  const user = await getOrCreateDefaultUser()
  return { userId: user.id, email: user.email }
}

// Keep these for when auth is re-enabled
export async function verifyPassword(_password: string): Promise<boolean> {
  return true
}

export async function createSession(_userId: string, _email: string): Promise<string> {
  return 'disabled'
}

export async function destroySession(): Promise<void> {
  // No-op when auth disabled
}

export async function getOrCreateUser(email: string): Promise<{ id: string; email: string }> {
  let user = await db.user.findUnique({ where: { email } })

  if (!user) {
    user = await db.user.create({
      data: { email },
    })
  }

  return { id: user.id, email: user.email }
}
