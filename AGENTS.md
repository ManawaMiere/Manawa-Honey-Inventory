# AGENTS.md

This repo's full documentation (architecture, schema, features, known issues, full agent rules) lives **outside this repo**, in the owner's "Honey Inventory" docs folder. Ask to have it connected before any non-trivial change. If it isn't available, these minimal rules apply:

1. **Ask before changing anything.** Report findings/recommendations first on any audit/review request. Approved changes go one at a time: say what, why, where, how, what depends on it, what stays unchanged.
2. **Test for real** (render/run it) before saying a change works. Never claim "done" from reading code alone.
3. **Never rename or remove** these `products` columns: `waitawa`, `mataatua`, `jar_size`, `blend`, `mgo`, `labelled`.
4. **Never put a secret in code, commits, or chat.** The `BUILTIN_CLOUD.key` in `index.html` is a Supabase *publishable* key — already meant to be public, not a leak. Never add the `service_role` secret key anywhere.
5. **No build step, no framework, no bundler.** Keep it a single `index.html`. Don't split it up or add `node_modules` without the owner's explicit approval.
6. Work on a **copy**, not the live file, and never push to `main` without being asked to.
