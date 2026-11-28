# Cozy House — animal shelter & adoption

![Cozy House home page](preview.webp)

**Live:** https://albinademaj.github.io/CozyHouse/

Cozy House is a fictional volunteer-run animal shelter in Prishtinë. The first version of this project was a single landing page with "Buy now" buttons for pets. It has been rebuilt as a complete adoption platform: people can find a pet that suits their life, apply, book a visit, donate or volunteer, and shelter staff work through it all from a dashboard.

There is no server. Everything is stored in the browser (`localStorage`), so the site runs on GitHub Pages and every flow can be tried end to end. Payments are simulated.

## What you can do

**Visitors**
- **Browse animals:** filter by dog or cat, age group, size and sex, plus lifestyle filters (good with kids, dogs or cats, OK in an apartment, good first pet). Sort by longest waiting, newest, youngest or oldest. Filters live in the URL.
- **Pet profiles:** photos, personality bars, compatibility, garden needs, how long they can be alone, health (vaccinated, neutered, microchipped), their story, the adoption fee and similar animals.
- **Match quiz:** seven questions about home, household, routine and experience. Every pet gets a **match score with reasons** ("Happy in an apartment", "Needs to be the only dog"), shown in the results and on each profile.
- **Adoption application** in five steps, with validation (age 18+, landlord permission if renting), an **autosaved draft** you can come back to, and a review screen before sending.
- **Application tracking** through Submitted → Under review → Home check → Approved → Adopted, with the option to withdraw.
- **Meet & greet visits:** real opening hours, 45-minute slots with limited places, booking reference, cancel from My Cozy House.
- **Donations:** one-off or monthly, preset or custom amounts with impact examples, choose a fund or **sponsor a specific animal**, gifts in honour of someone, anonymous giving, and a live monthly goal. Monthly gifts can be stopped.
- **Get involved:** sign up as a foster, dog walker, photographer or driver with your availability, and pledge items from the **supplies wishlist**.
- My Cozy House (applications, favourites, visits, giving), success stories, FAQ, contact form and a map.

**Shelter staff** (`/#/admin`, demo PIN `4321`)
- Overview: animals available, reserved and adopted, open applications, today's visits, donations, the application pipeline and who has waited longest.
- **Applications:** read every answer, add staff notes, move them through the stages or decline. Approving one **reserves the animal**, marking it adopted **completes the adoption**, and declining or withdrawing releases the reservation.
- **Animals:** change status, fee and urgency, or **add a new arrival** with a photo (resized in the browser). It appears on the site immediately.
- Visits by day, donations and pledges, volunteer sign-ups with status, inbox, sample data and reset.

## Tech

React 19 · Vite · Tailwind CSS · React Router (hash routing for GitHub Pages) · Framer Motion · Lucide icons

## Project layout

```
app/            source code (Vite project)
  src/data/     animals, quiz and match scoring, stories, funds, supplies, FAQ
  src/lib/      visit slots, application stages, validation
  src/store/    state, persistence, adoption rules
  src/pages/    public pages and admin/
assets/ images/ index.html 404.html   built site, served by GitHub Pages
```

## Run it locally

```bash
npm run setup     # install dependencies in app/
npm run dev       # http://localhost:5173
npm run build     # rebuild the site into the repository root
```

Photos from [Pexels](https://www.pexels.com/). Built by [Albina Demaj](https://github.com/AlbinaDemaj).
