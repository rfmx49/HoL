function checkEvent(roomsExplored) {
	var eventChance = 100; //1 in 100 or 1 in (100 - rooms explored)
	var deciderSecret = Math.floor(roomRandom() * (eventChance - roomsExplored));
	var deciderEvent = Math.floor(roomRandom() * (eventChance*2));
	if (deciderSecret <= 0) {
		getSecretEvent();
	}
	if (deciderEvent < roomsExplored) {
		getEvent();
	}
}

function getSecretEvent() {
	console.log('place secret obj.');
}

function getEvent() {
	console.log('Do event.');
}

function testCheckEvent(times) {
	for (var i = 0; i < times; i++) {
		checkEvent(i);
	}
}

function theDarknessInit() {
	HoLEngine.atmosphere.darknessLevel = 0.08;
	HoLEngine.setAtmosphereEnabled(true);
}

function theDarkness() {
	// Gets darker and more unstable as turns increase
	var darknessLevel = ((userPlayer.turns - 1) * (userPlayer.turns ^ 1.025)) / 1750;
	if (darknessLevel > 0.85) {
		darknessLevel = Math.random() * (0.85 - 0.35) + 0.35;
	}
	HoLEngine.atmosphere.darknessLevel = Math.max(0.08, Math.min(0.92, darknessLevel));
}
