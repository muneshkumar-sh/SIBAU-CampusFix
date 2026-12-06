const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: '.',
    testMatch: '**/*.spec.cjs',
    use: { baseURL: 'http://127.0.0.1:4175', channel: 'chrome' },
    webServer: {
        command: 'node serve.cjs',
        url: 'http://127.0.0.1:4175/login.html'
    }
});
