// Call only after a demo survey is successfully completed.

function recordSurveyCompletion() {
    const user = JSON.parse(
        localStorage.getItem('pais_user') || 'null'
    );

    if (!user || localStorage.getItem('pais_activated') !== 'true') {
        return;
    }

    const key = 'pais_demo_completed_' +
        String(user.email || '').toLowerCase();

    const completed = new Set(
        JSON.parse(localStorage.getItem(key) || '[]')
    );

    completed.add(location.pathname.split('/').pop());

    localStorage.setItem(key, JSON.stringify([...completed]));
}
