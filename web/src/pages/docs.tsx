// /docs/: connecting, running a server of your own, the browser's local network permission, making an app (corecat's docs).
import { show } from '../shell'
import { RunServer } from '../run-server'
import { lang, t } from '../i18n'

const CORECAT = 'https://github.com/nda111/corecat'

function En() {
  return (
    <>
      <h2 id="connect">Connect a server</h2>
      <ol>
        <li>In any CSW Studio app, choose <b>Connect a server</b>, or open <a href="/connect/">hubcat.ghyeok.com/connect</a>.</li>
        <li>Give the server's address, for example <code>myserver.com</code>.</li>
        <li>Sign in on the server and allow the connection. You come back to the app.</li>
      </ol>
      <p>One connection is enough: every app in this browser uses it. Disconnect or change servers on the <a href="/account/">Connection</a> page.</p>

      <h2 id="local-network">"Allow access to local devices"</h2>
      <p>If your server is on your home network or your tailnet, Chrome and other browsers ask whether a page may reach it. They ask once for this site when you connect, and once for each app the first time it uses the server. Allow it; you can change it later in the site's settings (the icon left of the address).</p>

      <h2 id="server">Run your own server</h2>
      <RunServer />

      <h2 id="apps">Make an app</h2>
      <p>The apps are built on <a href={CORECAT}>corecat</a>: the shared look, the client for the hub, the server core with apps as plugins.</p>
    </>
  )
}

function Ko() {
  return (
    <>
      <h2 id="connect">서버 연결</h2>
      <ol>
        <li>아무 CSW Studio 앱에서 <b>서버 연결</b>을 누르거나 <a href="/connect/">hubcat.ghyeok.com/connect</a>를 엽니다.</li>
        <li>서버 주소를 넣습니다. 예: <code>myserver.com</code></li>
        <li>서버에서 로그인하고 연결을 허락하면 앱으로 돌아옵니다.</li>
      </ol>
      <p>연결은 한 번이면 됩니다. 이 브라우저의 모든 앱이 그 연결을 씁니다. 연결 끊기와 서버 바꾸기는 <a href="/account/">연결</a> 페이지에서 합니다.</p>

      <h2 id="local-network">"로컬 기기 접근 허용"</h2>
      <p>서버가 집 네트워크나 tailnet에 있으면, 크롬 같은 브라우저가 페이지가 그 서버에 닿아도 되는지 묻습니다. 연결할 때 이 사이트에서 한 번, 각 앱이 서버를 처음 쓸 때 한 번씩 묻습니다. 허용해 주세요. 나중에 주소창 왼쪽 아이콘의 사이트 설정에서 바꿀 수 있습니다.</p>

      <h2 id="server">내 서버 운영하기</h2>
      <RunServer />

      <h2 id="apps">앱 만들기</h2>
      <p>앱들은 <a href={CORECAT}>corecat</a> 위에 만들어집니다. 공통 모양, 허브 클라이언트, 앱을 플러그인으로 올리는 서버 코어가 들어 있습니다.</p>
    </>
  )
}

show('docs', () => t.docsTitle, () => (
  <article className="prose max-w-2xl">
    <h1 className="text-2xl font-semibold tracking-tight">{t.docsTitle}</h1>
    {lang() === 'ko' ? <Ko /> : <En />}
  </article>
))
