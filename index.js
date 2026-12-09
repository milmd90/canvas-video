var $canvas;
var CameraPos;
var CameraRot;
var CameraChange;
var RatioConst;
var Speed;
var Objects;
var Spin;
var timer;

var mousewheelevt = (/Firefox/i.test(navigator.userAgent)) ? "DOMMouseScroll" : "mousewheel"; //FF doesn't recognize mousewheel as of FF3.x

$( document ).ready(function() {
    //Initialize variables
    $canvas = $("#myCanvas");
    $body = $('body');
    $window = $(window);
    
    // $menu = $('.menu');
    // $menu.width($window.width() - $canvas.width() - 50);

    //Initial module
    load('model', true);

    //Switch module on click
    $('.canvasLoad').click(function() {
        load($(this).attr('id'));
    });
});

//Load module
function load(module, initial) {
    clean();

    console.log('CameraPos '+JSON.stringify(CameraPos));
    console.log('CameraRot '+JSON.stringify(CameraRot));
    console.log('CameraChange '+JSON.stringify(CameraChange));
    console.log('RatioConst '+RatioConst);
    console.log('Speed '+Speed);

    Main();

        $canvas
            .mousedown(function(e) {
                var init_x = e.pageX;
                var init_y = e.pageY;

                $window.mousemove(function(e) {
                    CameraChange.x = e.pageY - init_y;
                    CameraChange.y = e.pageX - init_x;
                });

                return false;
            })
            .mouseup(function() {
                $window.unbind("mousemove");
                CameraChange.x = 0;
                CameraChange.y = 0;
                return false;
            });

        $canvas.bind(mousewheelevt, function(e){
            var evt = window.event || e; //equalize event object
            evt = evt.originalEvent ? evt.originalEvent : evt; //convert to originalEvent if possible
            var delta = evt.detail ? evt.detail*(-40) : evt.wheelDelta; //check for detail first, because it is used by Opera and FF
            if (delta > 1) {
                CameraPos.z -= 3;
            } else {
                CameraPos.z += 3;
            }
        });
}

//clean
function clean() {
    // $canvas.off('mousedown mouseup');
    // $canvas.unbind(mousewheelevt);
    $body.off('keydown keyup');

    CameraPos = {x: 0, y: 0, z: 0};
    CameraRot = {x: 0, y: 0, z: 0};
    CameraChange = {x:0, y:0, z:0};
    RatioConst = 320;
    Speed = 1;
    Objects = [];
    Spin = [];

    clearTimeout(timer);
}

function Init() {
    console.log("Init() called");

    // c = document.getElementById("myCanvas");
    // ctx = c.getContext("2d");
    // x = c.width / 2;
    // y = c.height / 2;
    
    
    Objects = [];
    CameraPos = {x:0, y:0, z:-100};
    CameraRot = {x:1, y:0, z:0};
    makeSolarSystem();
} 

