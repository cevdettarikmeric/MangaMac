
(function() {
    const defaultSettings = {
        logoText: 'KKEV',
        accentColor: '#bb86fc',
        backgroundColor: '#121212',
        fontFamily: "'Inter', sans-serif"
    };

    function getGoogleFontName(fontFamily) {
        return fontFamily.split(',')[0].replace(/'/g, '').replace(' ', '+');
    }

    function applySettings() {
        const settings = JSON.parse(localStorage.getItem('siteSettings')) || defaultSettings;

        const root = document.documentElement;

        root.style.setProperty('--accent-color', settings.accentColor);
        root.style.setProperty('--bg-color', settings.backgroundColor);

        if (settings.fontFamily !== defaultSettings.fontFamily) {
            const fontName = getGoogleFontName(settings.fontFamily);
            const fontLink = document.createElement('link');
            fontLink.href = `https://fonts.googleapis.com/css2?family=${fontName}:wght@300;400;500;700&display=swap`;
            fontLink.rel = 'stylesheet';
            document.head.appendChild(fontLink);
        }
        root.style.setProperty('--font-family', settings.fontFamily);

        document.addEventListener('DOMContentLoaded', () => {
            const logoElement = document.querySelector('.logo');
            if (logoElement) {
                logoElement.textContent = settings.logoText;
            }
        });
    }

    applySettings();
})();