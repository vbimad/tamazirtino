
  # Luxury Travel Website Design (Tamazirtino)

  This is a code bundle for Luxury Travel Website Design. The original project is available at https://www.figma.com/design/78kCZVxK7v00WBfXEGOoZo/Luxury-Travel-Website-Design.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## Populating data (tours, cities, etc.)

  If the **Tours** page shows "No tours available yet", the database has no tour records. You can:

  1. **Run the seed script in Supabase:** In your Supabase project, open **SQL Editor**, then run the contents of `supabase/schema.sql` (if not already applied), then `supabase/seed.sql`. This inserts sample cities, tours, categories, and other data.
  2. **Add tours from the admin panel:** Log in at `/admin/login`, then go to **Tours** and add new tours. Ensure each tour is set to **Active** so it appears on the public site.
  