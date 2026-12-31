# Agent instructions for CampusFlow

## Project overview

CampusFlow is a campus placement application in a single repository. `frontend/` contains the React and React Router client. `backend/` contains the Express application, Mongoose models, MongoDB sessions, placement logic, and public chatbot. Each package has its own `package.json` and lockfile. Read `README.md` and `CONTRIBUTING.md` for setup, current behavior, and contributor guidance.

The frontend and backend can run together locally or as separate deployments. The repository includes Vercel configuration for the frontend. Azure App Service is the planned backend hosting target. Check the actual deployment configuration before making changes to either service.

## Working procedure

- Read the relevant files and inspect the Git working tree before editing. Preserve existing user changes and avoid unrelated edits.
- Follow the user's request and the repository's existing patterns. Keep changes focused and explain any assumptions or unverified behavior in the final report.
- Trace changes through their normal entry points, including Express routes, middleware, controllers, React loaders, forms, and API responses where applicable.
- When delegation is available and authorized, assign independent tasks with clear scope and file ownership. Do not allow overlapping edits without coordination. Review and integrate the results, run the relevant checks, and report outstanding findings. The primary agent remains responsible for the final result.
- Never assume that a successful GitHub check covers build, tests, or deployment. Inspect the actual checks and verify the change as appropriate.

## Commands

Run these from the repository root. Node.js 20 or newer and npm are required.

```sh
npm ci --prefix backend
npm ci --prefix frontend
npm test --prefix backend
npm run build --prefix frontend
npm start --prefix backend
```

- Run the backend tests for backend changes and the frontend build for frontend changes. Run both when a change crosses the API boundary. Report skipped tests or unavailable dependencies.
- The backend suite skips two integration checks unless `TPO_TEST_DB_URL` or `ROLE_TEST_BASE_URL` is configured. These checks create or change records. Use a disposable test database or test instance, as described in the README.
- The normal frontend build writes tracked files under `backend/public/`. For frontend changes, regenerate and include the build as described in `CONTRIBUTING.md`. To verify a standalone build without replacing those files, set `BUILD_TARGET=standalone` before running the build. Vercel also produces a standalone build.
- There is no root npm workspace or documented lint command. Use the package scripts that actually exist.

## Application behavior

- Enforce `student`, `coordinator`, and `tpo` permissions on the server. Keep the coordinator conflict checks when working on drive and student management or shortlisting. An email domain check alone does not verify college membership.
- A selected drive in the interactive shortlist is restricted to its applicants. The drive-specific shortlist has a separate documented fallback when there are no applicants. Preserve the intended scope and make changes to this behavior explicit.
- Keep deadlines consistent between the application page and submission. Verify closed-drive and late-submission cases when changing this flow.
- Student application data, resume links, account information, and session data are sensitive. Use synthetic data for examples and tests. Preserve role checks and avoid exposing these records in public chatbot retrieval or logs.
- `backend/services/zeroTwoService.js` handles the public chatbot. Preserve its public-source scope and account for Atlas Vector Search and its text-search fallback when changing retrieval.

## Configuration and data

- Keep credentials out of source, tests, logs, screenshots, and commits. Use the example environment files for placeholders. Check the current environment-loading code and README before changing configuration.
- `API_BASE_URL` is embedded when the frontend is built. `FRONTEND_URL` and `CORS_ORIGIN` configure the split frontend/backend deployment. Preserve local and deployed workflows when changing configuration, cookies, redirects, or CORS.
- Never run seed or integration operations against an unidentified or real database. The seed requires `SEED_DB_URL` for a dedicated demo database. Review the README before changing sample data or migration behavior.
- Do not remove Docker volumes or overwrite user data as part of routine verification. Ask before destructive operations that are not explicitly requested.

## Code and review conventions

- Follow the surrounding JavaScript and JSX style. Backend modules use CommonJS; frontend components use React and ES modules. Reuse existing helpers and validate input and authorization on the server.
- Add or update focused tests when necessary to protect changed behavior, especially authorization, data handling, eligibility, and application or shortlist scope.
- Keep README and example configuration aligned with behavior. Review generated assets, lockfiles, and the final diff for unintended changes.
- For pull requests, use the repository template. State the change, relevant checks and results, and any limits or skipped checks. Only commit, push, merge, or deploy when authorized for the task.
