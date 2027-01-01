import assert from "node:assert/strict";
import { format } from "node:util";

import nodemailer from "nodemailer";

import { sendInquiry } from "../../src/app/actions/inquiry";
import { INQUIRY_INITIAL_STATE, type InquiryState } from "../../src/app/actions/inquiry-state";
import { KONTAKT } from "../../src/lib/kontakt-config";
import { LEGAL } from "../../src/lib/legal";
import { mailErrorCodes } from "../../src/lib/mail-error";
import { startFakeSmtp, type FakeSmtpOptions, type ReceivedMail } from "../helpers/fake-smtp";

/**
 * A failed send may leave an error code in the server log, never the guest
 * (planning #5012). The real form action sends through the real nodemailer to a mail
 * server of the test's own; what the action writes to the console is rendered the way
 * Node prints it, so an error object handed to console.error shows its fields here too.
 *
 * The fake server speaks no TLS, so the test drops `requireTLS` from the transport.
 * Everything else about the transport is the shipped one.
 */

const GUEST = {
  name: "Erika Beispielfrau",
  email: "erika.beispielfrau@gast.example",
  phone: "0711 5550199",
  message: "Vertraulich: schwere Nussallergie bei meinem Sohn.",
};
const PARTY = { occasion: "geburtstag", date: "2027-03-14", guestCount: "30", preferredTime: "18:30" };
const OWNER = KONTAKT.empfaenger;
const LOG_METHODS = ["debug", "error", "info", "log", "warn"] as const;

let checks = 0;
async function check(name: string, fn: () => void | Promise<void>): Promise<void> {
  await fn();
  checks++;
  console.log(`ok - ${name}`);
}

interface Run {
  state: InquiryState;
  log: string[];
  mails: ReceivedMail[];
}

async function submit(
  smtpOptions: FakeSmtpOptions,
  { recipient = OWNER, fields = {} }: { recipient?: string; fields?: Record<string, string> } = {},
): Promise<Run> {
  const smtp = await startFakeSmtp(smtpOptions);
  const settings = { ...KONTAKT };
  const methods = LOG_METHODS.map((name) => [name, console[name]] as const);
  const log: string[] = [];

  Object.assign(KONTAKT, { smtpHost: "127.0.0.1", smtpPort: smtp.port, empfaenger: recipient });
  for (const name of LOG_METHODS) console[name] = (...args: unknown[]) => void log.push(format(...args));
  try {
    const form = new FormData();
    for (const [field, value] of Object.entries({ type: "kontakt", ...GUEST, ...fields })) form.set(field, value);
    return { state: await sendInquiry(INQUIRY_INITIAL_STATE, form), log, mails: smtp.mails };
  } finally {
    for (const [name, method] of methods) console[name] = method;
    Object.assign(KONTAKT, settings);
    await smtp.close();
  }
}

/** The whole log is searched; the action's own lines are also compared word for word. */
function assertLog(log: string[], expected: string[]): void {
  const all = log.join("\n");
  for (const [field, value] of Object.entries(GUEST)) {
    assert.ok(!all.includes(value), `the guest's ${field} is in the log:\n${all}`);
  }
  assert.ok(!all.includes("@"), `an address is in the log:\n${all}`);
  assert.deepEqual(log.filter((line) => line.startsWith("[Goldoni Inquiry]")), expected);
}

const errorState = (values: Record<string, string> = {}): InquiryState => ({
  status: "error",
  message: `Wir können Ihre Anfrage gerade nicht digital übermitteln. Bitte rufen Sie uns kurz an: ${LEGAL.contact.phone}.`,
  values: { ...GUEST, occasion: "", date: "", guestCount: "", preferredTime: "", ...values },
});

async function main(): Promise<void> {
  process.env.SMTP_PASS = "only-for-the-fake-server";
  delete process.env.TURNSTILE_SECRET_KEY;
  const createTransport = nodemailer.createTransport as (options: object) => unknown;
  Object.assign(nodemailer, {
    createTransport: (options: object) => createTransport({ ...options, requireTLS: false }),
  });
  const refuseOwner: FakeSmtpOptions = {
    refuseRecipient: (address) =>
      address === OWNER ? `550 5.7.1 <${address}> refuses mail for <${GUEST.email}>` : undefined,
  };

  await check("both mails arrive: success, and nothing in the log", async () => {
    const { state, log, mails } = await submit({});
    assert.deepEqual(state, { status: "success" });
    assert.deepEqual(mails.map((mail) => mail.to), [[OWNER], [GUEST.email]]);
    assertLog(log, []);
  });

  await check("the owner's mail, recipient refused: codes only", async () => {
    const { state, log, mails } = await submit(refuseOwner);
    assert.deepEqual(state, errorState());
    assert.equal(mails.length, 0);
    assertLog(log, ["[Goldoni Inquiry] owner mail failed: EENVELOPE/550"]);
  });

  await check("the same from the party form: codes only", async () => {
    const { state, log } = await submit(refuseOwner, { fields: { type: "feiern", ...PARTY } });
    assert.deepEqual(state, errorState(PARTY));
    assertLog(log, ["[Goldoni Inquiry] owner mail failed: EENVELOPE/550"]);
  });

  await check("the owner's mail, message refused with a quote from it: codes only", async () => {
    const { state, log } = await submit({
      refuseMessage: () => `554 5.7.1 spam from ${GUEST.email}, ${GUEST.phone}: ${GUEST.message}`,
    });
    assert.deepEqual(state, errorState());
    assertLog(log, ["[Goldoni Inquiry] owner mail failed: EMESSAGE/554"]);
  });

  await check("the owner's mail, one of two recipients refused: codes only", async () => {
    const second = "zweites-postfach@goldoni.example";
    const { state, log } = await submit(
      {
        refuseRecipient: (address) =>
          address === second ? `550 5.1.1 <${address}> unknown, sent for ${GUEST.email}` : undefined,
      },
      { recipient: `${OWNER}, ${second}` },
    );
    assert.deepEqual(state, errorState());
    assertLog(log, ["[Goldoni Inquiry] owner mail refused for some recipients: EENVELOPE/550"]);
  });

  await check("the confirmation, guest's address refused: still success, codes only", async () => {
    const { state, log, mails } = await submit({
      refuseRecipient: (address) =>
        address === GUEST.email ? `550 5.1.1 <${address}>: user unknown` : undefined,
    });
    assert.deepEqual(state, { status: "success" });
    assert.deepEqual(mails.map((mail) => mail.to), [[OWNER]]);
    assertLog(log, [
      "[Goldoni Inquiry] confirmation copy to guest failed (inquiry itself was delivered): EENVELOPE/550",
    ]);
  });

  await check("an error without usable codes is called unknown, not quoted", () => {
    assert.equal(mailErrorCodes(new Error(`no route for ${GUEST.email}`)), "unknown");
    assert.equal(mailErrorCodes(GUEST.email), "unknown");
    assert.equal(mailErrorCodes(null), "unknown");
    assert.equal(mailErrorCodes({ code: GUEST.email, responseCode: GUEST.email }), "unknown");
    assert.equal(mailErrorCodes({ code: "ECONNREFUSED" }), "ECONNREFUSED");
  });

  // The line the estate counter reads (tsx handler in e2e.yml).
  console.log(`${checks} passed, 0 failed`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
