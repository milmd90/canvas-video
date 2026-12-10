let CapturingFrames = false;
let CapturedFrameCount = 0;
const FramesToCapture = 10;

function StartFrameCapture() {
    if (CapturingFrames) {
        return;
    }

    CapturingFrames = true;
    CapturedFrameCount = 0;
    UpdateCaptureStatus("Capturing frame 0 of " + FramesToCapture);
}

function CaptureFrame() {
    if (!CapturingFrames) {
        return;
    }

    CapturedFrameCount++;

    const frameNumber = String(CapturedFrameCount).padStart(2, "0");
    const canvas = document.getElementById("myCanvas");

    canvas.toBlob(function(blob) {
        if (!blob) {
            UpdateCaptureStatus("Failed to capture frame " + frameNumber);
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "frame-" + frameNumber + ".png";
        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(function() {
            URL.revokeObjectURL(url);
        }, 1000);
    }, "image/png");

    UpdateCaptureStatus("Captured " + CapturedFrameCount + " of " + FramesToCapture);

    if (CapturedFrameCount >= FramesToCapture) {
        CapturingFrames = false;
        UpdateCaptureStatus("Captured all " + FramesToCapture + " frames");
    }
}

function UpdateCaptureStatus(message) {
    const status = document.getElementById("frameCaptureStatus");
    if (status) {
        status.textContent = message;
    }
}
