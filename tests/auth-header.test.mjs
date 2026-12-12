import assert from "node:assert/strict";
import test from "node:test";
import { createAuthHeader } from "../src/ui/auth-header.js";
import { createLearnerSession } from "../src/services/learner-session.js";

test("header streak freeze follows learner switches, then unsubscribes", async t => {
  const previousDocument = globalThis.document;
  globalThis.document = { body:{ dataset:{} } };
  t.after(() => { globalThis.document = previousDocument; });
  const service = createLearnerSession();
  await service.signIn({ identifier:"free", password:"Learn123" });
  const subscribers = new Set();
  const progressStore = { subscribe:callback => { subscribers.add(callback); return () => subscribers.delete(callback); } };
  const streakFreeze = { hidden:true };
  const guest = { hidden:false };
  const member = { hidden:true, querySelector:() => null, ownerDocument:{ querySelector:selector => { assert.equal(selector, "[data-learner-streak-freeze]"); return streakFreeze; } } };
  const label = { textContent:"", lang:"" };
  const header = createAuthHeader({ guest, member, label, service, progressStore,
    flowButtons:[], signOutButton:{ addEventListener() {} }, courseContainer:{ querySelectorAll:() => [] }, onFlow() {} });
  assert.equal(streakFreeze.hidden, false);
  await service.signIn({ identifier:"subscribed", password:"Learn123" });
  assert.equal(streakFreeze.hidden, false);
  assert.equal(label.textContent, "خطوة سوبر");
  subscribers.forEach(callback => callback());
  assert.equal(streakFreeze.hidden, false);
  await service.signOut();
  assert.equal(streakFreeze.hidden, true);
  assert.equal(member.hidden, true);
  assert.equal(guest.hidden, false);
  header.destroy();
  assert.equal(subscribers.size, 0);
  await service.signIn({ identifier:"subscribed", password:"Learn123" });
  assert.equal(member.hidden, true, "Destroyed headers do not react to later accounts");
});

test("desktop sign-out reports an unavailable service and allows a retry", async t => {
  const previous = globalThis.document;
  globalThis.document = { body:{ dataset:{} }, querySelector:() => null };
  t.after(() => { globalThis.document = previous; });
  let click, attempts = 0;
  const messages = [];
  const button = { addEventListener(type, listener) { if (type === "click") click = listener; } };
  const member = { ownerDocument:document, querySelector:() => null };
  const header = createAuthHeader({
    guest:{}, member, label:{}, flowButtons:[], signOutButton:button,
    courseContainer:{ querySelectorAll:() => [] }, onFlow() {},
    onSignOutError:message => messages.push(message),
    service:{
      getAccountType:() => attempts < 2 ? "free" : "guest",
      subscribe:() => () => {},
      signOut:async () => ({ status:++attempts === 1 ? "unavailable" : "signed-out" }),
    },
  });
  t.after(header.destroy);
  await click();
  assert.match(messages[0], /تعذّر تسجيل الخروج/);
  assert.equal(button.disabled, false);
  assert.equal(member.hidden, false);
  await click();
  assert.equal(messages.length, 1);
  assert.equal(member.hidden, true);
});
