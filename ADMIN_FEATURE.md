# Admin Feature Documentation

## Overview
The admin section provides a secure, role-based administration panel for managing users and monitoring system activity. It integrates with Clerk for authentication and uses PostgreSQL for activity logging.

## Features Implemented

### 1. Role-Based Access Control
- Uses Clerk's `publicMetadata` to store user roles
- Admin role check on every admin route access
- Automatic redirect to dashboard if not authorized

### 2. Admin Dashboard (`/admin`)
- Real-time statistics:
  - Total users count
  - Free vs Pro membership breakdown
  - Conversion rate calculation
- Quick navigation to key admin functions

### 3. User Management (`/admin/users`)
- View all registered users
- Display membership status
- Show Stripe customer IDs
- Track user creation and update times

### 4. Activity Log (`/admin/activity`)
- Tracks all admin actions
- Records who performed what action and when
- Stores target user information when applicable
- Last 100 activities displayed

### 5. Admin Link in Dashboard
- Admin users see "Admin Panel" in sidebar
- Seamless navigation between user and admin areas

## Setting Up Admin Users

### Make a User Admin
```bash
npx tsx scripts/set-admin.ts <user-id>
```

### Remove Admin Privileges
```bash
npx tsx scripts/remove-admin.ts <user-id>
```

### Finding Your User ID
1. Log into the application
2. Go to Clerk Dashboard
3. Find your user in the Users section
4. Copy the user ID (starts with "user_")

## Database Schema

### admin_actions table
- `id`: UUID primary key
- `adminUserId`: Clerk user ID of admin
- `adminEmail`: Admin's email address
- `action`: Action performed (e.g., "viewed_users")
- `targetUserId`: Optional user being acted upon
- `metadata`: Optional JSON data about the action
- `createdAt`: Timestamp of action

## Security Features

1. **Server-side Authorization**: All checks happen on the server
2. **Action Logging**: Every admin action is recorded
3. **Route Protection**: Admin routes redirect non-admins
4. **Audit Trail**: Complete history of admin activities

## Demo Highlights

For your demo, you can showcase:

1. **Role Assignment**: Use the script to make yourself admin
2. **Dashboard Stats**: Show real-time user metrics
3. **User Management**: Browse registered users and their status
4. **Activity Tracking**: Demonstrate how every action is logged
5. **Security**: Show that non-admins can't access admin routes

## Technical Implementation

- **Authentication**: Clerk's server-side auth
- **Database**: PostgreSQL with Drizzle ORM
- **UI Components**: Shadcn UI for consistent design
- **Server Actions**: Type-safe data fetching
- **Real-time Data**: Fresh data on every page load

## Files Created/Modified

### New Files
- `/lib/auth.ts` - Admin role checking utilities
- `/db/schema/admin.ts` - Admin database schema
- `/actions/admin.ts` - Admin server actions
- `/app/(authenticated)/admin/*` - Admin pages
- `/scripts/set-admin.ts` - Admin assignment script
- `/scripts/remove-admin.ts` - Admin removal script

### Modified Files
- `/app/(authenticated)/dashboard/layout.tsx` - Added admin check
- `/app/(authenticated)/dashboard/_components/layout-client.tsx` - Added admin prop
- `/app/(authenticated)/dashboard/_components/app-sidebar.tsx` - Added admin menu

## Next Steps

To extend this feature, you could:
- Add user search and filtering
- Implement user suspension/deletion
- Add export functionality for reports
- Create admin notifications
- Add more detailed activity metadata
- Implement admin role hierarchy (super admin, moderator, etc.)