function RenderScene() {
  console.log("RenderScene() called");
    //Increment time
    TotalTime += .01;

    // Render the background
    RenderBackground(0,0,0);//ContextHandle

    // Create an on-screen point list we will be working with
    var PointList = new Array();

    //For each object
    for (var n = 0; n < Objects.length; n++) {
        var CVertex = Objects[n].v;
        var CFaces  = Objects[n].f;
        var r       = Objects[n].r;
        var theta   = Objects[n].theta;
        var rev     = Objects[n].rev;
        var w       = Objects[n].w;
        var color   = Objects[n].c;

        // For each vertex point
        for (var i = 0; i < CVertex.length; i++) {
            // The resulting vertex point we are working on
            // Note that we are creating a new object, not making a copy-reference
            var WorkingVertex = { x:CVertex[i].x, y:CVertex[i].y, z:CVertex[i].z };

            // Adjust for object rotation
            var cos = Math.cos(w * TotalTime);
            var sin = Math.sin(w * TotalTime);
            var temp = {x:WorkingVertex.x, y:WorkingVertex.y};
            WorkingVertex.x = (temp.x*cos - temp.y*sin);
            WorkingVertex.y = (temp.x*sin + temp.y*cos);

            //Adjust for orbit
            var x = r * Math.cos(theta + rev * TotalTime);
            var y = r * Math.sin(theta + rev * TotalTime);
            WorkingVertex.x += x;
            WorkingVertex.y += y;

            //Adjust for camera rotation
            var cosX = Math.cos(CameraRot.x);
            var cosY = Math.cos(CameraRot.y);
            var cosZ = Math.cos(CameraRot.z);
            var sinX = Math.sin(CameraRot.x);
            var sinY = Math.sin(CameraRot.y);
            var sinZ = Math.sin(CameraRot.z);

            var Temp = WorkingVertex.z;
            WorkingVertex.z = -WorkingVertex.x * sinY - WorkingVertex.z * cosY;
            WorkingVertex.x = -WorkingVertex.x * cosY + Temp * sinY;

            Temp = WorkingVertex.z;
            WorkingVertex.z = -WorkingVertex.y * sinX + WorkingVertex.z * cosX;
            WorkingVertex.y = WorkingVertex.y * cosX + Temp * sinX;

            Temp = WorkingVertex.x;
            WorkingVertex.x = WorkingVertex.x * cosZ - WorkingVertex.y * sinZ;
            WorkingVertex.y = WorkingVertex.y * cosZ + Temp * sinZ;

            // Apply camera translation
            WorkingVertex.x -= CameraPos.x;
            WorkingVertex.y -= CameraPos.y;
            WorkingVertex.z -= CameraPos.z;

            // Convert from x,y,z to x,y
            // This is called a projection transform
            // We are projecting from 3D back to 2D
            var ScreenX = (RatioConst * (WorkingVertex.x)) / WorkingVertex.z;
            var ScreenY = (RatioConst * (WorkingVertex.y)) / WorkingVertex.z;

            // Save this on-screen position to render the line locations
            PointList[i] = {x:CenterX + ScreenX, y:CenterY + ScreenY};
        }

        // For each face
        for (var i = 0; i < CFaces.length; i++) {
            // Find the four points we are working on
            var PointA = PointList[CFaces[i].a];
            var PointB = PointList[CFaces[i].b];
            var PointC = PointList[CFaces[i].c];

            // Render the face by looking up our vertex list
            RenderFillTriangle(PointA.x, PointA.y, PointB.x, PointB.y, PointC.x, PointC.y, 1, color);
        }
    }
} 



function makeSolarSystem() {

    var SolarSystem = [
        {n:"Sun",     s:76.70, r:0.0,  o:0, w:0, c:{R:255,G:255,B:0}},
        {n:"Mercury", s:0.267, r:1.9,  o:0, w:0, c:{R:255,G:0  ,B:0}},
        {n:"Venus",   s:0.664, r:3.6,  o:0, w:0, c:{R:0  ,G:255,B:0}},
        {n:"Earth",   s:0.669, r:5.0,  o:0, w:0, c:{R:0  ,G:0  ,B:255}},
        {n:"Mars",    s:0.371, r:7.6,  o:0, w:0, c:{R:255,G:0  ,B:0}},
        {n:"Jupiter", s:7.658, r:25.9, o:0, w:0, c:{R:255,G:50 ,B:0}},
        {n:"Saturn",  s:6.391, r:47.5, o:0, w:0, c:{R:255,G:100,B:0}},
        {n:"Uranus",  s:2.576, r:95.4, o:0, w:0, c:{R:0  ,G:255,B:255}},
        {n:"Neptune", s:2.494, r:150,  o:0, w:0, c:{R:0  ,G:255,B:255}}
    ];

    var m = SolarSystem[0].s;
    for (var i = 0; i < SolarSystem.length; i++) {
        var b = SolarSystem[i];
        var r = SolarSystem[i].r;
        if (i === 0) {o = 0;}
        else {o = 5*Math.sqrt(m/Math.pow(r,3));}
        makeSphere(Math.log(b.s+1)/Math.LN10, b.r, 0, Speed*o, Speed*b.w, Math.ceil(Math.log(b.s+1)/Math.LN10), b.c);
    }
}








