import type { Component } from 'vue'
import aliases from './aliases'
import registry from './registry'

function normalizeIconName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed || trimmed === '#') return ''
  return aliases[trimmed] || trimmed
}

/** Resolve icon name (legacy or Lucide kebab) to a Vue component. */
export function resolveIcon(name?: string | null): Component | undefined {
  if (!name) return undefined
  const key = normalizeIconName(name)
  if (!key) return undefined

  const icon = registry[key]
  if (icon) return icon

  if (import.meta.env.DEV) {
    console.warn(`[Icon] Unknown icon name: "${name}" (resolved: "${key}")`)
  }
  return registry['circle-help']
}

/** Whether the icon name should render anything. */
export function hasIcon(name?: string | null): boolean {
  if (!name) return false
  const trimmed = name.trim()
  return trimmed !== '' && trimmed !== '#'
}

export function normalizeIcon(name?: string | null): string {
  if (!name) return ''
  return normalizeIconName(name)
}
