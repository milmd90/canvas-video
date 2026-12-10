// Global timer used for animations; grows over time
// Measured as fractions of seconds
let TotalTime = 0.0;

// Target frames per second, measured in fractions of seconds
let TargetFrameTime = 1.0 / 60.0;

// Global canvas width and heights
let CanvasWidth;
let CanvasHeight;

// Global screen centers
let CenterX;
let CenterY;

/*** Internal Functions & Variables ***/

// FPS counter, refresh rate, and internal timer
let FrameRateTime = 0;        // Seconds elapsed since last FPS post
let FrameRateCount = 0;       // Number of frames since last FPS post
let FrameRateRefresh = 1;     // Time interval between each FPS post

// Global canvas and graphics handle
let CanvasHandle = null;
let ContextHandle = null;

// Backbuffer canvas handle
let BackCanvasHandle = null;
let BackContextHandle = null;

// Main application entry point; this MUST be called before any other functions
// Calls the user overloaded "Init(...)" function and starts
// the main render loop
function Main() {
    // Get context handles
    CanvasHandle = document.getElementById("myCanvas");
    ContextHandle = CanvasHandle.getContext("2d");

    // Get the canvas size
    // Get the intrinsic canvas bitmap size, not the CSS display size
    CanvasWidth = CanvasHandle.width;
    CanvasHeight = CanvasHandle.height;

    // Get the canvas center
    CenterX = CanvasWidth / 2;
    CenterY = CanvasHeight / 2;

    // Create an image backbuffer
    BackCanvasHandle = document.createElement("canvas");
    BackCanvasHandle.width = CanvasWidth;
    BackCanvasHandle.height = CanvasHeight;
    BackContextHandle = BackCanvasHandle.getContext("2d");

    // Call the custom init function
    Init();

    // Start the render cycle
    RenderLoop();
}

// Main render loop
// This should setup a timer at the end to call itself again
// This function throttles itself to only update at a target FPS
function RenderLoop()
{
    // Start timing this render cycle
    let StartTime = new Date();

    // Clear backbuffer
    BackContextHandle.clearRect(0, 0, CanvasWidth, CanvasHeight);

    // Save context state
    BackContextHandle.save();

    // Render the scene
    RenderScene(BackContextHandle);

    // Restore the context state
    BackContextHandle.restore();

    // Swap the backbuffer with the frontbuffer
    // We take the contents of the backbuffer and draw onto the front buffer
    let ImageData = BackContextHandle.getImageData(0, 0, CanvasWidth, CanvasHeight);
    ContextHandle.putImageData(ImageData, 0, 0);

    if (typeof CaptureFrame === "function") {
        CaptureFrame();
    }

    // End time
    let EndTime = new Date();

    // Measure the difference
    // Note that "value of" returns millis, we divide back into seconds
    let TimeElapsed = (EndTime.valueOf() - StartTime.valueOf()) / 1000;
    let SleepTime = TargetFrameTime - TimeElapsed;

    // If target sleep time is negative, simply don't sleep
    // This is in cases where we take longer than intended to render a scene
    if (SleepTime < 0)
        SleepTime = 0;

    // Calculate the cycle time of how long it took to execute this frame
    let CycleTime = TimeElapsed + SleepTime;

    // Calculate FPS when needed
    FrameRateTime += CycleTime;
    if (FrameRateTime >= FrameRateRefresh)
    {
        // Post FPS
        let FPS = FrameRateCount / FrameRateRefresh;
        document.getElementById("FPSTextBox").innerHTML = FPS + " / " + (1 / TargetFrameTime);

        // Reset time and frame count
        FrameRateTime = 0;
        FrameRateCount = 0;
    }

    // Grow frame count
    FrameRateCount++;

    // Callback to self after sleep-off time
    // Note that we convert back to seconds and then set this sleeping function
    TotalTime += CycleTime;
    timer = setTimeout(RenderLoop, SleepTime * 1000);
}

// Render a checkered background
function RenderBackground(r, g, b) {
    BackContextHandle.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
    BackContextHandle.fillRect(0, 0, BackCanvasHandle.width, BackCanvasHandle.height);
}