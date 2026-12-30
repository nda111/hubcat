// English and Korean only (decision 15). The language: the one chosen here (kept, the same in every tab), else the browser's; changed
// without loading the page again, what was there fading into the new (as bibcat does it).
import { useSyncExternalStore } from 'react'
import { changeSmoothly } from '@corecat/ui/lib/smoothly'
/** The apps the first page shows */
export type Listed = 'tabcat' | 'pdfcat' | 'bibcat' | 'dbcat' | 'askcat'

export type Lang = 'en' | 'ko'
/** 'auto': the browser's */
export type LangChoice = Lang | 'auto'
export const LANGS: { value: Lang; label: string }[] = [{ value: 'en', label: 'English' }, { value: 'ko', label: '한국어' }]
const KEY = 'hubcat.lang'

const en = {
  language: 'Language',
  languageAuto: 'Automatic',
  brand: 'Cats Save the World',
  /** CSW Studio's slogan, under the logo (the pun is meant) */
  slogan: 'Small tools. Big purrpose.',
  tagline: ['Apps for you,', 'made to work together.'],
  intro: ['Software that belongs to everyone.'],
  connectionLead: ['Connect a server of your own,', 'and every app keeps its data there', 'under one account,', 'on all your devices.'],
  open: 'Open',
  appsTitle: 'Apps',
  seeApps: 'See the apps',
  runOwn: 'How to run my own server',
  run: {
    lead: 'A hubcat server holds the accounts and data of every app, on a computer of yours (a desktop, a NAS, a small server).',
    ways: { installer: 'Installer', docker: 'Docker', python: 'Python', agent: 'AI Agent' },
    installer: 'On the computer that will be the server, run its line in a terminal (on Windows, PowerShell). It installs the server with the apps, starts it now and whenever you sign in, and opens it. To update, run it again (on Linux and macOS, the server\'s admin page can too).',
    allReleases: 'All releases',
    docker: 'With Docker on the server\'s computer:',
    agent: 'Hand this to an AI agent that can run commands on the server\'s computer (Claude Code, for example). It installs the server with you, asking before anything that matters; the account and its password stay yours to make.',
    python: 'With Python 3.11 or later: the newest release\'s files (the server and the apps in it), then the server:',
    after: [['Then open http://localhost:8070', 'on the server\'s computer', 'and make the first (admin) account.'],
      ['To reach it from your other devices with https,', 'use Tailscale', '(tailscale serve,', 'set up from the server\'s admin page)', 'or a reverse proxy of your own.'],
      ['To look after it on that computer,', 'run hubcat:', 'its apps and versions,', 'turning an app off for a while,', 'updates,', 'and starting or stopping it.']],
  },
  heroNote: ['Open source', 'Free', 'No account needed'],
  openApp: (name: string) => `Open ${name}`,
  buildTitle: 'Build your own',
  buildLead: ['Everything here is open source.', 'Run the server for your own people, or make an app of your own.'],
  build: {
    hubcat: ['One server for every app,', 'run on your own computer,', 'and the hub that connects the apps to it.'],
    corecat: ['The framework the apps are made with:', 'the shared look,', 'the client for the hub,', 'the server core with apps as plugins.'],
  },
  viewSource: 'View on GitHub',
  copy: 'Copy',
  copied: 'Copied',
  platform: { desktop: 'Desktop', mobile: 'Mobile', extension: 'Chrome extension' },
  platforms: 'Works on',
  apps: {
    tabcat: 'Save, sort and share your browser tabs.',
    pdfcat: 'Read, mark up and edit PDFs in your browser.',
    bibcat: 'Keep the papers you read and their references in one library.',
    dbcat: 'Keep your files on your own server, and share them by link.',
    askcat: 'Ask the models you choose, on your own server, about what you see in every app.',
  } satisfies Record<Listed, string>,
  nav: { home: 'Apps', docs: 'Docs', privacy: 'Privacy', source: 'GitHub' },

  connectTitle: 'Connect a server',
  connectLead: [['Give the address of your hubcat server.'], ['Once connected,', 'every CSW Studio app in this browser uses it.']],
  address: 'Server address',
  addressHint: 'myserver.com',
  connect: 'Connect',
  looking: 'Looking for the server…',
  recent: 'Recent servers',
  backTo: (app: string) => `You'll come back to ${app} once connected.`,
  nobody: 'No hubcat server answered at this address. Check the address, and that the server is running.',
  httpsOnly: 'The address must start with https:// (http:// only for this computer).',
  badAddress: 'That is not an address.',
  localNetwork: ['If the server is on your home network or your tailnet,', 'your browser may ask', 'to let this page reach local devices.', 'Allow it.'],
  replaceTitle: 'Connect another server?',
  replaceText: (now: string, who: string, next: string) => `This browser is connected to ${now} as ${who}. Connecting ${next} disconnects it, for every app in this browser.`,
  replaceGo: 'Connect anyway',
  cancel: 'Cancel',
  alreadyConnected: (server: string, who: string) => `Connected now to ${server} as ${who}. Connecting another server replaces it.`,

  connectingTitle: 'Connecting…',
  connectedTitle: 'Connected',
  connectedTo: (server: string, who: string) => `Connected to ${server} as ${who}.`,
  goingBack: 'Taking you back…',
  failedTitle: 'Not connected',
  failed: {
    denied: 'The connection was turned down on the server.',
    state: 'This is not the connection this browser started. Start again.',
    expired: 'The connection was started too long ago. Start again.',
    server: 'The server could not finish the connection.',
  },
  tryAgain: 'Try again',

  accountTitle: 'Connection',
  notConnected: 'This browser is not connected to a server. The apps keep their data in this browser only.',
  server: 'Server',
  user: 'Account',
  appsOn: 'Apps on the server',
  serverAccount: 'Your account on the server',
  changeServer: 'Connect another server',
  disconnect: 'Disconnect',
  disconnected: 'Disconnected. The apps in this browser now keep their data here only.',

  docsTitle: 'Docs',
  privacyTitle: 'Privacy Statement',
}

