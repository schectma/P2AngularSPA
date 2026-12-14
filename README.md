# CityWeather

## Purpose

This single page application (SPA) allows users to browse, search, and view weather information retrieved
from an external REST API. The SPA provides a responsive Angular-based
user interface, supports authentication, and allows users to discover and
explore weather conditions at nearly any/all locations through search and filtering functionality.
Created to demonstrate competency in TypeScript, Angular, and frontend development thereof.

---

## Technologies

- TypeScript
- Angular
  - Standalone Components
  - Angular Router
  - HttpClient
  - Dependency Injection
  - Reactive Forms
  - Signals
- RxJS
- HTML5
- CSS3

---

## Architecture
Components embody reusable UI elements. Through these are invoked services, which use API logic to make requests and relay their results. Navigation across views is structured and managed with routes. State across those views is stored client-side (and coordinated through signals and observables).
Features and core functionality are modular and interact via imports/exports of models and services.
```mermaid
flowchart LR
    Browser["Browser"]

    subgraph SPA["Angular SPA"]
        App["App Shell & Router"]
        Guard["Auth Guard"]

        subgraph Features["Features"]
            Pages["Login · Home · Search · Details · 404"]
        end

        Shared["Shared UI Components"]
        Services["Core & Feature Services"]
        HTTP["HTTP Services"]
    end

    Storage[("Browser Storage")]
    API["Open-Meteo APIs"]

    Browser --> App
    App --> Guard
    App --> Pages
    Guard --> Services
    Pages --> Shared
    Pages --> Services
    Services --> Storage
    Services --> HTTP
    HTTP --> API
```

---

## API

[open-meteo](https://open-meteo.com/)

FOSS weather API that aggregates and makes accessible data from weather stations around the world.

---

## Setup Instructions

- Install node.js
- Install Angular on your working disk
- Clone this repo to a chosen directory on said working disk
- Navigate to project/repo root
- Run `npm install`
- Run `ng serve` and navigate to the specified/displayed URL

---

## Features

- Simulated login: sign in with the demo account `demo` / `password`. The
  session lasts until the browser tab closes. Dashboard and Forecast require
  login and redirect to the login page when logged out.
- Search & filter locations: type any city name and choose from global results. Filter by country and sort by relevance, name, or population. 
- Saved cities: while logged in, save cities from search results and remove
  them from the Dashboard. Each user's list is kept in `localStorage`.
- View forecast: see detailed weather conditions (current and future) for saved locations.

---

## Known Limitations

- Authentication is simulated in the browser with no backend. The demo
  credentials ship in the app bundle, so there's no real security (not in scope).