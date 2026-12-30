# Contributing to CampusFlow

Thanks for helping. This guide takes you from a fork to a pull request. The [README](README.md) explains the features and every setting.

New here? Pick a [good first issue](https://github.com/chetan360/TnP-Campus-Drive-Shortlisting-Engine/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) and leave a comment so two people do not do the same work.

## 1. Fork and create a branch

Fork the repository on GitHub, then:

```bash
git clone https://github.com/YOUR-USERNAME/TnP-Campus-Drive-Shortlisting-Engine.git
cd TnP-Campus-Drive-Shortlisting-Engine
git remote add upstream https://github.com/chetan360/TnP-Campus-Drive-Shortlisting-Engine.git
git switch -c fix-short-description
```

Keep one topic per branch.

## 2. Run the app

Follow [Run the app locally](README.md#run-the-app-locally) or [Setup and run with Docker](README.md#setup-and-run-with-docker). Use a local database with made-up data, never real student records.

Keep `.env` files, passwords and API keys out of your commits. If you add a setting, add its name with a placeholder to `backend/.env.example`.

## 3. Find the right place

| Change | Where |
| --- | --- |
| A page | `frontend/pages/`, with its route in `frontend/main.jsx` |
| A shared piece of interface | `frontend/components/` |
| Styles | `frontend/style.css`, or Tailwind classes in the component |
| An API address | `backend/routes/`, with longer logic in `backend/controllers/` |
| Who may do what | `backend/middleware.js` |
| Saved data | `backend/models/` |
| The Zero Two chatbot | `backend/services/zeroTwoService.js` |

Check permissions in the backend, even when the page already hides a button.

## 4. Check your change

**Frontend.** Build it from the project root:

```bash
npm ci --prefix frontend
npm run build --prefix frontend
```

The build writes to `backend/public/`, which is in the repository. Do not edit those files by hand. If you changed the frontend, include the new build in your commit. If you did not, leave them out.

**Backend.** Run the tests from the project root:

```bash
npm ci --prefix backend
npm test --prefix backend
```

They need no database. Two integration checks are skipped unless you set `TPO_TEST_DB_URL` or `ROLE_TEST_BASE_URL`; [Backend tests](README.md#backend-tests) explains both. Use them only with a disposable database, because they change data.

**In the browser.** For a visible change, look at the page on a wide and a narrow window, and use it with the keyboard.

## 5. Open a pull request

Push your branch and open a pull request against `main`. The form asks for the issue, a summary and your checks. Say:

- **What changed and why**, with `Closes #123` if it finishes an issue.
- **How you checked it**: the commands you ran and their result, and the role you signed in with, if it matters.
- **What you did not check**, so the reviewer knows where to look.
- **Screenshots** for a visible change, with made-up names and data.

Small pull requests are easier to review. If you want to change something big, open an issue first.

By contributing, you agree that your work is available under the [MIT License](LICENSE).
