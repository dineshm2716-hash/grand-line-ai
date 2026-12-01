# Phase 1: Architecture

**Starting point:** no existing project was found, so GRAND LINE AI was built from scratch.
If you later merge this into an existing codebase, the layers below are where to plug in.

## Overview

```
Browser (React + Vite, Vercel)
   |  HTTPS + JWT (Authorization: Bearer)
   v
Spring Boot API (Render)  --->  MongoDB Atlas
   |
   v
Google Gemini API  (key lives only here)
```

## Backend (`backend/src/main/java/com/grandline`)

| Layer        | Files                                                                 |
| ------------ | --------------------------------------------------------------------- |
| config       | `SecurityConfig` (stateless JWT, CORS, BCrypt 12)                      |
| security     | `JwtService`, `JwtAuthFilter` (puts the **user id** in the security context) |
| model        | `User`, `Conversation`, `Message`, `TaskItem`, `StudyPlan`             |
| repository   | one Spring Data Mongo repository per model                            |
| dto          | `Dtos` (records with Bean Validation)                                 |
| service      | `UserService`, `ConversationService`, `AiToolsService`, `GeminiService`, `TaskService`, `StudyPlanService`, `DashboardService` |
| controller   | Auth, User, Ai, Conversation, Task, StudyPlan, Dashboard              |
| exception    | `ApiException`, `GlobalExceptionHandler` (consistent JSON errors)     |

**Identity rule:** controllers read the user id from `Authentication.getName()`. No endpoint accepts a user id
from the client, and every repository lookup is `findByIdAndUserId`, so one user can never read another's data.

## API

| Group         | Endpoints                                                                              |
| ------------- | -------------------------------------------------------------------------------------- |
| Auth (public) | `POST /api/auth/register`, `/login`, `/forgot-password`, `/reset-password`              |
| User          | `GET/PUT /api/users/me`, `PUT /api/users/me/password`                                   |
| AI            | `POST /api/ai/chat`, `/email`, `/summarize`, `/study-plan`, `/code-helper`              |
| Conversations | `GET/POST /api/conversations`, `GET/PUT/DELETE /api/conversations/{id}`                 |
| Tasks         | `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/{id}`                                     |
| Study plans   | `GET/POST /api/study-plans`, `PUT/DELETE /api/study-plans/{id}`                         |
| Dashboard     | `GET /api/dashboard`, `GET /api/health` (public)                                        |

## MongoDB collections

`users`, `conversations`, `messages`, `tasks`, `study_plans` (one document per study session).

## Frontend (`frontend/src`)

`components/` reusable UI, `pages/` one file per route, `layouts/` app shell + auth shell,
`context/` auth, theme, toast, `hooks/useFetch`, `services/` axios instance + endpoint modules,
`utils/` formatting and clipboard helpers.

Auth flow: token in `localStorage` -> axios request interceptor adds it -> a 401 anywhere clears the session
and sends the user to login. Protected routes wrap the whole app shell.
