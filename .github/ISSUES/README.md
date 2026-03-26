# MVP Feature Issues - Tetris Web Game

This directory contains GitHub-style issues for each feature needed for the MVP of a web-based Tetris game.

## Issue List

### Core Features (MVP)

1. **[001-core-game-engine.md](./001-core-game-engine.md)** - Implement Core Game Engine with Mod-Friendly API
   - Priority: **MVP** 
   - Labels: `enhancement`, `mvp`
   - Description: Core Tetris logic, piece management, collision detection, line clearing

2. **[002-rendering-system.md](./002-rendering-system.md)** - Implement Canvas-Based Rendering System
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`
   - Description: HTML5 canvas renderer, game board visualization, animations

3. **[003-input-controller.md](./003-input-controller.md)** - Implement Input Controller with Keyboard & Touch Support
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`
   - Description: Keyboard controls, touch gestures, key rebinding

4. **[004-high-score-system.md](./004-high-score-system.md)** - Implement High Score Storage System
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`
   - Description: localStorage persistence, score tracking, leaderboard UI

5. **[005-game-ui-menus.md](./005-game-ui-menus.md)** - Implement Game UI and Menu System
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`
   - Description: Main menu, pause screen, game over, settings panel

6. **[006-typescript-build.md](./006-typescript-build.md)** - Configure TypeScript Build System
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`, `devops`
   - Description: TypeScript configuration, npm scripts, build pipeline

7. **[007-github-actions-deploy.md](./007-github-actions-deploy.md)** - Configure GitHub Actions for TypeScript Build & GH-Pages Deploy
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`, `devops`
   - Description: CI/CD workflow, automatic deployment to GitHub Pages

8. **[008-modding-api-docs.md](./008-modding-api-docs.md)** - Design Modding API and Developer Documentation
   - Priority: **MVP**
   - Labels: `enhancement`, `mvp`, `documentation`
   - Description: Extension points, plugin system, modder documentation

## Recommended Implementation Order

1. **Phase 1 - Foundation**: #006 (TypeScript Build)
2. **Phase 2 - Core Logic**: #001 (Game Engine)
3. **Phase 3 - Visual Layer**: #002 (Rendering)
4. **Phase 4 - Interaction**: #003 (Input)
5. **Phase 5 - User Interface**: #005 (UI/Menus)
6. **Phase 6 - Persistence**: #004 (High Scores)
7. **Phase 7 - DevOps**: #007 (GitHub Actions)
8. **Phase 8 - Extensibility**: #008 (Modding API)

## How to Use These Issues

1. Copy individual issue files to your repository's `.github/ISSUE_TEMPLATE/` directory, OR
2. Create issues manually in GitHub using the content from each file, OR
3. Import these files directly if you have issue import tools

Each issue includes:
- User story
- Detailed description
- Acceptance criteria (checklist)
- Technical requirements
- Priority level
- Additional context with code examples

## Project Structure Reference

```
tetris-game/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── index.ts
│   ├── game/
│   ├── renderer/
│   ├── input/
│   ├── scores/
│   └── types/
├── public/
│   └── index.html
├── dist/ (build output)
├── docs/
├── package.json
├── tsconfig.json
└── README.md
```
