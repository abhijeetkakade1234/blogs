---
title: "The Download Problem: Too Many Requests and Too Much JavaScript — Part 2 🐢"
date: "2026-12-10"
author: "Abhijeet Kakade"
description: "Part 2: The database requests and oversized download that made the app slow before people could use it."
---

In [Part 1](/posts/the-password-was-never-wrong), we found why a correct password could be called wrong on slow internet.

The login was fixed. Next, I looked at what the app made people download and wait for before they could use it.

So I counted every trip, every download, and every wait we had built into it.

## 1. Death by small queries

Remember, every database query is a trip over the internet for us.

So I counted the trips.

- **Every request** asked the database "which customer is this?" Even the login request. Now it is cached.
- **The dashboard** sent one request per camera. 10 cameras, 12 requests. Now it is one request.
- **The users page** ran 3 count queries for every user. Now it is 3 queries in total.
- **The admin page** ran 14 count queries, one after another. Now it is one query.
- **One statistics page** could read up to 1,000 files from storage, one by one, and it blocked the whole server while doing it. Now it runs on the side and the answer is cached for a minute.

None of these looked slow alone.

Together they were the "it feels slow."

---

## 2. One giant JavaScript file

I opened the build folder.

One file.

**1,429 KB.**

Even compressed, it was **403 KB**.

Every user downloaded all of it before seeing anything.

Inside that one file:

- All 21 screens.
- Admin pages that most users are not even allowed to open.
- A video player, even if you never play a video.
- A chart library, for a chart hidden inside a closed panel.

And it got worse.

Our service worker was caching the app for offline use.

Nice idea.

But it downloaded the whole bundle **again**, right after the first load.

Another 1.5 MB, for nothing.

**The fix:**

- Pages load only when you open them.
- The video player loads only when a video is about to play.
- Charts load only when you open the chart panel.
- The service worker caches only the small app shell.

**The result:**

- First load: **403 KB → 72 KB** compressed.
- Service worker download: **1.5 MB → 8.9 KB.**

Later we added a library for caching API data and it went up to 83 KB.

Worth it.

---

## Continue with Part 3

In [Part 3](/posts/the-hidden-friction-part-3), I cover the waits users felt on every click, the error that pretended to be CORS, and what tied all the fixes together.

