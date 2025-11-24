---
argument-hint: page-name
---
Create a new page at `/app/(authenticated)/dashboard/(pages)/$ARGUMENTS/page.tsx`

Follow the existing patterns in the codebase:
- Server component by default
- Use Clerk's `currentUser()` for auth
- Follow existing layout patterns from @app/(authenticated)/dashboard/(pages)/billing/page.tsx
- Add a loading.tsx skeleton file alongside the page

Requirements:
- TypeScript
- Tailwind CSS for styling
- Proper metadata export if needed
- Use existing UI components from /components/ui