export type Strings = typeof en

const ko: Strings = {
  language: '언어',
  languageAuto: '자동',
  brand: 'Cats Save the World',
  slogan: '작은 고양이, 큰 골골송',
  tagline: ['모두 함께 쓰는 앱'],
  intro: ['소프트웨어를 모두의 것으로.'],
  connectionLead: ['내 서버를 연결하면', '모든 앱이 계정 하나로', '그 서버에 데이터를 두고,', '모든 기기에서 함께 씁니다.'],
  open: '열기',
  appsTitle: '앱',
  seeApps: '앱 보기',
  runOwn: '내 서버 운영하는 법',
  run: {
    lead: 'hubcat 서버는 모든 앱의 계정과 데이터를 내 컴퓨터(데스크톱, NAS, 작은 서버)에 둡니다.',
    ways: { installer: '설치 프로그램', docker: 'Docker', python: 'Python', agent: 'AI 에이전트' },
    installer: '서버로 쓸 컴퓨터의 터미널(Windows는 PowerShell)에서 맞는 줄을 실행합니다. 앱이 들어 있는 서버를 설치하고, 지금과 로그인할 때마다 켜고, 페이지를 엽니다. 업데이트도 다시 실행하면 됩니다(Linux와 macOS는 서버 관리 페이지에서도 됩니다).',
    allReleases: '모든 릴리스',
    docker: '서버 컴퓨터에서 Docker로:',
    agent: '서버 컴퓨터에서 명령을 실행할 수 있는 AI 에이전트(예: Claude Code)에 아래 글을 그대로 넘깁니다. 중요한 일은 먼저 물어보며 함께 설치하고, 계정과 비밀번호는 직접 만듭니다.',
    python: 'Python 3.11 이상으로, 최신 릴리스의 파일(서버와 그 안의 앱)을 설치한 다음 서버를 켭니다:',
    after: [['그다음 서버 컴퓨터에서', 'http://localhost:8070 을 열어', '첫 계정(관리자)을 만듭니다.'],
      ['다른 기기에서 https로 닿게 하려면', 'Tailscale(tailscale serve,', '서버 관리 페이지에서 설정)이나', '직접 둔 리버스 프록시를 씁니다.'],
      ['서버 컴퓨터에서 관리하려면', 'hubcat 을 실행합니다:', '앱과 버전 보기,', '앱 잠시 끄기,', '업데이트,', '시작과 정지.']],
  },
  heroNote: ['오픈 소스', '무료', '계정 없이도'],
  openApp: (name) => `${name} 열기`,
  buildTitle: '직접 만들기',
  buildLead: ['여기 있는 것은 모두 오픈 소스입니다.', '내 사람들을 위한 서버를 직접 운영하거나, 나만의 앱을 만들어 보세요.'],
  build: {
    hubcat: ['모든 앱을 위한 서버 하나를', '내 컴퓨터에서 운영하고,', '앱들을 그 서버에 이어 주는 허브입니다.'],
    corecat: ['앱들을 만드는 프레임워크입니다.', '공통 모양,', '허브 클라이언트,', '앱을 플러그인으로 올리는', '서버 코어가 들어 있습니다.'],
  },
  viewSource: 'GitHub에서 보기',
  copy: '복사',
  copied: '복사함',
  platform: { desktop: '데스크톱', mobile: '모바일', extension: '크롬 확장' },
  platforms: '지원',
  apps: {
    tabcat: '브라우저 탭을 저장하고 정리하고 나눕니다.',
    pdfcat: '브라우저에서 PDF를 읽고, 표시하고, 편집합니다.',
    bibcat: '읽은 논문과 참고문헌을 한 서재에 모읍니다.',
    dbcat: '파일을 내 서버에 두고, 링크로 나눕니다.',
    askcat: '내 서버에서, 고른 모델에게 모든 앱에서 보는 것을 묻습니다.',
  },
  nav: { home: '앱', docs: '문서', privacy: '개인정보', source: 'GitHub' },

  connectTitle: '서버 연결',
  connectLead: [['hubcat 서버 주소를 넣어 주세요.'], ['연결하면', '이 브라우저의 모든 CSW Studio 앱이', '그 서버를 씁니다.']],
  address: '서버 주소',
  addressHint: 'myserver.com',
  connect: '연결',
  looking: '서버를 찾는 중…',
  recent: '최근 연결한 서버',
  backTo: (app) => `연결하면 ${app}(으)로 돌아갑니다.`,
  nobody: '이 주소에서 hubcat 서버가 답하지 않습니다. 주소와 서버가 켜져 있는지 확인해 주세요.',
  httpsOnly: '주소는 https://로 시작해야 합니다(http://는 이 컴퓨터만).',
  badAddress: '주소가 아닙니다.',
  localNetwork: ['서버가 집 네트워크나 tailnet에 있으면,', '브라우저가 이 페이지에', '로컬 기기 접근을 허락할지', '물을 수 있습니다.', '허락해 주세요.'],
  replaceTitle: '다른 서버를 연결할까요?',
  replaceText: (now, who, next) => `이 브라우저는 지금 ${now}에 ${who}(으)로 연결되어 있습니다. ${next}을(를) 연결하면 이 브라우저의 모든 앱에서 기존 연결이 끊어집니다.`,
  replaceGo: '그래도 연결',
  cancel: '취소',
  alreadyConnected: (server, who) => `지금 ${server}에 ${who}(으)로 연결되어 있습니다. 다른 서버를 연결하면 바뀝니다.`,

  connectingTitle: '연결하는 중…',
  connectedTitle: '연결됨',
  connectedTo: (server, who) => `${server}에 ${who}(으)로 연결했습니다.`,
  goingBack: '돌아가는 중…',
  failedTitle: '연결하지 못함',
  failed: {
    denied: '서버에서 연결을 거절했습니다.',
    state: '이 브라우저가 시작한 연결이 아닙니다. 다시 시작해 주세요.',
    expired: '연결을 시작한 지 너무 오래되었습니다. 다시 시작해 주세요.',
    server: '서버가 연결을 마치지 못했습니다.',
  },
  tryAgain: '다시 하기',

  accountTitle: '연결',
  notConnected: '이 브라우저는 서버에 연결되어 있지 않습니다. 앱은 데이터를 이 브라우저에만 둡니다.',
  server: '서버',
  user: '계정',
  appsOn: '서버의 앱',
  serverAccount: '서버의 내 계정',
  changeServer: '다른 서버 연결',
  disconnect: '연결 끊기',
  disconnected: '연결을 끊었습니다. 이제 이 브라우저의 앱은 데이터를 이 브라우저에만 둡니다.',

  docsTitle: '문서',
  privacyTitle: '개인정보 처리방침',
}

