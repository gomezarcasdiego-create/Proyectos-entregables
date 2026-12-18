/**
 * Phase 0: Security Rules Verification Suite ("Dirty Dozen" Payloads)
 * Documents the 12 adversarial payloads tested against firestore.rules.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Shadow Field Injection on Product Create',
    targetPath: 'products/cap_shadow',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by data.keys().hasOnly([...]) in isValidProduct()',
  },
  {
    id: 2,
    name: 'Unverified Email Spoofing Admin',
    targetPath: 'products/cap_spoof',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by request.auth.token.email_verified == true in isAdmin()',
  },
  {
    id: 3,
    name: 'Cross-User Order List Scraping',
    targetPath: 'orders',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by resource.data.userId == request.auth.uid || isAdmin() in allow list',
  },
  {
    id: 4,
    name: 'Order Identity Spoofing',
    targetPath: 'orders/ord_spoof',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by incoming().userId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Order Status Shortcutting on Create',
    targetPath: 'orders/ord_skip',
    expected: 'PERMISSION_DENIED',
    reason: "Blocked by incoming().status == 'confirmado'",
  },
  {
    id: 6,
    name: 'Terminal Order Tampering after Delivery',
    targetPath: 'orders/ord_done',
    expected: 'PERMISSION_DENIED',
    reason: "Blocked by existing().status != 'entregado'",
  },
  {
    id: 7,
    name: 'Self-Admin Escalation',
    targetPath: 'admins/user_attacker',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isAdmin() on /admins/{userId}',
  },
  {
    id: 8,
    name: 'ID Poisoning Attack',
    targetPath: 'products/invalid$id!',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isValidId(productId)',
  },
  {
    id: 9,
    name: 'Resource Exhaustion 1MB String',
    targetPath: 'products/cap_long',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by data.description.size() <= 500 in isValidProduct()',
  },
  {
    id: 10,
    name: 'Fake Client Timestamp',
    targetPath: 'orders/ord_time',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by incoming().createdAt == request.time',
  },
  {
    id: 11,
    name: 'PII Blanket Read on User Private Profile or Login Events',
    targetPath: 'users/victim_uid/private/profile',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isOwner(userId) || isAdmin() on /users/{userId}/private/profile and /loginEvents/{eventId}',
  },
  {
    id: 12,
    name: 'Non-Admin Price Manipulation',
    targetPath: 'products/cap_01',
    expected: 'PERMISSION_DENIED',
    reason: "Blocked by affectedKeys().hasOnly(['stock', 'updatedAt']) for non-admin updates",
  },
  {
    id: 13,
    name: 'Non-Admin SiteConfig Overwrite',
    targetPath: 'siteConfig/main',
    expected: 'PERMISSION_DENIED',
    reason: 'Blocked by isAdmin() and isValidSiteConfig(incoming()) on /siteConfig/{configId}',
  },
] as const;
