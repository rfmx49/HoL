// Audio manager using HTML5 Audio (replaces Crafty.audio)
var HoLAudio = {
	tracks: {},
	muted: false,
	loaded: false
};

function loadSounds() {
	if (HoLAudio.loaded) return;
	var audioDir = "res/audio/";
	var manifest = {
		door_open_1: audioDir + "doors/door_open_1.ogg",
		door_open_2: audioDir + "doors/door_open_2.ogg",
		door_open_3: audioDir + "doors/door_open_3.ogg",
		door_open_4: audioDir + "doors/door_open_4.ogg",
		door_open_5: audioDir + "doors/door_open_5.ogg",
		door_open_6: audioDir + "doors/door_open_6.ogg",
		menu_select: audioDir + "menu/menu_select.ogg",
		award_hint: audioDir + "menu/award_hint.ogg",
		walking: audioDir + "player/walking.ogg",
		music_creepy: audioDir + "music/362670__osiruswaltz__creepy-background-noise-1-loopable.ogg"
	};

	for (var key in manifest) {
		if (manifest.hasOwnProperty(key)) {
			var audio = new Audio(manifest[key]);
			audio.preload = "auto";
			HoLAudio.tracks[key] = audio;
		}
	}
	HoLAudio.loaded = true;
}

function setVolume() {
	setMute();
}

function setMute() {
	HoLAudio.muted = !HoLAudio.muted;
	for (var key in HoLAudio.tracks) {
		if (HoLAudio.tracks.hasOwnProperty(key)) {
			HoLAudio.tracks[key].muted = HoLAudio.muted;
		}
	}
}

function isSoundPlaying(soundId) {
	var track = HoLAudio.tracks[soundId];
	if (!track) return false;
	return !track.paused && !track.ended;
}

function stopSound(soundId) {
	var track = HoLAudio.tracks[soundId];
	if (!track) return;
	try {
		track.pause();
		track.currentTime = 0;
	} catch (e) {}
}

function playSound(soundId, repeat, volume) {
	if (!HoLAudio.loaded) loadSounds();
	var track = HoLAudio.tracks[soundId];
	if (!track) return;

	if (typeof repeat === 'undefined') { repeat = 1; }
	if (typeof volume === 'undefined') { volume = 1; }
	var vol = Math.max(0, Math.min(1, parseFloat(volume) || 1));

	track.loop = (repeat === -1);
	track.volume = vol;
	track.muted = HoLAudio.muted;
	try {
		track.currentTime = 0;
		var p = track.play();
		if (p && typeof p.catch === 'function') {
			p.catch(function() { /* ignore autoplay restriction before user gesture */ });
		}
	} catch (e) {}
}

function playMusic() {
	playSound("music_creepy", -1, 0.25);
}

function stopMusic() {
	stopSound("music_creepy");
}
