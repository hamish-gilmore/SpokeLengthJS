function spoke_length(R, H, F, X, h, phi) {

	return Math.sqrt( R*R + H*H + F*F - 2*R*H*Math.cos(720*Math.PI*X / (180*h)) - phi/2 );

}

function createWheel() {

	const wheel = {

		ERD: Number(document.getElementById("inpERD").value),
		RD: Number(document.getElementById("inpRD").value),

		PCD: Number(document.getElementById("inpPCD").value),
		FD: Number(document.getElementById("inpFD").value),
		FO: Number(document.getElementById("inpFO").value),
		SHD: Number(document.getElementById("inpSHD").value),
		C: Number(document.getElementById("inpCross").value),
		S: Number(document.getElementById("inpSpokes").value),

		SHD: Number(document.getElementById("inpSHD").value),
		ST: Number(document.getElementById("inpST").value),
		spokeHeadDiameter: Number(document.getElementById("inpSpokeHeadDiameter").value)

	};

	return wheel;

}

function calc_front() {

	let ERD = document.getElementById("inpERD").value;
	let FD = document.getElementById("inpFD").value;
	let FO = document.getElementById("inpFD").value;
	let C = document.getElementById("inpCross").value;
	let S = document.getElementById("inpSpokes").value;
	let SHD = document.getElementById("inpSHD").value;

	let L = Math.round(10*spoke_length(ERD/2, FD/2, FO, C, S, SHD))/10;

	document.getElementById("frontLength").innerHTML = "Spoke length = " + L + " mm";
}

function draw_spoke(context, i1, i2, wheel) {

	let ERD = wheel.ERD;
	let FD = wheel.FD;
	let PCD = wheel.PCD;
	let C = wheel.C;
	let S = wheel.S;

	let theta1 = 2*Math.PI*i1/S;
	let theta2 = 2*Math.PI*i2/S;

	let x1 = PCD/2*Math.cos(theta1);
	let y1 = PCD/2*Math.sin(theta1);

	let x2 = (ERD/2)*Math.cos(theta2);
	let y2 = (ERD/2)*Math.sin(theta2);

	context.beginPath();
	context.arc(x1, y1, wheel.ST/2, 0, 2*Math.PI);
	context.fill();

	
	context.beginPath();
	context.moveTo(x1, y1);
	context.lineTo(x2, y2);
	context.lineWidth = 2;
	context.stroke();
}


/*
 * Draws the rim.
 * Assymes that context has been set up with approprate linewidth etc,
 * and so that dimensions can be given in mm.
 */
function drawRim(ctx, wheel) {

	ctx.beginPath();
	ctx.arc(0, 0, wheel.ERD/2, 0, 2*Math.PI);
	ctx.stroke();
	ctx.beginPath();
	ctx.arc(0, 0, wheel.ERD/2+wheel.RD, 0, 2*Math.PI);
	ctx.stroke();

}


/*
 * Draws the hub.
 * Assymes that context has been set up with approprate linewidth etc,
 * and so that dimensions can be given in mm.
 */
function drawHub(ctx, wheel) {

	ctx.beginPath();
	ctx.arc(0, 0, wheel.FD/2, 0, 2*Math.PI);
	ctx.fill();
	ctx.stroke();
	
	for (let i = 0; i < wheel.S; i+=2) {

		let theta = 2*Math.PI*i/wheel.S;
		let x = wheel.PCD/2*Math.cos(theta);
		let y = wheel.PCD/2*Math.sin(theta);

		ctx.beginPath();
		ctx.arc(x, y, wheel.SHD/2, 0, 2*Math.PI);
		ctx.fillStyle = "black";
		ctx.fill();

	}
	
}


function drawWheel() {

	let zoom = Number(document.getElementById("inpZoom").value)/100;

	// Create wheel.
	const wheel = createWheel();
	WR = wheel.ERD/2 + wheel.RD;
	HR = wheel.FD/2;
	
	// Set up canvas
	const canvas = document.getElementById("canvFrontWheel");
	const ctx = canvas.getContext("2d");

	const W = canvas.width;
	const H = canvas.height;
	const scaleFactor = zoom*Math.min(W, H) / (2*WR);
	
	ctx.resetTransform();
	ctx.clearRect(0, 0, W, H);
	ctx.scale(scaleFactor, scaleFactor);
	ctx.translate(WR/zoom, WR/zoom);

	// Draw rim
	ctx.lineWidth = 2/zoom;
	ctx.strokeStyle = "black"
	drawRim(ctx, wheel);

	
	// Draw leading spokes on far side
	ctx.fillStyle = "#FF9999";
	ctx.strokeStyle = "#FF9999";
	ctx.lineWidth = wheel.ST;
	for (let i = 0; i < wheel.S; i+=4) {
		draw_spoke(ctx, i-3-2*wheel.C, i-3, wheel);
	}
	
	// Draw trailing spokes on far side
	ctx.fillStyle = "#9999FF";
	ctx.strokeStyle = "#9999FF";
	ctx.lineWidth = wheel.ST;
	for (let i = 0; i < wheel.S; i+=4) {
		draw_spoke(ctx, i-1+2*wheel.C, i-1, wheel);
	}

	
	// Draw leading spokes on near side of wheel
	ctx.fillStyle = "#660000";
	ctx.strokeStyle = "#660000";
	ctx.lineWidth = wheel.ST;
	for (let i = 0; i < wheel.S; i+=4) {
		draw_spoke(ctx, i-2-2*wheel.C, i-2, wheel);
	}
	
	// Draw hub
	ctx.lineWidth = 2/zoom;
	ctx.strokeStyle = "black";
	ctx.fillStyle = "white";
	drawHub(ctx, wheel);
	
	// Draw spoke heads
	ctx.fillStyle = "#660000";
	ctx.strokeStyle = "Black";
	ctx.lineWidth = 1/zoom
	for (let i = 0; i < wheel.S; i+=4) {

		let theta = 2*Math.PI*(i-2-2*wheel.C)/wheel.S;
		let x = wheel.PCD/2*Math.cos(theta);
		let y = wheel.PCD/2*Math.sin(theta);
		ctx.beginPath();
		ctx.arc(x, y, wheel.spokeHeadDiameter/2, 0, 2*Math.PI);
		ctx.fill();
		ctx.stroke();

	}

	// Draw trailing spokes on near side of wheel
	ctx.fillStyle = "#000066";
	ctx.strokeStyle = "#000066";
	ctx.lineWidth = wheel.ST;
	for (let i = 0; i < wheel.S; i+=4) {
		draw_spoke(ctx, i+2*wheel.C, i, wheel);
	}

}

function drawWheelClick() {

	drawWheel();

}


function zoomInClick() {
	let zoom = Number(document.getElementById("inpZoom").value);
	pow = Math.floor(Math.log10(zoom));
	zoom += Math.pow(10, pow);
	document.getElementById("inpZoom").value = zoom;
	drawWheel();
}

function zoomOutClick() {
	let zoom = Number(document.getElementById("inpZoom").value);
	pow = Math.floor(Math.log10(zoom-1));
	zoom -= Math.pow(10, pow);
	document.getElementById("inpZoom").value = zoom;
	drawWheel();
}


function zoomFitWheel() {
	let zoom = 100;
	document.getElementById("inpZoom").value = zoom;
	drawWheel();
}

function zoomFitHub() {
	const wheel = createWheel();
	let zoom = Math.floor(100*(wheel.ERD+2*wheel.RD)/wheel.FD/10)*10;
	document.getElementById("inpZoom").value = zoom;
	drawWheel();
}






























