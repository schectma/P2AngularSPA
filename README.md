# Project Name

## Purpose

This application allows users to browse, search, and view information retrieved
from an external REST API. The application provides a responsive Angular-based
user interface, supports authentication, and allows users to discover and
explore data through search and filtering functionality.

---

## Technologies

---

## Architecture

The application follows a feature-based Angular architecture.

### Frontend

- Angular
- TypeScript
- HTML5
- CSS3

### Angular Features

- Standalone Components
- Angular Router
- HttpClient
- Dependency Injection
- Reactive Forms
- Signals
- RxJS

---

## API

open-meteo

---

## Setup Instructions

---

## Features

- Simulated login: sign in with the demo account `demo` / `password`. The
  session lasts until the browser tab closes. Dashboard and Forecast require
  login and redirect to the login page when logged out.
- Saved cities: while logged in, save cities from search results and remove
  them from the Dashboard. Each user's list is kept in `localStorage`.

---

## Known Limitations

- Authentication is simulated in the browser with no backend. The demo
  credentials ship in the app bundle, so it is not real security.