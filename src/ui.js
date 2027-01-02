import {
    faPlay,
    faRotateRight,
    faTrophy,
    faBookOpen,
    faChartColumn,
    faGear
} from '@fortawesome/free-solid-svg-icons';

const UITheme = {
    colors: {
        background: 0x101820,
        panel: 0x202C3A,
        panelLight: 0x2D3C4D,
        panelDark: 0x17212D,

        primary: 0x397EAD,
        primaryHover: 0x4B9BD0,

        border: 0x536477,
        borderLight: 0x8193A5,

        text: 0xE5EAF0,
        textMuted: 0xA7B3C0,

        success: 0x50A879,
        warning: 0xD7A13B,
        danger: 0xC94B4B
    },

    fonts: {
        heading: 'Arial',
        body: 'Arial'
    },

    radius: 5,
    borderWidth: 1
};

const UIDraw = {

    panel(parent, x, y, w, h, options = {}) {
        const g = new PIXI.Graphics();

        const fill = options.fill ?? UITheme.colors.panel;
        const border = options.border ?? UITheme.colors.border;
        const radius = options.radius ?? UITheme.radius;

        // Outer shadow
        if (options.shadow !== false) {
            g.beginFill(0x000000, 0.25);
            g.drawRoundedRect(x + 2, y + 3, w, h, radius);
            g.endFill();
        }

        // Main panel
        g.beginFill(fill);
        g.lineStyle(1, border, 1);
        g.drawRoundedRect(x, y, w, h, radius);
        g.endFill();

        // Subtle top highlight
        g.lineStyle(1, 0xFFFFFF, 0.08);
        g.moveTo(x + radius, y + 1);
        g.lineTo(x + w - radius, y + 1);

        parent.addChild(g);
        return g;
    },

    separator(parent, x, y, w) {
        const g = new PIXI.Graphics();

        g.lineStyle(1, UITheme.colors.border, 0.7);
        g.moveTo(x, y);
        g.lineTo(x + w, y);

        parent.addChild(g);
        return g;
    },

    background(parent, w, h) {
        const g = new PIXI.Graphics();

        g.beginFill(UITheme.colors.background);
        g.drawRect(0, 0, w, h);
        g.endFill();

        parent.addChild(g);
        return g;
    }
};

