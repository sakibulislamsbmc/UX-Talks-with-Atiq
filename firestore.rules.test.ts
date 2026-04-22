import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import * as fs from "fs";

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-project-test",
    firestore: {
      rules: fs.readFileSync("DRAFT_firestore.rules", "utf8"),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe("Enrollments collection - Dirty Dozen Payloads", () => {
  const validData = {
    fullName: "Sakibul Islam",
    phone: "01700000000",
    email: "test@example.com",
    paymentMethod: "bkash",
    transactionId: "TRX12345",
    senderNumber: "01700000000",
    amount: 6000,
    status: "pending",
    courseName: "Advanced Graphic Design with AI Tools",
    // We cannot use FieldValue.serverTimestamp() directly in unauth clients test env easily sometimes,
    // but in rule testing, it will evaluate.
  };

  test("1. Shadow Update (Ghost Field) should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").add({ ...validData, isAdmin: true }));
  });

  test("2. Missing Required Field should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const { phone, ...missingPhone } = validData;
    await assertFails(db.collection("enrollments").add(missingPhone));
  });

  test("3. Invalid Data Type should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").add({ ...validData, amount: "6000" }));
  });

  test("4. Invalid Enum Value should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").add({ ...validData, paymentMethod: "crypto" }));
  });

  test("5. No Size Bound for Strings (Denial of Wallet) should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").add({ ...validData, fullName: "A".repeat(101) }));
  });

  test("7. Read Attempt by Unauthenticated should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").get());
  });

  test("8. Update Attempt by Unauthenticated should fail", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(db.collection("enrollments").doc("some-id").update({ amount: 5000 }));
  });
});
