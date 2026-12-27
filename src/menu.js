var hudElements = {};

function removeSeedInput() {
	$('#inputSeed').remove();
}

function makeMenuButton(texKey, x, y, w, h, onClick) {
	var btn = new PIXI.Sprite(HoLEngine.textures[texKey] || PIXI.Texture.WHITE);
	btn.x = x;
	btn.y = y;
	btn.width = w;
	btn.height = h;
	btn.eventMode = 'static';
	btn.cursor = 'pointer';
	btn.alpha = 0.92;
	btn.on('pointerover', function() {
		btn.alpha = 1.0;
		btn.tint = 0xfff3d6;
	});
	btn.on('pointerout', function() {
		btn.alpha = 0.92;
		btn.tint = 0xffffff;
	});
	btn.on('pointerup', onClick);
	return btn;
}

function startMenuScene() {
	HoLEngine.currentScene = 'Menu';
	HoLEngine.clearMenu();
	HoLEngine.clearWorld();
	HoLEngine.clearHud();
	HoLEngine.setAtmosphereEnabled(false);
	removeSeedInput();

	var vw = HoLEngine.getWidth();
	var vh = HoLEngine.getHeight();
	var btnW = _tileSize * 6;
	var btnH = _tileSize * 1;
	var gap = Math.max(12, Math.round(_tileSize * 0.25));
	var startX = Math.round((vw - btnW) / 2);
	var totalH = btnH * 6 + gap * 5;
	var startY = Math.max(Math.round(_tileSize * 1.4), Math.round((vh - totalH) / 2 + _tileSize * 0.5));

	// Atmospheric Title
	var title = new PIXI.Text('HOUSE OF LEAVES', {
		fontFamily: 'WarenhausTypenhebelStandard, Georgia, serif',
		fontSize: Math.max(22, Math.round(_tileSize * 0.55)),
		fill: 0x3b6ea5,
		letterSpacing: 4,
		dropShadow: true,
		dropShadowColor: 0x000000,
		dropShadowBlur: 8,
		dropShadowDistance: 2
	});
	title.anchor.set(0.5);
	title.x = vw / 2;
	title.y = startY - Math.round(_tileSize * 0.85);
	HoLEngine.layers.menu.addChild(title);

	var newGameBtn = makeMenuButton('menu_newGame', startX, startY, btnW, btnH, function() {
		playSound("menu_select");
		_tutorial = false;
		userPlayer = new playerObj();
		genGameSeed();
		startGameScene();
	});

	var conGameBtn = makeMenuButton('menu_continueGame', startX, newGameBtn.y + btnH + gap, btnW, btnH, function() {
		playSound("menu_select");
		_tutorial = false;
		gameSeed = localStorage.lastSeed || gameSeed;
		userPlayer = new playerObj();
		startGameScene();
	});

	var statGameChallangeBtn = makeMenuButton('menu_challange', startX, conGameBtn.y + btnH + gap, btnW, btnH, function() {
		playSound("menu_select");
		_tutorial = false;
		HoLEngine.clearMenu();
		HoLEngine.layers.menu.addChild(title);

		var seedW = _tileSize * 6;
		var seedH = _tileSize * 2;
		var seedX = startX;
		var seedY = startY - Math.round(btnH * 0.6);

		var menuSeedSprite = new PIXI.Sprite(HoLEngine.textures.menu_enterSeed || PIXI.Texture.WHITE);
		menuSeedSprite.x = seedX;
		menuSeedSprite.y = seedY;
		menuSeedSprite.width = seedW;
		menuSeedSprite.height = seedH;
		HoLEngine.layers.menu.addChild(menuSeedSprite);

		// Position DOM text input over seed sprite
		removeSeedInput();
		var inputX = seedX + seedW * 0.165;
		var inputY = seedY + seedH * 0.50;
		$('#bodyContain').append('<input id="inputSeed" class="containsText inputText" type="text" />');
		$('#inputSeed').css({
			left: inputX + 'px',
			top: inputY + 'px',
			width: (seedW * 0.66) + 'px',
			height: (_tileSize / 2) + 'px',
			position: 'fixed',
			zIndex: 110
		}).val('DailyChallange');

		var startBtn = makeMenuButton('menu_start', startX, conGameBtn.y, btnW, btnH, function() {
			playSound("menu_select");
			var newSeed = $('#inputSeed').val();
			removeSeedInput();
			if ((newSeed == "") || (newSeed == "DailyChallange")) {
				dailyChallange = true;
				gameSeed = new Date().toISOString().substr(0, 10);
			}
			else {
				gameSeed = newSeed;
				dailyChallange = false;
			}
			userPlayer = new playerObj();
			startGameScene();
		});

		var backBtn = makeMenuButton('menu_back', startX, conGameBtn.y + btnH + gap, btnW, btnH, function() {
			playSound("menu_select");
			removeSeedInput();
			startMenuScene();
		});

		HoLEngine.layers.menu.addChild(startBtn);
		HoLEngine.layers.menu.addChild(backBtn);
	});

	var tutorialGameBtn = makeMenuButton('menu_helpInfo', startX, statGameChallangeBtn.y + btnH + gap, btnW, btnH, function() {
		playSound("menu_select");
		_tutorial = true;
		gameSeed = 11245;
		userPlayer = new playerObj();
		startGameScene();
	});

	var statsGameBtn = makeMenuButton('menu_stats', startX, tutorialGameBtn.y + btnH + gap, btnW, btnH, function() {
		playSound("menu_select");
	});

	var optionsGameBtn = makeMenuButton('menu_options', startX, statsGameBtn.y + btnH + gap, btnW, btnH, function() {
		playSound("menu_select");
		popUpCreate('options');
	});

	HoLEngine.layers.menu.addChild(newGameBtn);
	HoLEngine.layers.menu.addChild(conGameBtn);
	HoLEngine.layers.menu.addChild(statGameChallangeBtn);
	HoLEngine.layers.menu.addChild(tutorialGameBtn);
	HoLEngine.layers.menu.addChild(statsGameBtn);
	HoLEngine.layers.menu.addChild(optionsGameBtn);
}

