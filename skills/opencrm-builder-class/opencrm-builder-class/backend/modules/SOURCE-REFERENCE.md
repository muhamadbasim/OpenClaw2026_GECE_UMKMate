# Source Reference — Backend Modules Folder

Scope: `apps/backend/src/modules/`

One module equals one Elysia plugin folder. Use this source shape across modules.

## Module Index Pattern
Each module folder normally contains:

```text
index.ts
model.ts
service.ts
```

Small modules may only have `index.ts` + `service.ts`.

Canonical export shape:

```ts
import { Elysia, t } from 'elysia'
import { ServiceName } from './service'

export const moduleName = new Elysia({ prefix: '/module-name' })
  .get('/', async ({ query, resolvedAppId, set }) => {
    if (!resolvedAppId) {
      set.status = 401
      return { error: 'Organization or app ID required' }
    }
    return { data: await ServiceName.list(resolvedAppId, query) }
  })
  .post('/', async ({ body, resolvedAppId, set }) => {
    if (!resolvedAppId) {
      set.status = 401
      return { error: 'Organization or app ID required' }
    }
    return { data: await ServiceName.create(resolvedAppId, body) }
  }, {
    body: t.Object({})
  })
```

## Aggregator Pattern
`apps/backend/src/modules/index.ts` exports every module:

```ts
export { authModule } from './auth'
export { conversation } from './conversation'
export { message } from './message'
export { contact } from './contact'
export { customer } from './customer'
export { commerce } from './commerce'
export { flow } from './flow'
export { knowledge } from './knowledge'
export { broadcast } from './broadcast'
export { handover } from './handover'
```

Keep names aligned with `backend/STRUCTURE.md`.

## Tenant Context
Most module handlers must accept derived context from `appContext`:

```ts
resolvedAppId
userId
orgSlug
rawAppId
integrationAuthError
```

If `resolvedAppId` is missing for a tenant-scoped operation, return 401/400 with a clear error. Do not silently use fake app ids.

## Response Envelopes
Use the existing project response patterns:

```ts
{ data: T }
{ payload: T, success: true }
{ success: true }
{ error: string }
```

Do not invent a new global response shape unless the existing contract already uses it.

## Module Priority For Screenshot Scope
Frontend screenshot scope consumes these backend areas first:

```text
auth
conversation
message
handover
orders
commerce
customer
contact
broadcast
flow
ai
knowledge
label
team
whatsapp / waba
metrics for dashboard data only
```

Modules for hidden sidebar items may remain implemented but must not drive visible navigation.

## Design Token
Modules return semantic data only. No Tailwind class names, no hex colors except documented settings data.

## Design System
Frontend renders module data through OpenCRM components and `ocm-*` classes.
