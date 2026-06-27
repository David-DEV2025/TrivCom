// Middleware de autenticação — protege todas as rotas da aplicação
// Executado no Edge Runtime antes de qualquer Server Component
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANTE: getUser() verifica JWT contra o Supabase Auth Server
  // Nunca usar getSession() aqui — pode ser spoofado
  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  // Rotas que não requerem autenticação
  const PUBLIC_PATHS = ['/login', '/auth/callback']
  const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p))

  // Usuário não autenticado tentando acessar rota protegida
  if (!user && !isPublic) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Usuário autenticado tentando acessar login
  if (user && pathname === '/login') {
    const dashUrl = request.nextUrl.clone()
    dashUrl.pathname = '/dashboard'
    return NextResponse.redirect(dashUrl)
  }

  // Raiz redireciona para dashboard
  if (pathname === '/') {
    const target = request.nextUrl.clone()
    target.pathname = user ? '/dashboard' : '/login'
    return NextResponse.redirect(target)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    // Exclui arquivos estáticos, Next internals e API routes de PDF
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
