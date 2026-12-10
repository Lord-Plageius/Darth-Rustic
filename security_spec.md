# Security Specification — Darth Rustic Personal Learning Path

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A `UserLearningProfile` at `/users/{userId}` belongs exclusively to `request.auth.uid == userId` and contains private `email`. No other user may read, list, create, update, or delete another user's profile.
2. **Parent Existence (Master Gate)**: A `CustomMilestone` at `/users/{userId}/customMilestones/{milestoneId}` cannot exist without an existing parent `/users/{userId}` document (`exists(...)`) and `ownerId == request.auth.uid`.
3. **Immutable Identity & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time` on creation/update.
4. **Verified Identity**: All write operations require `request.auth.token.email_verified == true`.
5. **Bounded Types & Sizes**: All strings have explicit `.size()` bounds; arrays (`readChapters` <= 21, `completedTopicIds` <= 60) and maps (`quizAnswers` <= 21, `confidence` <= 100, `notes` <= 100) are strictly bounded.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-User Read**: User B attempts `get(/users/userA)` -> Denied (`isOwner(userId)` fails).
2. **User Directory Scraping**: Signed-in User A attempts `list(/users)` -> Denied (`allow list: if false`).
3. **Identity Spoofing on Create**: User A tries creating `/users/userA` with `uid: "userB"` -> Denied (`data.uid == request.auth.uid` fails).
4. **Shadow Field Injection**: User A creates `/users/userA` with an extra field `isAdmin: true` -> Denied (`hasOnly(...)` fails).
5. **Unverified Email Write**: User A with `email_verified: false` attempts write -> Denied (`isVerifiedUser()` fails).
6. **Client-Forged Timestamp**: User A sets `createdAt` or `updatedAt` to a past timestamp instead of `serverTimestamp()` -> Denied (`== request.time` fails).
7. **Immutable Field Mutation**: User A attempts to update `uid` or `createdAt` on `/users/userA` -> Denied (`incoming().uid == existing().uid` and `affectedKeys().hasOnly(...)` fail).
8. **Invalid Enum Track**: User A updates `focusTrack` to `"invalid-track"` -> Denied (`focusTrack in [...]` fails).
9. **Array Resource Exhaustion**: User A sends 25 items in `readChapters` -> Denied (`size() <= 21` fails).
10. **Path ID Poisoning**: User A attempts `get(/users/a$bad*id)` -> Denied (`isValidId(userId)` fails).
11. **Orphaned Milestone**: User A attempts to create `/users/userA/customMilestones/m1` before `/users/userA` exists -> Denied (`exists(...)` fails).
12. **Type Poisoning on Milestone Hours**: User A sets `hours: 999` or `hours: "ten"` -> Denied (`hours is int && hours >= 1 && hours <= 40` fails).