const UIIcon = {
    cache: {},

    create(iconDefinition, size = 20, color = '#FFFFFF') {
        const [width, height, , , path] = iconDefinition.icon;

        const paths = Array.isArray(path) ? path : [path];

        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 viewBox="0 0 ${width} ${height}"
                 width="${width}" height="${height}">
                ${paths.map(p => `
                    <path fill="${color}" d="${p}"/>
                `).join('')}
            </svg>
        `;

        const key = svg;

        if (!this.cache[key]) {
            const texture = PIXI.Texture.from(
                'data:image/svg+xml;charset=utf-8,' +
                encodeURIComponent(svg)
            );

            this.cache[key] = texture;
        }

        const sprite = new PIXI.Sprite(this.cache[key]);

        sprite.width = size;
        sprite.height = size;

        return sprite;
    }
};

function createUIButton(parent, {
    x, y, width, height,
    text,
    icon,
    onClick,
    primary = false
}) {
    const container = new PIXI.Container();
    container.x = x;
    container.y = y;

    const graphics = new PIXI.Graphics();
    container.addChild(graphics);

    function redraw(hover = false, pressed = false) {
        graphics.clear();

        let fill = primary
            ? UITheme.colors.primary
            : UITheme.colors.panelLight;

        if (hover) {
            fill = primary
                ? UITheme.colors.primaryHover
                : 0x3A4B5E;
        }

        if (pressed) {
            fill = UITheme.colors.panelDark;
        }

        graphics.beginFill(fill);
        graphics.lineStyle(
            1,
            hover ? UITheme.colors.borderLight : UITheme.colors.border
        );
        graphics.drawRoundedRect(0, 0, width, height, 5);
        graphics.endFill();

        // Top highlight
        graphics.lineStyle(1, 0xFFFFFF, 0.08);
        graphics.moveTo(6, 1);
        graphics.lineTo(width - 6, 1);

        // Left accent bar for primary buttons
        if (primary) {
            graphics.beginFill(0x75B9E5);
            graphics.drawRect(0, 5, 3, height - 10);
            graphics.endFill();
        }
    }

    redraw();

    if (icon) {
        const iconSprite = UIIcon.create(
            icon,
            Math.round(height * 0.38)
        );

        iconSprite.tint = 0xDCE8F2;
        iconSprite.x = 18;
        iconSprite.y = (height - iconSprite.height) / 2;

        container.addChild(iconSprite);
    }

    const label = new PIXI.Text(text, {
        fontFamily: UITheme.fonts.body,
        fontSize: Math.round(height * 0.30),
        fill: UITheme.colors.text,
        fontWeight: 'bold'
    });

    label.anchor.set(0.5);
    label.x = width / 2 + (icon ? 10 : 0);
    label.y = height / 2;

    container.addChild(label);

    container.interactive = true;
    container.buttonMode = true;

    container.on('pointerover', () => redraw(true));
    container.on('pointerout', () => redraw());
    container.on('pointerdown', () => redraw(true, true));

    container.on('pointerup', () => {
        redraw(true);
        if (onClick) onClick();
    });

    container.on('pointerupoutside', () => redraw());

    parent.addChild(container);

    return container;
}

function startMenuScene() {

    HoLEngine.currentScene = 'Menu';
    HoLEngine.clearMenu();
    HoLEngine.clearWorld();
    HoLEngine.clearHud();

    HoLEngine.setAtmosphereEnabled(false);
    removeSeedInput();

    const vw = HoLEngine.getWidth();
    const vh = HoLEngine.getHeight();

    const menu = HoLEngine.layers.menu;

    // Background
    UIDraw.background(menu, vw, vh);

    // Main panel
    const panelW = Math.min(vw * 0.36, 460);
    const panelH = 490;

    const panelX = (vw - panelW) / 2;
    const panelY = (vh - panelH) / 2;

    UIDraw.panel(
        menu,
        panelX,
        panelY,
        panelW,
        panelH
    );

    // Header
    const title = new PIXI.Text('HOUSE OF LEAVES', {
        fontFamily: 'Arial',
        fontSize: 28,
        fontWeight: 'bold',
        fill: UITheme.colors.text,
        letterSpacing: 3
    });

    title.anchor.set(0.5);
    title.x = vw / 2;
    title.y = panelY + 45;

    menu.addChild(title);

    const subtitle = new PIXI.Text(
        'BUILDING EXPLORATION SYSTEM',
        {
            fontFamily: 'Arial',
            fontSize: 10,
            fill: UITheme.colors.textMuted,
            letterSpacing: 2
        }
    );

    subtitle.anchor.set(0.5);
    subtitle.x = vw / 2;
    subtitle.y = panelY + 75;

    menu.addChild(subtitle);

    UIDraw.separator(
        menu,
        panelX + 25,
        panelY + 100,
        panelW - 50
    );

    // Buttons
    const btnW = panelW - 60;
    const btnH = 48;
    const gap = 12;

    const startX = panelX + 30;
    const startY = panelY + 125;

    const buttons = [
        {
            text: 'New Game',
            icon: faPlay,
            primary: true,
            action: () => {
                playSound('menu_select');
                _tutorial = false;
                userPlayer = new playerObj();
                genGameSeed();
                startGameScene();
            }
        },
        {
            text: 'Continue',
            icon: faRotateRight,
            action: () => {
                playSound('menu_select');
                _tutorial = false;
                gameSeed = localStorage.lastSeed || gameSeed;
                userPlayer = new playerObj();
                startGameScene();
            }
        },
        {
            text: 'Challenge',
            icon: faTrophy,
            action: () => {
                playSound('menu_select');
                // Open challenge submenu
            }
        },
        {
            text: 'Tutorial',
            icon: faBookOpen,
            action: () => {
                playSound('menu_select');
                _tutorial = true;
                gameSeed = 11245;
                userPlayer = new playerObj();
                startGameScene();
            }
        },
        {
            text: 'Statistics',
            icon: faChartColumn,
            action: () => {
                playSound('menu_select');
            }
        },
        {
            text: 'Options',
            icon: faGear,
            action: () => {
                playSound('menu_select');
                popUpCreate('options');
            }
        }
    ];

    buttons.forEach((btn, i) => {
        createUIButton(menu, {
            x: startX,
            y: startY + i * (btnH + gap),
            width: btnW,
            height: btnH,
            text: btn.text,
            icon: btn.icon,
            primary: btn.primary,
            onClick: btn.action
        });
    });
}