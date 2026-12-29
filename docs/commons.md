# Moonlit Commons

Apply database/migrations/012_commons.sql after 011 using the project's migration runner before starting the new server. Both tables use InnoDB. Existing balances and room settlement timestamps are preserved. Restart the backend after building shared. Set CLIENT_ORIGIN to the browser origin. The client uses the existing Socket.IO URL and session cookie.

Visit /world/commons from World or the navigation menu. The latest connection controls the account. World messages reach all connected players, nearby messages use Euclidean distance up to five tiles. Names are public. Chat is ephemeral and not stored in MySQL. The client keeps up to 60 messages while mounted.

Each exchange debits exactly 5 Stardust, 2 Moonlight or 1 Warmth for 1 Luna. No cash value or reverse exchange. Prices and allowed slots live in shared/src/commons.ts. Mutations lock the room then character, require the current character revision, and commit together. Position checkpoints run every ten seconds and on disconnect. Unexpected process termination can lose the last few steps. Presence assumes one Socket.IO process.

Run the integration test only on a separate afterhours_test database with migrations through 012 applied. From server in PowerShell:

    $env:DB_NAME = "afterhours_test"
    $env:RUN_COMMONS = "1"
    npx vitest run tests/commons.integration.test.ts

The test creates temporary accounts, connects real sockets and deletes the test accounts in its cleanup.
