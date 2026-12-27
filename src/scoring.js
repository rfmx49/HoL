function computeScore() {
	// player has just entered a room.
	userPlayer.score.visible++;
	userPlayer.score.fluffCount++;
	if (userPlayer.score.fluffCount >= userPlayer.score.fluff) {
		userPlayer.score.visible = userPlayer.score.actual;
		if (userPlayer.score.visible > 12) {
			userPlayer.score.fluff = Math.floor(roomRandom() * 7) + 4;
		}
		else {
			userPlayer.score.fluff = 0;
		}
		userPlayer.score.fluffCount = 0;

		displayRank();

		var progressScore = getRank(userPlayer.score.actual);
		userPlayer.score.percent = (100 / (progressScore.nextLvlRooms - progressScore.pastLvlRooms)) * (userPlayer.score.actual - progressScore.pastLvlRooms);
	}
	else {
		userPlayer.score.percent = userPlayer.score.percent + ((100 - userPlayer.score.percent) / userPlayer.score.fluff);
	}
	setTimeout(function() {
		displayScore(userPlayer.score.percent);
	}, 250);
}

function displayScore(score) {
	if (typeof hudElements !== 'undefined' && hudElements.scoreFill) {
		var pct = Math.max(0, Math.min(100, parseFloat(score) || 0)) / 100;
		var targetW = hudElements.scoreMaxW * pct;
		HoLEngine.tween(hudElements.scoreFill, { width: targetW }, 200);
	}
}

function displayRank() {
	var rank = getRank(userPlayer.score.actual);
	drawRank(rank.currentLevel);

	if (userPlayer.score.rank != rank.currentLevel) {
		if (userPlayer.score.rank < 5 && rank.currentLevel >= 5) {
			awardHint();
		}
		if (userPlayer.score.rank < 9 && rank.currentLevel >= 9) {
			awardHint();
		}
		if (userPlayer.score.rank < 14 && rank.currentLevel >= 14) {
			awardHint();
		}
		if (userPlayer.score.rank < 16 && rank.currentLevel >= 16) {
			awardHint();
		}
		if (rank.currentLevel > 16) {
			if (userPlayer.score.rank <= 16) {
				userPlayer.score.rank = 16;
			}
			for (userPlayer.score.rank; userPlayer.score.rank < rank.currentLevel; userPlayer.score.rank++) {
				awardHint();
			}
		}
	}
	userPlayer.score.rank = rank.currentLevel;
}

function awardHint() {
	var decider = Math.floor(roomRandom() * 2);
	if (decider) {
		userPlayer.hints.room++;
		console.log("Room hint awarded");
		playSound("award_hint");
		if (hudElements.btnHintRoomAmt) {
			hudElements.btnHintRoomAmt.visible = false;
		}
		if (hudElements.btnHintRoom) {
			var btnR = hudElements.btnHintRoom;
			var origY = btnR.y;
			HoLEngine.tween(btnR, { width: _tileSize * 2.2, height: _tileSize * 2.2, y: origY - _tileSize * 0.4 }, 200, function() {
				HoLEngine.tween(btnR, { width: _tileSize * 1.5, height: _tileSize * 1.5, y: origY }, 350, function() {
					updateRoomHints(userPlayer.hints.room);
				});
			});
		}
	}
	else {
		userPlayer.hints.door++;
		console.log("Door hint awarded");
		playSound("award_hint");
		if (hudElements.btnHintDoorsAmt) {
			hudElements.btnHintDoorsAmt.visible = false;
		}
		if (hudElements.btnHintDoors) {
			var btnD = hudElements.btnHintDoors;
			var origYD = btnD.y;
			HoLEngine.tween(btnD, { width: _tileSize * 2.2, height: _tileSize * 2.2, y: origYD - _tileSize * 0.4 }, 200, function() {
				HoLEngine.tween(btnD, { width: _tileSize * 1.5, height: _tileSize * 1.5, y: origYD }, 350, function() {
					updateDoorHints(userPlayer.hints.door);
				});
			});
		}
	}
}

function getRank(rooms) {
	var nextLvl = {};
	if (rooms <= 2) {
		nextLvl = { currentLevel: 1, nextLvlRooms: 3, difference: 3 - rooms, pastLvlRooms: 0 };
		return nextLvl;
	}
	else if (rooms <= 4) {
		nextLvl = { currentLevel: 2, nextLvlRooms: 5, difference: 5 - rooms, pastLvlRooms: 3 };
		return nextLvl;
	}
	else if (rooms == 0) {
		nextLvl = { currentLevel: 0, nextLvlRooms: 1, difference: 1, pastLvlRooms: 0 };
		return nextLvl;
	}
	var degree = [];
	degree[1] = 1;
	degree[2] = 3;
	var max = false;
	var weight;
	var level = 3;
	var pastLvlRooms = 5;
	while (max == false) {
		weight = 0.1 * Math.pow(0.924, (level - 3));
		degree[level] = degree[level - 1] + ((degree[level - 1] - degree[level - 2]) * (1 + weight));
		if (Math.round(degree[level]) > rooms) {
			console.log('level is ' + (level - 1));
			nextLvl = { currentLevel: level - 1, nextLvlRooms: Math.round(degree[level]), difference: Math.round(degree[level]) - rooms, pastLvlRooms: pastLvlRooms };
			return nextLvl;
		}
		pastLvlRooms = Math.round(degree[level]);
		level++;
	}
}

