/*
  # Create Breaks Table
  This script creates the `breaks` table to store user-defined break times for timetables.

  ## Query Description: 
  - Creates a new table `breaks`.
  - Enables Row Level Security (RLS) on the table.
  - Creates policies to ensure users can only manage and view their own breaks.
  - This is a non-destructive operation and is safe to run.

  ## Metadata:
  - Schema-Category: "Structural"
  - Impact-Level: "Low"
  - Requires-Backup: false
  - Reversible: true (by dropping the table)

  ## Structure Details:
  - Table: public.breaks
  - Columns: id, user_id, name, start_time, end_time, days, created_at

  ## Security Implications:
  - RLS Status: Enabled
  - Policy Changes: Yes (new policies for `breaks` table)
  - Auth Requirements: Users must be authenticated to interact with the table.

  ## Performance Impact:
  - Indexes: Adds a primary key index on `id` and an index on `user_id`.
  - Triggers: None
  - Estimated Impact: Low
*/

-- Create the breaks table
create table if not exists public.breaks (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  start_time time without time zone not null,
  end_time time without time zone not null,
  days text[] not null,
  created_at timestamp with time zone not null default now()
);

-- Add comments to the table and columns
comment on table public.breaks is 'Stores user-defined break periods for timetables.';
comment on column public.breaks.user_id is 'Links the break to the user who created it.';
comment on column public.breaks.name is 'The name of the break (e.g., Lunch Break, Recess).';
comment on column public.breaks.start_time is 'The start time of the break.';
comment on column public.breaks.end_time is 'The end time of the break.';
comment on column public.breaks.days is 'An array of weekdays this break applies to (e.g., {Monday, Wednesday}).';

-- Enable Row Level Security
alter table public.breaks enable row level security;

-- Create RLS policies
create policy "Users can view their own breaks"
on public.breaks for select
using (auth.uid() = user_id);

create policy "Users can insert their own breaks"
on public.breaks for insert
with check (auth.uid() = user_id);

create policy "Users can update their own breaks"
on public.breaks for update
using (auth.uid() = user_id);

create policy "Users can delete their own breaks"
on public.breaks for delete
using (auth.uid() = user_id);

-- Create an index on the user_id column for performance
create index if not exists breaks_user_id_idx on public.breaks (user_id);
