
const { readFileSync } = require('node:fs');

// Remove ANSI escape sequences from error messages
function cleanErrorMessage(message: string): string {
    return message.replace(/\x1B\[[0-?]*[ -/]*[@-~]/g, '');
}

// Read the Playwright JSON report
const report = JSON.parse(
    readFileSync('results.json', 'utf-8')
);

// Extract execution statistics
const summary = {
    totalTests:
        report.stats.expected +
        report.stats.unexpected +
        report.stats.skipped +
        report.stats.flaky,

    expected: report.stats.expected,
    unexpected: report.stats.unexpected,
    skipped: report.stats.skipped,
    flaky: report.stats.flaky,
    durationMs: report.stats.duration
};

// Extract individual test results
const testResults = [];

for (const suite of report.suites) {
    for (const spec of suite.specs) {
        for (const test of spec.tests) {
            for (const result of test.results) {
                testResults.push({
                    title: spec.title,
                    file: spec.file,
                    browser: test.projectName,
                    status: result.status,
                    durationMs: result.duration,
                    retry: result.retry,
                    errors: result.errors.map(error => ({
                        ...error,
                        message: cleanErrorMessage(error.message ?? '')
                    }))
                });
            }
        }
    }
}

// Filter unsuccessful execution attempts
const failures = testResults.filter(
    test => test.status === 'failed' ||
            test.status === 'timedOut' ||
            test.status === 'interrupted'
);

// Generate structured output
console.log(JSON.stringify({
    summary,
    testResults,
    failures
}, null, 2));
