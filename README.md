# CareSync Client

Website for CareSync, a telehealth and specialist booking platform. Patients find doctors and book visits, doctors manage their schedule, and admins run the platform.

**Live site:** https://care-sync-client-ruddy.vercel.app

**API:** https://care-sync-server-beta.vercel.app/api/health ([code](https://github.com/habibts/care-sync-server))

## Test logins

These accounts are for trying the site, so don't use them for real data.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor | `doctor@caresync.com` | `Doctor@1234` |
| Patient | `patient@caresync.com` | `Patient@1234` |

To try a payment, use Stripe's test card `4242 4242 4242 4242` with any future date and any CVC. No real money moves.

## Features

**Everyone**
- Search doctors by name, department, city, fee, rating and visit type
- See clinics, departments, real reviews and each doctor's open times
- Ask the AI Health Assistant, in English, Bangla or Banglish, which department to see. Signs of an emergency get a "Call 999" message
- Send a message or open a support ticket
- Light and dark mode, on phones, tablets and computers

**Patients**
- Book an open time, which stays reserved for one hour until it's paid
- Pay online with Stripe and download every receipt as a PDF
- Join online visits with a video call link
- Cancel an unpaid visit, read prescriptions and review a finished visit

**Doctors**
- Apply with a medical license and wait for approval
- Add open times and video call links, see patients, write prescriptions and follow earnings
- Edit the public profile

**Admins**
- Approve, refuse or suspend doctors
- Add, edit and remove departments
- See all appointments, payments and totals, and change a person's role

## Built with

Next.js 15, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Motion and Better Auth with MongoDB.

## Run it on your computer

You need Node.js 22.18 or newer and a free MongoDB Atlas database.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill in your values
3. Start the API in `care-sync-server`, because the doctors, appointments, payments and the doctor dashboard come from there
4. Start the website: `npm run dev`
5. Open http://localhost:3000

## Settings

| Name | Required | What it is |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string, where accounts and sessions are saved |
| `NEXT_PUBLIC_API_URL` | Online only | Address of `care-sync-server`, `http://localhost:4000` if empty |
| `BETTER_AUTH_URL` | Yes | Address of this website |
| `BETTER_AUTH_SECRET` | Yes | Long random text that protects login sessions |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Turn on "Continue with Google" |

## Put it online with Vercel

1. Put `care-sync-server` online first, because the website needs its address
2. Import this repository in Vercel and add the settings above. `NEXT_PUBLIC_API_URL` is the address of the API and `BETTER_AUTH_URL` the address of this website
3. In `care-sync-server`, set `CLIENT_URL` to the address of this website and deploy it again
4. In Google Cloud Console, add `https://<this website>/api/auth/callback/google` as an authorized redirect URI

`NEXT_PUBLIC_API_URL` becomes part of the website when it's built, so deploy again after changing it.

## Accounts and roles

| Role | How to get it | Dashboard |
|---|---|---|
| Patient | Register form or Google | `/dashboard/patient` |
| Doctor (`operator`) | Register form | `/dashboard/operator` |
| Admin | Given by another admin, never by the register form | `/dashboard/admin` |

Private pages check the session and the role on the server. For the Express API, `/api/auth/token` gives a logged-in person a signed token (JWT) that lasts 5 minutes. The login code is in `src/lib/auth.ts`, `src/lib/session.ts` and `src/middleware.ts`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the website for development |
| `npm run build` | Makes the production version |
| `npm start` | Runs the production version |
| `npm run lint` | Checks the code style |
