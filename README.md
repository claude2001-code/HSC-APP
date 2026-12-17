# HSC Study Lab

An offline-capable static study site for NSW HSC Physics, Chemistry, Engineering Studies and Software Engineering. It has interactive lessons, past-paper questions with marking guidelines (as images), progress tracking and spaced review.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

This is a plain static site with no build step. Import the repo into Vercel and leave the framework as "Other". `vercel.json` sets the cache headers.