function initUi() {
	hudElements = {};
	HoLEngine.clearHud();

	var vw = HoLEngine.getWidth();
	var vh = HoLEngine.getHeight();
	hudElements.headerX = Math.round(_tileSize * 0.5);
	hudElements.headerY = Math.round(_tileSize * 0.35);
	hudElements.footerY = Math.round(vh - _tileSize * 1.7);
	hudElements.footerRightX = Math.round(vw - _tileSize * 2);

	theDarknessInit();

	setTimeout(function() {
		initFooter();
		initScore();
		footerChange();
	}, 150);
}

function initFooter() {
	if (HoLEngine.currentScene !== 'Game') return;

	var btnHintDoors = new PIXI.Sprite(HoLEngine.textures.ui_door_off || PIXI.Texture.WHITE);
	btnHintDoors.x = hudElements.headerX;
	btnHintDoors.y = hudElements.footerY;
	btnHintDoors.width = _tileSize * 1.5;
	btnHintDoors.height = _tileSize * 1.5;
	btnHintDoors.eventMode = 'static';
	btnHintDoors.cursor = 'pointer';
	btnHintDoors.on('pointerup', function() {
		hintShowDoors();
		footerChange();
	});
	HoLEngine.layers.hud.addChild(btnHintDoors);
	hudElements.btnHintDoors = btnHintDoors;

	var btnHintRoom = new PIXI.Sprite(HoLEngine.textures.ui_room_off || PIXI.Texture.WHITE);
	btnHintRoom.x = hudElements.headerX + (1.5 * _tileSize);
	btnHintRoom.y = hudElements.footerY;
	btnHintRoom.width = _tileSize * 1.5;
	btnHintRoom.height = _tileSize * 1.5;
	btnHintRoom.eventMode = 'static';
	btnHintRoom.cursor = 'pointer';
	btnHintRoom.on('pointerup', function() {
		hintShowRoom();
		footerChange();
	});
	HoLEngine.layers.hud.addChild(btnHintRoom);
	hudElements.btnHintRoom = btnHintRoom;

	var btnHome = new PIXI.Sprite(HoLEngine.textures.ui_home_highlight || PIXI.Texture.WHITE);
	btnHome.x = hudElements.footerRightX;
	btnHome.y = hudElements.footerY;
	btnHome.width = _tileSize * 1.5;
	btnHome.height = _tileSize * 1.5;
	btnHome.eventMode = 'static';
	btnHome.cursor = 'pointer';
	btnHome.on('pointerup', function() {
		popUpCreate("endGame");
	});
	HoLEngine.layers.hud.addChild(btnHome);
	hudElements.btnHome = btnHome;
}