const texts: Record<Lang, Strings> = { en, ko }
const isLang = (v: string | null): v is Lang => v === 'en' || v === 'ko'

function kept(): LangChoice {
  try { const v = localStorage.getItem(KEY); return isLang(v) ? v : 'auto' } catch { return 'auto' }
}
const langOf = (c: LangChoice): Lang => c !== 'auto' ? c : navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en'

let choice = kept()
/** The text, in the language in use (a live binding: read it as t.x while drawing) */
export let t: Strings = texts[langOf(choice)]
const listeners = new Set<() => void>()

function use(to: LangChoice) {
  choice = to
  t = texts[langOf(to)]
  document.documentElement.lang = langOf(to)
  listeners.forEach((tell) => tell())
}
use(choice)
/**
 * Another language, smoothly: only what's in sight then changes piece by piece (each its own fading and sliding, styles.css: a
 * [data-seen] one); the rest fades with the page as one, for every piece is a picture the browser takes and moves, and a whole
 * long page of them would drop frames.
 */
function smoothly(change: () => void) {
  const seen: Element[] = []
  for (const e of document.querySelectorAll('header *, main *, footer *')) {
    const r = e.getBoundingClientRect()
    if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) { e.setAttribute('data-seen', ''); seen.push(e) }
  }
  changeSmoothly(change)
  setTimeout(() => { for (const e of seen) e.removeAttribute('data-seen') }, 700)
}
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) smoothly(() => use(kept())) })

export const lang = (): Lang => langOf(choice)

export function setLang(to: LangChoice) {
  try { if (to === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, to) } catch { /* not kept */ }
  smoothly(() => use(to))
}

/** What's chosen; a page that calls it is drawn anew in another language */
export const useLang = () => useSyncExternalStore((tell) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}, () => choice)
