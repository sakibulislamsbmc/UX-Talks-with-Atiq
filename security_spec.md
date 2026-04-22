# Security Specification

## 1. Data Invariants
- Enrollment records can be created by anyone (unauthenticated users) since it's a landing page signup form.
- Enrollments are strictly write-only for unauthenticated users. They cannot read, update, or delete.
- Enrollments must exactly match the schema (fullName, email, phone, etc.).
- Email, if provided, must be a string.
- Timestamp must be the server time.

## 2. The "Dirty Dozen" Payloads

1. **Shadow Update (Ghost Field):** Payload includes a field not defined in the schema (e.g., `isAdmin: true`).
2. **Missing Required Field:** Payload neglects a required field like `phone`.
3. **Invalid Data Type:** Payload provides `amount` as a string instead of a number.
4. **Invalid Enum Value:** Payload provides `paymentMethod` as `crypto` instead of an allowed value (`bkash`, `nagad`, `upay`, `bank`).
5. **No Size Bound for Strings:** Payload injects a 2MB string for `fullName` (Denial of Wallet).
6. **No Size Bound for Arrays/Maps:** Payload injects deeply nested data or large arrays where string is expected.
7. **Read Attempt by Unauthenticated:** Unauthenticated user attempts a `get` or `list` on `enrollments`.
8. **Update Attempt by Unauthenticated:** Unauthenticated user attempts to update their enrollment.
9. **Spoofed Timestamp:** Client provides a future or past timestamp instead of `request.time`.
10. **ID Poisoning:** Providing a strange string as a document ID (e.g., ../../path).
11. **Excessive Numeric Extent:** Amount is negative.
12. **Bypass validation entirely:** Empty data submission.

## 3. Test Runner 

(See firestore.rules.test.ts)
