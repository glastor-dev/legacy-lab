import fs from 'node:fs/promises';process';b** se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) y el versionado sigue
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

const IGNORE_DIRS = new Set([

  return new Promise((resolve, reject) => {

### Added

- Workflows de seguridad con Snyk para proyectos que usan `pnpm` (incluye un workflow reutilizable).

### Changed

- Gestión de paquetes migrada a `pnpm` (lockfile y CI alineados).

      err.exitCode = code;

### Added

- App web (Vite + React + TypeScript) para construir un portfolio interactivo (Builder + Preview).
- Estilos con Tailwind CSS (build con PostCSS) y modo oscuro.
- Función serverless para Gemini: `POST /api/gemini`.
- Automatización del repositorio: CI, CodeQL y Dependabot.

### Security

- Asistencia por IA (bio/skills/experience) implementada vía endpoint serverless: `/api/gemini`.
- La variable `GEMINI_API_KEY` se mantiene **del lado servidor** (Vercel Functions) para evitar exponer secretos en el frontend.

[Unreleased]: https://github.com/glastor-dev/legacy-lab/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/glastor-dev/legacy-lab/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/glastor-dev/legacy-lab/releases/tag/v1.0.0
  if (line.includes('name: Snyk')) return true;