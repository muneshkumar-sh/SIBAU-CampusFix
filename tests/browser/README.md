With Node.js, npm and Google Chrome installed, run these commands from this folder:

```sh
npm ci
npm test
```

Playwright starts a local server on port 4175 and opens a fresh headless Chrome context for each test. Test accounts and issues are seeded in browser storage. Run the separate JavaScript unit tests from the repository root with `node --test tests/*.test.cjs`.
