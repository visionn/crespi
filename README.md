# crespi

With the rapid growth of new technologies, the real world is increasingly moving online: from the local cafe to the barber shop, almost everything has a webpage.

We set out to imagine what the internet of the future could feel like, starting from the look of an ordinary website and turning it into something closer to reality. Here is how we built it.

## Installation and Usage

```bash
git clone https://github.com/visionn/crespi
cd crespi
bun install
bun run dev
```

Available scripts:

- `bun run dev` - Start the local development server
- `bun run build` - Build the production bundle into `dist/`
- `bun run preview` - Preview the production build locally
- `bun run lint` - Check source files with ESLint

## Deployment

The site is deployed to GitHub Pages via GitHub Actions (see `.github/workflows/deploy.yml`) at <https://visionn.github.io/crespi/>.

Because GitHub Actions runners do not have Bun installed, the CI pipeline uses Node.js and npm instead:

- `npm ci` installs dependencies from the committed `package-lock.json`
- `npm run build` produces the static bundle in `dist/`, which is uploaded and deployed to Pages

The Vite config sets `base: '/crespi/'` so all assets resolve correctly under the project subpath.

## Contents

* [Installation and Usage](#installation-and-usage)
* [Overview](#overview)
* [Support](#support)
* [Design](#design)
* [Technologies](#technologies)
  + [Development dependencies](#development-dependencies)
  + [Dependencies](#dependencies)
* [Development cycle](#development-cycle)
* [Our mission is to make the world part of the web](#our-mission-is-to-make-the-world-part-of-the-web)
* [Join the team](#join-the-team)

## Overview

<p align="center">
  <img src="src/assets/README.gif" alt="crespi preview" width="50%" />
</p>

This project was created to build a website that uses a third dimension for a more realistic feel.

When you open the site, you will see interactive 3D models representing the main monuments of the workers' village of Crespi d'Adda.

Hovering or tapping on a model brings up a card at the bottom of the screen showing the monument's name and a short description.

Clicking that card opens a dedicated page with 360-degree photos and historical information about the monument.

In the top-right corner, you will find a button where you can learn more about the project.

## Support

Development started in October 2018. Right from the beginning, our goal was to make a free application that could run on any device. For that, nothing beats the web.

Unlike traditional desktop software (such as PowerPoint for Windows), websites work directly in the browser on any device, without needing to install anything extra.

## Design

Building a modern application was one of our main goals.

Inspired by the rounded corners of modern mobile devices, the site features circular buttons and soft-edged cards, paired with a clean white background for a light visual experience.

We also paid close attention to an often overlooked detail on the web: typography.

We chose the sans-serif typeface Helvetica Neue. Iconic and widely used online, Helvetica brings clean, modern lines that stay easy to read in any context.

## Technologies

A major strength of the project lies in the technologies behind it, chosen to deliver a fast, modern experience.

Here is a quick look at how the pieces fit together.

### Development dependencies

- Git and GitHub: version control system
- Bun: package manager and JavaScript runtime
- Vite: fast development server and production bundler
- ESLint: validates code quality and formatting

### Dependencies

- React: UI library
- Three.js: 3D WebGL rendering engine

## Development cycle

Throughout the project, Git and GitHub stood out as essential tools for coordinating work and keeping track of changes.

### Git

Git allowed us to track every step of development across the team.

### Dependencies

#### React

The application is built with React, which lets us compose HTML-like UI using JavaScript. By running as a single-page application, React dynamically renders only the requested content instead of reloading whole pages, keeping the experience fast and responsive.

#### Three.js

Three.js is a WebGL-based library for rendering 3D graphics directly in the browser. It powers both the interactive 3D village scene and the 360-degree monument views.

## Our mission is to make the world part of the web

Working on this project gave us the chance to learn new technologies and adopt workflows beyond the classroom, from reading documentation online to collaborating with the developer community.

Still, learning programming tools was not our only goal.

Projects like this bring out teamwork, individual creativity, and an entrepreneurial spirit.

Reaching the final result required coordinating across different groups, including photographers, videographers, 3D modelers, and writers.

Choosing the right tools and learning how to apply them pushed us to work together and solve real problems along the way.

Everything was guided by the idea of inviting younger generations into a two-way experience that feels closer to exploring a real place than browsing a static webpage.

Making the world part of the web is the core idea behind this project.

We took on this challenge so anyone can explore a remarkable UNESCO World Heritage site right from the comfort of their sofa.

## Join the team

```bash
git clone https://github.com/visionn/crespi
cd crespi
bun install
bun run dev
```
