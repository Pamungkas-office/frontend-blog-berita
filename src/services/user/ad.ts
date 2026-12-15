import api from '../../lib/axios'
import type { ApiResponse, AdPosition } from '../../types'

const AD_CACHE_TTL_MS = 60_000

let cachedAds: Map<string, AdPosition> | null = null
let cacheExpiresAt = 0
let inFlightBatch: Promise<Map<string, AdPosition>> | null = null

async function loadAllActiveAds(): Promise<Map<string, AdPosition>> {
  const now = Date.now()
  if (cachedAds && now < cacheExpiresAt) {
    return cachedAds
  }
  if (inFlightBatch) {
    return inFlightBatch
  }

  inFlightBatch = api
    .get<ApiResponse<AdPosition[]>>('/ad-positions')
    .then(({ data }) => {
      const map = new Map<string, AdPosition>()
      for (const ad of data.data ?? []) {
        if (ad.is_active) {
          map.set(ad.position, ad)
        }
      }
      cachedAds = map
      cacheExpiresAt = Date.now() + AD_CACHE_TTL_MS
      return map
    })
    .finally(() => {
      inFlightBatch = null
    })

  return inFlightBatch
}

export const adService = {
  async getActive(position: string): Promise<AdPosition | null> {
    const map = await loadAllActiveAds()
    return map.get(position) ?? null
  },

  invalidateCache() {
    cachedAds = null
    cacheExpiresAt = 0
  },
}
