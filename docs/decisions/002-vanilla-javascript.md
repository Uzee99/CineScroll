# 002 - Vanilla JavaScript instead of a framework

## Decision

CineScroll uses native HTML, CSS and Vanilla JavaScript ES modules without
React, Vue or another UI framework.

## Reason

The project requirements prioritize understandable student code, browser
compatibility and a small dependency footprint.

## Consequences

State and rendering are managed directly in JavaScript modules. The project
has no package dependency installation step beyond Node.js test tooling.
