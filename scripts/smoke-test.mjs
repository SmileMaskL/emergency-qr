import { chromium } from "playwright";

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
const email = `test${Date.now()}@example.com`;
const password = "testpass123";

function assert(cond, msg) {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("OK: " + msg);
}

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
page.on("console", (m) => { if (m.type() === "error") console.log("[browser console error]", m.text()); });
page.on("pageerror", (e) => console.log("[pageerror]", e.message));

// 1. Register
await page.goto(`${BASE}/register`);
await page.fill('input[name="name"]', "테스트유저");
await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', password);
await page.check('input[name="generalConsent"]');
await page.check('input[name="sensitiveConsent"]');
await page.check('input[name="publicViewConsent"]');
await page.click('button[type="submit"]');
await page.waitForURL(`${BASE}/dashboard`, { timeout: 15000 });
assert(true, "registered and redirected to /dashboard");

// 2. Fill profile
await page.goto(`${BASE}/dashboard/profile`);
await page.fill('input[name="displayName"]', "홍길동");
await page.fill('input[name="bloodType"]', "A+");
await page.fill('textarea[name="allergies"]', "페니실린");
await page.fill('textarea[name="medications"]', "인슐린");
await page.fill('textarea[name="keyConditions"]', "당뇨");
await page.fill('input[name="contact1Name"]', "홍부모");
await page.fill('input[name="contact1Phone"]', "010-1234-5678");
await page.fill('textarea[name="fullHistory"]', "2020년 당뇨 진단");
await page.click('button:has-text("저장")');
await page.waitForSelector("text=저장되었습니다", { timeout: 10000 });
assert(true, "profile saved");

// 3. Set PIN
await page.goto(`${BASE}/dashboard/security`);
await page.click('button:has-text("PIN 발급")');
await page.waitForSelector("text=새 PIN:", { timeout: 10000 });
const pinText = await page.locator("span.font-mono").first().innerText();
const pin = pinText.trim();
assert(/^\d{6}$/.test(pin), `captured 6-digit PIN: ${pin}`);

// 4. Get card token from dashboard
await page.goto(`${BASE}/dashboard`);
const urlText = await page.locator("p.break-all").first().innerText();
assert(urlText.includes("/e/"), `card URL found: ${urlText}`);
const token = urlText.trim().split("/e/")[1];
assert(token.length === 48, `token looks right length=${token.length}`);

// 5. Anonymous view (new context, no cookies)
const anonContext = await browser.newContext();
const anonPage = await anonContext.newPage();
await anonPage.goto(`${BASE}/e/${token}`);
const bodyText = await anonPage.locator("main").innerText();
assert(bodyText.includes("홍길동"), "anon view shows display name");
assert(bodyText.includes("페니실린"), "anon view shows allergy (tier1)");
assert(!bodyText.includes("2020년 당뇨 진단"), "anon view does NOT show tier2 fullHistory before PIN");

// 6. Unlock tier2
await anonPage.fill('input[inputmode="numeric"]', pin);
await anonPage.click('button:has-text("상세정보 보기")');
await anonPage.waitForSelector("text=상세 병력", { timeout: 10000 });
const afterUnlock = await anonPage.locator("main").innerText();
assert(afterUnlock.includes("2020년 당뇨 진단"), "tier2 fullHistory visible after correct PIN");

// 7. Check access logs from owner side
await page.goto(`${BASE}/dashboard/history`);
const rowCount = await page.locator("tbody tr").count();
assert(rowCount >= 2, `access log has ${rowCount} entries (expect >=2 for tier1+tier2 views)`);

// 8. Print & wallpaper pages render
await page.goto(`${BASE}/card/print`);
assert((await page.locator("text=인쇄하기").count()) > 0, "print page renders");
await page.goto(`${BASE}/card/wallpaper`);
await page.waitForSelector("canvas", { timeout: 10000 });
assert(true, "wallpaper canvas rendered");

// 9. NFC page
await page.goto(`${BASE}/card/nfc`);
assert((await page.locator("text=NFC Tools").count()) > 0, "nfc guide page renders");

// 10. Export data
const cookies = await context.cookies();
const cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join("; ");
const exportRes = await page.request.get(`${BASE}/api/export`, { headers: { Cookie: cookieHeader } });
assert(exportRes.ok(), `export endpoint status ${exportRes.status()}`);
const exportJson = await exportRes.json();
assert(exportJson.medicalProfile.allergies === "페니실린", "export JSON has decrypted allergy data");

// 11. Wrong PIN is rejected
const anonContext2 = await browser.newContext();
const anonPage2 = await anonContext2.newPage();
await anonPage2.goto(`${BASE}/e/${token}`);
await anonPage2.fill('input[inputmode="numeric"]', "000000");
await anonPage2.click('button:has-text("상세정보 보기")');
await anonPage2.waitForSelector("text=PIN이 올바르지 않습니다", { timeout: 10000 });
assert(true, "wrong PIN rejected with error message");

// 12. Deactivate card and confirm anon view shows unavailable
await page.goto(`${BASE}/dashboard/security`);
await page.click('button:has-text("카드 비활성화")');
await page.waitForTimeout(1000);
const anonPage3 = await (await browser.newContext()).newPage();
await anonPage3.goto(`${BASE}/e/${token}`);
const deactivatedText = await anonPage3.locator("main").innerText();
assert(deactivatedText.includes("이용할 수 없습니다"), "deactivated card shows unavailable message");

// 13. Logout
await page.goto(`${BASE}/dashboard/security`);
await page.click('button:has-text("카드 활성화")'); // reactivate for cleanliness
await page.click('text=로그아웃');
await page.waitForURL(`${BASE}/login`, { timeout: 10000 });
assert(true, "logout redirects to /login");

console.log("\nALL SMOKE TESTS PASSED");
await browser.close();
