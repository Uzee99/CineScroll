# 003 - Local movie data instead of external APIs

## Decision

Movie metadata, descriptions, community demo reviews and audience demo scores
are stored locally in JavaScript modules.

## Reason

The project does not use external APIs or API keys. Local data keeps the
portfolio demo predictable and avoids third-party runtime dependencies.

## Consequences

The movie library is maintained manually. The project does not provide live
theatrical data or real cross-user reviews. Asset source and license metadata
must be maintained manually in the movie data.
