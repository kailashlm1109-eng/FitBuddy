# FitBuddy

FitBuddy is a responsive, browser-based fitness demo built with HTML, CSS, Bootstrap, and vanilla JavaScript. It includes account screens, workout planning, timed workout sessions, daily challenges, progress charts, tutorials, and local browser storage.

## Features

- **Profile registration:** Save a basic fitness profile in browser local storage.
- **Login and password recovery:** Client-side demo forms with validation and confirmation dialogs.
- **Workout planner:** Create a named plan, add exercises, set lap counts and durations, and remove exercises.
- **Workout timer:** Start, pause, advance, or stop saved workout sessions.
- **Daily challenges:** Complete a date-based challenge and receive a random Bronze, Silver, or Gold medal.
- **Activity dashboard:** View sample weekly step and calorie totals plus recorded exercise minutes and categories.
- **Exercise tutorials:** Browse practical movement and safety guidance.
- **Browser reminders:** Display an in-page tip or request notification permission for a reminder.
- **Responsive navigation:** Bottom navigation on small screens and desktop-friendly layouts.

## Pages

| Page | Description |
| --- | --- |
| `index.html` | Home dashboard, daily reminder, challenge summary, and shortcuts |
| `login.html` | Login form demo |
| `register.html` | Profile registration form |
| `forgot-password.html` | Password reset request demo |
| `workouts.html` | Workout planner and 7-day activity statistics |
| `workout-session.html` | Timed workout session |
| `challenges.html` | Daily challenge and medal |
| `tutorials.html` | Fitness tutorial cards |

## Run locally

No build step or backend is required.

1. Open `index.html` directly in a modern browser, or
2. Serve the folder with a local static server:

```powershell
cd "D:\Python\FIT APP"
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Demo behavior

This is a front-end prototype:

- Login does not authenticate against a server.
- Registration saves profile data only in browser local storage.
- Password recovery validates the email format but does not send email.
- Step and calorie numbers are sample data.
- Exercise activity is stored locally and is not synchronized across devices.
- Browser notification permission is optional and depends on browser support.

Clearing site data for this app removes saved profiles, plans, challenge state, and activity history.

## Browser storage

The app uses these keys:

| Storage | Key | Purpose |
| --- | --- | --- |
| `localStorage` | `fitbuddy.profile` | Registered profile |
| `localStorage` | `fitbuddy.workoutPlan` | Workout plan |
| `localStorage` | `fitbuddy.activity` | Recorded exercise activity |
| `localStorage` | `fitbuddy.dailyChallenge` | Daily challenge progress and medal |
| `sessionStorage` | `fitbuddy.stats` | Randomized 7-day sample totals |

## Project files

- `*.html` — Page structure and Bootstrap markup
- `styles.css` — Theme, layout, components, responsiveness, and reduced-motion styles
- `app.js` — Forms, dialogs, timers, planners, charts, challenges, reminders, and storage

## Technologies

- HTML5
- CSS3
- Bootstrap 5.3.3
- Vanilla JavaScript
- Web Storage API
- Browser Notifications API

## Safety

Choose comfortable exercise durations and stop if you feel pain, dizziness, or severe discomfort. The bundled activities are general demos and are not a substitute for professional medical or fitness advice.
