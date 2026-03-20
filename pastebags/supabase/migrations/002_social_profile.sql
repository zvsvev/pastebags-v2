-- Add avatar_url and display_name to users table
alter table users add column if not exists avatar_url text;
alter table users add column if not exists display_name text;
