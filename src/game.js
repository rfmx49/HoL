// Main PixiJS Game scene
function startGameScene() {
	HoLEngine.currentScene = 'Game';
	HoLEngine.clearMenu();
	HoLEngine.clearWorld();
	HoLEngine.clearHud();
	fadeView({alpha: {start: 0, end: 1}, toggle: {active: true, delay: 250, restartTime: 500}, fadeTime: 100});
	setTimeout(function() {
		continueLoading();
	}, 120);
}

function continueLoading() {
	hideAccounts();

	// Load Sounds
	loadSounds();
	// clearAll room variables
	rooms = [];
	currentRoom = null;
	lastRoom = null;
	lastDoor = null;
	firstRun = true;
	lastPos = new Position(0, 0, 0);
	playerRoomPos = null;

	// create UI
	initUi();

	// generate first room
	generateRoom();

	// Check/create localStorage player Save Data
	if ((typeof (localStorage.playerSaveData) == "undefined")) {
		var userPlayerSaved = new playerSaveObj();
		localStorage.playerSaveData = JSON.stringify(userPlayerSaved);
		localStorage.playerUUID = uuid();
	}
	else {
		var userPlayerSaved = JSON.parse(localStorage.playerSaveData);
		if (userPlayerSaved.active) {
			userPlayerSaved.disconnected = userPlayerSaved.disconnected + 1;
			userPlayerSaved.active = true;
			localStorage.playerSaveData = JSON.stringify(userPlayerSaved);
		}
	}

	// reset score values
	userPlayer.score.actual = 0;
	userPlayer.score.visible = 0;
	returnedHome();
	firstRun = false;
	localStorage.lastSeed = gameSeed;
	DEBUGinstructions = [];
	DEBUGreplay = [];

	hintRandom = new Math.seedrandom(gameSeed);
	console.log("Done everything");
	if (_tutorial) { tutWelcome(); }
}

function gameNewRoom() {
	if (generateRoom() == false) {
		console.log('genroom has returned FALSE');
		return;
	}
	if (currentRoom != 'x0y0z0') {
		pathFindFireRoute();
		getFreeFloorSpace();
		placeFurniture();
		computeScore();
		changeHomeButton();
		rooms[currentRoom].visited++;
		if (!isSoundPlaying('music_creepy')) {
			playMusic();
		}
	}
	else {
		returnedHome();
	}
}

function debugGoBack() {
	HoLEngine.clearWorld();
	userPlayer.pos = userPlayer.last.pos;
	lastDoor = 0;
	gameNewRoom();
}

function returnedHome() {
	userPlayer.score.visible = userPlayer.score.actual;
	if (userPlayer.score.visible > 10) {
		userPlayer.score.fluff = Math.floor(roomRandom() * 7) + 4;
	}
	else {
		userPlayer.score.fluff = 0;
	}
	userPlayer.score.fluffCount = 0;

	displayScore(userPlayer.score.visible);
	displayRank();

	var doors = getAllDoors();
	if (Object.keys(rooms).length != 1) {
		userPlayer.score.potentialLost = userPlayer.score.actual;
		changeHomeButton(true);
		if (_tutorial != 6) {
			popUpCreate("endGame");
		}
	}

	stopMusic();

	for (var n = 0; n < doors.length; n++) {
		doors[n] = getInFront('door', doors[n].y, doors[n].x);
		if (HoLEngine.roomContainer) {
			var t = HoLEngine.roomTiles[doors[n].y + '_' + doors[n].x];
			var tx = t ? t._x : doors[n].x * _tileSize;
			var ty = t ? t._y : doors[n].y * _tileSize;
			var homeIcon = new PIXI.Sprite(HoLEngine.textures.ui_home || PIXI.Texture.WHITE);
			homeIcon.x = tx;
			homeIcon.y = ty;
			homeIcon.width = _tileSize;
			homeIcon.height = _tileSize;
			homeIcon.alpha = 0.55;
			homeIcon.zIndex = 25;
			HoLEngine.roomContainer.addChild(homeIcon);
		}
	}
}

function createPlayerEntHome() {
	var doorZero = getAllDoors()[0];
	doorZero = getInFront('door', doorZero.y, doorZero.x);
	playerRoomPos = new Position(doorZero.x, doorZero.y, 0);
}

function createPlayerEnt() {
	if (Object.keys(rooms).length == 1) { createPlayerEntHome(); }
	else { fadeView({alpha: {start: 1, end: 0}, fadeTime: 500}); }

	playerEntity = createPlayerEntity(playerRoomPos.x * _tileSize, playerRoomPos.y * _tileSize, userPlayer.rotation);
	if (HoLEngine.roomContainer) {
		HoLEngine.roomContainer.addChild(playerEntity.shadow);
		HoLEngine.roomContainer.addChild(playerEntity.sprite);
	}

	setTimeout(function() {
		passingThroughDoor = false;
	}, 250);

	console.log("player created");
}

function playerEnterRoom() {
	console.log("Player Entered Room");
	var newPos = getInFront("player");
	changeDoor(playerRoomPos.y, playerRoomPos.x, "opened", true);
	var targetTile = HoLEngine.roomTiles[newPos.y + '_' + newPos.x];
	if (targetTile) targetTile.clickEvent();
	setTimeout(function() {
		changeDoor(playerRoomPos.y, playerRoomPos.x, "close", true);
		tutorial_check();
	}, 250, playerRoomPos);
}

function reCenterPlayer() {
	// Kept for compatibility
}

function getInFront(id, y, x) {
	if (id == "player") {
		var direction = playerEntity.rotation;
		var xPos = playerRoomPos.x;
		var yPos = playerRoomPos.y;
	}
	else if (id == "door") {
		var direction = floorMap[y][x].substring(2, 1);
		var xPos = x;
		var yPos = y;
	}
	var newPos = {};
	switch (direction) {
		case 0:
		case "b":
			newPos.x = xPos;
			newPos.y = yPos - 1;
			newPos.rotation = 0;
			break;
		case 90:
		case "l":
			newPos.x = xPos + 1;
			newPos.y = yPos;
			newPos.rotation = 90;
			break;
		case 180:
		case "a":
			newPos.x = xPos;
			newPos.y = yPos + 1;
			newPos.rotation = 180;
			break;
		case 270:
		case "r":
			newPos.x = xPos - 1;
			newPos.y = yPos;
			newPos.rotation = 270;
			break;
		default:
			console.log("Error direction not reconized " + direction);
			break;
	}
	return newPos;
}

function debugDrawFireRoute() {
	for (var i = 0; i < objectMap.length; i++) {
		for (var n = 0; n < objectMap[i].length; n++) {
			if (objectMap[i][n] == "FR") {
				var t = HoLEngine.roomTiles[i + "_" + n];
				if (t) t.mouseOverEvent();
			}
		}
	}
}

function hintShowRoom() {
	if (userPlayer.hints.room >= 1) {
		popUpCreate('hintRoom');
		userPlayer.hints.room--;
	}
}

function hintShowDoors() {
	if (userPlayer.hints.door >= 1) {
		setTimeout(function() {
			for (var n = 0; n < rooms[currentRoom].doors.length; n++) {
				var dPos = rooms[currentRoom].doors[n].roomPos;
				changeDoor(dPos.y, dPos.x, 'open');
				var t = HoLEngine.roomTiles[dPos.y + "_" + dPos.x];
				if (t) t.mouseOverEvent();
			}
		}, 250);
		userPlayer.hints.door--;
	}
}
