const loaded = new Map<string, Promise<void>>()

export function loadScript(src: string): Promise<void> {
  if (!loaded.has(src)) {
    loaded.set(
      src,
      new Promise((resolve, reject) => {
        const el = document.createElement('script')
        el.src = src
        el.async = true
        el.onload = () => resolve()
        el.onerror = () => {
          loaded.delete(src)
          reject(new Error('Failed to load ' + src))
        }
        document.head.appendChild(el)
      })
    )
  }
  return loaded.get(src)!
}