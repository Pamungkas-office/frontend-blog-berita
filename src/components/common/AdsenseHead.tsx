import { useEffect, useState } from 'react'
import { adService } from '../../services/user/ad'

function scheduleIdle(cb: () => void): () => void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const id = window.requestIdleCallback(cb, { timeout: 2500 })
    return () => window.cancelIdleCallback(id)
  }
  const timer = setTimeout(cb, 1500)
  return () => clearTimeout(timer)
}

export function AdsenseHead() {
  const [autoAdsScript, setAutoAdsScript] = useState<string | null>(null)

  useEffect(() => {
    const cancelIdle = scheduleIdle(() => {
      adService
        .getActive('auto_ads')
        .then((data) => {
          if (data?.ad_code) {
            setAutoAdsScript(data.ad_code)
          }
        })
        .catch(() => {})
    })

    return cancelIdle
  }, [])

  useEffect(() => {
    if (!autoAdsScript) return

    const container = document.createElement('div')
    container.innerHTML = autoAdsScript

    const elements = Array.from(container.children)
    const injectedNodes: Node[] = []

    elements.forEach((el) => {
      if (el.tagName === 'SCRIPT') {
        const src = el.getAttribute('src')
        // Prevent duplicate script injection in <head>
        if (src && document.head.querySelector(`script[src="${src}"]`)) {
          return
        }
        const script = document.createElement('script')
        Array.from(el.attributes).forEach((attr) => {
          script.setAttribute(attr.name, attr.value)
        })
        script.async = true
        script.textContent = el.textContent
        document.head.appendChild(script)
        injectedNodes.push(script)
      } else {
        const clone = el.cloneNode(true)
        document.head.appendChild(clone)
        injectedNodes.push(clone)
      }
    })

    return () => {
      injectedNodes.forEach((node) => {
        if (node.parentNode) {
          node.parentNode.removeChild(node)
        }
      })
    }
  }, [autoAdsScript])

  return null
}
