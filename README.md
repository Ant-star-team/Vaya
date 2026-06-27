# Vaya Web — Phone-Only Setup Guide

This version is rebuilt so every file sits at the same level — no folders to manage,
because phone uploads to GitHub can't preserve folder structure. The only exception is
the `api` folder, which is required by Vercel and only has 2 files in it.

## Step 1: Upload to GitHub (phone-friendly way)

1. Go to your GitHub repo → **Add file → Upload files**
2. Select **every file EXCEPT** `chat.js` and `translate.js` (everything else goes straight in)
3. Scroll down → **Commit changes**

## Step 2: Add the 2 API files (these need a folder)

For each of these two files, do this:
1. Go to your repo → **Add file → Create new file**
2. In the filename box, type: `api/chat.js` (typing the slash auto-creates the folder)
3. Open `chat.js` on your phone, copy all its content, paste it into GitHub's editor
4. Commit changes
5. Repeat the same steps for `api/translate.js`

That's it — your repo now has the correct structure with zero manual folder-dragging.

## Step 3: Supabase Setup

1. Go to **supabase.com** → New Project → name it "Vaya"
2. Go to **SQL Editor** → New Query → paste in all of `schema.sql` → **Run**
3. Go to **Project Settings → API** → copy your **Project URL** and **anon public key**

## Step 4: Deploy on Vercel

1. Go to **vercel.com** → New Project → import your GitHub `vaya` repo
2. Add these environment variables when prompted:
   - `VITE_SUPABASE_URL` → from Step 3
   - `VITE_SUPABASE_ANON_KEY` → from Step 3
   - `GROQ_API_KEY` → from console.groq.com
3. Click **Deploy**

Vercel auto-detects everything else — it knows this is a Vite + React project and finds the `api` folder automatically.

## Common Pitfalls

1. **"Cannot find module './Login'"** on build — means one file got uploaded with the wrong name (case-sensitive!). Check capitalization matches exactly: `Login.jsx`, not `login.jsx`.
2. **Build fails saying "index.html not found"** — make sure `index.html` is at the repo root, not inside any folder.
3. **API routes return 404** — double check `chat.js` and `translate.js` are really inside a folder literally named `api`, not `Api` or `API`.