function fadeView(options) {
	var overlay = HoLEngine.fadeState.overlay;
	if (!overlay) return;

	HoLEngine.cancelTweensFor(overlay);
	if (HoLEngine.fadeState.loadingAnim) {
		if (HoLEngine.fadeState.loadingAnim.parent) {
			HoLEngine.fadeState.loadingAnim.parent.removeChild(HoLEngine.fadeState.loadingAnim);
		}
		HoLEngine.fadeState.loadingAnim.destroy();
		HoLEngine.fadeState.loadingAnim = null;
	}

	overlay.eventMode = 'none';
	overlay.removeAllListeners('pointerup');

	if (typeof options.fadeTime === 'undefined') { options.fadeTime = 250; }
	if (typeof options.toggle === 'undefined') {
		options.toggle = { active: false };
	}
	if (typeof options.toggle.active === 'undefined') {
		options.toggle.active = false;
	}
	else if (options.toggle.active == true) {
		if (typeof options.toggle.delay === 'undefined') { options.toggle.delay = options.fadeTime; }
		if (typeof options.toggle.restartTime === 'undefined') { options.toggle.restartTime = options.fadeTime; }
	}
	if (typeof options.alpha.start === 'undefined' && typeof options.alpha.end === 'undefined') {
		options.alpha.end = 0;
		options.alpha.start = 0;
	}
	else if (typeof options.alpha.end === 'undefined' && options.alpha.start == 1) { options.alpha.end = 0; }
	else if (typeof options.alpha.start === 'undefined' && options.alpha.end == 1) { options.alpha.start = 0; }

	overlay.visible = true;
	overlay.alpha = options.alpha.start;

	HoLEngine.tween(overlay, { alpha: options.alpha.end }, options.fadeTime, function() {
		if (options.alpha.end === 0 && !options.toggle.active) {
			overlay.visible = false;
		}
		if (options.toggle.active) {
			var restartTime = options.toggle.restartTime;
			var delay = options.toggle.delay;
			var restartEnd = options.alpha.start;
			var restartStart = options.alpha.end;
			setTimeout(function() {
				fadeView({ alpha: { start: restartStart, end: restartEnd }, fadeTime: restartTime });
			}, delay);
		}
	});
}

function loadingLoop() {
	var frames = HoLEngine.animFrames.loading;
	if (!frames || frames.length === 0) return;
	var anim = new PIXI.AnimatedSprite(frames);
	anim.anchor.set(0.5);
	anim.x = HoLEngine.getWidth() / 2;
	anim.y = HoLEngine.getHeight() / 2;
	anim.width = 2 * _tileSize;
	anim.height = 2 * _tileSize;
	anim.animationSpeed = 0.25;
	anim.loop = true;
	anim.play();
	HoLEngine.layers.fade.addChild(anim);
	HoLEngine.fadeState.loadingAnim = anim;
}

function changeHomeButton(state) {
	if (!hudElements.btnHome) return;
	if (state) {
		hudElements.btnHome.texture = HoLEngine.textures.ui_home_highlight || hudElements.btnHome.texture;
	}
	else {
		hudElements.btnHome.texture = HoLEngine.textures.ui_home || hudElements.btnHome.texture;
	}
}

