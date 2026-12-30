// "What's new" on the hub's site (corecat 1.7.0's bulb, here in the header beside the language): the newest release's news as pages, a
// picture or an icon and a sentence or two each, and the earlier ones a line a feature ("Earlier"). The pictures are the apps' own, of
// invented papers only (public/news).
import type { News } from '@corecat/ui/components/whats-new'
import { FileSearch, FolderTree, Lightbulb, ListChecks, ShieldCheck, Sparkles, TerminalSquare, Undo2 } from 'lucide-react'

export const RELEASES = 'https://github.com/nda111/hubcat/releases'
export const NEWS: News[] = [
  {
    version: '1.8.0', date: '2027-01-01',
    items: [
      { picture: '/news/1.8.0-ask.webp', icon: Sparkles,
        en: { title: 'askcat joins', text: 'LLMs on your own server, with the models you choose. Tap the cat at the bottom right of any app (or Ctrl+K) to ask about what you’re looking at.' },
        ko: { title: 'askcat 합류', text: '고른 모델로 내 서버에서 LLM을 써요. 어느 앱에서든 오른쪽 아래 고양이(또는 Ctrl+K)를 눌러 보고 있는 것에 대해 물어봐요.' } },
      { picture: '/news/1.8.0-card.webp', icon: ListChecks,
        en: { title: 'It asks first', text: 'askcat can do what you can in each app. Every change is shown on a card first, and only what you leave ticked is done.' },
        ko: { title: '먼저 물어봐요', text: 'askcat은 각 앱에서 내가 할 수 있는 일을 해요. 바꾸기 전에 카드로 보여 주고, 체크해 둔 것만 해요.' } },
      { picture: '/news/1.8.0-undo.webp', icon: Undo2,
        en: { title: 'One press to undo', text: 'Whatever askcat changed in one go comes back with one Undo, in askcat or in the app.' },
        ko: { title: '한 번에 되돌리기', text: 'askcat이 한 번에 바꾼 것은 askcat이나 앱에서 되돌리기 한 번으로 돌아와요.' } },
    ],
  },
  {
    version: '1.7.0', date: '2026-12-18',
    items: [
      { picture: '/news/1.7.0-bibcat.webp',
        en: { title: 'References put right in bibcat', text: 'The reference check sees a wrong venue and finds where a preprint came out. One button corrects them all, and one Undo brings them back.' },
        ko: { title: 'bibcat에서 참고문헌 바로잡기', text: '참고문헌 검증이 잘못된 게재처를 알아보고, 프리프린트가 실제로 실린 곳을 찾아요. 버튼 하나로 모두 고치고, 한 번에 되돌려요.' } },
      { icon: FileSearch,
        en: { title: 'Find PDF', text: 'bibcat finds a paper’s free PDF, as it was published first, and attaches it. One you already have in dbcat is linked, not kept twice.' },
        ko: { title: 'PDF 찾기', text: 'bibcat이 무료로 공개된 PDF를 게재본부터 찾아 첨부해요. dbcat에 이미 있는 파일이면 새로 만들지 않고 연결해요.' } },
      { picture: '/news/1.7.0-pdfcat.webp',
        en: { title: 'From pdfcat, where you want it', text: 'Adding to bibcat asks for the collection, and takes the paper’s PDF along.' },
        ko: { title: 'pdfcat에서 원하는 곳으로', text: 'bibcat에 추가할 때 컬렉션을 고르고, 논문의 PDF도 함께 보내요.' } },
    ],
  },
  { version: '1.6.0', date: '2026-12-17', items: [
    { icon: Lightbulb, en: { title: 'What’s new, everywhere', text: 'A bulb in every app, and here, lit when there’s news you haven’t seen.' }, ko: { title: '모든 곳에 새 소식', text: '모든 앱과 이 사이트에, 안 본 소식이 있으면 빛나는 전구가 생겼어요.' } },
    { en: { title: 'Related works in bibcat', text: 'What a paper builds on and what followed it; pdfcat opens them too.' }, ko: { title: 'bibcat의 관련 논문', text: '논문의 바탕이 된 논문과 뒤따른 논문을 봐요. pdfcat에서도 열어요.' } },
  ] },
  { version: '1.5.0', date: '2026-12-17', items: [
    { icon: FolderTree, en: { title: 'dbcat comes with it', text: 'Your files on your own server, in folders, with versions, a trash, search and sharing.' }, ko: { title: 'dbcat 합류', text: '내 서버에 파일을 폴더로 두고, 버전, 휴지통, 검색, 공유까지 써요.' } },
    { en: { title: 'One drive for every app', text: 'bibcat’s papers and pdfcat’s bookshelf are files in dbcat: the same file, whichever app opens it.' }, ko: { title: '모든 앱이 하나의 드라이브', text: 'bibcat의 논문과 pdfcat의 책장이 dbcat의 파일이 돼요. 어느 앱에서 열든 같은 파일이에요.' } },
    { icon: ShieldCheck, en: { title: 'Security holes closed', text: 'Please update: 1.4.2 has them too.' }, ko: { title: '보안 구멍 막음', text: '1.4.2에도 있는 문제라 업데이트해 주세요.' } },
  ] },
  { version: '1.4.2', date: '2026-12-14', items: [
    { en: { title: 'Newer apps', text: 'tabcat 2.0.5, pdfcat 2.0.6 and bibcat 2.0.5.' }, ko: { title: '새 앱 버전', text: 'tabcat 2.0.5, pdfcat 2.0.6, bibcat 2.0.5가 들어 있어요.' } },
  ] },
  { version: '1.4.1', date: '2026-12-14', items: [
    { en: { title: 'hubcat’s menu', text: 'Esc goes straight back, and Ctrl+C leaves quietly.' }, ko: { title: 'hubcat 메뉴', text: 'Esc로 바로 돌아가고, Ctrl+C로 조용히 나가요.' } },
  ] },
  { version: '1.4.0', date: '2026-12-14', items: [
    { icon: TerminalSquare, en: { title: 'The hubcat command', text: 'A menu in a terminal on the server’s own computer.' }, ko: { title: 'hubcat 명령', text: '서버 컴퓨터의 터미널에서 쓰는 메뉴가 생겼어요.' } },
    { en: { title: 'Apps turned off for a while', text: 'An app can be switched off and on again, from the menu or the admin page.' }, ko: { title: '앱 잠시 끄기', text: '메뉴나 관리 페이지에서 앱을 껐다 켤 수 있어요.' } },
  ] },
  { version: '1.3.2', date: '2026-12-14', items: [
    { en: { title: 'Versions on the admin page', text: 'hubcat’s version, with corecat’s beside it; it loads again as soon as an update is done.' }, ko: { title: '관리 페이지의 버전', text: 'hubcat과 corecat 버전이 보이고, 업데이트가 끝나면 바로 다시 열려요.' } },
  ] },
  { version: '1.3.0', date: '2026-12-13', items: [
    { en: { title: 'bibcat comes with it', text: 'Your reference library on your own server, its PDFs kept there.' }, ko: { title: 'bibcat 합류', text: '참고문헌 라이브러리와 첨부 PDF를 내 서버에 둬요.' } },
    { en: { title: 'Sharing for every app', text: 'Sharing and the mailbox are for any app now.' }, ko: { title: '모든 앱에서 공유', text: '공유와 우편함을 모든 앱에서 써요.' } },
  ] },
  { version: '1.2.0', date: '2026-12-13', items: [
    { en: { title: 'pdfcat comes with it', text: 'Your bookshelf of PDFs on your own server.' }, ko: { title: 'pdfcat 합류', text: 'PDF 책장을 내 서버에 둬요.' } },
  ] },
  { version: '1.1.0', date: '2026-12-13', items: [
    { en: { title: 'Vault password', text: 'What the apps lock in your browser, with a password of your own.' }, ko: { title: '보관함 비밀번호', text: '앱이 브라우저에서 잠그는 것을 내 비밀번호로 지켜요.' } },
  ] },
  { version: '1.0.0', date: '2026-12-13', items: [
    { en: { title: 'hubcat', text: 'One account for every app, their data on a computer of yours.' }, ko: { title: 'hubcat', text: '모든 앱을 하나의 계정으로, 데이터는 내 컴퓨터에.' } },
  ] },
]
