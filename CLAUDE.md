# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

DYELry is a React Native workout tracking app built with Expo. It allows users to log workout sessions with exercises and sets, create workout
templates, track exercise data with muscle loading distributions, and view statistics.

## Commands

```bash
# Install dependencies
bun install

# Start development server (Android)
bun start:android   # or: npx expo start --go -a

# Start development server (iOS)
bun start:ios       # or: npx expo start --go -i

# Lint
bun lint            # eslint src

# Fix
bun fix            # eslint src --fix

# Type Check
bun type-check            # tsc --noEmit

# Build Android preview
bun build:android   # EAS build with preview profile

# Build Android production
bun build:prod:android
```

After the dev server loads, press `r` in the console to rebuild for better results.

## Architecture

### File Structure

- `src/app/` - Expo Router file-based routing with tab navigation
- `src/components/` - Reusable UI components
- `src/store/` - Zustand state management
- `src/global/` - Shared constants, types, hooks, styles, and i18n

### Routing

Uses Expo Router with file-based routing. Main tabs defined in `src/app/(tabs)/_layout.tsx`:

- **session** - Workout session list and CRUD
- **template** - Workout template management
- **exercise-data** - Exercise configuration with muscle loading distributions
- **stats** - Statistics view
- **impex** - Import/export functionality

Routes use dynamic segments like `[sessionID]`, `[exerciseID]`, `[setID]` for nested navigation.

### State Management

Zustand stores in `src/store/persistent-store/`:

- `users-store` - Multi-user support
- `sessions-store` - Workout sessions with exercises and sets
- `templates-store` - Workout templates (same structure as sessions)
- `exercise-data-store` - Exercise metadata (muscle loading distributions, unilateral flag)

All persistent stores use a custom `fileSystemStorage` adapter (`file-system.ts`) that stores JSON in the device cache directory via
`expo-file-system`. Uses immer for immutable state updates.

### Data Model

```
Session/Template
  └── Exercise[]
        └── Set[] (with weight, reps, start/end times, feels rating)

ExerciseData
  └── loadingDistribution: Record<Muscles, number>
  └── unilateral?: boolean
  └── bodyWeightRate?: number
```

### i18n

Uses react-i18next with translations in `src/global/i18n/` (en-US.json, ru-RU.json). Language persisted via AsyncStorage. Enum display values use
translation keys (e.g., `enums.feels.hard`).

### User System

App requires user selection before showing main tabs. User state stored separately. Each user's data is namespaced in file storage by username suffix.
