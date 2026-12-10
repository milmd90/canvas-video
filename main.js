/***************************************************************

 3D Tutorial - Core S2 Software Solutions -Copyright 2012
 Learn more at www.cores2.com

 This source file is developed and maintained by:
   + Jeremy Bridon jbridon@cores2.com

 File:
   main.js

 Description:
   Main application entry point; connects to the canvas HTML 5
   element and starts the rendering cycle, managing performance
   and throttling as needed. Also does double-buffering by creating
   and swapping an internal Canvas buffer.

   To interface with this, you must create another JavaScript
   file that implements the "Init()" and "RenderScene()"
   functions.

***************************************************************/

/*** Public letiables (Read Only) ***/

// Global timer used for animations; grows over time
// Measured as fractions of seconds
let TotalTime = 0.0;

// Camera parameters
let CameraPos = {x: 0, y: 0, z:0};
let RatioConst = 800;//320

// Target frames per second, measured in fractions of seconds
let TargetFrameTime = 1.0 / 60.0;

// Global canvas width and heights
let CanvasWidth;
let CanvasHeight;

// Global screen centers
let CenterX;
let CenterY;

/*** Internal Functions & letiables ***/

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

// Frame capture state
let CapturingFrames = false;
let CapturedFrameCount = 0;
const FramesToCapture = 10;
let CapturedFrames = [];

// Main application entry point; this MUST be called before any other functions
// Calls the user overloaded "Init(...)" function and starts
// the main render loop
function Main() {
    // Get context handles
    CanvasHandle = document.getElementById("myCanvas");
    ContextHandle = CanvasHandle.getContext("2d");

    // Get the canvas size
    CanvasWidth = ContextHandle.canvas.clientWidth;
    CanvasHeight = ContextHandle.canvas.clientHeight;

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
    CaptureFrame();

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

/*** Graphics Primitive Wrappers ***/






function drawCircle(xOffset, yOffset, size, color) 
{
    const x = xOffset + 400;
    const y = yOffset + 400;
    const radius = Math.max(Number(size) || 0, 1);
    
    const ctx = BackContextHandle;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);

    if (color !== undefined) {
        ctx.fillStyle = "rgb(" + color.R + "," + color.G + "," + color.B + ")";
    } else {
        ctx.fillStyle = "rgb(0, 0, 0)";
    }

    ctx.fill();
    ctx.restore();
}









// Render a point given a point and a color
function RenderPoint(x, y, width, color)
{
    // Shortext context handle
    let ctx = BackContextHandle;

    // Save context
    ctx.save();

    // Set color
    if (color !== undefined)
        ctx.fillStyle = "rgb(" + color.R + "," + color.G + "," + color.B + ")";
    else
        ctx.fillStyle = "rgb(0, 0, 0)";

    // Draw from point to point
    ctx.fillRect(x - width/2, y - width/2, width, width);

    // Revert context
    ctx.restore();
}

// Render a line given two points, a width, and a color
function RenderLine(x1, y1, x2, y2, width, color)
{
    // Shortext context handle
    let ctx = BackContextHandle;

    // Save context
    ctx.save();

    // Set width and cap style
    ctx.lineWidth = width;
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";

    // Set color
    if (color !== undefined)
        ctx.strokeStyle = "rgb(" + color.R + "," + color.G + "," + color.B + ")";
    else
        ctx.strokeStyle = "rgb(0, 0, 0)";

    // Draw from point to point
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.stroke();

    // Revert context
    ctx.restore();
}

// Render a triangle given three points, a width, and a color
function RenderTriangle(x1, y1, x2, y2, x3, y3, width, color)
{
    // Shortext context handle
    let ctx = BackContextHandle;

    // Save context
    ctx.save();

    // Set width and cap style
    ctx.lineWidth = width;
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";

    // Set color
    if (color !== undefined)
        ctx.strokeStyle = "rgb(" + color.R + "," + color.G + "," + color.B + ")";
    else
        ctx.strokeStyle = "rgb(0, 0, 0)";

    // Draw from point to point
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.stroke();

    // Revert context
    ctx.restore();
}

// Render a triangle given three points, a width, and a color
function RenderFillTriangle(x1, y1, x2, y2, x3, y3, width, color) {
    // Shortext context handle
    let ctx = BackContextHandle;

    // Save context
    ctx.save();

    // Set width and cap style
    ctx.lineWidth = width;
    ctx.lineCap = "butt";
    ctx.lineJoin = "round";

    // Set color
    if (color !== undefined)
        ctx.fillStyle = "rgb(" + color.R + "," + color.G + "," + color.B + ")";
    else
        ctx.fillStyle = "rgb(0, 0, 0)";

    // Draw from point to point
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();

    // Revert context
    ctx.restore();
}

// Render a checkered background
function RenderBackground(r, g, b) {
    //BackContextHandle.fillStyle = "{R:"+r+",G:"+g+",B:"+b+"}";
    BackContextHandle.fillRect(0, 0, CanvasWidth, CanvasHeight);
}

function StartFrameCapture() {
    CapturingFrames = true;
    CapturedFrameCount = 0;
    CapturedFrames = [];

    const status = document.getElementById("frameCaptureStatus");
    if (status) {
        status.textContent = "Capturing frame 0 of " + FramesToCapture;
    }
}

function CaptureFrame() {
    if (!CapturingFrames) {
        return;
    }

    const context = CanvasHandle.getContext("2d");
    const image = context.getImageData(0, 0, CanvasWidth, CanvasHeight);
    CapturedFrames.push(new Uint8ClampedArray(image.data));
    CapturedFrameCount = CapturedFrames.length;

    const status = document.getElementById("frameCaptureStatus");
    if (status) {
        status.textContent = "Captured " + CapturedFrameCount + " of " + FramesToCapture;
    }

    if (CapturedFrameCount >= FramesToCapture) {
        CapturingFrames = false;
        if (status) {
            status.textContent = "Encoding animated GIF...";
        }
        setTimeout(SaveCapturedGif, 0);
    }
}

