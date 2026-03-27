function updateContent() {
    const lang = localStorage.getItem('selectedLanguage') || 'en';
    
    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            // Handle different element types
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translations[lang][key];
            } else {
                el.textContent = translations[lang][key];
            }
        }
    });

    // Update language selector if it exists
    const langSelector = document.getElementById('language-selector');
    if (langSelector) {
        langSelector.value = lang;
    }

    // Update document lang attribute
    document.documentElement.lang = lang;
}

function setLanguage(lang) {
    localStorage.setItem('selectedLanguage', lang);
    updateContent();
}

// Initialize on DOMContentLoaded
document.addEventListener('DOMContentLoaded', updateContent);
