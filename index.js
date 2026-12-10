let $canvas;
let $window;
const trailMax = 1000000;
let Trails = [];
let Objects = [];
let Speed = 1;

$( document ).ready(function() {
    Main();
});

function Init() {
    //Initialize Variables
    $canvas = $("#myCanvas");
    $window = $(window);
}

function startVideo() {
    const instructionsElement = document.getElementById("instructions");
    function UpdateInstructionStatus(message) {
        const status = document.getElementById("instructionStatus");
        if (status) {
            status.textContent = message;
        }
    }

    try {
        const instructions = JSON.parse(instructionsElement.value);
        initalizeObjects(instructions);
        UpdateInstructionStatus("Video created");
    } catch (error) {
        console.error(error);
        UpdateInstructionStatus("Invalid JSON: " + error.message);
    }
}

function initalizeObjects(instructions) {
    Objects = [];
    Trails = [];

    if (!instructions || !Array.isArray(instructions.steps)) {
        throw new Error("Instructions must contain a steps array");
    }

    for (const step of instructions.steps) {
        const stepAction = step.action;

        switch (stepAction) {
            case "spinning circles": {
                const count = Number(step.number);

                if (!Number.isInteger(count) || count < 1) {
                    throw new Error("Missing or invalid 'number' property for spinning circles step");
                }

                for (let i = 0; i < count; i++) {
                    createCircle({});
                }
                break;
            }

            default:
                console.warn("Unknown instruction type: " + stepAction);
                break;
        }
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
    if (Trails.length > trailMax) {
        Trails.splice(0, Trails.length - trailMax);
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