// function design() {
//     var shape = getShape();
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
//         var c = document.getElementById("color");
//         c.value = getRandomColor();
//         c.style.color = c.value;
//     }
// }

// function contDesign() {
//     var b = document.getElementById("contDraw");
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
//     var c = document.getElementById("myCanvas");
//     var ctx = c.getContext("2d");
//     ctx.clearRect(0, 0, document.getElementById("myCanvas").width, document.getElementById("myCanvas").height);
// }



// function drawCircle() {
//     var f = document.getElementById("number").value;
//     var d = 2 * pi / f;
//     var r = 2 * document.getElementById("radius").value;
//     var l = document.getElementById("length").value / 100 * pi;

//     ctx.beginPath();
//     ctx.arc(x,y,100,0,2*pi);
//     ctx.strokeStyle = document.getElementById("color").value;
//     ctx.stroke();

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         var i = r*Math.sin(d*n);
//         var j = r*Math.cos(d*n);
//         var s = pi/2-d*n;

//         ctx.beginPath();
//         ctx.arc(x+i,y+j,r,s-l,s+l);
//         ctx.stroke();
//     }
// }

// function drawSquare() {
//     var f = document.getElementById("number").value;
//     var d = 2 * pi / f;
//     var r = 4 * document.getElementById("radius").value;
//     var l = 2 * document.getElementById("length").value;

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         var i = r*Math.sin(d*n);
//         var j = r*Math.cos(d*n);

//         ctx.beginPath();
//         ctx.rect(x+i-l/2,y+j-l/2,l,l);
//         ctx.stroke();
//     }
// }

// function drawBezier() {
//     var f = document.getElementById("number").value;
//     var d = 2 * pi / f;
//     var r = 6 * document.getElementById("radius").value;
//     var l = (4 * (50 - document.getElementById("length").value));

//     ctx.strokeStyle = document.getElementById("color").value;
//     for (n = 0; n < f; n++) {
//         var i1 = l * Math.sin(d*n);
//         var j1 = l * Math.cos(d*n);
//         var i2 = r * Math.sin(d*n);
//         var j2 = r * Math.cos(d*n);
//         var i3 = r * Math.sin(d*(n+1));
//         var j3 = r * Math.cos(d*(n+1));
//         var i4 = l * Math.sin(d*(n+1));
//         var j4 = l * Math.cos(d*(n+1));

//         ctx.beginPath();
//         ctx.moveTo(x+i1,y+j1);
//         ctx.bezierCurveTo(x+i2,y+j2,x+i3,y+j3,x+i4,y+j4);
//         ctx.stroke();
//     }
// }

// function getShape() {
//     var s = document.getElementsByName('shape');
//     for (var i = 0; i < s.length; i++){
//         if (s[i].checked){
//             return s[i].value;
//         }
//     }
// }

// function setShape(index) {
//     var s = document.getElementsByName('shape');
//     if (index >= 0 && index < s.length) s[index].checked = true;
// }


// function bellCurve(a) {
//     a = a * 3 - 1;
//     return Math.ceil((Math.pow(a,3) + 1) * 5 + 1);
// }

// function getRandomColor() {
//     var letters = '0123456789ABCDEF'.split('');
//     var color = '#';
//     for (var i = 0; i < 6; i++ ) {
//         color += letters[Math.floor(Math.random() * 16)];
//     }
//     return color;
// }

// function matchColor(){
//     document.getElementById("color").style.color = document.getElementById("color").value;
// }