function footerChange() {
	setTimeout(function() {
		updateDoorHints(userPlayer.hints.door);
		updateRoomHints(userPlayer.hints.room);
	}, 150);
}

function popUpClickHandlers() {
	$("#gamePopUp").on('mouseup', '#popUpEndBtnImg', function() {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		console.log("clicked endGame");
		popUpDestroy();
		HoLEngine.setAtmosphereEnabled(false);

		var userPlayerSaved = JSON.parse(localStorage.playerSaveData);
		if (currentRoom == "x0y0z0") {
			var score = new gameSaveObj(userPlayer.score.actual, gameSeed);
			sqlPostGame(score);
			userPlayerSaved.score = parseInt(userPlayerSaved.score) + userPlayer.score.actual;
			userPlayerSaved.rank = userPlayer.score.rank;
			userPlayerSaved.found = userPlayerSaved.found + 1;
		}
		else {
			userPlayerSaved.lost = userPlayerSaved.lost + 1;
			userPlayerSaved.lostScore = userPlayerSaved.lostScore + userPlayer.score.potentialLost;
		}
		userPlayerSaved.active = false;
		localStorage.playerSaveData = JSON.stringify(userPlayerSaved);
		startMenuScene();
	});

	$("#gamePopUp").on('mouseup', '#popUpConBtnImg', function() {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		console.log("clicked Continue Game");
		popUpDestroy();
	});

	$("#gamePopUp").on('mouseup', '#inputLoginRegisterForm', function() {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		popUpDestroy();
		popUpCreate('register');
	});

	$("#gamePopUp").on('mouseup', '#inputLoginSubmitYes', function() {
		popUpDestroy();
	});
	$("#gamePopUp").on('mouseup', '#inputLoginSubmitNo', function() {
		getLogin();
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterLoginForm', function() {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		popUpDestroy();
		popUpCreate('login');
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterSubmit', function() {
		getRegister();
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterClose', function() {
		fadeView({ alpha: { start: 0.5, end: 0 }, fadeTime: 300 });
		popUpDestroy();
	});

	$("#gamePopUpStatus").on('mouseup', '#statusConfirm', function() {
		popUpStatusDestroy();
	});
}

function popUpStatusDestroy() {
	$('#gamePopUpStatus').css("visibility", "hidden");
	$('#gamePopUpStatus').html("");
	$('#gamePopUpStatus').height(0);
	$('#gamePopUpStatus').width(0);
	fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
}

function popUpCreateStatus(data) {
	var vw = HoLEngine.getWidth();
	var vh = HoLEngine.getHeight();
	$('#gamePopUpStatus').css("visibility", "visible");
	$('#gamePopUpStatus').css('top', (vh * 0.05) + 'px');
	$('#gamePopUpStatus').css('left', (vw * 0.05) + 'px');
	$('#gamePopUpStatus').height(vh * 0.25);
	$('#gamePopUpStatus').width(vw * 0.8);
	var html = '<div id="statusContainer"><p>' + data.message + '</p>\
		<input id="statusConfirm" type="button" class="containsTextNormal" value="OK" /></div>';
	$('#gamePopUpStatus').html(html);
	$('#gamePopUpStatus').width($('#statusContainer').width() * 1.1);
	$('#gamePopUpStatus').height($('#statusContainer').height() * 1.5);
	$('#statusButtonContain').css('margin', '0 auto');
	$('#gamePopUpStatus').css('top', ((vh / 2) - ($('#gamePopUpStatus').height() / 2)) + 'px');
	$('#gamePopUpStatus').css('left', ((vw / 2) - ($('#gamePopUpStatus').width() / 2)) + 'px');
	$('#gamePopUpStatus').css('text-align', 'center');
}

function popUpDestroy() {
	$('#gamePopUp').css("visibility", "hidden");
	$('#gamePopUp').html("");
	$('#gamePopUp').height(0);
	$('#gamePopUp').width(0);
}

