# OFFDESK_ Security Specification (Phase 0: Payload-First TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: No email, phone, or physical address is stored on `/users/{userId}`. All PII lives strictly in `/users/{userId}/private/profile` and is readable/writable only by `request.auth.uid == userId` or `isAdmin()`.
2. **No Self-Assigned Admin Roles**: A user cannot write to `/admins/{userId}` or inject `role`/`isAdmin` fields into `/users/{userId}`. Only the bootstrapped verified admin (`gomezarcasdiego@gmail.com`) or an existing admin can manage `/admins/{userId}`, products, or drops.
3. **Order Ownership & Initial State**: An order in `/orders/{orderId}` can only be created by a verified signed-in user with `userId == request.auth.uid`, initial `status == 'confirmado'`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
4. **Terminal State Locking**: Once an order reaches `status == 'entregado'`, standard users cannot modify it; only `isAdmin()` can make corrections.
5. **Strict Key & Size Enforcement**: Every collection uses `keys().hasAll(...) && keys().hasOnly(...)` on creation and `affectedKeys().hasOnly(...)` on update, with explicit `.size()` limits on all strings and lists and `isValidId()` on all document path variables.
6. **Verified Email Requirement**: All authenticated write operations require `request.auth.token.email_verified == true`.
7. **Secure List Queries**: `allow list` on `/orders`, `/pushSubscriptions`, and `/loginEvents` explicitly checks `resource.data.userId == request.auth.uid || isAdmin()`.
8. **Immutable Login & Registration Audit**: Entries in `/loginEvents/{eventId}` can only be created by verified users for their own `userId` with server `request.time`, and cannot be modified afterward.
9. **Admin-Only Live Site Configuration**: `/siteConfig/{configId}` is publicly readable for storefront copy and promotions, and writable solely by `isAdmin()` with strict field allowlists (`hasOnly`), size bounds, and `request.time` enforcement.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Product Create**: `{ ...validProduct, isAdminFeatured: true }` -> Rejected by `hasOnly(...)`.
2. **Unverified Email Spoofing Admin**: Token with `email: "gomezarcasdiego@gmail.com"` and `email_verified: false` -> Rejected by `email_verified == true`.
3. **Cross-User Order Read/List**: User B attempts `list` on `/orders` without `where('userId', '==', uidB)` -> Rejected by `resource.data.userId == request.auth.uid`.
4. **Order Identity Spoofing**: User A creates order with `userId: "user_b"` -> Rejected by `incoming().userId == request.auth.uid`.
5. **Order Status Shortcutting**: User A creates order directly with `status: "entregado"` -> Rejected by `incoming().status == 'confirmado'`.
6. **Terminal Order Tampering**: User A updates delivered order (`status == 'entregado'`) -> Rejected by terminal lock.
7. **Self-Admin Escalation**: Non-admin user writes `/admins/{uid}` -> Rejected by `isAdmin()`.
8. **ID Poisoning Attack**: Create product at `/products/${'a'.repeat(500)}` or invalid chars `$bad!` -> Rejected by `isValidId()`.
9. **Resource Exhaustion (1MB String)**: Product `description` with 5,000 characters -> Rejected by `description.size() <= 500`.
10. **Fake Client Timestamp**: Order with `createdAt: Timestamp(2020-01-01)` -> Rejected by `createdAt == request.time`.
11. **PII Blanket Read**: User B attempts `get` on `/users/userA/private/profile` or `/loginEvents` -> Rejected by `isOwner(userId)` / `resource.data.userId == request.auth.uid`.
12. **Stock Manipulation by Non-Admin**: Non-admin updates `price: 0.01` on `/products/{id}` -> Rejected by `isAdmin()` gate on price/catalog fields.
