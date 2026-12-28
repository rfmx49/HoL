// HoL PixiJS Rendering Engine, Tween System, and House of Leaves Atmosphere

var HoLEngine = {
	app: null,
	textures: {},
	animFrames: {},
	layers: {},
	roomContainer: null,
	roomTiles: {},
	roomDoors: {},
	tweens: [],
	nextTweenId: 1,
	particles: [],
	atmosphere: {
		darknessLevel: 0,
		flickerTime: 0,
		flickerValue: 1,
		lightSprite: null,
		lightRT: null,
		lightGlowTex: null,
		vignetteSprite: null,
		distortionFilter: null,
		enabled: false
	},
	fadeState: {
		overlay: null,
		loadingAnim: null,
		activeTween: null
	},
	currentScene: null,

	init: function (width, height) {
		var self = this;
		this.app = new PIXI.Application({
			width: width || window.innerWidth,
			height: height || window.innerHeight,
			backgroundColor: 0x050508,
			antialias: true,
			resolution: Math.min(window.devicePixelRatio || 1, 2),
			autoDensity: true
		});

		this.app.view.id = 'hol-canvas';
		this.app.view.style.position = 'fixed';
		this.app.view.style.top = '0';
		this.app.view.style.left = '0';
		this.app.view.style.width = '100%';
		this.app.view.style.height = '100%';
		this.app.view.style.display = 'block';
		this.app.view.style.zIndex = '1';
		document.body.insertBefore(this.app.view, document.body.firstChild);

		// Layer hierarchy
		this.layers.bg = new PIXI.Container();
		this.layers.world = new PIXI.Container();
		this.layers.atmosphere = new PIXI.Container();
		this.layers.hud = new PIXI.Container();
		this.layers.menu = new PIXI.Container();
		this.layers.fade = new PIXI.Container();

		this.app.stage.addChild(this.layers.bg);
		this.app.stage.addChild(this.layers.world);
		this.app.stage.addChild(this.layers.atmosphere);
		this.app.stage.addChild(this.layers.hud);
		this.app.stage.addChild(this.layers.menu);
		this.app.stage.addChild(this.layers.fade);

		this._initBackground();
		this._initAtmosphere();
		this._initFadeLayer();

		// Main ticker
		this.app.ticker.add(function (delta) {
			self._updateTweens(delta);
			self._updateParticles(delta);
			self._updateAtmosphere(delta);
		});

		window.addEventListener('resize', function () {
			self.onResize();
		});
	},

	getWidth: function () {
		return this.app ? this.app.screen.width : window.innerWidth;
	},

	getHeight: function () {
		return this.app ? this.app.screen.height : window.innerHeight;
	},

	onResize: function () {
		if (!this.app) return;
		this.app.renderer.resize(window.innerWidth, window.innerHeight);
		var w = this.getWidth();
		var h = this.getHeight();
		if (this.fadeState.overlay) {
			this.fadeState.overlay.width = w + 20;
			this.fadeState.overlay.height = h + 20;
		}
		if (this.atmosphere.vignetteSprite) {
			this.atmosphere.vignetteSprite.width = w;
			this.atmosphere.vignetteSprite.height = h;
		}
		if (this.atmosphere.lightRT) {
			this.atmosphere.lightRT.resize(Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h)));
		}
		if (this.atmosphere.lightSprite) {
			this.atmosphere.lightSprite.width = w;
			this.atmosphere.lightSprite.height = h;
		}
	},

	_initBackground: function () {
		var w = this.getWidth();
		var h = this.getHeight();
		// Subtle drifting dust motes in the abyss
		var particleGfx = new PIXI.Graphics();
		particleGfx.beginFill(0xd8d2c5, 1);
		particleGfx.drawCircle(0, 0, 2);
		particleGfx.endFill();
		var dustTex = this.app.renderer.generateTexture(particleGfx);
		particleGfx.destroy();

		this.particles = [];
		for (var i = 0; i < 45; i++) {
			var p = new PIXI.Sprite(dustTex);
			p.x = Math.random() * w;
			p.y = Math.random() * h;
			p.alpha = 0.06 + Math.random() * 0.16;
			var scale = 0.4 + Math.random() * 1.1;
			p.scale.set(scale);
			p._vx = (Math.random() - 0.5) * 0.18;
			p._vy = -0.08 - Math.random() * 0.22;
			p._phase = Math.random() * Math.PI * 2;
			this.layers.bg.addChild(p);
			this.particles.push(p);
		}
	},

	_updateParticles: function (delta) {
		var w = this.getWidth();
		var h = this.getHeight();
		for (var i = 0; i < this.particles.length; i++) {
			var p = this.particles[i];
			p._phase += 0.02 * delta;
			p.x += (p._vx + Math.sin(p._phase) * 0.08) * delta;
			p.y += p._vy * delta;
			if (p.y < -10) p.y = h + 10;
			if (p.x < -10) p.x = w + 10;
			if (p.x > w + 10) p.x = -10;
		}
	},

	_createRadialTexture: function (size, stops) {
		var canvas = document.createElement('canvas');
		canvas.width = size;
		canvas.height = size;
		var ctx = canvas.getContext('2d');
		var half = size / 2;
		var grad = ctx.createRadialGradient(half, half, 0, half, half, half);
		for (var i = 0; i < stops.length; i++) {
			grad.addColorStop(stops[i][0], stops[i][1]);
		}
		ctx.fillStyle = grad;
		ctx.fillRect(0, 0, size, size);
		return PIXI.Texture.from(canvas);
	},

	_initAtmosphere: function () {
		var w = this.getWidth();
		var h = this.getHeight();

		// Soft radial flashlight glow texture
		this.atmosphere.lightGlowTex = this._createRadialTexture(256, [
			[0.0, 'rgba(255, 244, 224, 1.0)'],
			[0.32, 'rgba(245, 225, 195, 0.85)'],
			[0.65, 'rgba(140, 150, 175, 0.35)'],
			[1.0, 'rgba(0, 0, 0, 0.0)']
		]);

		// RenderTexture for dynamic multiplicative lightmap
		this.atmosphere.lightRT = PIXI.RenderTexture.create({
			width: Math.max(1, Math.floor(w)),
			height: Math.max(1, Math.floor(h))
		});
		this.atmosphere.lightSprite = new PIXI.Sprite(this.atmosphere.lightRT);
		this.atmosphere.lightSprite.blendMode = PIXI.BLEND_MODES.MULTIPLY;
		this.layers.atmosphere.addChild(this.atmosphere.lightSprite);

		// Heavy vignette overlay
		var vigTex = this._createRadialTexture(512, [
			[0.0, 'rgba(0, 0, 0, 0.0)'],
			[0.48, 'rgba(0, 0, 0, 0.12)'],
			[0.78, 'rgba(2, 2, 6, 0.62)'],
			[1.0, 'rgba(0, 0, 2, 0.94)']
		]);
		this.atmosphere.vignetteSprite = new PIXI.Sprite(vigTex);
		this.atmosphere.vignetteSprite.width = w;
		this.atmosphere.vignetteSprite.height = h;
		this.layers.atmosphere.addChild(this.atmosphere.vignetteSprite);

		// Subtle House of Leaves analog distortion + grain + chromatic aberration shader
		var fragShader = [
			'precision mediump float;',
			'varying vec2 vTextureCoord;',
			'uniform sampler2D uSampler;',
			'uniform float uTime;',
			'uniform float uIntensity;',
			'float rand(vec2 co) {',
			'  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);',
			'}',
			'void main(void) {',
			'  vec2 uv = vTextureCoord;',
			'  float wave = sin(uv.y * 28.0 + uTime * 1.4) * 0.0009 * uIntensity;',
			'  float wave2 = cos(uv.y * 9.0 - uTime * 0.7) * 0.0006 * uIntensity;',
			'  vec2 dUv = vec2(uv.x + wave + wave2, uv.y);',
			'  float chroma = 0.0012 * (0.35 + uIntensity);',
			'  float r = texture2D(uSampler, dUv + vec2(chroma, 0.0)).r;',
			'  float g = texture2D(uSampler, dUv).g;',
			'  float b = texture2D(uSampler, dUv - vec2(chroma, 0.0)).b;',
			'  float a = texture2D(uSampler, dUv).a;',
			'  float grain = (rand(uv * 180.0 + fract(uTime)) - 0.5) * (0.045 + 0.04 * uIntensity);',
			'  vec3 col = vec3(r, g, b) + vec3(grain);',
			'  gl_FragColor = vec4(col, a);',
			'}'
		].join('\n');

		this.atmosphere.distortionFilter = new PIXI.Filter(null, fragShader, {
			uTime: 0,
			uIntensity: 0.15
		});
		this.layers.world.filters = [this.atmosphere.distortionFilter];
		this.layers.atmosphere.visible = false;
	},

	setAtmosphereEnabled: function (enabled) {
		this.atmosphere.enabled = !!enabled;
		this.layers.atmosphere.visible = !!enabled;
	},

	_updateAtmosphere: function (delta) {
		if (!this.atmosphere.enabled || !this.app) return;

		this.atmosphere.flickerTime += delta * 0.05;
		var t = this.atmosphere.flickerTime;

		// Distortion shader uniforms
		if (this.atmosphere.distortionFilter) {
			this.atmosphere.distortionFilter.uniforms.uTime = t;
			this.atmosphere.distortionFilter.uniforms.uIntensity = 0.15 + this.atmosphere.darknessLevel * 1.35;
		}

		// Organic flickering light
		var depth = this.atmosphere.darknessLevel;
		var flicker = 1.0 - (Math.sin(t * 7.3) * 0.025 + Math.sin(t * 17.1) * 0.02 + Math.cos(t * 31.7) * 0.015) * (0.4 + depth * 1.6);
		if (depth > 0.35 && Math.sin(t * 3.1) > 0.96 && Math.random() < 0.25) {
			flicker *= 0.68;
		}
		this.atmosphere.flickerValue = Math.max(0.45, Math.min(1.05, flicker));

		// Render lightmap into RenderTexture
		var w = this.getWidth();
		var h = this.getHeight();
		var ambient = Math.round(235 - depth * 195); // Brighter in early rooms, eerie dark deeper in
		ambient = Math.max(22, Math.min(240, ambient));
		var ambientColor = (ambient << 16) | (ambient << 8) | Math.min(255, ambient + 8);

		var lightScene = new PIXI.Container();
		var baseRect = new PIXI.Graphics();
		baseRect.beginFill(ambientColor, 1);
		baseRect.drawRect(0, 0, w, h);
		baseRect.endFill();
		lightScene.addChild(baseRect);

		// Player flashlight / lantern glow
		var lightX = w / 2;
		var lightY = h / 2;
		if (typeof playerEntity !== 'undefined' && playerEntity && playerEntity.sprite && playerEntity.sprite.parent) {
			var gp = playerEntity.sprite.getGlobalPosition();
			lightX = gp.x;
			lightY = gp.y;
		}

		var baseRadius = (_tileSize || 66) * (6.2 - depth * 2.2) * this.atmosphere.flickerValue;
		var pGlow = new PIXI.Sprite(this.atmosphere.lightGlowTex);
		pGlow.anchor.set(0.5);
		pGlow.x = lightX;
		pGlow.y = lightY;
		pGlow.width = baseRadius * 2;
		pGlow.height = baseRadius * 2;
		pGlow.blendMode = PIXI.BLEND_MODES.ADD;
		pGlow.alpha = 0.95 * this.atmosphere.flickerValue;
		lightScene.addChild(pGlow);

		// Subtle eerie doorway spill lights
		if (this.roomDoors) {
			for (var key in this.roomDoors) {
				if (!this.roomDoors.hasOwnProperty(key)) continue;
				var dSprite = this.roomDoors[key];
				if (dSprite && dSprite.parent) {
					var dp = dSprite.getGlobalPosition();
					var dGlow = new PIXI.Sprite(this.atmosphere.lightGlowTex);
					dGlow.anchor.set(0.5);
					dGlow.x = dp.x;
					dGlow.y = dp.y;
					dGlow.width = (_tileSize || 66) * 2.6;
					dGlow.height = (_tileSize || 66) * 2.6;
					dGlow.blendMode = PIXI.BLEND_MODES.ADD;
					dGlow.tint = 0x8ea8c8;
					dGlow.alpha = 0.28 + 0.12 * depth;
					lightScene.addChild(dGlow);
				}
			}
		}

		this.app.renderer.render(lightScene, {
			renderTexture: this.atmosphere.lightRT,
			clear: true
		});
		lightScene.destroy({ children: true });
	},

	_initFadeLayer: function () {
		var w = this.getWidth();
		var h = this.getHeight();
		var overlay = new PIXI.Graphics();
		overlay.beginFill(0x000000, 1);
		overlay.drawRect(-10, -10, w + 20, h + 20);
		overlay.endFill();
		overlay.alpha = 0;
		overlay.visible = false;
		this.layers.fade.addChild(overlay);
		this.fadeState.overlay = overlay;
	},

	// Frame-based tweening
	tween: function (target, props, durationMs, onComplete) {
		if (!target) {
			if (onComplete) onComplete();
			return null;
		}
		var startProps = {};
		for (var k in props) {
			if (props.hasOwnProperty(k)) {
				startProps[k] = target[k];
			}
		}
		var tw = {
			id: this.nextTweenId++,
			target: target,
			startProps: startProps,
			endProps: props,
			duration: Math.max(1, durationMs || 250),
			elapsed: 0,
			onComplete: onComplete || null,
			cancelled: false
		};
		this.tweens.push(tw);
		return tw;
	},

	cancelTweensFor: function (target) {
		for (var i = 0; i < this.tweens.length; i++) {
			if (this.tweens[i].target === target) {
				this.tweens[i].cancelled = true;
			}
		}
	},

	_updateTweens: function (delta) {
		var dtMs = delta * (1000 / 60);
		for (var i = this.tweens.length - 1; i >= 0; i--) {
			var tw = this.tweens[i];
			if (tw.cancelled) {
				this.tweens.splice(i, 1);
				continue;
			}
			tw.elapsed += dtMs;
			var t = Math.min(1, tw.elapsed / tw.duration);
			// Smooth easeInOutQuad for non-linear feel on UI/fades, linear-ish for movement
			for (var k in tw.endProps) {
				if (tw.endProps.hasOwnProperty(k)) {
					tw.target[k] = tw.startProps[k] + (tw.endProps[k] - tw.startProps[k]) * t;
				}
			}
			if (t >= 1) {
				this.tweens.splice(i, 1);
				if (tw.onComplete) tw.onComplete();
			}
		}
	},

	clearWorld: function () {
		this.layers.world.removeChildren();
		this.roomContainer = null;
		this.roomTiles = {};
		this.roomDoors = {};
	},

	clearHud: function () {
		this.layers.hud.removeChildren();
	},

	clearMenu: function () {
		this.layers.menu.removeChildren();
	},

	// Slice a BaseTexture into named textures
	sliceSheet: function (baseTexture, tileW, tileH, map, standalone) {
		var bw = baseTexture.width || tileW;
		var bh = baseTexture.height || tileH;
		var src = standalone && baseTexture.resource && baseTexture.resource.source;
		for (var name in map) {
			if (map.hasOwnProperty(name)) {
				var coords = map[name];
				var rx = Math.min(coords[0] * tileW, Math.max(0, bw - 1));
				var ry = Math.min(coords[1] * tileH, Math.max(0, bh - 1));
				var rw = Math.min(tileW, bw - rx);
				var rh = Math.min(tileH, bh - ry);
				if (src) {
					var canvas = document.createElement('canvas');
					canvas.width = rw;
					canvas.height = rh;
					var ctx = canvas.getContext('2d');
					ctx.drawImage(src, rx, ry, rw, rh, 0, 0, rw, rh);
					this.textures[name] = PIXI.Texture.from(canvas);
				} else {
					var rect = new PIXI.Rectangle(rx, ry, rw, rh);
					this.textures[name] = new PIXI.Texture(baseTexture, rect);
				}
			}
		}
	},

	sliceReel: function (baseTexture, frameW, frameH, frameCount) {
		var frames = [];
		var bw = baseTexture.width || frameW;
		var bh = baseTexture.height || frameH;
		for (var i = 0; i < frameCount; i++) {
			var rx = Math.min(i * frameW, Math.max(0, bw - 1));
			var rw = Math.min(frameW, bw - rx);
			var rh = Math.min(frameH, bh);
			var rect = new PIXI.Rectangle(rx, 0, rw, rh);
			frames.push(new PIXI.Texture(baseTexture, rect));
		}
		return frames;
	}
};
