// LOADING SCENE (PixiJS Asset Preloader)
function startLoadingScene() {
	HoLEngine.currentScene = 'Loading';
	HoLEngine.clearMenu();
	HoLEngine.clearWorld();
	HoLEngine.clearHud();
	HoLEngine.setAtmosphereEnabled(false);

	var loadingText = new PIXI.Text('Entering the House...', {
		fontFamily: 'WarenhausTypenhebelStandard, Georgia, serif',
		fontSize: Math.max(18, Math.round((_tileSize || 66) * 0.4)),
		fill: 0xd8d2c5,
		align: 'center'
	});
	loadingText.anchor.set(0.5);
	loadingText.x = HoLEngine.getWidth() / 2;
	loadingText.y = HoLEngine.getHeight() / 2;
	HoLEngine.layers.menu.addChild(loadingText);

	var imgPrefix = "res/img/";
	var imagePaths = [
		"ui/background.png",
		"ui/cork.png",
		"ui/powerUpCount.png",
		"ui/menuItems.png",
		"rooms/spritesheetx2.png",
		"rooms/furniture/furniture1x1.png",
		"rooms/furniture/furniture1x2.png",
		"rooms/furniture/furniture2x2.png",
		"rooms/furniture/computer.png",
		"highlight.png",
		"playerSprite2.png",
		"rooms/doors/doorSprite1.png",
		"rooms/doors/doorSprite2.png",
		"rooms/doors/doorSprite3.png",
		"rooms/doors/doorSprite4.png",
		"rooms/doors/doorSprite5.png",
		"rooms/doors/doorSprite6.png",
		"ui/loading.png",
		"ui/tutorialMark.png",
		"ui/buttonsSprite.png",
		"ui/enterSeed.png",
		"ui/progressBar.png"
	];

	var loadedCount = 0;
	var total = imagePaths.length;
	var baseTextures = {};

	function onAssetLoaded(relPath, tex) {
		baseTextures[relPath] = tex.baseTexture;
		loadedCount++;
		var pct = Math.floor((loadedCount / total) * 100);
		loadingText.text = "Loading ... " + pct + "%";
		if (loadedCount >= total) {
			sliceAllTextures(baseTextures);
			loadSounds();
			startMenuScene();
		}
	}

	for (var i = 0; i < imagePaths.length; i++) {
		(function(relPath) {
			PIXI.Assets.load(imgPrefix + relPath).then(function(tex) {
				onAssetLoaded(relPath, tex);
			}, function(err) {
				console.warn("Failed to load asset:", relPath, err);
				loadedCount++;
				if (loadedCount >= total) {
					sliceAllTextures(baseTextures);
					loadSounds();
					startMenuScene();
				}
			});
		})(imagePaths[i]);
	}
}

function sliceAllTextures(bt) {
	if (bt["ui/menuItems.png"]) {
		HoLEngine.sliceSheet(bt["ui/menuItems.png"], 340, 80, {
			"menu_newGame": [0, 0],
			"menu_continueGame": [0, 1],
			"menu_helpInfo": [0, 2],
			"menu_back": [0, 3],
			"menu_start": [0, 4],
			"menu_challange": [0, 5],
			"menu_endGame": [0, 6],
			"menu_options": [0, 7],
			"menu_stats": [0, 8]
		});
	}

	if (bt["rooms/spritesheetx2.png"]) {
		HoLEngine.sliceSheet(bt["rooms/spritesheetx2.png"], 100, 100, {
			"wall_corner_out": [0, 4],
			"wall_corner_in": [1, 4],
			"wall_straight": [3, 4],
			"door_frame": [4, 4]
		});
		// Isolate floor tiles onto standalone textures to prevent WebGL edge bleeding
		HoLEngine.sliceSheet(bt["rooms/spritesheetx2.png"], 100, 100, {
			"floor_1": [1, 1],
			"floor_2": [1, 2],
			"floor_3": [2, 1],
			"floor_4": [2, 2],
			"floor_5": [3, 1],
			"floor_6": [3, 2],
			"floor_7": [4, 1],
			"floor_8": [4, 2]
		}, true);
	}

	if (bt["rooms/furniture/furniture1x1.png"]) {
		var f1x1 = {};
		for (var c = 1; c <= 5; c++) {
			for (var v = 1; v <= 10; v++) {
				f1x1["1_" + c + "_1x1_" + v] = [v - 1, c - 1];
			}
		}
		HoLEngine.sliceSheet(bt["rooms/furniture/furniture1x1.png"], 50, 50, f1x1);
	}

	if (bt["rooms/furniture/furniture1x2.png"]) {
		var f1x2 = {};
		for (var c2 = 1; c2 <= 5; c2++) {
			for (var v2 = 1; v2 <= 6; v2++) {
				f1x2["1_" + c2 + "_1x2_" + v2] = [v2 - 1, c2 - 1];
			}
		}
		HoLEngine.sliceSheet(bt["rooms/furniture/furniture1x2.png"], 100, 50, f1x2);
	}

	if (bt["rooms/furniture/furniture2x2.png"]) {
		var f2x2 = {};
		for (var c3 = 1; c3 <= 5; c3++) {
			for (var v3 = 1; v3 <= 7; v3++) {
				f2x2["1_" + c3 + "_2x2_" + v3] = [v3 - 1, c3 - 1];
			}
		}
		HoLEngine.sliceSheet(bt["rooms/furniture/furniture2x2.png"], 100, 100, f2x2);
	}

	if (bt["rooms/furniture/computer.png"]) {
		HoLEngine.sliceSheet(bt["rooms/furniture/computer.png"], 100, 100, {
			"furn_computer": [0, 0]
		});
	}

	if (bt["highlight.png"]) {
		HoLEngine.sliceSheet(bt["highlight.png"], 50, 50, {
			"highlightBlue": [0, 0]
		});
	}

	if (bt["playerSprite2.png"]) {
		HoLEngine.animFrames.player = HoLEngine.sliceReel(bt["playerSprite2.png"], 128, 128, 10);
	}

	for (var d = 1; d <= 6; d++) {
		var dKey = "rooms/doors/doorSprite" + d + ".png";
		if (bt[dKey]) {
			HoLEngine.animFrames["door" + d] = HoLEngine.sliceReel(bt[dKey], 100, 100, 7);
		}
	}

	if (bt["ui/loading.png"]) {
		HoLEngine.animFrames.loading = HoLEngine.sliceReel(bt["ui/loading.png"], 100, 100, 14);
	}

	if (bt["ui/tutorialMark.png"]) {
		HoLEngine.sliceSheet(bt["ui/tutorialMark.png"], 200, 200, {
			"tutorialMark": [0, 0]
		});
	}

	if (bt["ui/buttonsSprite.png"]) {
		HoLEngine.sliceSheet(bt["ui/buttonsSprite.png"], 300, 300, {
			"ui_hint_on": [0, 0],
			"ui_hint_off": [1, 0],
			"ui_door_on": [2, 0],
			"ui_door_off": [3, 0],
			"ui_room_on": [4, 0],
			"ui_room_off": [5, 0],
			"ui_home": [6, 0],
			"ui_home_highlight": [7, 0]
		});
	}

	if (bt["ui/enterSeed.png"]) {
		HoLEngine.sliceSheet(bt["ui/enterSeed.png"], 340, 160, {
			"menu_enterSeed": [0, 0]
		});
	}

	if (bt["ui/progressBar.png"]) {
		HoLEngine.sliceSheet(bt["ui/progressBar.png"], 400, 60, {
			"score_progress": [0, 0]
		});
	}
}
