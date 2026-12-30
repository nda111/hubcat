// "How to run my own server", AI Agent: what to hand to an agent that can run commands on the server's computer (Claude Code, say). It
// gives the addresses the other ways use (install.ts), says where the rest is written, and keeps for the person what's theirs: the
// account and its password, anything opened to other devices, anything that needs an administrator.
import { download, IMAGE, PORT } from './install'

const README = 'https://github.com/nda111/hubcat/blob/main/server/README.md'
const DOCKER = 'https://github.com/nda111/hubcat/blob/main/server/DOCKER.md'
const HERE = `http://localhost:${PORT}`
const HELLO = `${HERE}/api/core/hello`

/** In short parts with a heading each, every command and address on a line of its own: read as easily by the person handing it on */
export const PROMPT = {
  en: `Please set up a hubcat server on this computer.

hubcat is the open-source server for the CSW Studio apps (tabcat, pdfcat, bibcat, dbcat, askcat). It keeps their accounts and data on my computer.

## Read first
- The server: ${README}
- With Docker: ${DOCKER}

## Steps
1. Look at this computer
   - Find out its system, and whether a hubcat server is here already: the hubcat command is there, or this address answers.
     ${HELLO}
   - If one is, tell me and stop. Don't install over it or touch its data.

2. Ask me
   - The installer (recommended) or Docker?
   - Is this the computer that will stay on as the server?

3. Install it (show me the command before you run it)
   - Linux, macOS:
     curl -LsSf ${download('install.sh')} | sh
   - Windows (PowerShell):
     irm ${download('install.ps1')} | iex
   - Docker: the docker run line in the document above, with the port kept on 127.0.0.1.
     Image: ${IMAGE}

4. Check that it runs
   - The address in step 1 should answer with "corecat": true.
   - If it doesn't, read its log (hubcat logs, or docker logs hubcat) and tell me what's wrong.

5. Leave the first account to me
   - Ask me to open ${HERE} on this computer and make the first account (the admin) myself.
   - Never ask me for the password, or make the account for me.

6. My other devices
   - Ask whether I want to reach it from them.
   - If so, help me set up HTTPS with Tailscale (from the server's admin page) or a reverse proxy I already have.

7. Finish by telling me
   - the server's address, and where its data is
   - how to update it, stop it and remove it

## Rules
- Ask me before anything that needs administrator rights, changes the firewall, or deletes something.
- Don't open a port to the internet.`,
  ko: `이 컴퓨터에 hubcat 서버를 설치해 주세요.

hubcat은 CSW Studio 앱(tabcat, pdfcat, bibcat, dbcat, askcat)의 오픈 소스 서버입니다. 앱의 계정과 데이터를 제 컴퓨터에 보관합니다.

## 먼저 읽을 문서
- 서버 안내: ${README}
- Docker로 설치할 때: ${DOCKER}

## 순서
1. 이 컴퓨터 살펴보기
   - 운영체제를 확인하고, hubcat 서버가 이미 있는지 봐 주세요. hubcat 명령이 있거나 아래 주소가 응답하면 있는 것입니다.
     ${HELLO}
   - 이미 있으면 저에게 알리고 멈춰 주세요. 덮어서 설치하거나 데이터를 건드리지 마세요.

2. 저에게 물어보기
   - 설치 프로그램(추천)과 Docker 중 무엇으로 할까요?
   - 서버로 계속 켜 둘 컴퓨터가 이 컴퓨터가 맞나요?

3. 설치하기 (명령은 실행하기 전에 먼저 보여 주세요)
   - Linux, macOS:
     curl -LsSf ${download('install.sh')} | sh
   - Windows(PowerShell):
     irm ${download('install.ps1')} | iex
   - Docker: 위 문서에 있는 docker run 명령을 쓰고, 포트는 127.0.0.1에만 열어 주세요.
     이미지: ${IMAGE}

4. 잘 켜졌는지 확인하기
   - 1번의 주소가 "corecat": true 로 응답해야 합니다.
   - 응답이 없으면 로그(hubcat logs 또는 docker logs hubcat)를 읽고 무엇이 문제인지 알려 주세요.

5. 첫 계정은 저에게 맡기기
   - 첫 계정(관리자)은 제가 이 컴퓨터에서 ${HERE} 을 열어 직접 만들겠습니다.
   - 비밀번호를 묻거나 계정을 대신 만들지 마세요.

6. 다른 기기에서 쓰기
   - 다른 기기에서도 쓸지 저에게 물어봐 주세요.
   - 쓴다고 하면 Tailscale(서버 관리 페이지에서 설정)이나 제가 이미 쓰는 리버스 프록시로 HTTPS를 설정하도록 도와주세요.

7. 끝나면 알려 주기
   - 서버 주소와 데이터 위치
   - 업데이트하고, 멈추고, 지우는 방법

## 지켜 주세요
- 관리자 권한이 필요하거나, 방화벽을 바꾸거나, 무언가를 지우는 일은 먼저 저에게 물어봐 주세요.
- 인터넷에 포트를 열지 마세요.`,
}
