// Position object.
function Position(x, y, z) {
	this.x = x;
	this.y = y;
	this.z = z;
}

// Player Constructor
function playerObj() {
	this.pos = new Position(0, 0, 0);
	this.rotation = 0;
	this.score = {};
	this.score.actual = 0;
	this.score.visible = 0;
	this.score.fluff = 0;
	this.score.fluffCount = 0;
	this.score.potentialLost = 0;
	this.score.rank = 0;
	this.score.percent = 0;
	this.turns = 0;
	this.hints = {};
	this.hints.room = 1;
	this.hints.door = 1;
}

// PlayerSave Constructor
function playerSaveObj() {
	this.score = 0;
	this.rank = 0;
	this.lost = 0;
	this.disconnected = 0;
	this.lostScore = 0;
	this.found = 0;
	this.stats = {};
	this.cached = [];
	this.active = true;
	this.lastgame = {};
}

// GameSave Constructor
function gameSaveObj(scores, seeds) {
	this.seed = seeds;
	this.deviceUUID = sessionStorage.uuid;
	this.userName = sessionStorage.roomJumeUser;
	this.score = scores;
	this.rank = getRank(userPlayer.score.actual).currentLevel;
	this.turns = userPlayer.turns;
	this.daily = "";
}

// Extra Constructor
function extraObj() {
	this.pos = new Position(0, 0, 0);
	this.rotation = 0;
}

// Room constructor
function Room(x, y, z) {
	this.pos = new Position(x, y, z);
	this.floorStyle = 1;
	this.doors = [];
	this.map = "";
	this.extras = [];
	this.stairs = [];
	this.visited = 0;
}

// Door Constructor
function Door(toX, toY, toZ, roomX, roomY, styles) {
	this.toPos = new Position(toX, toY, toZ);
	this.roomPos = new Position(roomX, roomY, 0); // position in the room.
	this.toRoomPos = new Position(0, 0, 0); // position in the room.
	this.style = styles;
}

