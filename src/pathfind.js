function pathFindFireRoute() {
	var decider;
	var currentPos;
	var needToMove = false;
	var loopOverfill = 0;
	pathRandom = new Math.seedrandom(gameSeed + " . " + userPlayer.pos.x + "." + userPlayer.pos.y + "." + userPlayer.pos.z);
	//get current pos.
	var doors = getAllDoors();
	//currentPos = firstDoor infrontof
	var currentDoor = doors.shift();
	objectMap[currentDoor.y][currentDoor.x] = "FR";
	var firstStep = getInFront("door",currentDoor.y,currentDoor.x);
	var currentPos = {x: firstStep.x*_tileSize,y: firstStep.y*_tileSize,xtile: firstStep.x,ytile: firstStep.y,rotation:firstStep.rotation,type:"f"};
	//addThis tile to our fireTable
	objectMap[firstStep.y][firstStep.x] = "FR";
	//get next door.
	if (doors.length > 0) {
		currentDoor = doors.shift();
		x = currentDoor.x;
		y = currentDoor.y;
		//reset overfill loop
		loopOverfill = 0;
	}
	else {
		//only onedoor end fireroute detection.
		return objectMap;
	}
	
	var endPos = {xtile:(x),ytile:(y)}; //tile where click was made
	var endTile = HoLEngine.roomTiles[y + '_' + x];
	endPos.x = endTile ? endTile._x : x * _tileSize;
	endPos.y = endTile ? endTile._y : y * _tileSize;
	endPos.type = "f";
	if (floorMap[endPos.ytile][(endPos.xtile)].substring(0,1) == "d"){
		endPos.inFront = getInFront("door",endPos.ytile,endPos.xtile)
		endPos.type = "d";
	}
	else {endPos.inFront = {x:endPos.xtile,y:endPos.ytile};}
	console.log(endPos);
	
	var revertPos = {};
	//set player in motion.
	var findingPath = true;
	var continueDirection = false;
	var skipNeedToMove = false;
	var cornering = false;
	var tileFound;
	//check if we are going left or right. Up or down.
	while (findingPath) {
		loopOverfill++;
		skipNeedToMove = false;
		//Cornering = 
		if (cornering) {
			if (decider == 1) { 
				decider = 2;
			}
			else if (decider == 2) { decider = 1;}
			cornering = false;
		}
		else if (continueDirection == false || needToMove == false) {
			decider = Math.floor(pathRandom() * 2) + 1;
			continueDirection = true;
		}
		needToMove = false;
		//1 = moving along x
		//2 = moving along y
		if (decider == 1) {
			//console.log("moving along x");
			//check direction to move negitive(left)
			//positive(right)
			if (currentPos.xtile < endPos.xtile || ((currentPos.xtile == endPos.xtile) && currentPos.xtile < endPos.inFront.x )) {
				//move right ++
				//check floor tile to right
				if ((floorMap[currentPos.ytile][(currentPos.xtile + 1)] == "f") || (floorMap[currentPos.ytile][(currentPos.xtile + 1)].substring(0,1) == "d") && (endPos.ytile == currentPos.ytile)) {
					//move player
					needToMove = true;
					//console.log("current pos: " + currentPos.x);
					currentPos.xtile = currentPos.xtile + 1;
					if (currentPos.xtile > endPos.xtile) { cornering=true; }
					if (floorMap[currentPos.ytile][(currentPos.xtile)].substring(0,1) == "d"){
						if (!((currentPos.xtile == endPos.xtile) && (currentPos.ytile == endPos.ytile))) {
							currentPos = revertPos;
							needToMove = false;
						}
						else { currentPos.type = "d"; }
					}					
				}
			}
			else if (currentPos.xtile > endPos.xtile || ((currentPos.xtile == endPos.xtile) && currentPos.xtile > endPos.inFront.x )) {
				//move left --
				//check floor tile to left
				if ((floorMap[currentPos.ytile][(currentPos.xtile - 1)] == "f") || (floorMap[currentPos.ytile][(currentPos.xtile - 1)].substring(0,1) == "d") && (endPos.ytile == currentPos.ytile)){
					//move player
					needToMove = true;
					//console.log("current pos: " + currentPos.x);
					currentPos.xtile = currentPos.xtile - 1;
					if (currentPos.xtile < endPos.xtile) { cornering=true; }
					if (floorMap[currentPos.ytile][(currentPos.xtile)].substring(0,1) == "d"){						
						if (!((currentPos.xtile == endPos.xtile) && (currentPos.ytile == endPos.ytile))) {
							currentPos = revertPos;
							needToMove = false;
						}
						else { currentPos.type = "d"; }
					}			
				}
			}
			else if (currentPos.xtile == endPos.xtile) {
				//no need to move.
				//console.log("no need to move on same x");
				needToMove = false;
				 continueDirection = false;
			}
		}
		else {
			//console.log("moving along y");
			//check direction to move negitive(up)
			//positive(down)
			if (currentPos.ytile < endPos.ytile || ((currentPos.ytile == endPos.ytile) && currentPos.ytile < endPos.inFront.y )) {
				//move down ++
				//check floor tile below
				if ((floorMap[(currentPos.ytile + 1)][currentPos.xtile] == "f") || (floorMap[(currentPos.ytile + 1)][currentPos.xtile].substring(0,1) == "d")  && (endPos.xtile == currentPos.xtile)) {
					//move player
					needToMove = true;
					currentPos.ytile = currentPos.ytile + 1;
					if (currentPos.ytile > endPos.ytile) { cornering = true; }
					if (floorMap[(currentPos.ytile)][currentPos.xtile].substring(0,1) == "d"){
						if (!((currentPos.xtile == endPos.xtile) && (currentPos.ytile == endPos.ytile))) {
							currentPos = revertPos;
							needToMove = false;
						}
						else { currentPos.type = "d"; }
					}			
				}
			}
			else if (currentPos.ytile > endPos.ytile || ((currentPos.ytile == endPos.ytile) && currentPos.ytile > endPos.inFront.y )) {
				//move up --
				//check floor tile above
				if ((floorMap[(currentPos.ytile - 1)][currentPos.xtile] == "f") || (floorMap[(currentPos.ytile - 1)][currentPos.xtile].substring(0,1) == "d") && (endPos.xtile == currentPos.xtile)) {
					//move player
					needToMove = true;
					currentPos.ytile = currentPos.ytile - 1;
					if (currentPos.ytile < endPos.ytile) { cornering = true; }
					if (floorMap[(currentPos.ytile)][currentPos.xtile].substring(0,1) == "d"){
						if (!((currentPos.xtile == endPos.xtile) && (currentPos.ytile == endPos.ytile))) {
							currentPos = revertPos;
							needToMove = false;
						}
						else { currentPos.type = "d"; }
					}
				}
			}
			else if (currentPos.ytile == endPos.ytile) {
				//no need to move.
				//console.log("no need to move on same y");
				//check if endpos is a door.
				if (floorMap[(endPos.ytile + 1)][endPos.xtile].substring(0,1) == "d"){
					//check the infront tile if it is above or below current postion.
					infront = getInFront("door",endPos.ytile,endPos.xtile)
				}
				needToMove = false;
				continueDirection = false;
			}
		}
		//do we need to move player this loop?
		//Check if we are only looking for fireRoute
		needToMove = false;
		objectMap[currentPos.ytile][currentPos.xtile] = "FR";
		loopOverfill = 0;
		if ((currentPos.xtile == endPos.xtile) && (currentPos.ytile == endPos.ytile)) {
			//need to get the tile infront of last door.
			endPos.inFront = getInFront("door",currentPos.ytile,currentPos.xtile);
			currentPos.xtile = endPos.inFront.x;
			currentPos.ytile = endPos.inFront.y;
			findingPath = false;
			//get next door if it is there otherwise quit.
			if (doors.length > 0) {
				currentDoor = doors.shift();
				x = currentDoor.x;
				y = currentDoor.y;
				findingPath = true;
				//reset overfill loop
				loopOverfill = 0;
			}
			else {
				//only onedoor end fireroute detection.
				return objectMap;
			}	
			endPos = {xtile:(x),ytile:(y)}; //tile where door is same as above
			var nextTile = HoLEngine.roomTiles[y + '_' + x];
			endPos.x = nextTile ? nextTile._x : x * _tileSize;
			endPos.y = nextTile ? nextTile._y : y * _tileSize;
			endPos.type = "d";
			endPos.inFront = getInFront("door",endPos.ytile,endPos.xtile)
			console.log(endPos);

		}
		//check if loop is getting out of control.
		if (loopOverfill > 100) {
			findingPath = false;
			console.log("pathfinding loop maxed out.");
		}
	}
};

