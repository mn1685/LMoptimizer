# LMOptimizer
Isolate specific variables from golf shot launch moniter data and the anyalyze the effect



## Overview


## Key Features


## Project Architecture

- **Root Files:**

    - Configuration & deployment scripts: .prettierrc, copy.cmd, deploy.cmd
    - Docker configurations: Dockerfile, docker-compose.yml
    - Core application files: index.html, landing.html, package.json, vite.config.js, rest.http,
      playground-1.mongodb.js

- **Client (src/):**

    - Main application and layout components: App.jsx, Navbar.jsx, Landing.jsx, main.jsx
    - User management and feedback: Login.jsx, SignUp.jsx, Forgot.jsx, Reset.jsx, Profile.jsx,
      Feedback.jsx
    - Admin interface: Admin.jsx
    - Informational pages: Privacy.jsx, Terms.jsx

- **Server (server/):**

    - Authentication & administration: admin.js, middleware/auth.js, user.js
    - AI and search integrations: claude.js, deepseek.js, gemini.js, openai.js, search.js
    - Media and image processing: imageService.js
    - Application entry point and schemata: index.js
    - Data Models: models/Feedback.js, models/User.js
    - Server-specific package management: package.json

- **Public (public/):**

    - Static resources: ads.txt, landing.html, robots.txt

- **Documentation (docs/):**
    - Comprehensive guides and policies: app_description.txt, privacy_policy.html,
      release_notes.txt, short_description.txt
    - Branding and marketing assets: landing_page_copy.html, social_media_content.json,
      keywords.txt, subtitle.txt, title.txt

This organized structure fosters clear separation of concerns, simplifies debugging, adheres to best
security practices, and supports independent scaling of client, server, and documentation
components.


