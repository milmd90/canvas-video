let $canvas;
let $window;
let Objects = [];
let Speed = 1;

$( document ).ready(function() {
    Main();
});

function Init() {
    //Initialize letiables
    $canvas = $("#myCanvas");
    $window = $(window);
    CameraPos = {x:0, y:0, z:-100}

    makeSolarSystem();
} 

function RenderScene() {
    // Render the background
    RenderBackground(0,0,0);

    // Create an on-screen point list we will be working with
    let PointList = new Array();

    // For each object
    for (let n = 0; n < Objects.length; n++) {
        let CVertex = Objects[n].v;
        let CFaces  = Objects[n].f;
        let r       = Objects[n].r;
        let theta   = Objects[n].theta;
        let rev     = Objects[n].rev;
        let color   = Objects[n].c;

        // For each vertex point
        for (let i = 0; i < CVertex.length; i++) {
            // The resulting vertex point we are working on
            // Note that we are creating a new object, not making a copy-reference
            let WorkingVertex = { x:CVertex[i].x, y:CVertex[i].y, z:CVertex[i].z };

            //Adjust for orbit
            let x = r * Math.cos(theta + rev * TotalTime);
            let y = r * Math.sin(theta + rev * TotalTime);
            WorkingVertex.x += x;
            WorkingVertex.y += y;

            // Apply camera translation
            WorkingVertex.x -= CameraPos.x;
            WorkingVertex.y -= CameraPos.y;
            WorkingVertex.z -= CameraPos.z;

            // Convert from x,y,z to x,y
            // This is called a projection transform
            // We are projecting from 3D back to 2D
            let ScreenX = (RatioConst * (WorkingVertex.x)) / WorkingVertex.z;
            let ScreenY = (RatioConst * (WorkingVertex.y)) / WorkingVertex.z;

            // Save this on-screen position to render the line locations
            PointList[i] = {x:CenterX + ScreenX, y:CenterY + ScreenY};
        }

        // For each face
        for (let i = 0; i < CFaces.length; i++) {
            // Find the four points we are working on
            let PointA = PointList[CFaces[i].a];
            let PointB = PointList[CFaces[i].b];
            let PointC = PointList[CFaces[i].c];

            // Render the face by looking up our vertex list
            RenderFillTriangle(PointA.x, PointA.y, PointB.x, PointB.y, PointC.x, PointC.y, 1, color);
        }
    }
} 



function makeSolarSystem() {

    let SolarSystem = [
        {n:"Sun",     size:76.70, radius:0.0,  o:0, what:0, color:{R:255,G:255,B:0}},
        {n:"Mercury", size:0.267, radius:1.9,  o:0, what:0, color:{R:255,G:0  ,B:0}},
        {n:"Venus",   size:0.664, radius:3.6,  o:0, what:0, color:{R:0  ,G:255,B:0}},
        {n:"Earth",   size:0.669, radius:5.0,  o:0, what:0, color:{R:0  ,G:0  ,B:255}},
        {n:"Mars",    size:0.371, radius:7.6,  o:0, what:0, color:{R:255,G:0  ,B:0}},
        {n:"Jupiter", size:7.658, radius:25.9, o:0, what:0, color:{R:255,G:50 ,B:0}},
        {n:"Saturn",  size:6.391, radius:47.5, o:0, what:0, color:{R:255,G:100,B:0}},
        {n:"Uranus",  size:2.576, radius:95.4, o:0, what:0, color:{R:0  ,G:255,B:255}},
        {n:"Neptune", size:2.494, radius:150,  o:0, what:0, color:{R:0  ,G:255,B:255}}
    ];

    const sizeofSun = SolarSystem[0].size;
    for (let i = 0; i < SolarSystem.length; i++) {
        const planet = SolarSystem[i];
        const {size, radius, color} = planet;
        const orbit = (i === 0) ? 0 : 5*Math.sqrt(sizeofSun/Math.pow(radius,3));
        makeSphere(
            Math.log(size+1)/Math.LN10, 
            radius, 
            0, 
            Speed*orbit, 
            Speed*planet.what, 
            Math.ceil(Math.log(size+1)/Math.LN10), 
            color
        );
    }
}








// function design() {
//     let shape = getShape();
//     if (shape === "circle"){
//         drawCircle();
//     } else if (shape === "square") {
//         drawSquare();
//     } else {
//         drawBezier();
//     }
//     return false;
// }

