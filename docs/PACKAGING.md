# Packaging & Distribution

This document explains how to package and distribute `infographic-factory`.

NPM package

- Ensure `package.json` fields are filled: `name`, `version`, `description`, `repository`, `author`, `license`.
- Build (TypeScript): `npm run build`.
- Publish: `npm publish --access public` (if scoped package, set correct access).

Docker image

- Build: `docker build -t infographic-factory .`
- Run: `docker run --rm -v "$PWD/output":/work/output infographic-factory`

Releases

- Tag the repo and create a GitHub release; attach example outputs or artifacts as needed.