// PixiJS Player Entity
function createPlayerEntity(topLeftX, topLeftY, rotationDeg) {
	var frames = HoLEngine.animFrames.player || [PIXI.Texture.WHITE];
	var sprite = new PIXI.AnimatedSprite(frames);
	sprite.anchor.set(0.5);
	sprite.width = _tileSize;
	sprite.height = _tileSize;
	sprite.animationSpeed = 0.25;
	sprite.loop = true;
	sprite.zIndex = 60;

	// Subtle shadow under player
	var shadow = new PIXI.Graphics();
	shadow.beginFill(0x000000, 0.45);
	shadow.drawEllipse(0, 4, _tileSize * 0.28, _tileSize * 0.22);
	shadow.endFill();
	shadow.zIndex = 59;

	var entity = {
		sprite: sprite,
		shadow: shadow,
		_x: topLeftX,
		_y: topLeftY,
		_rotation: rotationDeg || 0,
		_alpha: 1,
		inMotion: false,
		movementQueue: 0,
		nodePath: [],
		_activeTween: null,

		syncSprite: function() {
			this.sprite.x = this._x + _tileSize / 2;
			this.sprite.y = this._y + _tileSize / 2;
			this.sprite.angle = this._rotation;
			this.sprite.alpha = this._alpha;
			this.shadow.x = this.sprite.x;
			this.shadow.y = this.sprite.y + 4;
			this.shadow.alpha = this._alpha * 0.55;
		},

		isPlaying: function() {
			return this.inMotion;
		},

		playerWalking: function() {
			if (this.sprite.textures && this.sprite.textures.length > 1) {
				this.sprite.loop = true;
				this.sprite.play();
			}
		},

		playerIdle: function() {
			if (this.sprite.stop) {
				this.sprite.gotoAndStop(0);
			}
		},

		cancelMove: function() {
			HoLEngine.cancelTweensFor(this);
			this._activeTween = null;
			this.inMotion = false;
			this.nodePath = [];
			this.playerIdle();
			reCenterPlayer();
		},

		playTween: function() {
			var self = this;
			if (!isSoundPlaying("walking")) {
				playSound("walking", -1, 0.6);
			}
			var newPos = this.nodePath.shift();
			if (!newPos) return;

			// Fix rotation jumping
			if ((this.rotation == 0) && (newPos.rotation == 270)) {
				this.rotation = 360;
			} else if ((this.rotation == 270) && (newPos.rotation == 0)) {
				this.rotation = -90;
			}

			// Smooth 180s
			if (((this.rotation - newPos.rotation) == 180) || ((this.rotation - newPos.rotation) == -180)) {
				this.rotation = newPos.rotation;
			}

			if (newPos.type == "f") {
				this.inMotion = true;
				this.playerWalking();
				this._activeTween = HoLEngine.tween(this, {
					x: newPos.x,
					y: newPos.y,
					rotation: newPos.rotation
				}, playerSpeed, function() {
					reCenterPlayer();
					self.playerIdle();
					if (self.nodePath.length >= 1) {
						self.playTween();
					} else {
						if (isSoundPlaying("walking")) {
							stopSound("walking");
						}
						mouseFunction = "movePlayer";
						self.inMotion = false;
					}
				});
			} else if (newPos.type == "d") {
				if (passingThroughDoor === false) {
					passingThroughDoor = true;
					this.inMotion = true;
					HoLEngine.tween(this, { rotation: newPos.rotation }, playerSpeed / 2);
					this.nodePath = [];

					var door = floorMap[newPos.ytile][newPos.xtile].substring(2, 0);
					var doorStyle = floorMap[newPos.ytile][newPos.xtile].substring(3, 2);
					changeDoor(newPos.ytile, newPos.xtile, "open");
					userPlayer.turns++;
					setTimeout(function() {
						theDarkness();
					}, 250);

					userPlayer.last = {};
					userPlayer.last.pos = new Position(userPlayer.pos.x, userPlayer.pos.y, 0);
					userPlayer.last.door = new Position(newPos.xtile, newPos.ytile, 0);
					doorRandom = new Math.seedrandom(gameSeed + " . " + userPlayer.pos.x + "." + userPlayer.pos.y + "." + userPlayer.pos.z + "." + newPos.ytile + "." + newPos.xtile);
					var newDoor = { x: 0, y: 0 };
					var existingDoor = checkDoor(currentRoom, newPos.xtile, newPos.ytile);

					if (existingDoor === false) {
						switch (door) {
							case "da":
								newDoor.y = Math.round((doorRandom() * sparseness) + 1);
								newDoor.x = Math.round(((doorRandom() * sparseness) + 1) - (sparseness / 2));
								break;
							case "db":
								newDoor.y = Math.round((doorRandom() * sparseness) + 1) - sparseness;
								newDoor.x = Math.round(((doorRandom() * sparseness) + 1) - (sparseness / 2));
								break;
							case "dl":
								newDoor.x = Math.round((doorRandom() * sparseness) + 1);
								newDoor.y = Math.round(((doorRandom() * sparseness) + 1) - (sparseness / 2));
								break;
							case "dr":
								newDoor.x = Math.round((doorRandom() * sparseness) + 1) - sparseness;
								newDoor.y = Math.round(((doorRandom() * sparseness) + 1) - (sparseness / 2));
								break;
						}
						existingDoor = rooms[currentRoom].doors.push(new Door(newDoor.x, newDoor.y, 0, newPos.xtile, newPos.ytile, doorStyle));
						existingDoor = existingDoor - 1;
					} else {
						newDoor.x = rooms[currentRoom].doors[existingDoor].toPos.x;
						newDoor.y = rooms[currentRoom].doors[existingDoor].toPos.y;
					}

					setTimeout(function() {
						if (isSoundPlaying("walking")) {
							stopSound("walking");
						}
						self.playerWalking();
						self.sprite.zIndex = 15;
						HoLEngine.tween(self, {
							x: newPos.x,
							y: newPos.y,
							rotation: newPos.rotation,
							alpha: 0
						}, playerSpeed);

						switch (newPos.rotation) {
							case 360: newPos.rotation = 0; break;
							case -90: newPos.rotation = 270; break;
							case -180: newPos.rotation = 0; break;
							case 450: newPos.rotation = 90; break;
						}
						self.rotation = newPos.rotation;
						userPlayer.rotation = newPos.rotation;

						fadeView({ alpha: { start: 0, end: 1 }, fadeTime: 300, delay: 200 });
						setTimeout(function() {
							loadingLoop();
							HoLEngine.clearWorld();
							lastPos = userPlayer.pos;
							lastDoor = existingDoor;
							userPlayer.pos = { x: newDoor.x, y: newDoor.y, z: 0 };
							gameNewRoom();
						}, 250);
					}, 200);
				}
			}
		}
	};

	Object.defineProperties(entity, {
		x: {
			get: function() { return this._x; },
			set: function(v) { this._x = v; this.syncSprite(); }
		},
		y: {
			get: function() { return this._y; },
			set: function(v) { this._y = v; this.syncSprite(); }
		},
		rotation: {
			get: function() { return this._rotation; },
			set: function(v) { this._rotation = v; this.syncSprite(); }
		},
		alpha: {
			get: function() { return this._alpha; },
			set: function(v) { this._alpha = v; this.syncSprite(); }
		}
	});

	entity.syncSprite();
	return entity;
}

