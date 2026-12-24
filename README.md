# Home Page

> This project centralizes information I want to a single webpage <br/>
> [Live - Home Page](https://home-page.ryan-brock.com/)

![preview](/screenshots/main.png)

---

## Table of Contents

- [What's My Purpose?](#whats-my-purpose)
- [How to Use](#how-to-use)
- [Technologies](#technologies)
- [Getting Started (Local Setup)](#getting-started-local-setup)
  - [Run Locally](#run-locally)
  - [Test](#test)
  - [GitHub Actions](#github-actions)
  - [Build](#build)
  - [Deploy](#deploy)
- [How to Contribute](#how-to-contribute)

---

## What's My Purpose?

This single-page angular web application was created to centralize the information I wanted to a single webpage. It communicates with [Home Page Api](https://github.com/rbrock44/home-page-api) for Basketball, Football, MMA and Auction data. It was expanded to hold the concerts attended and matches (think sports games, like Cardinals vs Cubs (baseball)). Overall it's a very handy tool used daily in my life 

---

## How to Use

Pages

- `Home Page`
    - Navigation Banner - quick navigation to all pages and a few links
        - `Home` - goes to home page
        - `Links` - goes to links page, this holds links/bookmarks I need
        - `Concerts` - goes to concerts page, this holds a table of concerts attended
        - `Matches` - goes to matches page, this holds a table of matches (Basketball, Football, Hockey, etc) attended
        - `Directory` - link to [Ryan's Website Directory](https://directory.ryan-brock.com/)
        - `Homarr` - link to local Homarr dashboard (only reachable while on the home network)
        - Recipe icon - shows how many recipes wait for review, and opens `Pending Recipes`. Only appears when the recipe admin key is set and something is waiting
        - Gear icon - opens the settings popup
    - Media Search
        - use this to see if the movie (or tv show) is in my collection
        - Refresh button - refreshes database with source (will take a minute or so to fully update)
    - GDQ Banner
        - this shows the upcoming GDQ event (is yellow when event is LIVE)
    - Sports Widgets
        - Basketball - shows today's or upcoming basketball games
        - Football - shows today's or upcoming football games
        - MMA - shows today's or upcoming mma events
    - Auction Widget
- `Settings` (popup, opened from the gear icon)
  - Title - Title displayed on home page
  - Refresh Rate - how often the website should update information on it
  - Show Home Page Title - YES/NO option to display the large title on the home page
  - Show Basketball Games - YES/NO option to display basketball widget
  - Show Football Games - YES/NO option to display football widget
  - Show MMA Fights - YES/NO option to display mma widget
  - Show Auction - YES/NO option to display auction widget
  - Show Links - YES/NO option to show the Links page in the navigation
  - Recipe Admin Key - the home-page-api admin key; turns on the recipe icon and `Pending Recipes`. Saved in this browser only, never in the build
  - Color - the accent color of the website (buttons)
  - Changes save instantly; there is no apply button
  - Reset Everything Button - reset all settings to default, including the admin key
- `Links` 
    - holds links/bookmarks I need so I don't have to save bookmarks to new browsers/computers
- `Concerts`
    - holds a table of concerts attended for quick access and filtering
- `Matches`
    - holds a table of matches (Basketball, Football, Hockey, etc) attended for quick access and filtering
- `Pending Recipes` (`/recipes`)
    - recipes submitted through [Add Recipe](https://add-recipe.ryan-brock.com/), waiting for review
    - `Approve` - marks the recipe ready; family-recipes publishes it on its next run
    - `Reject` - deletes the submission after a confirmation

Screenshots:
![settings](/screenshots/settings.png)
![concerts](/screenshots/concerts.png)
![matches](/screenshots/matches.png)

---

## Technologies

- Framework: `Angular 22`
- Language: `TypeScript 6`
- UI: `Angular Material 22`
- Testing: `Vitest 5`
- Runtime: `Node 24`
- Deployment: `GitHub Pages`

---

## Getting Started (Local Setup)

- Install [Node](https://nodejs.org/en) 24 (pinned in `.nvmrc`)
- Clone the [repo](https://github.com/rbrock44/home-page)

### Run Locally

```
npm install
npm start
```

Opens at `http://localhost:4200`, proxying API calls to a local home-page-api. `npm run startProd` proxies to the live API instead.

### Test

```
npm test
```

Unit tests run with Vitest.

### GitHub Actions

- `deploy.yml`
    - Trigger: push to `master`
    - Steps: installs dependencies, runs unit tests (`ng test --watch=false`), builds with `npm run deploy`, adds the `CNAME`, publishes `dist/home-page` to GitHub Pages

### Build

```
npm run build
```

Output goes to `dist/home-page/`.

### Deploy

Pushing to `master` deploys through GitHub Actions.

---

## How to Contribute

Found a typo or a small, obvious fix? Open a PR directly.
Want to change behavior or add something bigger? Open an issue first so we can talk it through before you put in the work.
