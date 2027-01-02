
// ui.js

window.HOLUI = (function () {

    const Theme = {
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
            body: 'Arial',
            icons: 'Font Awesome 6 Free'
        },

        radius: 5,
        borderWidth: 1
    };

    const Icons = {
        play: '\uf04b',
        continue: '\uf2f9',
        trophy: '\uf091',
        book: '\uf518',
        chart: '\uf080',
        settings: '\uf013',
        back: '\uf060',
        exit: '\uf08b',
        door: '\uf52b',
        map: '\uf279',
        eye: '\uf06e',
        search: '\uf002',
        warning: '\uf071',
        check: '\uf00c',
        close: '\uf00d'
    };


    // ----------------------------------------
    // DRAWING UTILITIES
    // ----------------------------------------

    const Draw = {

        background(parent, width, height) {

            const g = new PIXI.Graphics();

            g.beginFill(Theme.colors.background);
            g.drawRect(0, 0, width, height);
            g.endFill();

            parent.addChild(g);

            return g;
        },


        panel(parent, x, y, width, height, options = {}) {

            const g = new PIXI.Graphics();

            const fill = options.fill ?? Theme.colors.panel;
            const border = options.border ?? Theme.colors.border;
            const radius = options.radius ?? Theme.radius;

            // Shadow
            if (options.shadow !== false) {
                g.beginFill(0x000000, 0.30);
                g.drawRoundedRect(
                    x + 3, y + 4,
                    width, height,
                    radius
                );
                g.endFill();
            }

            // Main panel
            g.beginFill(fill);
            g.lineStyle(1, border, 1);

            g.drawRoundedRect(
                x, y,
                width, height,
                radius
            );

            g.endFill();

            // Top highlight
            g.lineStyle(1, 0xFFFFFF, 0.07);
            g.moveTo(x + radius, y + 1);
            g.lineTo(x + width - radius, y + 1);

            parent.addChild(g);

            return g;
        },


        separator(parent, x, y, width, color) {

            const g = new PIXI.Graphics();

            g.lineStyle(
                1,
                color ?? Theme.colors.border,
                0.7
            );

            g.moveTo(x, y);
            g.lineTo(x + width, y);

            parent.addChild(g);

            return g;
        },


        text(parent, value, x, y, options = {}) {

            const style = {
                fontFamily: options.fontFamily ?? Theme.fonts.body,
                fontSize: options.fontSize ?? 16,
                fill: options.color ?? Theme.colors.text,
                fontWeight: options.bold ? 'bold' : 'normal',
                letterSpacing: options.letterSpacing ?? 0
            };

            const txt = new PIXI.Text(value, style);

            txt.x = x;
            txt.y = y;

            if (options.anchor) {
                txt.anchor.set(
                    options.anchor.x ?? 0,
                    options.anchor.y ?? 0
                );
            }

            parent.addChild(txt);

            return txt;
        }

    };

    function createIcon(name, size = 20, color = Theme.colors.text) {

        const glyph = Icons[name];

        if (!glyph) {
            console.warn('Unknown UI icon:', name);
            return new PIXI.Container();
        }

        const icon = new PIXI.Text(glyph, {
            fontFamily: Theme.fonts.icons,
            fontWeight: '900',
            fontSize: size,
            fill: color
        });

        icon.resolution = 2;

        return icon;
    }

    function createButton(parent, options) {
        const {
            x = 0,
            y = 0,
            width = 200,
            height = 48,
            text = '',
            icon = null,
            primary = false,
            disabled = false,
            onClick = null
        } = options;

        const container = new PIXI.Container();

        container.x = x;
        container.y = y;

        const graphics = new PIXI.Graphics();

        container.addChild(graphics);

        function redraw(hover = false, pressed = false) {

            graphics.clear();

            let fill = primary
                ? Theme.colors.primary
                : Theme.colors.panelLight;

            if (hover) {
                fill = primary
                    ? Theme.colors.primaryHover
                    : 0x3A4B5E;
            }

            if (pressed) {
                fill = Theme.colors.panelDark;
            }

            if (disabled) {
                fill = Theme.colors.panelDark;
            }

            graphics.beginFill(fill);

            graphics.lineStyle(
                1,
                hover
                    ? Theme.colors.borderLight
                    : Theme.colors.border,
                1
            );

            graphics.drawRoundedRect(
                0, 0,
                width, height,
                Theme.radius
            );

            graphics.endFill();

            // Top highlight
            graphics.lineStyle(1, 0xFFFFFF, 0.07);
            graphics.moveTo(6, 1);
            graphics.lineTo(width - 6, 1);

            // Primary accent
            if (primary) {

                graphics.beginFill(0x75B9E5);

                graphics.drawRect(
                    0, 5,
                    3, height - 10
                );

                graphics.endFill();
            }
        }

        redraw();

        // Icon
        if (icon) {

            const iconSprite = createIcon(
                icon,
                Math.round(height * 0.38)
            );

            iconSprite.anchor.set(0.5);

            iconSprite.x = 27;
            iconSprite.y = height / 2;

            if (disabled) {
                iconSprite.alpha = 0.4;
            }

            container.addChild(iconSprite);
        }

        // Label
        const label = new PIXI.Text(text, {

            fontFamily: Theme.fonts.body,
            fontSize: Math.round(height * 0.30),
            fill: disabled
                ? Theme.colors.textMuted
                : Theme.colors.text,

            fontWeight: 'bold'
        });

        label.anchor.set(0.5);

        label.x = width / 2 + (icon ? 10 : 0);
        label.y = height / 2;

        container.addChild(label);

        // Interaction
        if (!disabled) {

            container.interactive = true;
            container.buttonMode = true;

            container.on('pointerover', () => {
                redraw(true);
            });

            container.on('pointerout', () => {
                redraw();
            });

            container.on('pointerdown', () => {
                redraw(true, true);
            });

            // pointertap is preferable to pointerup:
            // it only triggers for a completed click.
            container.on('pointertap', () => {

                redraw(true);

                if (onClick) {
                    onClick();
                }

            });

        }

        parent.addChild(container);

        return container;
    }


    // Modern HTML popup styling.
    // Designed to complement HOLUI's PixiJS theme.

    const Popup = {

        installStyles: function () {

            if (document.getElementById('holPopupStyles')) return;

            const style = document.createElement('style');
            style.id = 'holPopupStyles';

            style.textContent = `
                #gamePopUp {
                    position: fixed;
                    box-sizing: border-box;
                    z-index: 120;
                    background: #202C3A;
                    color: #E5EAF0;
                    border: 1px solid #536477;
                    border-radius: 6px;
                    box-shadow: 0 12px 40px rgba(0,0,0,0.55);
                    padding: 0;
                    overflow: auto;
                    font-family: Arial, Helvetica, sans-serif;
                }

                #gamePopUp * {
                    box-sizing: border-box;
                }

                .hol-popup-header {
                    padding: 22px 28px 18px;
                    background: #263748;
                    border-bottom: 1px solid #536477;
                }

                .hol-popup-title {
                    margin: 0;
                    font-size: 21px;
                    font-weight: bold;
                    letter-spacing: 1px;
                    color: #E5EAF0;
                }

                .hol-popup-subtitle {
                    margin-top: 7px;
                    font-size: 11px;
                    letter-spacing: 1.5px;
                    color: #A7B3C0;
                }

                .hol-popup-body {
                    padding: 22px 28px;
                }

                .hol-popup-status {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 15px;
                    padding: 12px 14px;
                    background: #17212D;
                    border: 1px solid #536477;
                    border-radius: 4px;
                    margin-bottom: 20px;
                }

                .hol-popup-status-label {
                    font-size: 12px;
                    color: #A7B3C0;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .hol-popup-badge {
                    padding: 6px 13px;
                    border-radius: 3px;
                    font-size: 11px;
                    font-weight: bold;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                }

                .hol-popup-badge.home {
                    color: #B8E8CA;
                    background: #285B43;
                    border: 1px solid #50A879;
                }

                .hol-popup-badge.lost {
                    color: #FFD0D0;
                    background: #672F35;
                    border: 1px solid #C94B4B;
                }

                .hol-popup-section-title {
                    font-size: 10px;
                    font-weight: bold;
                    letter-spacing: 1.5px;
                    color: #8193A5;
                    margin-bottom: 12px;
                    text-transform: uppercase;
                }

                .hol-popup-stats {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px;
                }

                .hol-popup-stat {
                    padding: 13px;
                    background: #263748;
                    border: 1px solid #43566A;
                    border-radius: 4px;
                }

                .hol-popup-stat-label {
                    font-size: 11px;
                    color: #A7B3C0;
                    margin-bottom: 7px;
                }

                .hol-popup-stat-value {
                    font-size: 23px;
                    font-weight: bold;
                    color: #E5EAF0;
                }

                .hol-popup-stat-value.highlight {
                    color: #75B9E5;
                }

                .hol-popup-message {
                    margin-top: 22px;
                    padding: 15px;
                    background: #17212D;
                    border-left: 3px solid #397EAD;
                    color: #C5D0DA;
                    font-size: 13px;
                    line-height: 1.6;
                }

                .hol-popup-warning {
                    margin-top: 12px;
                    color: #D7A13B;
                    font-size: 12px;
                    line-height: 1.5;
                }

                .hol-popup-footer {
                    display: flex;
                    justify-content: space-between;
                    gap: 12px;
                    padding: 18px 28px;
                    border-top: 1px solid #43566A;
                    background: #1A2632;
                }

                .hol-popup-button {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    min-width: 130px;
                    padding: 12px 18px;
                    border-radius: 4px;
                    border: 1px solid #536477;
                    background: #2D3C4D;
                    color: #E5EAF0;
                    font-family: Arial, sans-serif;
                    font-size: 13px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: background 120ms ease, border-color 120ms ease;
                }

                .hol-popup-button:hover {
                    background: #3A4B5E;
                    border-color: #8193A5;
                }

                .hol-popup-button.primary {
                    background: #397EAD;
                    border-color: #4B9BD0;
                }

                .hol-popup-button.primary:hover {
                    background: #4B9BD0;
                }

                .hol-popup-button.danger {
                    background: #672F35;
                    border-color: #C94B4B;
                }

                .hol-popup-button.danger:hover {
                    background: #853D45;
                }

                .hol-popup-form-row {
                    margin-top: 20px;
                }

                .hol-popup-form-label {
                    display: block;
                    margin-bottom: 8px;
                    font-size: 12px;
                    color: #A7B3C0;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                .hol-popup-input {
                    width: 100%;
                    height: 42px;
                    padding: 0 12px;
                    background: #17212D;
                    border: 1px solid #536477;
                    border-radius: 4px;
                    color: #E5EAF0;
                    font-family: Arial, sans-serif;
                    font-size: 15px;
                    outline: none;
                }

                .hol-popup-input:focus {
                    border-color: #4B9BD0;
                    box-shadow: 0 0 0 2px rgba(75,155,208,0.15);
                }

                .hol-popup-info {
                    color: #A7B3C0;
                    font-size: 13px;
                    line-height: 1.6;
                }

                .hol-popup-icon {
                    color: #75B9E5;
                    margin-right: 8px;
                }

                @media (max-width: 600px) {
                    .hol-popup-header,
                    .hol-popup-body {
                        padding: 16px;
                    }

                    .hol-popup-footer {
                        padding: 14px 16px;
                    }

                    .hol-popup-stats {
                        grid-template-columns: 1fr 1fr;
                    }

                    .hol-popup-button {
                        min-width: 0;
                        flex: 1;
                    }
                }
            `;

            document.head.appendChild(style);
        }

    };


    return {

        Theme: Theme,
        Icons: Icons,
        Draw: Draw,
        Popup: Popup,

        createIcon: createIcon,
        createButton: createButton

    };

})();
