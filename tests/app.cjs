const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function readProjectFile(name) {
    return readFileSync(path.join(__dirname, '..', name), 'utf8');
}

function openTab({ saved = new Map(), fetch } = {}) {
    const context = vm.createContext({
        localStorage: {
            getItem: key => saved.get(key) ?? null,
            setItem: (key, value) => saved.set(key, String(value))
        },
        fetch
    });
    for (const name of ['sample-data', 'storage', 'filters']) {
        const filename = 'js/' + name + '.js';
        vm.runInContext(readProjectFile(filename), context, { filename });
    }
    return context;
}

module.exports = { openTab, readProjectFile };