function saveHighScores() {
	var score = [];
	score.push({ seed: gameSeed, score: userPlayer.score.actual, rank: getRank(userPlayer.score.actual).currentLevel, date: "date" });
	score.sort(function(a, b) { return b.score - a.score; });
}

function initScore() {
	var x = hudElements.headerX;
	var y = hudElements.headerY;
	var w = _tileSize * 6;
	var h = _tileSize * 0.75;

	var scoreContainer = new PIXI.Container();
	scoreContainer.x = x;
	scoreContainer.y = y;
	HoLEngine.layers.hud.addChild(scoreContainer);
	hudElements.scoreContainer = scoreContainer;

	var bg = new PIXI.Graphics();
	bg.beginFill(0x0b0c12, 0.75);
	bg.drawRect(4, 4, w - 8, h - 8);
	bg.endFill();
	scoreContainer.addChild(bg);

	var fill = new PIXI.Graphics();
	fill.beginFill(0x343fbc, 1);
	fill.drawRect(0, 0, w, h);
	fill.endFill();
	fill.width = 0;
	scoreContainer.addChild(fill);
	hudElements.scoreFill = fill;
	hudElements.scoreMaxW = w;

	var border = new PIXI.Sprite(HoLEngine.textures.score_progress || PIXI.Texture.WHITE);
	border.width = w;
	border.height = h;
	scoreContainer.addChild(border);
	hudElements.scoreBorder = border;

	drawRank(1);
}

function drawRank(rank) {
	if (!hudElements.scoreContainer) return;
	if (hudElements.rankContainer) {
		hudElements.scoreContainer.removeChild(hudElements.rankContainer);
		hudElements.rankContainer.destroy({ children: true });
	}

	var rankColours = [0xE9E74A, 0xEE5E9F, 0xFFDD2A, 0xF59DB9, 0xF9A55B, 0xD0E17D, 0x36A9CE, 0xEF5AA1, 0xAE86BC, 0xFFDF25, 0x56C4E8, 0xD0E068, 0xCD9EC0, 0xED839D, 0xFFE476, 0xCDDD73, 0xF35F6D, 0xFAA457, 0x35BEB7, 0xD189B9, 0x99C7BC, 0x89B18C, 0x738FA7, 0x8A8FA3, 0x82ACB8, 0xF9D6AC, 0xE9B561, 0xE89132, 0xDA7527, 0xDEAC2F, 0xBAB7A9, 0xBFB4AF, 0xCDC4C1, 0xCFB69E, 0xD0AD87];
	var tempRank = String(rank);
	tempRank = parseInt(tempRank.substring(tempRank.length - 2, tempRank.length), 10);
	var rankColour = rankColours[Math.round(tempRank / 2.5)] || 0xE9E74A;

	var rw = _tileSize * 0.75;
	var rh = _tileSize * 0.75;
	var rx = _tileSize * 0.5;
	var ry = 0;

	var rc = new PIXI.Container();
	rc.x = rx;
	rc.y = ry;
	hudElements.scoreContainer.addChild(rc);
	hudElements.rankContainer = rc;

	var border = new PIXI.Graphics();
	border.beginFill(0x000000, 1);
	border.drawRect(-2, -2, rw + 4, rh + 4);
	border.endFill();
	rc.addChild(border);

	var body = new PIXI.Graphics();
	body.beginFill(rankColour, 1);
	body.drawRect(0, 0, rw, rh);
	body.endFill();
	rc.addChild(body);

	var glue = new PIXI.Graphics();
	glue.beginFill(0x000000, 0.12);
	glue.drawRect(0, 0, rw, rh * 0.22);
	glue.endFill();
	rc.addChild(glue);

	var txt = new PIXI.Text(String(rank), {
		fontFamily: 'WarenhausTypenhebelStandard, Georgia, serif',
		fontSize: Math.max(12, Math.round(_tileSize * 0.5)),
		fontWeight: 'bold',
		fill: 0x111111
	});
	txt.anchor.set(0.5);
	txt.x = rw / 2;
	txt.y = rh / 2 + 2;
	rc.addChild(txt);
}
