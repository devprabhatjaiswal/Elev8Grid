# Architecture decisions

1. PostgreSQL remains the source of truth; existing Prisma schema is reused.
2. Board-wide revisions reject stale writes rather than silently merging them.
3. Serializable transactions atomically persist task mutations, activity and operation receipts.
4. Authenticated one-second HTTP polling is used for this deadline build instead of sockets; presence and editing indicators are not implemented.
5. A per-user/per-board localStorage pending operation supports manual retry with the original operation ID; it is not a full offline queue or automatic reconciliation system.
