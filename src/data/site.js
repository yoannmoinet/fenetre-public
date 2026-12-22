// One place for links and facts shared by every page.
export const SITE = {
    name: 'Fenêtre',
    url: 'https://getfenet.re',
    tagline: 'Party in the front, business in the back.',
    description: 'Fenêtre floats a video, a web page or a document in a window that stays above everything else on your Mac.',
    // Only ever rendered through components/Email.astro, which keeps it out of the HTML.
    email: 'hello@getfenet.re',
    proUrl: 'https://apps.apple.com/app/fen%C3%AAtre/id1286743037',
    liteUrl: 'https://apps.apple.com/app/fen%C3%AAtre-lite/id1288451627',
    author: 'Yoann Moinet',
    minMacOS: 'macOS 13 Ventura'
};

export const NAV = [
    { href: '/#demo', label: 'Try it' },
    { href: '/#features', label: 'Features' },
    { href: '/compare/', label: 'Lite vs Pro' },
    { href: '/changelog/', label: 'Changelog' }
];

// Lite and Pro, row by row. `lite` and `pro` are true, false, or a short string.
export const COMPARE = [
    {
        group: 'Watch and read',
        rows: [
            { label: 'Videos from YouTube, Vimeo, Twitch, Dailymotion and more', lite: true, pro: true },
            { label: 'Any web page', lite: true, pro: true },
            { label: 'Local videos, images, Markdown, code and text', lite: true, pro: true },
            { label: 'Markdown preview and source', lite: true, pro: true },
            { label: 'Windows open at once', lite: 'One', pro: 'As many as you like' }
        ]
    },
    {
        group: 'Open things',
        rows: [
            { label: 'Drop a link or a file on the menu bar icon', lite: true, pro: true },
            { label: 'Right-click > Services > Open in Fenêtre', lite: true, pro: true },
            { label: 'Copy a link, press a shortcut to open it', lite: false, pro: true },
            { label: 'Favorites and recent items', lite: false, pro: true }
        ]
    },
    {
        group: 'Window',
        rows: [
            { label: 'Always on top, drag and resize', lite: true, pro: true },
            { label: 'Close, hide and mute from the pill', lite: true, pro: true },
            { label: 'Customize the pill', lite: false, pro: true },
            { label: 'Opacity, and opacity on hover', lite: false, pro: true },
            { label: 'Click-through and see-through', lite: false, pro: true },
            { label: 'Back, forward and refresh', lite: false, pro: true },
            { label: 'Mobile or desktop version of a page', lite: false, pro: true },
            { label: 'Snap to a 3×3 grid and move with the keyboard', lite: false, pro: true },
            { label: 'Default window behavior', lite: false, pro: true }
        ]
    },
    {
        group: 'App',
        rows: [
            { label: 'Global and window keyboard shortcuts', lite: false, pro: true },
            { label: 'Light and dark themes, English and French', lite: true, pro: true },
            { label: 'Privacy controls', lite: true, pro: true },
            { label: 'Price', lite: 'Free', pro: 'One-time purchase' }
        ]
    }
];
