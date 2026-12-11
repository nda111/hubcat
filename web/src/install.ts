// How to get a hubcat server, in one place: the site's "How to run my own server" and /docs/ draw this. When hubcat's release
// (release.yml) puts an installer on GitHub, give its file name here: the button then downloads the latest one of it.
export const RELEASES = 'https://github.com/nda111/hubcat/releases'
export const IMAGE = 'ghcr.io/nda111/hubcat-server'
export const PACKAGE = 'hubcat-server'
/** hubcat-server's own port (server/hubcat_server/cli.py) */
export const PORT = 8070

export type Os = 'windows' | 'macos' | 'linux'
export type Installer = { os: Os; name: string; /** the release's file (latest); null: not made yet */ file: string | null }

export const INSTALLERS: Installer[] = [
  { os: 'windows', name: 'Windows', file: null },
  { os: 'macos', name: 'macOS', file: null },
  { os: 'linux', name: 'Linux', file: null },
]

export const download = (file: string) => `${RELEASES}/latest/download/${file}`

/** The computer this page is open on, if it's one of those (for which installer to put first) */
export function thisOs(): Os | null {
  const p = `${(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? ''} ${navigator.userAgent}`.toLowerCase()
  if (/android|iphone|ipad/.test(p)) return null
  if (p.includes('win')) return 'windows'
  if (p.includes('mac')) return 'macos'
  if (p.includes('linux')) return 'linux'
  return null
}

export type Way = 'installer' | 'docker' | 'python'
/** The ways there are, the installer first once there's one */
export const WAYS: Way[] = INSTALLERS.some((i) => i.file) ? ['installer', 'docker', 'python'] : ['docker', 'python', 'installer']
