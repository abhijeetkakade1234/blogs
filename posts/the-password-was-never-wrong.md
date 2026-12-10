---
title: "Users Said Login Was Broken. The Password Was Never Wrong — Part 1 🐢"
date: "2026-12-09"
author: "Abhijeet Kakade"
description: "Part 1: Why correct passwords failed on slow internet, and how server startup made first logins time out."
---

We had two complaints about our app.

The first one:

> "It feels slow."

The second one was scarier:

> "On slow internet, it says invalid credentials. But my password is correct."

My first guess was token expiry.

It sounded right. Tokens expire, people get logged out, done.

I was wrong.

The tokens were fine.

So this time I did not guess again.

I sat down and read the whole path.

From the login button, all the way to the database.

Here is what I found.

---

## 1. The login that lied

This is roughly what our login did:

```ts
const tokens = await api.login(email, password); // this worked
const user = await api.getCurrentUser();         // slow network: this timed out

if (!user) return false;                         // UI: "Invalid credentials"
```

*(Simplified, but this was the idea.)*

Read it again.

The password was checked.

The tokens were saved.

The user **was logged in**.

Then we made a second request to fetch the profile.

On a weak connection, that second request failed.

And we told the user their password was wrong.

It was not wrong. We were just impatient.

After login there were two more requests before the dashboard showed up.

One of them asked for the same profile a second time.

So login to dashboard was **4 requests, one after another.**

**The fix:**

- The login response now carries the user profile with it.
- Login to dashboard is **2 requests, not 4.**
- A network problem now says "Connection problem, try again".
- Only a real wrong password says "Invalid credentials".

That one change killed the scariest bug.

---

## 2. The server that did homework before answering

Our backend is serverless.

If nobody uses it for a while, it goes to sleep.

The next request wakes it up. That is called a cold start.

Cold starts are normal.

Ours was not.

Every time the server woke up, before answering anyone, it did this:

- Checked that every table exists. About 21 tables.
- Re-created the default users. Every single time.

That is around **40 trips to the database.**

And our database is not next to our server.

It lives on a different host, so every trip goes over the public internet.

The gateway in front of our server gives up after **29 seconds.**

So sometimes the first login of the day simply died.

Not because of the user.

Because our server was busy doing homework.

**The fix:**

- Table changes moved to migrations. They run when we deploy, not when a user arrives.
- Default users moved to a small script we run by hand.
- The server now wakes up and just answers.

---

## Continue with Part 2

The login was fixed, but the app still felt slow. In [Part 2](/posts/why-the-app-felt-slow-part-2), I break down the tiny database trips, oversized bundle, and page transitions that were quietly making it frustrating.

