# Task Authentication Fix

## Problem
Tasks were not being saved when users added them via the dashboard UI. The middleware was blocking ALL `/api/*` requests (except `/api/auth`) with "Unauthorized" (401) **without checking if the user had a valid session**.

## Root Cause
```javascript
// OLD - Always blocked, never checked session
if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth')) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

## Solution Applied

### 1. Middleware Fix (`middleware.js`)
- **Before blocking**: Now checks for session cookie OR Bearer token
- **Session cookies checked**: `session`, `next-auth.session-token`, `__Secure-next-auth.session-token`, `sb-access-token`, `sb-refresh-token`
- **Authorization header**: Accepts `Bearer <token>` for API clients
- Only returns 401 when **no** auth credentials are present

### 2. Frontend Fix (`JamesTasks_with_archive.js`)
- Added `credentials: 'include'` to all `fetch()` calls
- Ensures session cookies are sent with every API request (same-origin)
- Without this, cookies are not sent and middleware would reject the request

### 3. Auth Flow
- Login at `/login` should set a `session` cookie (or your auth provider's cookie)
- Dashboard at `/dashboard` makes fetch requests with `credentials: 'include'`
- Middleware sees the cookie and allows the request through
- Tasks API saves to Supabase successfully

## If Using Supabase Auth (Client-Side)

Supabase stores tokens in **localStorage** by default, not cookies. Two options:

**Option A: Pass token in header** (recommended)
```javascript
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;

const response = await fetch('/api/tasks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  },
  credentials: 'include',
  body: JSON.stringify({ title: 'New task' }),
});
```

**Option B: Use Supabase cookie-based auth**
Configure Supabase to use cookies (requires server-side setup).

## Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# Or NEXT_PUBLIC_SUPABASE_ANON_KEY for client-side
```

## Testing
1. Log in at `/login`
2. Navigate to `/dashboard`
3. Add a task (e.g., "research water heaters")
4. Task should save to Supabase and appear in the UI
