var hudElements = {};

function removeSeedInput() {
	$('#inputSeed').remove();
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
	const UI = HOLUI;
	const panelW = Math.min(440, vw - 32);
	const panelH = Math.min(500, vh - 32);

	const panelX = Math.round((vw - panelW) / 2);
	const panelY = Math.round((vh - panelH) / 2);

	const btnW = panelW - 60;
	const btnH = Math.min(
		48,
		Math.max(34, (panelH - 180) / 6)
	);

	const gap = 10;

	const btnX = panelX + 30;
	const btnY = panelY + 130;

	HOLUI.Draw.background(menu, vw, vh);

	// Main menu panel
	HOLUI.Draw.panel(
		menu,
		panelX,
		panelY,
		panelW,
		panelH
	);

	HOLUI.Draw.text(
		menu,
		'HALLS OF LEAVES',
		vw / 2,
		panelY + 35,
		{
			fontSize: 27,
			bold: true,
			letterSpacing: 3,
			anchor: { x: 0.5, y: 0 }
		}
	);

	HOLUI.Draw.text(
		menu,
		'', //subtitle text
		vw / 2,
		panelY + 73,
		{
			fontSize: 10,
			color: UI.Theme.colors.textMuted,
			letterSpacing: 2,
			anchor: { x: 0.5, y: 0 }
		}
	);

	HOLUI.Draw.separator(
		menu,
		panelX + 25,
		panelY + 105,
		panelW - 50
	);

	function addMenuButton(index, text, icon, action, primary = false) {
		return UI.createButton(menu, {
			x: btnX,
			y: btnY + index * (btnH + gap),
			width: btnW,
			height: btnH,
			text: text,
			icon: icon,
			primary: primary,
			onClick: action
		});
	}

	addMenuButton(0, 'New Game', 'play', function () {
		playSound('menu_select');
		_tutorial = false;
		userPlayer = new playerObj();
		genGameSeed();
		startGameScene();
	}, true);

	addMenuButton(1, 'Continue', 'continue', function () {
		playSound('menu_select');
		_tutorial = false;
		gameSeed = localStorage.lastSeed || gameSeed;
		userPlayer = new playerObj();
		startGameScene();
	});

	addMenuButton(2, 'Challenge', 'trophy', function () {
		playSound('menu_select');
		showChallengeMenu();

	});

	addMenuButton(3, 'Tutorial', 'book', function () {
		playSound('menu_select');
		_tutorial = true;
		gameSeed = 11245;
		userPlayer = new playerObj();
		startGameScene();
	});

	addMenuButton(4, 'Statistics', 'chart', function () {

		playSound('menu_select');

	});

	addMenuButton(5, 'Options', 'settings', function () {
		playSound('menu_select');
		popUpCreate('options');
	});

	HOLUI.Draw.text(
		menu,
		'', //Menu footer text
		vw / 2,
		panelY + panelH - 20,
		{
			fontSize: 9,
			color: UI.Theme.colors.textMuted,
			letterSpacing: 1,
			anchor: { x: 0.5, y: 0.5 }
		}
	);

	function showChallengeMenu() {
		HoLEngine.clearMenu();
		const seedW = panelW - 60;
		const seedH = 42;
		const seedX = panelX + 30;
		const seedY = panelY + 155;

		// Panel
		HOLUI.Draw.background(menu, vw, vh);

		HOLUI.Draw.panel(
			menu,
			panelX,
			panelY,
			panelW,
			panelH
		);

		HOLUI.Draw.text(
			menu,
			'DAILY CHALLENGE',
			vw / 2,
			panelY + 50,
			{
				fontSize: 23,
				bold: true,
				letterSpacing: 2,
				anchor: { x: 0.5, y: 0.5 }
			}
		);

		HOLUI.Draw.text(
			menu,
			'ENTER A SEED OR PLAY TODAY\'S CHALLENGE',
			vw / 2,
			panelY + 85,
			{
				fontSize: 10,
				color: UI.Theme.colors.textMuted,
				anchor: { x: 0.5, y: 0.5 }
			}
		);

		HOLUI.Draw.separator(
			menu,
			panelX + 25,
			panelY + 110,
			panelW - 50
		);

		HOLUI.Draw.panel(
			menu,
			seedX,
			seedY,
			seedW,
			seedH,
			{
				fill: UI.Theme.colors.panelDark,
				shadow: false
			}
		);

		// DOM input positioned over the PixiJS panel
		removeSeedInput();

		$('#bodyContain').append(
			'<input id="inputSeed" class="containsText inputText" type="text" />'
		);

		$('#inputSeed').css({
			left: seedX + 10,
			top: seedY + 7,
			width: seedW - 20,
			height: seedH - 14,
			position: 'fixed',
			zIndex: 110,
			background: 'transparent',
			border: 'none',
			outline: 'none',
			color: '#E5EAF0',
			fontFamily: 'Arial',
			fontSize: '16px',
			textAlign: 'center'
		}).val('DailyChallenge');

		UI.createButton(menu, {
			x: seedX,
			y: panelY + 230,
			width: seedW,
			height: 48,
			text: 'Start Challenge',
			icon: 'play',
			primary: true,

			onClick: function () {
				playSound('menu_select');
				const newSeed = $('#inputSeed').val();
				removeSeedInput();

				if (!newSeed || newSeed === 'DailyChallenge') {
					dailyChallange = true;
					gameSeed = new Date()
						.toISOString()
						.substr(0, 10);
				} else {
					gameSeed = newSeed;
					dailyChallange = false;
				}
				_tutorial = false;
				userPlayer = new playerObj();
				startGameScene();
			}
		});

		UI.createButton(menu, {
			x: seedX,
			y: panelY + 290,
			width: seedW,
			height: 48,
			text: 'Back',
			icon: 'back',

			onClick: function () {
				playSound('menu_select');
				removeSeedInput();
				startMenuScene();
			}
		});
	}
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

	setTimeout(function () {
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
	btnHintDoors.on('pointerup', function () {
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
	btnHintRoom.on('pointerup', function () {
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
	btnHome.on('pointerup', function () {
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

	HoLEngine.tween(overlay, { alpha: options.alpha.end }, options.fadeTime, function () {
		if (options.alpha.end === 0 && !options.toggle.active) {
			overlay.visible = false;
		}
		if (options.toggle.active) {
			var restartTime = options.toggle.restartTime;
			var delay = options.toggle.delay;
			var restartEnd = options.alpha.start;
			var restartStart = options.alpha.end;
			setTimeout(function () {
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
	setTimeout(function () {
		updateDoorHints(userPlayer.hints.door);
		updateRoomHints(userPlayer.hints.room);
	}, 150);
}

function popUpClickHandlers() {
	$("#gamePopUp").on('mouseup', '#popUpEndBtnImg', function () {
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

	$("#gamePopUp").on('mouseup', '#popUpConBtnImg', function () {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		console.log("clicked Continue Game");
		popUpDestroy();
	});

	$("#gamePopUp").on('mouseup', '#inputLoginRegisterForm', function () {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		popUpDestroy();
		popUpCreate('register');
	});

	$("#gamePopUp").on('mouseup', '#inputLoginSubmitYes', function () {
		popUpDestroy();
	});
	$("#gamePopUp").on('mouseup', '#inputLoginSubmitNo', function () {
		getLogin();
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterLoginForm', function () {
		fadeView({ alpha: { start: 1, end: 0 }, fadeTime: 500 });
		popUpDestroy();
		popUpCreate('login');
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterSubmit', function () {
		getRegister();
	});

	$("#gamePopUp").on('mouseup', '#inputRegisterClose', function () {
		fadeView({ alpha: { start: 0.5, end: 0 }, fadeTime: 300 });
		popUpDestroy();
	});

	$("#gamePopUpStatus").on('mouseup', '#statusConfirm', function () {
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
		HoLEngine.fadeState.overlay.on('pointerup', function () {
			fadeView({ alpha: { start: 0.5, end: 0 }, fadeTime: 300 });
			popUpDestroy();
		});
	}

	if (type == 'endGame') {
		HOLUI.Popup.installStyles();
		const isHome = currentRoom === 'x0y0z0';
		const savedData = JSON.parse(
			localStorage.playerSaveData || '{"score":0}'
		);
		const previousScore = parseInt(savedData.score, 10) || 0;
		let textLost;
		let leavingMessage;
		if (isHome) {
			const statuses = [
				'Home',
				'Safe',
				'At Base',
				'Known',
				'Found'
			];
			textLost = statuses[
				Math.floor(Math.random() * statuses.length)
			];
			leavingMessage =
				'You have successfully returned to your starting room. ' +
				'End your exploration now to save your achievements, ' +
				'or continue exploring to improve your score.';
		} else {
			const statuses = [
				'LOST',
				'AWOL',
				'Missing',
				'Unknown',
				'Adrift',
				'Disoriented',
				'Vanished',
				'Wandering',
				'Whereabouts Unknown',
				'MIA',
				'???'
			];
			textLost = statuses[
				Math.floor(Math.random() * statuses.length)
			];
			leavingMessage =
				'Lost? Cannot find your way? Too many dead-end corridors? ' +
				'Nothing looks familiar?';
		}
		// Current exploration statistics
		const roomsExplored = isHome
			? userPlayer.score.actual
			: userPlayer.score.visible;
		const rank = getRank(roomsExplored);
		const totalRooms = previousScore + roomsExplored;
		const totalRank = getRank(totalRooms);
		// Popup dimensions
		const popup = $('#gamePopUp');
		popup.css({
			visibility: 'visible',
			top: (vh * 0.05) + 'px',
			left: (vw * 0.05) + 'px',
			width: (vw * 0.9) + 'px',
			height: (vh * 0.8) + 'px'
		});
		const statusClass = isHome ? 'home' : 'lost';
		const title = isHome
			? 'EXPLORATION COMPLETE'
			: 'END EXPLORATION?';
		const subtitle = isHome
			? 'STARTING LOCATION SUCCESSFULLY REACHED'
			: 'RETURN TO YOUR STARTING LOCATION TO SAVE YOUR PROGRESS';
		const levelLabel = isHome
			? 'Levels achieved this exploration'
			: 'Current level';
		const warning = isHome
			? 'Your achievements will be saved when you end this exploration.'
			: 'CAUTION: Ending this exploration will permanently discard all achievements earned during this run.';
		const html = `
			<div class="hol-popup-header">
				<div class="hol-popup-title">
					<i class="fa-solid ${isHome ? 'fa-house-circle-check' : 'fa-triangle-exclamation'} hol-popup-icon"></i>
					${title}
				</div>
				<div class="hol-popup-subtitle">
					${subtitle}
				</div>
			</div>
			<div class="hol-popup-body">
				<div class="hol-popup-status">
					<span class="hol-popup-status-label">
						Current status
					</span>
					<span class="hol-popup-badge ${statusClass}">
						${textLost}
					</span>
				</div>
				<div class="hol-popup-section-title">
					Exploration statistics
				</div>
				<div class="hol-popup-stats">
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							Rooms explored
						</div>
						<div class="hol-popup-stat-value highlight">
							${roomsExplored}
						</div>
					</div>
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							All-time rooms explored
						</div>
						<div class="hol-popup-stat-value">
							${totalRooms}
						</div>
					</div>
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							${levelLabel}
						</div>
						<div class="hol-popup-stat-value">
							${rank.currentLevel}
						</div>
					</div>
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							Rooms until next level
						</div>
						<div class="hol-popup-stat-value">
							${rank.difference}
						</div>
					</div>
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							New overall rank
						</div>
						<div class="hol-popup-stat-value highlight">
							${totalRank.currentLevel}
						</div>
					</div>
					<div class="hol-popup-stat">
						<div class="hol-popup-stat-label">
							Overall rooms until next level
						</div>
						<div class="hol-popup-stat-value">
							${totalRank.difference}
						</div>
					</div>
				</div>
				<div class="hol-popup-message">
					<i class="fa-solid fa-circle-info hol-popup-icon"></i>
					${leavingMessage}
				</div>
				<div class="hol-popup-warning">
					<i class="fa-solid fa-triangle-exclamation"></i>
					${warning}
				</div>
			</div>
			<div class="hol-popup-footer">
				<button
					type="button"
					id="popUpConBtnImg"
					class="hol-popup-button popUpImgContain"
				>
					<i class="fa-solid fa-arrow-right"></i>
					Continue Exploring
				</button>
				<button
					type="button"
					id="popUpEndBtnImg"
					class="hol-popup-button danger popUpImgContain"
				>
					<i class="fa-solid fa-door-closed"></i>
					End Game
				</button>
			</div>
		`;
		popup.html(html);
		mobileFontSize();
	} else if (type == 'userFound') {
		HOLUI.Popup.installStyles();
		data = data || {};
		const userName = data.userName || '';
		const deviceUUID = data.deviceUUID || '';
		// Escape values before inserting them into HTML attributes.
		function escapeHTML(value) {
			return String(value)
				.replace(/&/g, '&amp;')
				.replace(/</g, '&lt;')
				.replace(/>/g, '&gt;')
				.replace(/"/g, '&quot;')
				.replace(/'/g, '&#039;');
		}
		const popup = $('#gamePopUp');
		const popupW = Math.min(460, vw - 32);
		popup.css({
			visibility: 'visible',
			top: '50%',
			left: '50%',
			width: popupW + 'px',
			height: 'auto',
			maxHeight: (vh * 0.8) + 'px',
			transform: 'translate(-50%, -50%)'
		});
		const html = `
			<div class="hol-popup-header">
				<div class="hol-popup-title">
					<i class="fa-solid fa-user-circle hol-popup-icon"></i>
					USER IDENTIFICATION
				</div>
				<div class="hol-popup-subtitle">
					BUILDING ACCESS MANAGEMENT
				</div>
			</div>
			<div class="hol-popup-body">
				<div class="hol-popup-info">
					This device already has a user profile associated
					with it. You can continue using the existing
					username or change it.
				</div>
				<div class="hol-popup-form-row">
					<label
						class="hol-popup-form-label"
						for="inputLoginUsername"
					>
						Username
					</label>
					<input
						id="inputLoginUsername"
						class="hol-popup-input inputFormSQL"
						type="text"
						maxlength="50"
						value="${escapeHTML(userName)}"
						autocomplete="username"
					/>
					<input
						id="inputLoginUUID"
						class="inputFormSQL"
						type="hidden"
						value="${escapeHTML(deviceUUID)}"
					/>
				</div>
				<div class="hol-popup-message">
					<i class="fa-solid fa-circle-info hol-popup-icon"></i>
					Your username is used to identify your exploration
					records and statistics.
				</div>
			</div>
			<div class="hol-popup-footer">
				<input
					id="inputLoginSubmitYes"
					type="button"
					class="hol-popup-button primary"
					value="Continue"
				/>
				<input
					id="inputLoginSubmitNo"
					type="button"
					class="hol-popup-button"
					value="Change Username"
				/>
			</div>
		`;
		popup.html(html);
		mobileFontSize();
	}
	else if (type == 'hintRoom') {
		HOLUI.Popup.installStyles();
		const visited = rooms[currentRoom].visited;
		const firstVisit = (visited == 1);
		const popup = $('#gamePopUp');
		const popupW = Math.min(520, vw * 0.9);
		const popupH = Math.min(160, vh * 0.25);
		popup.css({
			visibility: 'visible',
			top: ((vh - popupH) / 2) + 'px',
			left: ((vw - popupW) / 2) + 'px',
			width: popupW + 'px',
			height: 'auto',
			maxHeight: 'none',
			transform: 'none'
		});
		const title = firstVisit
			? 'NEW ROOM DISCOVERED'
			: 'ROOM RECORD FOUND';
		const message = firstVisit
			? 'This is the first time this room has been visited.'
			: 'This room has been visited previously.';
		const icon = firstVisit
			? 'fa-door-open'
			: 'fa-clock-rotate-left';
		const status = firstVisit
			? 'FIRST VISIT'
			: 'PREVIOUSLY VISITED';
		const color = firstVisit
			? '#50A879'
			: '#75B9E5';
		const html = `
			<div class="hol-popup-header"
				style="padding: 16px 22px;">
				<div class="hol-popup-title"
					style="font-size: 16px;">
					<i class="fa-solid ${icon}"
					style="color: ${color}; margin-right: 10px;">
					</i>
					${title}
				</div>
			</div>
			<div class="hol-popup-body"
				style="padding: 20px 22px;">
				<div style="
					display: flex;
					align-items: center;
					gap: 15px;
				">
					<div style="
						width: 42px;
						height: 42px;
						flex-shrink: 0;
						display: flex;
						align-items: center;
						justify-content: center;
						background: #17212D;
						border: 1px solid ${color};
						border-radius: 5px;
						color: ${color};
						font-size: 20px;
					">
						<i class="fa-solid ${icon}"></i>
					</div>
					<div style="flex: 1;">
						<div style="
							font-size: 14px;
							font-weight: bold;
							color: #E5EAF0;
							margin-bottom: 6px;
						">
							${message}
						</div>
					</div>
					<div class="hol-popup-badge"
						style="
							background: #17212D;
							color: ${color};
							border: 1px solid ${color};
						">
						${status}
					</div>
				</div>
			</div>
		`;
		popup.html(html);
		mobileFontSize();
	} else if (type == 'register') {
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
	$("#accountsContainer").on('mouseup', '#accountsRegister', function () {
		if (typeof localStorage.username !== 'undefined') {
			popUpCreate('register', { "userName": localStorage.username });
		} else {
			popUpCreate('register');
		}
	});

	$("#accountsContainer").on('mouseup', '#accountsLogout', function () {
		sessionStorage.removeItem('username');
		displayAccounts();
	});
}
