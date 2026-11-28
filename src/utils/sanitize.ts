/**
 * 轻量富文本白名单清洗。
 * 仅用于展示后端存储的富文本（公告正文等），不允许脚本、事件属性、危险协议。
 */
const ALLOWED_TAGS = new Set([
  'p', 'br', 'div', 'span', 'strong', 'b', 'em', 'i', 'u', 's', 'del',
  'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'pre', 'code', 'a', 'img', 'hr', 'table', 'thead', 'tbody',
  'tr', 'th', 'td'
])

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
  img: new Set(['src', 'alt', 'title', 'width', 'height']),
  td: new Set(['colspan', 'rowspan']),
  th: new Set(['colspan', 'rowspan'])
}

const GLOBAL_ATTRS = new Set(['class'])

function isSafeUrl(raw: string, allowDataImage = false): boolean {
  const value = raw.trim()
  if (!value) return false
  if (/^(https?:|mailto:|tel:)/i.test(value)) return true
  if (value.startsWith('/') || value.startsWith('./') || value.startsWith('../') || value.startsWith('#')) return true
  if (allowDataImage && /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(value)) return true
  return false
}

export function sanitizeHtml(input: string): string {
  if (!input) return ''
  const doc = new DOMParser().parseFromString(`<div id="sanitize-root">${input}</div>`, 'text/html')
  const root = doc.getElementById('sanitize-root')
  if (!root) return ''

  const elements = Array.from(root.querySelectorAll('*'))
  for (const element of elements) {
    const tag = element.tagName.toLowerCase()
    if (!ALLOWED_TAGS.has(tag)) {
      element.remove()
      continue
    }
    const allowed = ALLOWED_ATTRS[tag] || new Set<string>()
    for (const attr of Array.from(element.attributes)) {
      const name = attr.name.toLowerCase()
      const value = attr.value
      const isAllowed = GLOBAL_ATTRS.has(name) || allowed.has(name)
      if (!isAllowed || name.startsWith('on')) {
        element.removeAttribute(attr.name)
        continue
      }
      if (name === 'href' && !isSafeUrl(value)) {
        element.removeAttribute(attr.name)
      }
      if (name === 'src' && !isSafeUrl(value, tag === 'img')) {
        element.removeAttribute(attr.name)
      }
    }
    if (tag === 'a') {
      const target = element.getAttribute('target')
      if (target && target !== '_blank') {
        element.removeAttribute('target')
      }
      if (target === '_blank') {
        element.setAttribute('rel', 'noopener noreferrer')
      }
    }
  }
  return root.innerHTML
}

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
