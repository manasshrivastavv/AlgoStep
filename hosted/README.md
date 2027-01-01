# Optional account-backed mode

The default Vite project stores records locally. This folder contains the server adapter from the private version for use in an authenticated Vinext / Cloudflare Workers project.

- The app routes under `app/api/` expect a trusted gateway that supplies the authenticated user headers read by `app/chatgpt-auth.ts`. Deploy them only behind that gateway. It must reject unsigned requests and overwrite identity headers received from clients.
- Bind a D1 database as `DB` and apply the supplied SQL migration once. The owner ID and problem ID form the primary key. The database access layer uses Drizzle ORM.
- The server-mode client adapter is `platform.ts`. It takes the place of the standalone `lib/platform.ts` when integrating these routes into the host project.
- Both modes run submissions in browser workers. In account-backed mode the site synchronizes private progress and attempt history. Full reference answers are returned by the solution route after the explicit reveal action.

The account infrastructure belongs to the hosting platform. These files are included for reference and are outside the default Vite build.
