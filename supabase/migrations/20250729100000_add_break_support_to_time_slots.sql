/*
# [Migration] Add Break Support to Time Slots
This migration adds columns to the `time_slots` table to properly handle and distinguish between academic sessions and scheduled breaks (like lunch or recess).

## Query Description: This operation will add two new columns, `is_break` and `break_name`, to the `time_slots` table.
- `is_break`: A boolean flag to identify if a time slot is a break.
- `break_name`: A text field to store the name of the break (e.g., "Lunch Break").
This change is non-destructive and will not affect existing data, as default values are provided.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true (The columns can be dropped)

## Structure Details:
- Table Modified: `public.time_slots`
- Columns Added:
  - `is_break` (BOOLEAN, NOT NULL, DEFAULT false)
  - `break_name` (TEXT, NULL)

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None added
- Triggers: None added
- Estimated Impact: Negligible performance impact on existing queries.
*/

-- Add the 'is_break' column to the time_slots table
ALTER TABLE public.time_slots
ADD COLUMN is_break BOOLEAN NOT NULL DEFAULT false;

-- Add the 'break_name' column to the time_slots table
ALTER TABLE public.time_slots
ADD COLUMN break_name TEXT;

-- Add a comment to describe the new columns for clarity
COMMENT ON COLUMN public.time_slots.is_break IS 'Indicates if the time slot is a scheduled break (e.g., lunch) instead of a class.';
COMMENT ON COLUMN public.time_slots.break_name IS 'The name of the break, if is_break is true (e.g., "Lunch Break").';
