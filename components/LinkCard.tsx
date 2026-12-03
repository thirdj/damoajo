'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Pencil, Trash2, Star, StickyNote } from 'lucide-react'
import { LinkItem } from '@/types'
import { getSiteLabel } from '@/lib/utils'

interface Props {
  item: LinkItem
  view: 'grid2' | 'grid3' | 'list'
  onEdit: (item: LinkItem) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string, val: boolean) => void
}

function formatPrice(p: string | null) {
  if (!p) return null
  const num = parseInt(String(p).replace(/[^0-9]/g, ''), 10)
  if (isNaN(num)) return p
  return '₩' + num.toLocaleString('ko-KR')
}

// base64 이미지는 렌더링에서 제외 (DB 정리 전까지)
function safeThumb(thumb: string | null): string | null {
  if (!thumb) return null
  if (thumb.startsWith('data:')) return null
  return thumb
}

function ThumbImage({ src, alt, fill, width, height, className }: {
  src: string; alt: string; fill?: boolean; width?: number; height?: number; className?: string
}) {
  const [error, setError] = useState(false)
  if (error) return null
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className={className}
        unoptimized
        loading="lazy"
        onError={() => setError(true)}
      />
    )
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={width!}
      height={height!}
      className={className}
      unoptimized
      loading="lazy"
      onError={() => setError(true)}
    />
  )
}

export default function LinkCard({ item, view, onEdit, onDelete, onToggleFavorite }: Props) {
  const displayPrice = formatPrice(item.price)
  const thumbnail = safeThumb(item.thumbnail)
  const hasMemo = Boolean(item.memo && item.memo.trim().length > 0)

  // ── 리스트 뷰 ──
  if (view === 'list') {
    return (
      <div className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl px-3 py-2.5 hover:border-gray-200 transition-colors group">
        <div className="w-12 h-12 rounded-lg bg-gray-50 flex-shrink-0 overflow-hidden flex items-center justify-center">
          {thumbnail ? (
            <ThumbImage src={thumbnail} alt="" width={48} height={48} className="object-cover w-full h-full" />
          ) : item.favicon ? (
            <ThumbImage src={item.favicon} alt="" width={24} height={24} />
          ) : (
            <span className="text-xl">🔗</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: '1.35',
            }}
          >
            {item.title}
          </a>
          <div className="flex items-center justify-between mt-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs text-gray-400 truncate max-w-[80px] flex-shrink-0">
                {item.site_name || getSiteLabel(item.url)}
              </span>
              {displayPrice && (
                <>
                  <span className="text-gray-200">·</span>
                  <span className="text-xs font-bold text-gray-900 flex-shrink-0">{displayPrice}</span>
                </>
              )}
              {hasMemo && (
                <button
                  type="button"
                  title={item.memo || ''}
                  onClick={() => onEdit(item)}
                  className="inline-flex items-center justify-center p-0.5 rounded bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors flex-shrink-0"
                  aria-label="메모 보기"
                >
                  <StickyNote size={11} strokeWidth={2.2} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-0.5 flex-shrink-0">
              <button
                onClick={() => onToggleFavorite(item.id, !item.is_favorite)}
                className={`p-1 rounded-lg transition-colors ${
                  item.is_favorite ? 'text-yellow-400' : 'text-gray-300 opacity-0 group-hover:opacity-100'
                }`}
              >
                <Star size={13} fill={item.is_favorite ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={() => onEdit(item)}
                className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Pencil size={13} />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="p-1 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── 그리드 뷰 ──
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 hover:shadow-md transition-all group flex flex-col relative">
      <button
        onClick={() => onToggleFavorite(item.id, !item.is_favorite)}
        className={`absolute top-2 right-2 z-10 p-1.5 rounded-full backdrop-blur-sm shadow-sm transition-all ${
          item.is_favorite ? 'bg-yellow-400 text-white' : 'bg-white/80 text-gray-400 opacity-0 group-hover:opacity-100'
        }`}
      >
        <Star size={11} fill={item.is_favorite ? 'currentColor' : 'none'} />
      </button>

      <a href={item.url} target="_blank" rel="noopener noreferrer" className="block flex-shrink-0">
        <div className="relative aspect-[4/3] bg-gray-50 overflow-hidden">
          {thumbnail ? (
            <ThumbImage
              src={thumbnail}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-gray-50 to-gray-100">
              {item.favicon ? (
                <>
                  <ThumbImage src={item.favicon} alt="" width={36} height={36} className="rounded-lg shadow-sm" />
                  <span className="text-xs text-gray-500 font-medium px-2 text-center line-clamp-2 max-w-full">
                    {item.site_name || getSiteLabel(item.url)}
                  </span>
                </>
              ) : (
                <span className="text-4xl">🔗</span>
              )}
            </div>
          )}
        </div>
      </a>

      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-center gap-1 mb-1">
          {item.favicon && <ThumbImage src={item.favicon} alt="" width={11} height={11} className="rounded-sm opacity-60" />}
          <span className="text-[10px] text-gray-400 truncate">{item.site_name || getSiteLabel(item.url)}</span>
        </div>

        <div className="mb-2" style={{ minHeight: '2.6rem' }}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-gray-900 hover:text-blue-600 transition-colors"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: '1.3rem',
            }}
          >
            {item.title}
          </a>
        </div>

        {/* 가격 표시 (취소선 제거됨) */}
        {displayPrice && (
          <div className="mb-2 flex items-center gap-1.5">
            <span className="text-sm font-bold text-gray-900">{displayPrice}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-1 mt-auto pt-2 border-t border-gray-50">
          {/* 좌측: 카테고리 칩 + 메모 아이콘 */}
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full truncate">
              {item.category}
            </span>
            {hasMemo && (
              <button
                type="button"
                title={item.memo || ''}
                onClick={() => onEdit(item)}
                className="p-1 rounded-md bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors flex-shrink-0"
                aria-label="메모 보기"
              >
                <StickyNote size={11} strokeWidth={2.2} />
              </button>
            )}
          </div>

          {/* 우측: 마우스 호버 시 나타나는 수정/삭제 버튼 */}
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button onClick={() => onEdit(item)} className="p-1 rounded-md hover:bg-gray-100 text-gray-400">
              <Pencil size={12} />
            </button>
            <button onClick={() => onDelete(item.id)} className="p-1 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500">
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
