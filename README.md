# PromiseTrack

> Every Promise Deserves to Be Kept.

A workplace commitment management system: record promises made in meetings, assign owners and deadlines, and see how one delay affects dependent work.

## Run it

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open the printed URL (usually http://localhost:5173).

## Demo accounts (password `demo123`)

| Role | Email |
| --- | --- |
| Admin | ananya@technova.com |
| Manager | priya@technova.com (also rahul@technova.com) |
| Employee | arjun@technova.com (also neha@, sneha@ …) |

## Architecture

```
src/
  components/   layout, forms, lists, charts, shared UI
  context/      AppContext (data, auth, actions), ToastContext
  data/         seed data (TechNova Solutions)
  pages/        public, auth, shared, admin, manager, employee
  utils/        status, statistics and dependency-chain logic
```

## Behaviour worth knowing

- **Overdue** is calculated from the deadline, not stored.
- A commitment is **At risk** when unfinished upstream work is overdue or due after it.
- Approving an extension moves the deadline and sets the status to **Renegotiated**.
- Sample dates are relative to the first launch, so the demo looks current.
- Data lives in LocalStorage. Reset it from Admin → Settings.

## Limitations

There is no backend. Passwords are stored in plain text in the browser and role checks run only on the client, so do not enter real credentials. Password reset is simulated.

## Deploying

`npm run build` outputs `dist/`. The app uses clean URLs, so the host must serve `index.html` for unknown paths (Vercel and Netlify can be configured for this; GitHub Pages needs a `404.html` copy and a `base` setting).
