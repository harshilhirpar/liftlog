# LiftLog

A phone-first workout tracker: log weight and reps, see what you lifted last time,
get a progressive overload target, and view progress charts. Next.js + MongoDB.

You need Node.js 20.9 or newer.

## 1. Create the free database (MongoDB Atlas)
1. Sign up at https://www.mongodb.com/atlas and create a **Free** cluster.
2. Under **Database Access**, add a database user with a strong password.
3. Under **Network Access**, add your IP for local testing. For Vercel you also need
   `0.0.0.0/0` (Vercel has no fixed IP), so the database password must be strong.
4. Click **Connect > Drivers** and copy the connection string.

## 2. Run it on your computer
1. Copy `.env.example` to `.env.local` and fill in the three values.
2. Run `npm install`, then `npm run dev`.
3. Open http://localhost:3000, choose "Create an account" and use your invite code.

## 3. Put it online so it works at the gym (Vercel, free Hobby plan)
1. Push this folder to a **private** GitHub repository (`.env.local` is ignored by git).
2. At https://vercel.com, choose **Add New > Project** and import the repository.
3. Add `MONGODB_URI`, `JWT_SECRET` and `INVITE_CODE` as environment variables, then Deploy.
4. Open the site on your phone and use **Add to Home Screen**.

Send friends the link and the invite code. Each account sees only its own data.
There is no "forgot password" screen, so save your password somewhere safe.

## How the target works
Stay at the same weight and add reps until every top-weight set reaches the high end
of your rep range (default 8 to 12). Then add 5 lb or 2.5 kg and restart at the low end.
Warm-up sets are ignored. Change the range under Settings.

## Exercise library
897 exercises from https://github.com/yuhonas/free-exercise-db (public domain,
see `public/exercises.LICENSE.txt`). Images load from GitHub. You can add your own exercises.
