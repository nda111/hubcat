// /privacy/: CSW Studio's common privacy policy. Each app's own policy points here and adds only what is the app's own.
import { show } from '../shell'
import { lang, t } from '../i18n'

const UPDATED = '2027-01-01'

function En() {
  return (
    <>
      <p>This policy covers hubcat.ghyeok.com (the hub) and what the CSW Studio apps (tabcat, pdfcat, bibcat, dbcat, askcat) have in common. Each app's own policy adds what is particular to it.</p>
      <h2>No accounts, no data with us</h2>
      <p>CSW Studio runs no server for you. There is no account with us, no analytics, no advertising, and no third-party scripts or fonts on these pages.</p>
      <h2>What stays in your browser</h2>
      <ul>
        <li>Without a server, the apps keep what you make in your browser's own storage. It does not leave your device unless you send it somewhere.</li>
        <li>When you connect a server, the hub keeps in this browser: the server's address, an access token, your account name on that server, and the apps it has. The app pages never see the token.</li>
        <li>The language you choose here, and the servers you connected recently.</li>
      </ul>
      <h2>Your server</h2>
      <p>A connected server is yours, or run by someone you chose (a family member, a colleague). The apps send your data there, and only there. Whoever runs that server is responsible for it; CSW Studio never receives it.</p>
      <h2>Hosting</h2>
      <p>These pages are served by GitHub Pages. GitHub may log technical data such as your IP address when you load them; see the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a>.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Disconnect at any time on the <a href="/account/">Connection</a> page. That ends the token on the server and forgets it here.</li>
        <li>Clearing this site's data in your browser removes everything listed above.</li>
      </ul>
      <h2>Contact</h2>
      <p>Questions: <a href="https://github.com/nda111/hubcat/issues">github.com/nda111/hubcat/issues</a>.</p>
    </>
  )
}

function Ko() {
  return (
    <>
      <p>이 방침은 hubcat.ghyeok.com(허브)과 CSW Studio 앱들(tabcat, pdfcat, bibcat, dbcat, askcat)에 공통인 내용을 다룹니다. 각 앱의 방침에는 그 앱에만 해당하는 내용을 더합니다.</p>
      <h2>계정도, 저희에게 가는 데이터도 없습니다</h2>
      <p>CSW Studio는 사용자를 위한 서버를 운영하지 않습니다. 저희에게 만드는 계정이 없고, 분석 도구, 광고, 외부 스크립트나 글꼴도 쓰지 않습니다.</p>
      <h2>브라우저에 남는 것</h2>
      <ul>
        <li>서버 없이 쓰면 앱은 만든 것을 브라우저 저장소에 둡니다. 직접 보내지 않는 한 기기를 떠나지 않습니다.</li>
        <li>서버를 연결하면 허브가 이 브라우저에 서버 주소, 접근 토큰, 그 서버의 계정 이름, 서버에 있는 앱 목록을 둡니다. 앱 페이지는 토큰을 볼 수 없습니다.</li>
        <li>여기서 고른 언어와 최근 연결한 서버 목록.</li>
      </ul>
      <h2>내 서버</h2>
      <p>연결한 서버는 사용자 자신의 것이거나, 사용자가 고른 사람(가족, 동료)이 운영하는 것입니다. 앱은 데이터를 그 서버에만 보냅니다. 그 서버는 운영하는 사람이 책임지며, CSW Studio는 데이터를 받지 않습니다.</p>
      <h2>호스팅</h2>
      <p>이 페이지는 GitHub Pages가 내줍니다. 페이지를 열 때 GitHub이 IP 주소 같은 기술 정보를 기록할 수 있습니다. <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub 개인정보 처리방침</a>을 참고해 주세요.</p>
      <h2>선택할 수 있는 것</h2>
      <ul>
        <li><a href="/account/">연결</a> 페이지에서 언제든 연결을 끊을 수 있습니다. 서버의 토큰을 끝내고 여기서도 지웁니다.</li>
        <li>브라우저에서 이 사이트의 데이터를 지우면 위의 것이 모두 사라집니다.</li>
      </ul>
      <h2>문의</h2>
      <p>문의: <a href="https://github.com/nda111/hubcat/issues">github.com/nda111/hubcat/issues</a></p>
    </>
  )
}

show('privacy', () => t.privacyTitle, () => (
  <article className="prose max-w-2xl">
    <h1 className="text-2xl font-semibold tracking-tight">{t.privacyTitle}</h1>
    <p className="text-sm text-muted-foreground">{lang() === 'ko' ? `최종 수정 ${UPDATED}` : `Last updated ${UPDATED}`}</p>
    {lang() === 'ko' ? <Ko /> : <En />}
  </article>
), () => `${t.brand} ${t.privacyTitle}`)
