/**
 * 마인드 브레스 컴퍼니 문의 폼 → 구글 시트 저장 + 메일 알림
 *
 * 배포 순서 (한 번만)
 * 1. 시트 "마인드브레스_문의접수"를 열고 메뉴 확장 프로그램 → Apps Script
 * 2. 이 코드를 그대로 붙여 넣고, 아래 NOTIFY_TO 를 받을 메일로 확인
 * 3. 배포 → 새 배포 → 유형 "웹 앱"
 *    - 실행 사용자: 나
 *    - 액세스 권한: 모든 사용자
 *    - 배포 → 권한 허용(처음 한 번)
 * 4. 나온 웹 앱 URL(https://script.google.com/macros/s/…/exec)을
 *    business.html 의 FORM_ENDPOINT 에 붙여 넣기
 *
 * 코드를 고친 뒤에는 배포 → 배포 관리 → 새 버전으로 다시 배포해야 반영됩니다.
 */

var NOTIFY_TO = 'mentalcareclassyoonah@gmail.com, colorbrandlab@gmail.com';   // 문의 알림을 받을 메일 (쉼표로 여러 개)
var NOTIFY_CC = '';                                   // 참조 메일 (없으면 빈칸)
var SHEET_NAME = 'Sheet1';

function doPost(e) {
  try {
    var p = (e && e.parameter) || {};
    if (p.botcheck) return json_({ ok: true });       // 스팸 봇 함정 칸이 채워지면 조용히 무시

    var row = [
      new Date(),
      clean_(p['담당자']),
      clean_(p['기관명']),
      clean_(p['이메일']),
      clean_(p['연락처']),
      clean_(p['문의유형']),
      clean_(p['인원']),
      clean_(p['일정_예산']),
      clean_(p['내용']),
      clean_(p['개인정보동의']),
      '미처리'
    ];

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    sh.appendRow(row);

    var subject = '[마인드 브레스 컴퍼니] 교육 문의: ' + (row[2] || '개인') + ' · ' + row[5];
    var body =
      '새 문의가 접수되었습니다.\n\n' +
      '담당자: ' + row[1] + '\n' +
      '기관명: ' + row[2] + '\n' +
      '이메일: ' + row[3] + '\n' +
      '연락처: ' + row[4] + '\n' +
      '문의유형: ' + row[5] + '\n' +
      '인원: ' + row[6] + '\n' +
      '일정·예산: ' + row[7] + '\n\n' +
      '내용:\n' + row[8] + '\n\n' +
      '시트에서 보기: ' + ss.getUrl();

    MailApp.sendEmail({
      to: NOTIFY_TO,
      cc: NOTIFY_CC || undefined,
      replyTo: row[3] || undefined,
      subject: subject,
      body: body
    });

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// 브라우저에서 주소를 직접 열었을 때 안내
function doGet() {
  return ContentService.createTextOutput('마인드 브레스 컴퍼니 문의 접수용 주소입니다.');
}

function clean_(v) {
  return v == null ? '' : String(v).trim().slice(0, 2000);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