function popUpCreate(type, data) {
	var vw = HoLEngine.getWidth();
	var vh = HoLEngine.getHeight();

	fadeView({ alpha: { start: 0, end: 0.5 }, fadeTime: 300 });
	if (HoLEngine.fadeState.overlay) {
		HoLEngine.fadeState.overlay.eventMode = 'static';
		HoLEngine.fadeState.overlay.on('pointerup', function() {
			fadeView({ alpha: { start: 0.5, end: 0 }, fadeTime: 300 });
			popUpDestroy();
		});
	}

	if (type == 'endGame') {
		$('#gamePopUp').css("visibility", "visible");
		$('#gamePopUp').css('top', (vh * 0.05) + 'px');
		$('#gamePopUp').css('left', (vw * 0.05) + 'px');
		$('#gamePopUp').height(vh * 0.8);
		$('#gamePopUp').width(vw * 0.9);
		if (currentRoom == "x0y0z0") {
			var isHome = true;
			var lostClass = null;
			var textLost = ['Home', 'Safe', 'At Base', 'Known', 'Found'];
			textLost = textLost[Math.floor(Math.random() * textLost.length)];
			var leavingMessage = "End game now to save your achivements. Or continue to try increase them but be <strong>WARNED</strong> if you get lost your achivements are lost with you!";
		}
		else {
			var isHome = false;
			var lostClass = "endGamePopUpTableColoured";
			var textLost = ['LOST', 'AWOL', 'Missing', 'Lost', 'Unknown', 'Adrift', 'Disoriented', 'Vanished', 'Wandering', 'Wherabouts Unknown', 'Missing Presumed Dead', 'MIA', '???'];
			textLost = textLost[Math.floor(Math.random() * textLost.length)];
			var leavingMessage = "Lost? Cannot find your way? To many dead end corridors? Nothing looks farmilliar?<br /><br /> <strong>CAUTION</strong> all achivements from this exploration will be lost.";
		}

		var rank = getRank(userPlayer.score.actual);
		var userPlayerSaved = JSON.parse(localStorage.playerSaveData);
		var totalRank = getRank((parseInt(userPlayerSaved.score) + userPlayer.score.actual));
		if (isHome) {
			$('#gamePopUp').html('<table id="endGamePopUpTable"><tr><th colspan="4"><strong>You have made it back to your starting room.</strong></th></tr><tr><td colspan="4"></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="2">Current Status:</td><td colspan="1" align="center" class="popUpValue ' + lostClass + ' ">' + textLost + '</td><td></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="3">Rooms explored:</td><td class="popUpValue">' + userPlayer.score.actual + '</td></tr><tr><td colspan="3">All time rooms explored:</td><td class="popUpValue">' + (parseInt(userPlayerSaved.score) + userPlayer.score.actual) + '</td></tr><tr><td colspan="4"></td></tr><tr><td colspan="3">Levels achieved this exploration:</td><td class="popUpValue">' + rank.currentLevel + '</td></tr><tr><td colspan="3">Rooms required to level up:</td><td class="popUpValue">' + rank.difference + '</td></tr><tr><td colspan="3">New overall rank:</td><td class="popUpValue">' + totalRank.currentLevel + '</td></tr><tr><td colspan="3">Rooms required to level up:</td><td class="popUpValue">' + totalRank.difference + '</td></tr><tr><td colspan="4"></td></tr><tr><td colspan="4"></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="4" align="center">' + leavingMessage + '</td></tr><tr id="popUpBtnRow"><td colspan="2" align="center" class="noBorder"><div class="popUpImgContain" id="popUpConBtnImg"></div></td><td class="noBorder"></td><td class="noBorder"><div class="popUpImgContain"  id="popUpEndBtnImg"></div></td></tr></table>');
		}
		else {
			rank = getRank(userPlayer.score.visible);
			totalRank = getRank((parseInt(userPlayerSaved.score) + userPlayer.score.visible));
			$('#gamePopUp').html('<table id="endGamePopUpTable"><tr><th colspan="4"><strong>Are you sure you are ready to leave?</strong></th></tr><b><tr><td colspan="4"></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="2">Current Status:</td><td colspan="1" align="center" class="popUpValue ' + lostClass + ' ">' + textLost + '</td><td></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="3">Rooms explored:</td><td class="popUpValue">' + userPlayer.score.visible + '</td></tr><tr><td colspan="3">All time rooms explored:</td><td class="popUpValue">' + (parseInt(userPlayerSaved.score) + userPlayer.score.visible) + '</td></tr><tr><td colspan="4"></td></tr><tr><td colspan="3">Level:</td><td class="popUpValue">' + rank.currentLevel + '</td></tr><tr><td colspan="3">Rooms required to level up:</td><td class="popUpValue">' + rank.difference + '</td></tr><tr><td colspan="3">New overall rank:</td><td class="popUpValue">' + totalRank.currentLevel + '</td></tr><tr><td colspan="3">Rooms required to level up:</td><td class="popUpValue">' + totalRank.difference + '</td></tr><tr><td colspan="4"></td></tr><tr><td colspan="4"></td></tr><tr><td colspan="4"><hr></td></tr><tr><td colspan="4" align="center">' + leavingMessage + '</td></tr><tr id="popUpBtnRow"><td colspan="2" class="noBorder"><div class="popUpImgContain" id="popUpConBtnImg"></div></td><td class="noBorder"></td><td class="noBorder"><div class="popUpImgContain"  id="popUpEndBtnImg"></div></td></tr></b></table>');
		}

		$('#popUpEndBtnImg').height(_tileSize);
		$('#popUpConBtnImg').height(_tileSize);
		$('#popUpBtnRow').height(_tileSize + 2);
	}
	else if (type == 'hintRoom') {
		$('#gamePopUp').css("visibility", "visible");
		$('#gamePopUp').css('top', (vh * 0.33) + 'px');
		$('#gamePopUp').css('left', (vw * 0.05) + 'px');
		$('#gamePopUp').height(vh * 0.15);
		$('#gamePopUp').width(vw * 0.9);

		var visited = (rooms[currentRoom].visited);
		if (visited == 1) {
			$('#gamePopUp').html('<center><b>This is the FIRST time this room has been visited.</b></center>');
		}
		else {
			$('#gamePopUp').html('<center><b>This room HAS been visited previously.</b></center>');
		}
	}
	else if (type == 'userFound') {
		$('#gamePopUp').css("visibility", "visible");
		$('#gamePopUp').css('top', (vh * 0.25) + 'px');
		$('#gamePopUp').css('left', (vw * 0.05) + 'px');
		$('#gamePopUp').height(vh);
		$('#gamePopUp').width(vw * 0.5);
		if (typeof data === 'undefined') {
			data = { userName: "", deviceUUID: "" };
		} else {
			if (typeof data.userName === 'undefined') data.userName = "";
			if (typeof data.deviceUUID === 'undefined') data.deviceUUID = "";
		}
		var html = '<table id="inputLoginForm"><tr><td colspan="2"><p class="containsTextNormalSmall">This device has the following user name associated with it.</p></td></tr><tr><td class="containsTextNormal">Username: </td><td><input id="inputLoginUsername" class="inputFormSQL" type="text" value="' + data.username + '"/><input id="inputLoginUUID" class="inputFormSQL" type="hidden" value="' + data.deviceUUID + '"/></td></tr><tr><td colspan="2"><p class="containsTextNormalSmall">Click Continue to keep using this name or Change to update your username.</p></td></tr><tr><td><center><input id="inputLoginSubmitYes" type="button" class="containsTextNormal" value="Continue" /><input id="inputLoginSubmitNo" type="button" class="containsTextNormal" value="Change" /></center></td></tr></table>';
		$('#gamePopUp').html(html);
		$('#gamePopUp').width($('#inputLoginForm').width() * 1.1);
		$('#gamePopUp').height($('#inputLoginForm').height() * 1.5);
		$('#gamePopUp').css('top', ((vh / 2) - ($('#gamePopUp').height() / 2)) + 'px');
		$('#gamePopUp').css('left', ((vw / 2) - ($('#gamePopUp').width() / 2)) + 'px');
	}
	else if (type == 'register') {
		$('#gamePopUp').css("visibility", "visible");
		$('#gamePopUp').css('top', (vh * 0.25) + 'px');
		$('#gamePopUp').css('left', (vw * 0.05) + 'px');
		$('#gamePopUp').height(vh);
		$('#gamePopUp').width(vw * 0.5);
		if (typeof data === 'undefined') {
			data = { userName: "", deviceUUID: "" };
		} else {
			if (typeof data.userName === 'undefined') data.userName = "";
			if (typeof data.deviceUUID === 'undefined') data.deviceUUID = "";
		}
		var html = '<form id="userRefistration"><table id="inputregistrationForm"><tr><td colspan="2"><p class="containsText">Account Registration</p></td></tr><tr><td class="containsTextNormal">Username: </td><td><input id="inputRegisterUsername" class="inputFormSQL" type="text" value="' + data.userName + '"/><input id="inputRegisterUUID" class="inputFormSQL" type="hidden" value="' + data.deviceUUID + '"/></td></tr><tr><td><p>Already Registerd? <a id="inputRegisterLoginForm" href="#">Login Here</a></p></td><td><center><input id="inputRegisterSubmit" type="button" class="containsTextNormal" value="Register" /></center><center><input id="inputRegisterClose" type="button" class="containsTextNormal" value="Close" /></center></td></tr></table></form>';
		$('#gamePopUp').html(html);
		$('#gamePopUp').width($('#inputregistrationForm').width() * 1.1);
		$('#gamePopUp').height($('#inputregistrationForm').height() * 1.5);
		$('#gamePopUp').css('top', ((vh / 2) - ($('#gamePopUp').height() / 2)) + 'px');
		$('#gamePopUp').css('left', ((vw / 2) - ($('#gamePopUp').width() / 2)) + 'px');
	}
	else if (type == 'tutorial_1') { tutorial_1(); }
	else if (type == 'tutorial_2') { tutorial_2(); }
	else if (type == 'tutorial_3') { tutorial_3(); }
	else if (type == 'tutorial_4') { tutorial_4(); }
	else if (type == 'tutorial_5') { tutorial_5(); }
	else if (type == 'tutorial_6') { tutorial_6(); }
	else if (type == 'options') {
		$('#gamePopUp').css("visibility", "visible");
		$('#gamePopUp').css('top', (vh * 0.25) + 'px');
		$('#gamePopUp').css('left', (vw * 0.05) + 'px');
		$('#gamePopUp').height(vh);
		$('#gamePopUp').width(vw * 0.5);

		var html = '<form id="Options"><table id="optionsForm"><tr><td colspan="2"><p class="containsText">Game Options</p></td></tr><tr><td class="containsTextNormal">Movement Speed: </td></tr><tr><td class="containsTextNormal">Music: </td></tr><tr><td class="containsTextNormal">Door Sound: </td></tr><tr><td class="containsTextNormal">Foot Steps: </td></tr><tr><td class="containsTextNormal">All Sounds: </td></tr><tr><td><center><input id="optionsSubmit" type="button" class="containsTextNormal" value="Save" /></center></td></tr></table></form>';
		$('#gamePopUp').html(html);
		$('#gamePopUp').width($('#optionsForm').width() * 4);
		$('#gamePopUp').height($('#optionsForm').height() * 2.5);
		$('#gamePopUp').css('top', ((vh / 2) - ($('#gamePopUp').height() / 2)) + 'px');
		$('#gamePopUp').css('left', ((vw / 2) - ($('#gamePopUp').width() / 2)) + 'px');
	}
	mobileFontSize();
}

