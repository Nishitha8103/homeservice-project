# Worker Profile Management System - Implementation Guide

## Overview
This system implements a real-time worker profile management system where:
1. Worker profiles are stored in Supabase database
2. Workers can be found by customers based on their profession
3. When workers update their profile, changes are automatically reflected in the customer dashboard

## Architecture

### 1. Database Structure (Supabase `profiles` table)
```
- id (Primary Key)
- email
- role (worker/customer/admin)
- profession (Welder, Plumber, Electrician, Painter)
- state
- district
- full_name
- contact
- services
- profile_image
- age
- availability_start
- availability_end
- availability (boolean)
```

### 2. Key Components

#### A. `useWorkers` Hook (`src/hooks/useWorkers.js`)
- **Purpose**: Fetches and manages real-time worker data
- **Features**:
  - Optional profession filtering
  - Real-time Supabase subscriptions
  - Fallback to localStorage
  - Error handling
  
**Usage**:
```javascript
// Get all workers
const { workers, loading, error, refetch } = useWorkers();

// Get workers by profession
const { workers, loading } = useWorkers('Plumber');
```

#### B. Worker Registration (`src/pages/auth/RegisterWorker.jsx`)
- Saves complete worker profile to Supabase upon registration
- Includes all profile fields with default values
- Stores backup copy in localStorage
- Dispatches `workerRegistered` event for real-time updates

#### C. Worker Profile Update (`src/pages/worker/WorkerProfile.jsx`)
- Updates all profile fields in Supabase (name, services, contact, etc.)
- Saves availability timing
- Updates profile image
- Dispatches `workerProfileUpdated` event to trigger real-time updates
- Fallback to localStorage for backward compatibility

#### D. Customer Dashboard (`src/pages/customer/CustomerHome.jsx`)
- Uses `useWorkers()` hook to fetch all workers (limited to 12)
- Displays workers with their profession
- Listens to worker update events
- Automatically refreshes when workers register or update profiles

#### E. Worker List by Profession (`src/pages/customer/WorkerList.jsx`)
- Uses `useWorkers(profession)` to filter workers by profession
- Shows all workers of a specific type
- Real-time updates when workers update profiles
- Maintains pagination and search capability

### 3. Real-Time Update Flow

#### When a Worker Registers:
```
RegisterWorker.jsx
    ↓
1. Supabase Auth signup
    ↓
2. Save profile to Supabase `profiles` table
    ↓
3. Save backup to localStorage
    ↓
4. Dispatch `workerRegistered` event
    ↓
5. Event caught by CustomerHome & WorkerList → refetch()
    ↓
6. useWorkers hook refetches data → Workers list updates
```

#### When a Worker Updates Profile:
```
WorkerProfile.jsx
    ↓
1. Update profile fields in Supabase
    ↓
2. Update localStorage backup
    ↓
3. Dispatch `workerProfileUpdated` event
    ↓
4. Event caught by CustomerHome & WorkerList
    ↓
5. useWorkers hook's Supabase subscription detects changes
    ↓
6. Real-time listener refetches data
    ↓
7. Workers list automatically updates on customer dashboard
```

### 4. Real-Time Implementation Details

The `useWorkers` hook uses **Supabase Realtime Subscriptions**:

```javascript
// Listen to all changes on profiles table (filtered by profession if provided)
channel
  .on(
    'postgres_changes',
    {
      event: '*', // INSERT, UPDATE, DELETE
      schema: 'public',
      table: 'profiles',
      filter: profession ? `profession=eq.${normalizedProfession}` : undefined,
    },
    (payload) => {
      // Automatically refetch workers when changes detected
      fetchWorkers();
    }
  )
```

## Filter by Profession

### Profession Categories:
- Welder
- Plumber
- Electrician
- Painter

### Customer Finding Workers:
1. Customer clicks "Find the Skilled Worker" on homepage
2. Customer selects profession category (e.g., "Plumber")
3. System shows all Plumbers in the district/area
4. When a Plumber updates their profile, list updates in real-time

## Deployment Checklist

Before deploying, ensure:

1. **Supabase Configuration**:
   - ✅ Supabase project created
   - ✅ `profiles` table with columns specified above
   - ✅ Row Level Security (RLS) policies configured
   - ✅ Realtime subscriptions enabled

2. **RLS Policies** (Set in Supabase):
   ```sql
   -- Allow anyone to read profiles
   CREATE POLICY "Public profiles visible to all"
   ON profiles FOR SELECT
   USING (true);

   -- Allow users to update their own profile
   CREATE POLICY "Users can update own profile"
   ON profiles FOR UPDATE
   USING (auth.uid() = id)
   WITH CHECK (auth.uid() = id);

   -- Allow users to insert their profile
   CREATE POLICY "Users can insert own profile"
   ON profiles FOR INSERT
   WITH CHECK (auth.uid() = id);
   ```

3. **Environment Setup**:
   - ✅ Supabase URL and API key in `src/supabase.js`
   - ✅ Realtime enabled in Supabase dashboard

## Events Reference

### Available Custom Events:
- `workerRegistered` - Fired when new worker registers
- `workerProfileUpdated` - Fired when worker updates profile
- `userUpdated` - General user update event

### Listening to Events:
```javascript
window.addEventListener('workerProfileUpdated', () => {
  // Handle worker update
});

window.addEventListener('workerRegistered', () => {
  // Handle new registration
});
```

## Testing Real-Time Updates

1. Open customer dashboard in one browser tab
2. Open worker profile in another tab
3. Update worker profile (name, services, availability)
4. Switch to customer dashboard tab
5. Worker information should update automatically (within seconds)

## Fallback Mechanisms

- **localStorage**: Backup storage for offline capability
- **Polling**: 10-second interval polling as fallback if realtime fails
- **Custom Events**: Window events for cross-tab communication

## Performance Optimization

- Workers list on homepage limited to 12 entries
- Supabase subscriptions use profession filters to reduce data transfer
- Real-time subscriptions are cleaned up on component unmount
- useCallback prevents unnecessary re-renders

## Future Enhancements

1. Add worker ratings and reviews
2. Implement worker availability calendar
3. Add service-specific pricing
4. Implement worker verification badges
5. Add photo gallery for completed works
6. Real-time booking notifications