// Interactive Floor / Door Tile Wrapper
function createTileEntity(row, col, sprite, isWalkable) {
	var tile = {
		sprite: sprite,
		xTile: col,
		yTile: row,
		_x: col * _tileSize,
		_y: row * _tileSize,
		offset: { x: 0, y: 0 },
		style: "",
		highlightSprite: null,
		customClickHandler: null,

		clickEvent: function() {
			if (this.customClickHandler) {
				this.customClickHandler();
				return;
			}
			var timeOut = 50;
			if (mouseFunction == "movePlayer") {
				if (playerEntity && playerEntity.isPlaying()) { timeOut = 150; }
				if (playerEntity) playerEntity.cancelMove();
				var reRun = { x: this.xTile, y: this.yTile };
				setTimeout(function() {
					if (!playerEntity) return;
					playerEntity.movementQueue = playerEntity.movementQueue + 1;
					easyStarPathFind(playerEntity, reRun.x, reRun.y, playerEntity.movementQueue);
				}, timeOut);
			}
		},

		mouseOverEvent: function() {
			if (floorMap[this.yTile] && floorMap[this.yTile][this.xTile] != "o") {
				if (!this.highlightSprite && HoLEngine.roomContainer) {
					var hl = new PIXI.Sprite(HoLEngine.textures.highlightBlue || PIXI.Texture.WHITE);
					hl.x = this._x;
					hl.y = this._y;
					hl.width = _tileSize;
					hl.height = _tileSize;
					hl.alpha = 0.65;
					hl.zIndex = 50;
					HoLEngine.roomContainer.addChild(hl);
					this.highlightSprite = hl;
				}
			}
		},

		mouseOutEvent: function() {
			if (this.highlightSprite) {
				if (this.highlightSprite.parent) {
					this.highlightSprite.parent.removeChild(this.highlightSprite);
				}
				this.highlightSprite.destroy();
				this.highlightSprite = null;
			}
		}
	};

	if (isWalkable) {
		sprite.eventMode = 'static';
		sprite.cursor = 'pointer';
		sprite.on('pointerup', function() { tile.clickEvent(); });
		sprite.on('pointerover', function() { tile.mouseOverEvent(); });
		sprite.on('pointerout', function() { tile.mouseOutEvent(); });
	}

	return tile;
}

// Door animation controller
function createDoorEntity(row, col, style, rotationDeg, offsetDoor) {
	var frames = HoLEngine.animFrames["door" + style] || [PIXI.Texture.WHITE];
	var sprite = new PIXI.AnimatedSprite(frames);
	sprite.anchor.set(0.5);
	sprite.x = col * _tileSize + _tileSize / 2;
	sprite.y = row * _tileSize + _tileSize / 2;
	sprite.width = _tileSize;
	sprite.height = _tileSize;
	sprite.angle = rotationDeg || 0;
	sprite.zIndex = 40;
	sprite.animationSpeed = 0.25;
	sprite.loop = false;

	var tile = createTileEntity(row, col, sprite, true);
	tile.style = style;
	tile.offset = offsetDoor || { x: 0, y: 0 };
	tile._animTimer = null;

	tile.openDoor = function() {
		playSound("door_open_" + this.style, 1, 0.25);
		if (sprite.textures && sprite.textures.length > 1) {
			sprite.gotoAndPlay(1);
		}
	};
	tile.openedDoor = function() {
		if (sprite.textures && sprite.textures.length > 0) {
			sprite.gotoAndStop(sprite.textures.length - 1);
		}
	};
	tile.closeDoor = function() {
		if (this._animTimer) clearInterval(this._animTimer);
		var frameIdx = sprite.textures.length - 1;
		sprite.gotoAndStop(frameIdx);
		this._animTimer = setInterval(function() {
			frameIdx--;
			if (frameIdx <= 0) {
				sprite.gotoAndStop(0);
				clearInterval(tile._animTimer);
				tile._animTimer = null;
			} else {
				sprite.gotoAndStop(frameIdx);
			}
		}, 75);
	};
	tile.closedDoor = function() {
		sprite.gotoAndStop(0);
	};

	HoLEngine.roomDoors[row + "_" + col] = sprite;
	return tile;
}
