function tutWelcome() {
	setTimeout(function () {
		popUpCreate("tutorial_1");
	}, 500);
}

function tutorial_1() {
	setTimeout(function () {
		tutToggleHints(false);
		tutToggleScore(false);
	}, 500);
	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.2) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.65);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>Welcome to HoL</b></center><div class="tutorialDiv"><p>HoL places you inside a maze of office rooms. Your objective is to visit as many offices as possible. The catch is you must return to same room you began in.</p><p>Sounds easy enough right?</p><p>Well this office building is no ordianry office building, this is no ordianry maze.</p><br /><p><b>Step 1: </b> Explore your first room by clicking/tapping the door in this room.</p><br /><div class="popUpImgContain tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);

	var targetTile = HoLEngine.roomTiles["0_1"];
	if (targetTile && HoLEngine.roomContainer) {
		var mark = new PIXI.Sprite(HoLEngine.textures.tutorialMark || PIXI.Texture.WHITE);
		mark.x = targetTile._x - (_tileSize * 0.25);
		mark.y = targetTile._y - (_tileSize * 0.25);
		mark.width = _tileSize * 2.5;
		mark.height = _tileSize * 2.5;
		mark.zIndex = 80;
		HoLEngine.roomContainer.addChild(mark);
	}
	_tutorial = 2;
}

function tutorial_check() {
	if (_tutorial >= 1) {
		if (_tutorial == 2) { popUpCreate("tutorial_2"); }
		else if (_tutorial == 3) { popUpCreate("tutorial_3"); }
		else if (_tutorial == 4) { popUpCreate("tutorial_4"); }
		else if (_tutorial == 5) { popUpCreate("tutorial_5"); }
		else if (_tutorial == 6 && currentRoom == 0) { popUpCreate("tutorial_6"); }
	}
}

function tutorial_2() {
	setTimeout(function () {
		tutToggleHints(false);
	}, 500);
	tutToggleScore(true);

	if (HoLEngine.roomTiles["5_3"]) {
		HoLEngine.roomTiles["5_3"].customClickHandler = function () {
			popUpCreateStatus({ message: "Please explore a different room." });
		};
	}

	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.2) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.55);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>Easy - now lets get lost.</b></center><div class="tutorialDiv"><p>Your score is tracked in the top left of the screen. Fill up the bar by exploring new rooms to rank up. Note that your scorebar is not always accurate and will update less frequently the more rooms you explore.<br /><p><b>Step 2: </b> Explore another room.</p><br /><div class="popUpImgContain, tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);
	_tutorial = 3;
}

function tutorial_3() {
	setTimeout(function () {
		tutToggleHints(false);
	}, 500);

	if (HoLEngine.roomTiles["1_5"]) {
		HoLEngine.roomTiles["1_5"].customClickHandler = function () {
			popUpCreateStatus({ message: "Please explore a different room." });
		};
	}

	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.3) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.35);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>Hmm - plenty of options now.</b></center><div class="tutorialDiv"><br /><p><b>Step 3: </b> Explore another room.</p><br /><div class="popUpImgContain, tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);
	_tutorial = 4;
}

function tutorial_4() {
	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.3) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.45);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>Lost yet? Can you make it back to the begining?</b></center><div class="tutorialDiv"><br /><p><b>Step 4: </b> Attempt to return back to the original starting location.</p><br /><div class="popUpImgContain, tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);
	_tutorial = 5;
}

function tutorial_5() {
	setTimeout(function () {
		tutToggleHints(true);
	}, 500);
	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.15) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.6);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>Don\'t remember? Need help?</b></center><div class="tutorialDiv"><p>There are two types of hints in HoL.<ul><li><b>Reveal Doors</b> - <i>This hint will reval all doors in this room you have passed through.</i></li><li><b>Reveal Room</b> - <i>This hint tells you if you have prevoiusly visited this room before.</i></li></ul>Hints are awared by increasing your rank.</p><p>At any time you can click the Home icon in the bottom right to see your current stats and also to give up if your are lost.<br /><p><b>Step 5: </b> Attempt to return back to the original starting location.</p><br /><div class="popUpImgContain, tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);
	_tutorial = 6;
}

function tutorial_6() {
	var vh = HoLEngine.getHeight();
	var vw = HoLEngine.getWidth();
	$('#gamePopUp').css("visibility", "visible");
	$('#gamePopUp').css('top', (vh * 0.15) + 'px');
	$('#gamePopUp').css('left', (vw * 0.05) + 'px');
	$('#gamePopUp').height(vh * 0.6);
	$('#gamePopUp').width(vw * 0.9);

	$('#gamePopUp').html('<center><b>You made it! Welcome back?</b></center><div class="tutorialDiv"><p>If you are satisifed with your score you can end the game by clicking the House icon in the lower right. if you want to improve your score you can go back out and explore some more.</p><br /><p><b>Step 6: </b> End your game.</p><br /><div class="popUpImgContain, tutorialImageCenter" id="popUpConBtnImg"></div></div>');

	$('.tutorialDiv').css({ 'font-size': (_tileSize * 0.4) + 'px' });
	$('#popUpConBtnImg').height(_tileSize);
	_tutorial = 0;
}

function tutToggleHints(toggle) {
	var a = toggle ? 1 : 0;
	if (hudElements.btnHintRoom) hudElements.btnHintRoom.alpha = a;
	if (hudElements.btnHintRoomAmt) hudElements.btnHintRoomAmt.alpha = a;
	if (hudElements.btnHintDoors) hudElements.btnHintDoors.alpha = a;
	if (hudElements.btnHintDoorsAmt) hudElements.btnHintDoorsAmt.alpha = a;
}

function tutToggleScore(toggle) {
	var a = toggle ? 1 : 0;
	if (hudElements.scoreContainer) hudElements.scoreContainer.alpha = a;
}