// function randomize() {
//     if (!document.getElementById("shapeLock").checked){
//         setShape(Math.floor(Math.random()*document.getElementsByName('shape').length));
//     }
//     if (!document.getElementById("numLock").checked) document.getElementById("number").value = bellCurve(Math.random());
//     if (!document.getElementById("radiusLock").checked) document.getElementById("radius").value = Math.ceil(Math.random() * 100);
//     if (!document.getElementById("lengthLock").checked) document.getElementById("length").value = Math.ceil(Math.random() * 100);
//     if (!document.getElementById("colorLock").checked) {
//         let c = document.getElementById("color");
//         c.value = getRandomColor();
//         c.style.color = c.value;
//     }
// }

// function contDesign() {
//     let b = document.getElementById("contDraw");
//     if (b.innerHTML === "Auto") {
//         drawInterval = window.setInterval(function(){
//             randomize();
//             design();
//         }, 1000);
//         b.innerHTML = "Stop";
//     } else {
//         window.clearInterval(drawInterval);
//         b.innerHTML = "Auto";
//     }
// }

// function erase() {
//     let c = document.getElementById("myCanvas");
//     let ctx = c.getContext("2d");
//     ctx.clearRect(0, 0, document.getElementById("myCanvas").width, document.getElementById("myCanvas").height);
// }



// function drawCircle() {
//     let f = document.getElementById("number").value;
//     let d = 2 * pi / f;
//     let r = 2 * document.getElementById("radius").value;
//     let l = document.getElementById("length").value / 100 * pi;

//     ctx.beginPath();
//     ctx.arc(x,y,100,0,2*pi);
//     ctx.strokeStyle = document.getElementById("color").value;
//     ctx.stroke();

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         let i = r*Math.sin(d*n);
//         let j = r*Math.cos(d*n);
//         let s = pi/2-d*n;

//         ctx.beginPath();
//         ctx.arc(x+i,y+j,r,s-l,s+l);
//         ctx.stroke();
//     }
// }

// function drawSquare() {
//     let f = document.getElementById("number").value;
//     let d = 2 * pi / f;
//     let r = 4 * document.getElementById("radius").value;
//     let l = 2 * document.getElementById("length").value;

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         let i = r*Math.sin(d*n);
//         let j = r*Math.cos(d*n);

//         ctx.beginPath();
//         ctx.rect(x+i-l/2,y+j-l/2,l,l);
//         ctx.stroke();
//     }
// }

// function drawBezier() {
//     let f = document.getElementById("number").value;
//     let d = 2 * pi / f;
//     let r = 6 * document.getElementById("radius").value;
//     let l = (4 * (50 - document.getElementById("length").value));

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         let i1 = l * Math.sin(d*n);
//         let j1 = l * Math.cos(d*n);
//         let i2 = r * Math.sin(d*n);
//         let j2 = r * Math.cos(d*n);
//         let i3 = r * Math.sin(d*(n+1));
//         let j3 = r * Math.cos(d*(n+1));
//         let i4 = l * Math.sin(d*(n+1));
//         let j4 = l * Math.cos(d*(n+1));

//         ctx.beginPath();
//         ctx.moveTo(x+i1,y+j1);
//         ctx.bezierCurveTo(x+i2,y+j2,x+i3,y+j3,x+i4,y+j4);
//         ctx.stroke();
//     }
// }

// function getShape() {
//     let s = document.getElementsByName('shape');
//     for (let i = 0; i < s.length; i++){
//         if (s[i].checked){
//             return s[i].value;
//         }
//     }
// }

// function setShape(index) {
//     let s = document.getElementsByName('shape');
//     if (index >= 0 && index < s.length) s[index].checked = true;
// }


// function bellCurve(a) {
//     a = a * 3 - 1;
//     return Math.ceil((Math.pow(a,3) + 1) * 5 + 1);
// }

// function getRandomColor() {
//     let letters = '0123456789ABCDEF'.split('');
//     let color = '#';
//     for (let i = 0; i < 6; i++ ) {
//         color += letters[Math.floor(Math.random() * 16)];
//     }
//     return color;
// }

// function matchColor(){
//     document.getElementById("color").style.color = document.getElementById("color").value;
// }