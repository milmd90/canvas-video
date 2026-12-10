let $canvas;
let $window;
let Trails = [];
let Objects = [];
let Speed = 1;

$( document ).ready(function() {
    Main();
});

function Init() {
    //Initialize letiables
    $canvas = $("#myCanvas");
    $window = $(window);

    initalizeObjects();
} 


async function initalizeObjects() {
    try {
        const response = await fetch("instructions.json");

        if (!response.ok) {
            throw new Error("Could not load instructions.json: " + response.status);
        }

        const instructions = await response.json();

        Objects = [];

        if (!Array.isArray(instructions.steps)) {
            console.warn("instructions.json does not contain a steps array");
            return;
        }

        for (const step of instructions.steps) {
            const stepAction = step.action;

            switch (stepAction) {
                case "spinning circles": {
                    if (!step.number) {
                        throw new Error("Missing 'number' property for spinning circles step");
                    }

                    for (let i = 0; i < step.number; i++) {
                        createCircle({});
                    }
                    break;
                }

                default:
                    console.warn("Unknown instruction type: " + stepAction);
                    break;
            }
        }
    } catch (error) {
        console.error(error);
    }
}

function RenderScene() {
    updateTrails();
    render();
} 

function updateTrails() {
    // For each object
    for (let n = 0; n < Objects.length; n++) {
        const {type, size, radius, speed, theta, color} = Objects[n];

        switch (type) {
            case "circle":
                const x = radius * Math.cos(TotalTime*speed+theta);
                const y = radius * Math.sin(TotalTime*speed+theta);

                Trails.push({type, x, y, size, color});
                break;
            default:
                console.warn("Unknown object type: " + type);
                break;
        }
    }
    if (Trails.length > 1000) {
        Trails.splice(0, Trails.length - 1000);
    }   
}

function render() {
    // Render the background
    RenderBackground(0, 0, 0);

    // For each trail
    for (let n = 0; n < Trails.length; n++) {
        const {type, x, y, size, color} = Trails[n];

        switch (type) {
            case "circle":
                drawCircle({x, y, size, color});
                break;
            default:
                console.warn("Unknown object type: " + type);
                break;
        }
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