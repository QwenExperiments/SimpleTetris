---
name: GitHub Pages Deployment
about: Set up GitHub Actions CI/CD for automatic deployment
title: '[MVP] Configure GitHub Actions for TypeScript Build & GH-Pages Deploy'
labels: enhancement, mvp, devops
assignees: ''
---

## User Story
As a developer, I want automatic builds and deployments to GitHub Pages so that every code change is compiled and deployed without manual intervention.

## Description
Create a GitHub Actions workflow that triggers on pushes to the main branch, compiles TypeScript to JavaScript, and deploys the built files to the gh-pages branch for hosting on GitHub Pages.

## Acceptance Criteria
- [ ] Create .github/workflows directory structure
- [ ] Create deploy.yml workflow file
- [ ] Configure workflow to trigger on push to main/master branch
- [ ] Set up Node.js environment in workflow
- [ ] Install dependencies (npm ci)
- [ ] Run TypeScript compilation (npm run build)
- [ ] Deploy /dist folder to gh-pages branch
- [ ] Use official actions/deploy-pages or peaceiris/actions-gh-pages
- [ ] Add workflow status badge to README
- [ ] Test workflow with a commit
- [ ] Verify GitHub Pages serves the compiled site
- [ ] Configure custom domain support (optional, via CNAME file)
- [ ] Add workflow for pull request preview builds (optional)

## Technical Requirements
- GitHub Actions workflow syntax (YAML)
- Node.js 18+ runner
- Use actions/checkout@v4
- Use actions/setup-node@v4
- Use peaceiris/actions-gh-pages@v4 OR actions/deploy-pages@v4
- Preserve git history in gh-pages branch
- Only deploy on successful build
- Skip deployment if no changes to source files (optimization)
- Add environment variables for configuration
- Secure workflow (no unnecessary permissions)

## Priority
**MVP** - Required for automated deployment

## Additional Context
Example workflow (.github/workflows/deploy.yml):
```yaml
name: Build and Deploy to GitHub Pages

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build TypeScript
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

Alternative using peaceiris/actions-gh-pages:
```yaml
- name: Deploy to GitHub Pages
  uses: peaceiris/actions-gh-pages@v4
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
    publish_dir: ./dist
    publish_branch: gh-pages
```

GitHub Pages Configuration:
1. Go to Repository Settings > Pages
2. Source: Deploy from a branch
3. Branch: gh-pages / root
4. Save

README badge:
```markdown
![Deploy Status](https://github.com/USERNAME/REPO/actions/workflows/deploy.yml/badge.svg)
```
