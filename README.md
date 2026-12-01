# 📁 Project Management — Angular + Spring MVC on Jakarta Servlet

> A full-stack project-management app: manage **projects**, **categories**, **users** and **assignments** (who works on which project, and when), behind token authentication with **ADMIN / USER** roles. Angular 16 + Material on the front, a Spring 6 MVC REST API running on a plain Jakarta Servlet container (Jetty) with JPA/Hibernate and MySQL on the back.

🇫🇷 [Version française](#-version-française)

![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring](https://img.shields.io/badge/Spring%20MVC-6.1-6DB33F?logo=spring&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring%20Security-6.2-6DB33F?logo=springsecurity&logoColor=white)
![Hibernate](https://img.shields.io/badge/Hibernate-6.4-59666C?logo=hibernate&logoColor=white)
![Jetty](https://img.shields.io/badge/Jetty-EE10-FC390E?logo=eclipsejetty&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-16-DD0031?logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)

## ✨ Features

- **Authentication** — register / login, token issued by the back-end and attached to every request by an Angular HTTP interceptor; passwords hashed with **BCrypt**.
- **Role-based access** — `ADMIN` can create, edit and delete everything and manage users; `USER` has read access. Enforced twice: Spring Security rules on the API and route guards in Angular.
- **Projects** — name, description, category and status, in a sortable Material table with create / edit forms and delete confirmation.
- **Categories** — group projects by category.
- **Assignments** — link a user to a project with a start and end date.
- **Dashboard** — key counts and **Chart.js** charts.
- **Default admin** seeded at startup if the database has none.

## 🧠 Architecture

```mermaid
flowchart LR
    UI[Angular 16 + Material<br/>:4200] -- /api proxy --> API
    subgraph Jetty :8081
      API[Spring MVC REST controllers] --> SEC[Spring Security<br/>token filter · roles]
      API --> SVC[Services] --> REPO[Repositories / DAO<br/>JPA · Hibernate]
    end
    REPO --> DB[(MySQL<br/>db_gestion)]
```

The back-end started as a classic **servlet + JSP** application (the original servlets and JSP pages are still in `servlet/` and `webapp/`) and was then migrated to a **Spring MVC REST API** consumed by the Angular single-page app, without Spring Boot: Spring is wired by hand through `AppInitializer` and `SecurityWebAppInitializer` on top of the servlet container.

| Folder | Content |
|---|---|
| `backend/src/main/java/.../controller` | REST controllers: `/api/auth`, `/api/projects`, `/api/categories`, `/api/users`, `/api/affectations` |
| `backend/src/main/java/.../security` | Token service, authentication filter, `UserDetailsService` |
| `backend/src/main/java/.../service`, `repository`, `model` | Business layer, JPA repositories, entities |
| `backend/src/main/java/.../servlet`, `webapp/` | The first servlet + JSP version of the app |
| `frontend/src/app` | Angular modules: `auth`, `layout`, `pages`, guards and interceptor |

## 🔌 REST API

| Method | Endpoint | Role |
|---|---|---|
| `POST` | `/api/auth/login` | public |
| `GET` | `/api/projects`, `/api/categories`, `/api/affectations` (and `/{id}`) | ADMIN, USER |
| `POST` `PUT` `DELETE` | `/api/projects`, `/api/categories`, `/api/affectations` | ADMIN |
| all | `/api/users` | ADMIN |

## 🚀 Getting started

**Requirements:** JDK 21, Node.js 18+, a MySQL server on `localhost:3306` (user `root`, no password — e.g. XAMPP). The `db_gestion` database and its tables are created automatically.

**One command (Windows):**

```bat
run-all.bat
```

It starts Jetty on port 8081, checks that the login API answers, then starts Angular on port 4200.

**Manually:**

```bash
# back-end
cd backend
./mvnw clean jetty:run -DskipTests     # http://localhost:8081

# front-end (other terminal)
cd frontend
npm install
npm start                              # http://localhost:4200
```

Sign in with the seeded account **`admin@admin.com` / `admin`**, or create a user from the register page.

`check-stack.ps1` and `start-and-check.ps1` are smoke-test scripts that start the stack and call the main endpoints.

---

## 🇫🇷 Version française

Application full-stack de **gestion de projets** : projets, catégories, utilisateurs et **affectations** (quel utilisateur travaille sur quel projet, entre quelles dates), avec authentification par jeton et rôles **ADMIN / USER**.

- **Front-end** : Angular 16 + Angular Material, graphiques Chart.js, intercepteur HTTP et guards par rôle.
- **Back-end** : API REST **Spring MVC 6** sur un conteneur **Jakarta Servlet (Jetty)**, Spring Security (BCrypt, filtre de jeton), JPA/Hibernate, MySQL.
- **Évolution** : le projet a commencé en servlets + JSP (toujours présents dans `servlet/` et `webapp/`), puis a été migré vers une API REST consommée par Angular, sans Spring Boot.

**Lancer :** démarrer MySQL (XAMPP), puis `run-all.bat` — ou `./mvnw jetty:run` dans `backend` et `npm start` dans `frontend`. Compte par défaut : `admin@admin.com` / `admin`.
