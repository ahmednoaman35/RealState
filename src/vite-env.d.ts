/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  /** Optional: backend origin for static files when VITE_API_URL is a relative path (e.g. /api). */
  readonly VITE_MEDIA_ORIGIN?: string
  /** Optional: GET path for current user's properties (relative to VITE_API_URL), e.g. /Properties/my-listings */
  readonly VITE_PROPERTY_MINE_PATH?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