function mobileFontSize() {
	$('.containsText').css({ 'font-size': (_tileSize * 0.75) + 'px' });
	$('#endGamePopUpTable td').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#endGamePopUpTable th').css({ 'font-size': (_tileSize * 0.45) + 'px' });
}

function updateRoomHints(amount) {
	if (!hudElements.btnHintRoom) return;
	if (hudElements.btnHintRoomAmt) {
		hudElements.btnHintRoomAmt.destroy();
		hudElements.btnHintRoomAmt = null;
	}
	if (amount == 0) {
		hudElements.btnHintRoom.texture = HoLEngine.textures.ui_room_off || hudElements.btnHintRoom.texture;
	}
	else {
		hudElements.btnHintRoom.texture = HoLEngine.textures.ui_room_on || hudElements.btnHintRoom.texture;
		var txt = new PIXI.Text(String(amount), {
			fontFamily: 'monospace',
			fontWeight: 'bold',
			fontSize: Math.max(12, Math.round(_tileSize / 4)),
			fill: 0xffffff
		});
		txt.x = hudElements.btnHintRoom.x + hudElements.btnHintRoom.width * 0.75;
		txt.y = hudElements.btnHintRoom.y + hudElements.btnHintRoom.height * 0.1;
		HoLEngine.layers.hud.addChild(txt);
		hudElements.btnHintRoomAmt = txt;
	}
}

