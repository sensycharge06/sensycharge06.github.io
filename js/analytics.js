// 방문·30회 도달·링크 클릭을 Amplitude로 보낸다.
// - 누를 때마다 보내지 않는다(무료 한도 보호). 이벤트는 아래 세 개뿐이다.
//     viral_page_view   페이지를 열었을 때 1번 (UTM·유입 주소 포함)
//     viral_link_shown  연결 영역이 처음 나타났을 때, 모드마다 1번
//     viral_link_click  연결 버튼을 눌렀을 때
// - 서비스와 같은 Amplitude 프로젝트를 쓰므로 이름 앞에 viral_ 을 붙여 서비스 이벤트와 구분한다.
// - 입력한 글·개인정보는 보내지 않는다. 브라우저 콘솔에서 window.__viralEvents 로 보낸 기록을 확인할 수 있다.
// - SDK 파일은 js/vendor/amplitude-2.55.0-min.js (npm @amplitude/analytics-browser 2.55.0 원본)

const API_KEY = 'ec4564bb8a3f2d05e62b978d4f7eb7f0'; // 공개용 키(브라우저에 들어가는 키). Secret Key는 넣지 않는다.
const SDK_SRC = 'js/vendor/amplitude-2.55.0-min.js';
const SITE = 'tired_clicker'; // 바이럴 웹 구분값 (다른 바이럴 웹과 나눠 볼 때 사용)

const queue = [];
let amp = null;
const log = (window.__viralEvents = []);

function utmProps() {
  const p = new URLSearchParams(location.search);
  const out = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
    const v = p.get(k);
    if (v) out[k] = v;
  });
  return out;
}

export function track(name, props = {}) {
  const event = { name, props: { site: SITE, ...props } };
  log.push(event);
  if (amp) amp.track(event.name, event.props);
  else queue.push(event);
}

function load() {
  const s = document.createElement('script');
  s.src = SDK_SRC;
  s.async = true;
  s.onload = () => {
    const a = window.amplitude;
    if (!a || !a.init) return;
    a.init(API_KEY, {
      // 유입 정보(UTM·리퍼러)만 자동 수집. 페이지뷰·세션·폼·다운로드 자동 이벤트는 끈다.
      autocapture: {
        attribution: true,
        pageViews: false,
        sessions: false,
        formInteractions: false,
        fileDownloads: false,
        elementInteractions: false,
      },
    });
    amp = a;
    queue.splice(0).forEach((e) => amp.track(e.name, e.props));
  };
  document.head.appendChild(s);
}

load();
track('viral_page_view', {
  ...utmProps(),
  referrer: document.referrer || '(direct)',
  path: location.pathname,
});
