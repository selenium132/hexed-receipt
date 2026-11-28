# Hexed Receipt: tech steering
- Static HTML only. No framework, no build step, no runtime dependency.
- Logic lives in small pure JS files (CommonJS-compatible and usable from a script tag), tested with `node --test`.
- Tests: Node built-in test runner only. Property tests are plain loops with a seeded generator.
- No absolute paths, personal names or emails in any file.
