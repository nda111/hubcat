// How to get a hubcat server, in one place: the site's "How to run my own server" and /docs/ draw this. The installers are
// hubcat's release files (server/install, put on each release by release.yml): the newest release's, by its fixed address.
export const RELEASES = 'https://github.com/nda111/hubcat/releases'
export const IMAGE = 'ghcr.io/nda111/hubcat-server'
export const PACKAGE = 'hubcat-server'
/** hubcat-server's own port (server/hubcat_server/cli.py) */
export const PORT = 8070

export type Os = 'windows' | 'macos' | 'linux'
export const download = (file: string) => `${RELEASES}/latest/download/${file}`

export type Installer = { os: Os[]; name: string; /** the release's file */ file: string; /** the line that fetches and runs it */ command: string }

export const INSTALLERS: Installer[] = [
  { os: ['linux', 'macos'], name: 'Linux, macOS', file: 'install.sh', command: `curl -LsSf ${download('install.sh')} | sh` },
  { os: ['windows'], name: 'Windows', file: 'install.ps1',
    command: `irm ${download('install.ps1')} | iex` },
]

/** The computer this page is open on, if it's one of those (for which installer to put first) */
export function thisOs(): Os | null {
  const p = `${(navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? ''} ${navigator.userAgent}`.toLowerCase()
  if (/android|iphone|ipad/.test(p)) return null
  if (p.includes('win')) return 'windows'
  if (p.includes('mac')) return 'macos'
  if (p.includes('linux')) return 'linux'
  return null
}

export type Way = 'installer' | 'docker' | 'python' | 'agent'
export const WAYS: Way[] = ['installer', 'docker', 'python', 'agent']
