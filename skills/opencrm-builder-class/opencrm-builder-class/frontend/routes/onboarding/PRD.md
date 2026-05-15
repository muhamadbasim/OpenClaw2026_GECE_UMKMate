# PRD - Onboarding Page

## Problem
After login/register, a new authenticated user can have no organization/app context. The app must collect a company name and workspace slug, create the organization/app relationship, persist context, and move the user into `/dashboard`.

## Goal
Make `/onboarding` visually identical to the final OpenCRM public auth page style and API-compatible with the final backend.

## Requirements
- Render public centered auth-page layout, not authenticated app shell.
- Use heading `Set Up Workspace`.
- Use description `Set your company name and workspace slug to continue.`
- Show two inputs only: `Company Name` and `Workspace Slug`.
- Auto-generate slug from company name until slug is manually edited.
- Validate company name length >= 2.
- Validate slug length >= 3.
- Bootstrap by calling `GET /api/auth/context` through `syncOrganizationContextFromSession()`.
- Redirect unauthenticated users to `/login`.
- Redirect users with an existing organization to `/dashboard`.
- Submit to `POST /api/auth/onboarding` through `completeOrganizationOnboarding()`.
- Use `credentials: 'include'` for both context and onboarding requests.
- Persist org/app context into localStorage and cookies after success.
- Redirect to `/dashboard` after success.
- Display backend error messages in a destructive alert.

## API Contract
```text
GET /api/auth/context
credentials: include
200 { success: true, onboardingRequired: boolean, organization: Organization | null }
401 { success: false, error: 'Unauthorized' }

POST /api/auth/onboarding
credentials: include
body { companyName: string, slug?: string }
200 { success: true, onboardingRequired: false, organization: { id, name, slug, appId, appPublicId? } }
400 { success: false, error }
409 { success: false, error: 'Organization slug is already used' }
```

## Implementation Status
- [x] UI contract documented in `blueprint.md`.
- [x] Source shape documented in `SOURCE-REFERENCE.md`.
- [x] API contract documented here and in `backend/API-CONTRACTS.md`.
