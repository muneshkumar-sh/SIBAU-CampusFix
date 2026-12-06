const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readProjectFile } = require('./app.cjs');

function memoryStorage() {
    const entries = new Map();
    return {
        getItem: key => entries.get(key) ?? null,
        setItem: (key, value) => entries.set(key, String(value)),
        removeItem: key => entries.delete(key)
    };
}

function openLogin(localStorage = memoryStorage()) {
    const fields = {
        username: { value: '  Yougesh  ' },
        password: { value: 'yougesh123' },
        remember: { checked: false },
        'login-error': { style: {} }
    };
    const role = { value: 'student' };
    let onSubmit;
    fields['login-form'] = {
        addEventListener(event, handler) {
            if (event === 'submit') onSubmit = handler;
        }
    };
    const location = { href: 'login.html' };
    const app = vm.createContext({
        localStorage, sessionStorage: memoryStorage(), window: { location },
        document: {
            getElementById: id => fields[id] ?? null,
            querySelector: selector => selector === 'input[name="role"]:checked' ? role : null
        }
    });
    vm.runInContext(readProjectFile('js/auth.js'), app, { filename: 'js/auth.js' });
    return { app, fields, role, location, submit: () => onSubmit({ preventDefault() {} }) };
}

test('student form trims and normalizes the username and opens a tab-only session', () => {
    const page = openLogin();
    page.submit();
    assert.equal(page.location.href, 'student-dashboard.html');
    assert.equal(page.app.getLoggedInUser().username, 'yougesh');
    assert.equal(openLogin(page.app.localStorage).app.getLoggedInUser(), null);
});

test('remembered admin login survives a new tab and logout ends the saved session', () => {
    const page = openLogin();
    page.fields.username.value = 'admin';
    page.fields.password.value = 'admin123';
    page.fields.remember.checked = true;
    page.role.value = 'admin';
    page.submit();
    const reopened = openLogin(page.app.localStorage);
    assert.equal(reopened.location.href, 'admin-dashboard.html');
    assert.equal(reopened.app.getLoggedInUser().role, 'admin');
    reopened.app.logout();
    assert.equal(reopened.location.href, 'login.html');
    assert.equal(page.app.getLoggedInUser(), null);
});

for (const [label, field, value, error] of [
    ['incorrect password', 'password', 'mistyped', /wrong username or password/i],
    ['incorrect role selection', 'role', 'admin', /choose the correct role/i]
]) {
    test('login displays a form error for ' + label, () => {
        const page = openLogin();
        const input = field === 'role' ? page.role : page.fields[field];
        input.value = value;
        page.submit();
        assert.equal(page.location.href, 'login.html');
        assert.equal(page.app.getLoggedInUser(), null);
        assert.match(page.fields['login-error'].textContent, error);
        assert.equal(page.fields['login-error'].style.display, 'block');
    });
}

test('a full browser storage shows a recoverable login error', () => {
    const page = openLogin();
    page.app.sessionStorage.setItem = () => { throw new Error('Storage quota reached'); };
    page.submit();
    assert.equal(page.app.getLoggedInUser(), null);
    assert.equal(page.location.href, 'login.html');
    assert.match(page.fields['login-error'].textContent, /could not save/i);
    page.fields.remember.checked = true;
    page.submit();
    assert.equal(page.location.href, 'student-dashboard.html');
});

test('a signed-out visitor opening a student page is redirected to login', () => {
    const page = openLogin();
    page.location.href = 'my-issues.html';
    assert.equal(page.app.requireLogin('student'), null);
    assert.equal(page.location.href, 'login.html');
});

test('a signed-in student opening the admin page returns to the student dashboard', () => {
    const page = openLogin();
    page.submit();
    page.location.href = 'admin-dashboard.html';
    assert.equal(page.app.requireLogin('admin'), null);
    assert.equal(page.location.href, 'student-dashboard.html');
});