function easyStarPathFind(playerEnt, x, y, queue) {
	var currentPos = {x: playerEnt.x, y: playerEnt.y, rotation: playerEnt.rotation, type: "f"};
	tileFound = getFloorTile(currentPos.x, currentPos.y);
	//console.log(tileFound);
	if (tileFound === false) {
		//console.log("cannot get players tile");
		return;
	}
	currentPos.xtile = tileFound.col;
	currentPos.ytile = tileFound.row;
	currentPos.type = "f";
	revertPos = currentPos;
	var starMap = [];
	//starMap = floorMap.slice();
	for (var row = 0; row < floorMap.length; row++) {
		starMap[row] = [];
		for (var col = 0; col < floorMap[0].length; col++) {
			if (floorMap[row][col].substring(0,1) == "d") {
				starMap[row][col] = 'c';
			}
			else if (floorMap[row][col].substring(0,1) == "f") {
				starMap[row][col] = 'f';
			}
			else {
				starMap[row][col] = 'x';
			}
		}
	}
	//set our door as walkable and only our door.
	starMap[y][x] = 'd'
	//Start Easy Star.
	var easystar = new EasyStar.js();
	//set grid to floor map.
	easystar.setGrid(starMap);
	//set acceptable walking tiles.
	easystar.setAcceptableTiles(['f','d']);
	//easystar.setTileCost(2, 1000*1000);
	easystar.findPath(currentPos.xtile, currentPos.ytile, x, y, function( path ) {
		if (path === null || path.length == 0) {
		    console.log("Path was not found.");
		} 
		else {
		    for (var pathNode = 1; pathNode < path.length; pathNode++) {
				if (path[pathNode].y < path[pathNode-1].y) {
					currentPos.rotation = 0;
				}
				else if (path[pathNode].y > path[pathNode-1].y) {
					currentPos.rotation = 180;
				}
				else if (path[pathNode].x < path[pathNode-1].x) {
					currentPos.rotation = 270;
				}
				else if (path[pathNode].x > path[pathNode-1].x) {
					currentPos.rotation = 90;
				}
				else { console.log('not moving at all something is up') }
				//get tile type (is it a door)
				currentPos.type = floorMap[path[pathNode].y][(path[pathNode].x)].substring(0,1)
				//get actual x/y
				var pTile = HoLEngine.roomTiles[(path[pathNode].y) + '_' + (path[pathNode].x)];
				currentPos.x = pTile ? pTile._x : path[pathNode].x * _tileSize;
				currentPos.y = pTile ? pTile._y : path[pathNode].y * _tileSize;
				//Add node
				playerEnt.nodePath.push({x:currentPos.x,y:currentPos.y,rotation:currentPos.rotation,type:currentPos.type,xtile: path[pathNode].x, ytile: path[pathNode].y});
		    }
		    if (playerEnt.nodePath.length > 0) {
				if (queue == playerEnt.movementQueue) {
					playerEnt.playTween();
				}
			}
		}
	});
	easystar.calculate();
};
