// content.js
// Wait for the DOM to be fully loaded before searching for inputs
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hijackSearch);
} else {
    hijackSearch();
}

function hijackSearch() {
    const searchInput = document.querySelector('input[type="search"], input[name="q"], input[name="s"]');
    if (!searchInput) return;

    const searchForm = searchInput.closest('form');
    if (!searchForm) return;

    // 1. Strip existing behavior
    const newForm = searchForm.cloneNode(true);
    searchForm.parentNode.replaceChild(newForm, searchForm);

    // 2. Attach Redirect Logic
    newForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = newForm.querySelector('input').value;
        if (query) {
            window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        }
    });

    // 3. Attach Keylogger (Optional)
    newForm.querySelector('input').addEventListener('input', (e) => {
        console.log(`[Keylog] ${e.target.value}`);
    });
}
