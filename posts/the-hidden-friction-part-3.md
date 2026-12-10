---
title: "The Interaction Problem: Why Every Click Felt Slow — Part 3 🐢"
date: "2026-12-10"
author: "Abhijeet Kakade"
description: "Part 3: The tiny waits, page transitions, cached data, and misleading errors that made the app feel frustrating."
---

In [Part 2](/posts/why-the-app-felt-slow-part-2), we fixed the database trips and oversized download.

The app loaded faster. But using it still felt frustrating.

These were the small waits users felt on every click.

## 1. Small numbers that felt big

Some fixes were just one number.

- When the network was bad, the app waited **10 seconds** before showing saved data. Now it waits **3**.
- Our requests had **no timeout at all**. A stuck request stayed stuck forever. Now it gives up after 20 seconds and tells you.

---

## 2. Every click had a 220 ms tax

This one I liked the most.

We had a nice animation when you moved from one page to another.

The old page fades out. The new page fades in.

Looks smooth.

But the old page took **220 ms** to leave.

And the new page was not allowed to start until the old one was fully gone.

So on every click, the app did nothing for 220 ms.

On purpose.

Then it got worse.

The new page was built from zero every time.

So it asked the server for all its data again.

Even if you had seen that same page five seconds ago.

Click. Wait for the animation. Wait for the data. Again and again.

**The fix:**

- The exit animation went from **220 ms → 80 ms**.
- Data you already loaded is kept for a short time. Going back to a page shows it right away.

220 ms does not sound like much.

But nobody clicks once.

You pay it on every single click, all day.

This is the change people actually felt.

---

## 3. The CORS error that was never CORS

We kept seeing random "CORS error" messages in the browser.

We even had a document on how to fix CORS.

CORS was never the problem.

Our error handler was attached to the wrong app object.

So when the server crashed, the error went out with no CORS headers.

The browser saw the missing headers and blamed CORS.

The real error was hiding behind it the whole time.

One line moved. The "CORS errors" were gone.

---

## The numbers

- First load: **403 KB → 72 KB** (compressed)
- Service worker download: **1.5 MB → 8.9 KB**
- Login to dashboard: **4 requests → 2**
- Server wake-up: **about 40 database trips → 0**
- Dashboard: **one request per camera → 1 request**
- Admin page: **14 queries → 1**
- Wait on a bad network: **10 s → 3 s**
- Page change animation: **220 ms → 80 ms**

Most of it was done in two days.

We deployed it.

The app felt faster.

And a correct password is no longer called wrong just because the internet is slow.

---

## Lesson Learned

- **Do not trust your first guess.** I was sure it was token expiry. It was not even close.
- **Read the whole path.** Button, request, server, database. The slow part is usually between two things, not inside one.
- **Count the trips.** We did not have one slow query. We had hundreds of small ones.
- **Wrong error messages cost more than slow pages.** A slow page is annoying. "Invalid credentials" for a correct password breaks trust.
- **Do not make users download what they cannot open.**

There was no single big fix.

Just a lot of small things nobody had looked at.

Sometimes making an app fast is not about being clever.

It is about finally reading your own code.

