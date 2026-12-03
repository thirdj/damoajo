import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'
import { requireUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser()
    const { id } = await params
    const body = await req.json()

    const rawPrice = body.price !== undefined
      ? (body.price ? String(body.price).replace(/[^0-9]/g, '') || null : null)
      : undefined

    const [updated] = await sql`
      UPDATE links SET
        title       = COALESCE(${body.title?.trim() ?? null}, title),
        price       = ${rawPrice !== undefined ? rawPrice : sql`price`},
        category    = COALESCE(${body.category ?? null}, category),
        is_favorite = COALESCE(${body.is_favorite ?? null}, is_favorite),
        memo        = ${body.memo !== undefined ? (body.memo?.trim() || null) : sql`memo`},
        updated_at  = now()
      WHERE id = ${id} AND user_id = ${user.id}
      RETURNING
        id, url, title, thumbnail, favicon, site_name, price, last_price,
        price_updated_at, category, is_favorite, memo, created_at, updated_at
    `

    if (!updated) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json(updated)
  } catch (e) {
    if ((e as Error).message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('PATCH links error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser()
    const { id } = await params
    const result = await sql`
      DELETE FROM links WHERE id = ${id} AND user_id = ${user.id} RETURNING id
    `
    if (result.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  } catch (e) {
    if ((e as Error).message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('DELETE links error:', e)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
