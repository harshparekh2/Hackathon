/*
# [Structural] Add Semesters to Faculty
This operation adds a new 'semesters' column to the 'faculty' table to allow assigning faculty members to specific semesters.

## Query Description: 
This adds an integer array column named 'semesters' to the 'faculty' table. This change is non-destructive and will set the value to NULL for existing faculty members. You will need to update your faculty records to assign them to semesters.

## Metadata:
- Schema-Category: "Structural"
- Impact-Level: "Low"
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Table: faculty
- Column Added: semesters (integer[])

## Security Implications:
- RLS Status: Unchanged
- Policy Changes: No
- Auth Requirements: None

## Performance Impact:
- Indexes: None
- Triggers: None
- Estimated Impact: Negligible performance impact on existing queries.
*/
ALTER TABLE public.faculty
ADD COLUMN semesters integer[];