function updateDoorHints(amount) {
	if (!hudElements.btnHintDoors) return;
	if (hudElements.btnHintDoorsAmt) {
		hudElements.btnHintDoorsAmt.destroy();
		hudElements.btnHintDoorsAmt = null;
	}
	if (amount == 0) {
		hudElements.btnHintDoors.texture = HoLEngine.textures.ui_door_off || hudElements.btnHintDoors.texture;
		return;
	}
	else {
		hudElements.btnHintDoors.texture = HoLEngine.textures.ui_door_on || hudElements.btnHintDoors.texture;
		var txt = new PIXI.Text(String(amount), {
			fontFamily: 'monospace',
			fontWeight: 'bold',
			fontSize: Math.max(12, Math.round(_tileSize / 4)),
			fill: 0xffffff
		});
		txt.x = hudElements.btnHintDoors.x + hudElements.btnHintDoors.width * 0.75;
		txt.y = hudElements.btnHintDoors.y + hudElements.btnHintDoors.height * 0.1;
		HoLEngine.layers.hud.addChild(txt);
		hudElements.btnHintDoorsAmt = txt;
	}
}

function optionsMenu() {
	alert(localStorage.playerUUID);
}

function displayAccounts() {
	if (typeof SERVERNAME == 'undefined') { return false; }
	var vw = HoLEngine.getWidth();
	var vh = HoLEngine.getHeight();
	$('#accountsContainer').css("visibility", "visible");
	$('#accountsContainer').css('top', '0px');
	$('#accountsContainer').height(vh * 0.25);
	$('#accountsContainer').width(vw * 0.8);
	$('#accountsContainer').css('left', (vw - $('#accountsContainer').width()) + 'px');
	var logedin = (typeof sessionStorage.username !== 'undefined');
	var html;
	if (logedin) {
		var roomJumeUser = localStorage.username;
		html = '<div id="accountsDivs"><p>' + roomJumeUser + ' is logged in. <a id="accountsLogout" href="#">logout</a></p></div>';
	}
	else {
		html = '<a id="accountsRegister" href="#">Register/Login</a></div>';
		if (typeof localStorage.username !== 'undefined') {
			popUpCreate('register', { "userName": localStorage.username });
		} else {
			popUpCreate('register');
		}
	}
	$('#accountsContainer').html(html);
	$('#accountsContainer').height($('#accountsDivs').height());
}

function hideAccounts() {
	$('#accountsContainer').css("visibility", "hidden");
	$('#accountsContainer').html("");
	$('#accountsContainer').height(0);
	$('#accountsContainer').width(0);
}

function accountsClickHandlers() {
	$("#accountsContainer").on('mouseup', '#accountsRegister', function() {
		if (typeof localStorage.username !== 'undefined') {
			popUpCreate('register', { "userName": localStorage.username });
		} else {
			popUpCreate('register');
		}
	});

	$("#accountsContainer").on('mouseup', '#accountsLogout', function() {
		sessionStorage.removeItem('username');
		displayAccounts();
	});
}