function WriteShort(view, offset, value) {
    view[offset] = value & 0xff;
    view[offset + 1] = (value >> 8) & 0xff;
}

function GetRgb332Index(red, green, blue) {
    return ((red >> 5) << 5) | ((green >> 5) << 2) | (blue >> 6);
}

function EncodeGifData(pixelIndexes) {
    const clearCode = 256;
    const endCode = 257;
    let codeSize = 9;
    let nextCode = 258;
    let dictionary = new Map();
    let bitBuffer = 0;
    let bitCount = 0;
    const encoded = [];

    function emitCode(code) {
        bitBuffer |= code << bitCount;
        bitCount += codeSize;

        while (bitCount >= 8) {
            encoded.push(bitBuffer & 0xff);
            bitBuffer >>>= 8;
            bitCount -= 8;
        }
    }

    function resetDictionary() {
        dictionary = new Map();
        nextCode = 258;
        codeSize = 9;
    }

    emitCode(clearCode);

    if (pixelIndexes.length > 0) {
        let prefix = pixelIndexes[0];

        for (let i = 1; i < pixelIndexes.length; i++) {
            const pixel = pixelIndexes[i];
            const key = prefix + "," + pixel;

            if (dictionary.has(key)) {
                prefix = dictionary.get(key);
            } else {
                emitCode(prefix);

                if (nextCode < 4096) {
                    dictionary.set(key, nextCode++);
                    if (nextCode === (1 << codeSize) && codeSize < 12) {
                        codeSize++;
                    }
                } else {
                    emitCode(clearCode);
                    resetDictionary();
                }

                prefix = pixel;
            }
        }

        emitCode(prefix);
    }

    emitCode(endCode);

    if (bitCount > 0) {
        encoded.push(bitBuffer & 0xff);
    }

    const blocks = [];
    for (let i = 0; i < encoded.length; i += 255) {
        const block = encoded.slice(i, i + 255);
        blocks.push(block.length, ...block);
    }
    blocks.push(0);

    return Uint8Array.from(blocks);
}

function SaveCapturedGif() {
    if (CapturedFrames.length === 0) {
        return;
    }

    const width = CanvasWidth;
    const height = CanvasHeight;
    const bytesPerFrame = width * height;
    const estimatedSize = 13 + 768 + 19 + CapturedFrames.length * (bytesPerFrame + 30);
    let gifBytes = new Uint8Array(estimatedSize);
    let offset = 0;

    function writeBytes(bytes) {
        gifBytes.set(bytes, offset);
        offset += bytes.length;
    }

    function writeString(text) {
        writeBytes(Uint8Array.from(text.split("").map(function(character) {
            return character.charCodeAt(0);
        })));
    }

    writeString("GIF89a");

    WriteShort(gifBytes, offset, width);
    WriteShort(gifBytes, offset + 2, height);
    offset += 4;

    gifBytes[offset++] = 0xf7;
    gifBytes[offset++] = 0x00;
    gifBytes[offset++] = 0x00;

    for (let index = 0; index < 256; index++) {
        gifBytes[offset++] = (index & 0xe0);
        gifBytes[offset++] = (index & 0x1c) << 3;
        gifBytes[offset++] = (index & 0x03) << 6;
    }

    writeString("\x21\xff\x0bNETSCAPE2.0\x03\x01");
    gifBytes[offset++] = 0x00;
    gifBytes[offset++] = 0x00;
    gifBytes[offset++] = 0x00;

    for (let frameNumber = 0; frameNumber < CapturedFrames.length; frameNumber++) {
        gifBytes[offset++] = 0x21;
        gifBytes[offset++] = 0xf9;
        gifBytes[offset++] = 0x04;
        gifBytes[offset++] = 0x00;
        gifBytes[offset++] = 0x06;
        gifBytes[offset++] = 0x00;
        gifBytes[offset++] = 0x00;
        gifBytes[offset++] = 0x00;

        gifBytes[offset++] = 0x2c;
        WriteShort(gifBytes, offset, 0);
        WriteShort(gifBytes, offset + 2, 0);
        WriteShort(gifBytes, offset + 4, width);
        WriteShort(gifBytes, offset + 6, height);
        offset += 8;
        gifBytes[offset++] = 0x00;

        const indexes = new Uint8Array(bytesPerFrame);
        const pixels = CapturedFrames[frameNumber];
        for (let i = 0, pixel = 0; i < pixels.length; i += 4, pixel++) {
            indexes[pixel] = GetRgb332Index(pixels[i], pixels[i + 1], pixels[i + 2]);
        }

        gifBytes[offset++] = 0x08;
        const encoded = EncodeGifData(indexes);

        const requiredSize = offset + encoded.length + 1;
        if (requiredSize > gifBytes.length) {
            const resized = new Uint8Array(requiredSize);
            resized.set(gifBytes.subarray(0, offset));
            gifBytes = resized;
        }

        writeBytes(encoded);
    }

    gifBytes[offset++] = 0x3b;

    const finalGif = gifBytes.slice(0, offset);
    const url = URL.createObjectURL(new Blob([finalGif], {type: "image/gif"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "captured-frames.gif";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function() {
        URL.revokeObjectURL(url);
    }, 1000);

    CapturedFrames = [];
    const status = document.getElementById("frameCaptureStatus");
    if (status) {
        status.textContent = "Saved captured-frames.gif";
    }
}