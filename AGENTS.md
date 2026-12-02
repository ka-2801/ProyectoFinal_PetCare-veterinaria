<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All UI copy is Spanish. Why: the app is for Spanish-speaking pet owners.
- No backend: all app data lives in the single context store in `src/store/` (`usePetCare`), persisted to localStorage. Pages never keep their own copy of pets, appointments, vaccines or user data. Why: the user required one shared store and no backend.
- The services catalogue (`SERVICIOS` in `src/store/seed.ts`) is not persisted; only user, pets, appointments and vaccines are. Why: bundled image URLs and prices must stay current across builds.
- Derived values (age, upcoming appointments, counters, formatting) are pure functions in `src/store/selectors.ts`, tested in `src/test/selectors.test.ts`. Why: age must always be computed from `fechaNacimiento`, never stored.
- Date- and random-dependent UI reads "today" via `useHoy()` (null on first render). Why: avoids SSR hydration mismatches.
- Routing uses TanStack Router file routes (not react-router). Why: the project stack fixes the router.
- Colors come from tokens in `src/styles.css` (primary peach, secondary lilac, accent butter, sky, rose); headings use `font-display` (Fredoka), body Nunito.
