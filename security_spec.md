# Security Specification — PAWPAL Firestore Rules

## 1. Data Invariants
1. Users cannot self-assign `role: "admin"` when creating or updating `/users/{userId}` or write to `/admins/{userId}`.
2. PII (`email`, `phone`, `address`, `occupation`) in `/users/{userId}/private/info` and `/adoption_requests/{requestId}` can only be read by the document owner (`uid == request.auth.uid`) or a verified Admin.
3. Adoption requests can only be created by verified users for themselves (`userId == request.auth.uid`), with initial `status == "pending"`, empty `adminNotes`, `commitmentAgreed == true`, and only for an existing animal whose `status == "available"`.
4. Only verified Admins can modify `status` (`under_review`, `approved`, `rejected`, `completed`) and `adminNotes` on adoption requests, or create/update/delete `/animals`, `/shelters`, and `/adoption_history`.
5. All timestamps (`createdAt`, `updatedAt`, `grantedAt`) must equal `request.time`.
6. All document IDs must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
7. List queries on `/adoption_requests` and `/contact_messages` enforce `resource.data.userId == request.auth.uid || isAdmin()` directly on `resource.data` without `get()`/`exists()`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Privilege Escalation (`/users/attacker`)**: `{"uid":"attacker","displayName":"Mallory","role":"admin","createdAt":"<server>","updatedAt":"<server>"}`
2. **Ghost Field Injection (`/animals/cat-1`)**: Valid animal payload + `{"shadowFlag":true}`
3. **Unverified Email Spoofing (`/adoption_requests/req-1`)**: Auth token with `email: "nengtiafitria@gmail.com"`, `email_verified: false`
4. **PII Blanket Read (`/users/victim/private/info`)**: Authenticated non-admin user attempting `get` on another user's private PII doc
5. **Adoption Request for Already-Adopted Pet**: Create `/adoption_requests/req-2` referencing an animal with `status: "adopted"`
6. **Status Shortcutting by Adopter**: User updating `/adoption_requests/req-1` setting `status: "approved"`
7. **Forged UserId on Adoption Request**: User A creating `/adoption_requests/req-3` with `userId: "user-B"`
8. **Backdated Timestamp**: Creating `/adoption_requests/req-4` with client-supplied `createdAt` instead of `request.time`
9. **Oversized ID Poisoning**: Creating `/animals/` with 500-char document ID
10. **Non-Admin Creating Shelter**: Regular user creating `/shelters/fake-shelter`
11. **Unscoped List Query on Requests**: Regular user running `list` on `/adoption_requests` without `where("userId", "==", uid)`
12. **Wishlist Referencing Non-Existent Animal**: Creating `/users/{uid}/wishlist/non-existent-id`
