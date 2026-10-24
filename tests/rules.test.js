import { before, after, test } from "node:test";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-katembatic",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});
after(async () => {
  await env?.cleanup();
});
test("public reads company and portfolio content but cannot write or read backups", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(db, "companySite", "main")));
  await assertSucceeds(getDoc(doc(db, "profile", "main")));
  await assertFails(
    setDoc(doc(db, "companySite", "main"), { content: {}, revision: 1 }),
  );
  await assertFails(getDoc(doc(db, "companyBackups", "private")));
});
test("unrelated and unverified accounts cannot publish", async () => {
  for (const token of [
    { email: "other@example.com", email_verified: true },
    { email: "mozartkats01@gmail.com", email_verified: false },
  ]) {
    const db = env.authenticatedContext(crypto.randomUUID(), token).firestore();
    await assertFails(
      setDoc(doc(db, "companySite", "main"), { content: {}, revision: 1 }),
    );
  }
});
test("verified owner can publish company and preserve portfolio editing", async () => {
  const db = env
    .authenticatedContext("owner", {
      email: "mozartkats01@gmail.com",
      email_verified: true,
    })
    .firestore();
  await assertSucceeds(
    setDoc(doc(db, "companySite", "main"), { content: {}, revision: 1 }),
  );
  await assertSucceeds(setDoc(doc(db, "profile", "main"), { revision: 1 }));
  await assertFails(
    setDoc(doc(db, "companySite", "main"), {
      content: {},
      revision: "invalid",
    }),
  );
  await assertFails(deleteDoc(doc(db, "companySite", "main")));
});
test("administrator backups are immutable and unrelated writes remain denied", async () => {
  const db = env.authenticatedContext("admin", { admin: true }).firestore();
  await assertSucceeds(
    setDoc(doc(db, "companyBackups", "test"), { content: {} }),
  );
  await assertFails(
    setDoc(doc(db, "companyBackups", "test"), { content: { changed: true } }),
  );
  await assertFails(deleteDoc(doc(db, "companyBackups", "test")));
  await assertFails(
    setDoc(doc(db, "unrelated", "main"), { content: {}, revision: 1 }),
  );
});
