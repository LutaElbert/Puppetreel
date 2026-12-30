# Security

**Found a way to misuse Puppetreel? Please don't open a public ticket.** On GitHub, open the Security tab and choose "Report a vulnerability". Say what you did and what happened.

Only the newest version on `main` gets fixes.

## What the studio is meant to protect
- It listens only on your own computer, and refuses requests from other websites.
- It reads only the project folder you opened, and doesn't follow shortcuts out of it.
- It never asks for or stores passwords or keys, and sends nothing to the internet.

A way around any of these is a security problem.

## Be careful with
- **Projects from people you don't know.** A project can contain programs in `_tools/`. Opening it in the studio doesn't run them, but a `node _tools/film.mjs` command does. Read them first.
- **Connecting your own computer to run GitHub checks on a public copy.** Anyone's pull request could then run code on it.
