# LMOptimizer
Isolate specific variables from golf shot launch moniter data and the anyalyze the effect



## Overview

LMoptimizer is a data-driven golf performance optimization platform designed to help golfers maximize their shot quality by analyzing launch monitor data. The application isolates and examines specific variables from golf shot measurements to identify patterns and correlations that directly impact ball flight and overall performance.

### Purpose

Modern launch monitors capture dozens of data points for every golf shot - from club speed and ball speed to launch angle, spin rate, and attack angle. While this wealth of data is valuable, it can be overwhelming for golfers trying to understand what actually matters for their game. LMoptimizer cuts through the noise by:

- **Analyzing Key Variables**: Identifying which launch monitor metrics have the most significant impact on shot outcomes
- **Personalizing Insights**: Understanding how different variables affect performance based on your current skill level and swing characteristics
- **Optimizing Performance**: Providing actionable recommendations to maximize distance, accuracy, and consistency within the constraints of your current ability

### The Problem It Solves

Golfers often collect extensive launch monitor data but struggle to:
- Understand which variables to focus on improving
- Recognize how changes in one metric affect overall shot quality
- Set realistic, data-driven goals based on their current swing capabilities
- Track progress over time in a meaningful way

### The Solution

LMoptimizer processes your launch monitor data to:
1. **Identify Optimization Opportunities**: Determine which swing variables offer the greatest potential for improvement
2. **Correlate Cause and Effect**: Show relationships between input variables (club speed, attack angle, etc.) and output results (carry distance, dispersion, etc.)
3. **Provide Actionable Insights**: Generate personalized recommendations that align with your current abilities rather than tour-level benchmarks
4. **Track Progress**: Monitor how changes in your swing variables translate to better shot outcomes over time

The end goal is simple: help you hit better golf shots by understanding and optimizing the variables that matter most for your game.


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


