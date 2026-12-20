# GROKY Security Specification & Red Team Audit

## 1. Data Invariants
1. **Admin-Only Mutations**: Public visitors may never create, update, or delete any document in `categories`, `projects`, `settings`, or `admins`.
2. **Active Visibility Gate**: Public `get` and `list` queries on `categories` and `projects` are restricted by rule-enforced `resource.data.isActive == true`. Draft/inactive records are strictly invisible unless `isAdmin()` evaluates true.
3. **Verified Admin Identity**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped studio owner email (`nafisiqbal2k20@gmail.com`) or an existing allowlisted document in `admins/{uid}`.
4. **Relational Integrity**: Every `Project` document must reference an existing `Category` document ID in `/categories/{categoryId}` via `exists(...)`.
5. **Temporal Immutability**: `createdAt` must equal `request.time` on creation and cannot be altered on update; `updatedAt` on projects must equal `request.time` on create and update.
6. **Strict Schema & Bounds**: Every string field enforces `.size() <= MAX`, arrays (`images <= 15`, `features <= 20`, `technologies <= 25`) are bounded and type-checked, and `keys().hasOnly(...)` blocks shadow fields.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Project Create**: `{ "name": "Rogue", ... }` without `request.auth` → Denied.
2. **Unverified Admin Email Spoof**: Token has `email: "nafisiqbal2k20@gmail.com"` with `email_verified: false` → Denied.
3. **Self-Assigned Admin Registration**: Non-admin user tries `setDoc(doc(db, 'admins', uid), { role: 'super_admin' })` → Denied.
4. **Shadow Field Injection on Project**: Valid admin sends `{ ..., "isVerified": true }` → Denied by `keys().hasOnly(...)`.
5. **Orphaned Category Reference**: Valid admin creates project with `categoryId: "non_existent_cat_id"` → Denied by `exists(...)`.
6. **1MB Resource Poisoning on ID**: Path `/projects/AAAA...200chars` → Denied by `isValidId(projectId)` (`size() <= 128` + regex).
7. **Timestamp Forgery on Create**: Project create passes client `Date` instead of `serverTimestamp()` (`request.time`) → Denied.
8. **Immutable `createdAt` Mutation**: Project update attempts to change `createdAt` → Denied.
9. **Unbounded Array Bomb**: Project payload sends 16+ `images` URLs → Denied (`images.size() <= 15`).
10. **Array Element Type Poisoning**: Project payload sends `features: [12345]` → Denied (`features[0] is string`).
11. **Public Draft Scraping**: Unauthenticated user queries `projects` without `where('isActive', '==', true)` → Denied by `allow list`.
12. **Out-of-Range Homepage Limit**: Settings update passes `homepageProjectLimit: 500` or string `"6"` → Denied (`is int && >= 1 && <= 24`).
