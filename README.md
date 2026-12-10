# Canvas Video

Canvas Video is a browser-based canvas animation generator that creates spinning-circle trails from JSON instructions. It includes controls for starting the animation and capturing ten frames as PNG images.

## Features

- 800 × 800 HTML canvas
- Textarea for JSON instructions
- FPS display
- Responsive controls and canvas layout

## Getting Started

Open index.html in a browser

## Instructions JSON

Enter the animation instructions in the **Instructions** textarea. The default format is:

```json
{
  "steps": [
    {
      "action": "spinning circles",
      "number": 5
    }
  ]
}
```

### Supported Actions

| Action | Property | Description |
|---|---|---|
| `spinning circles` | `number` | Creates the requested number of randomly configured spinning circles |

Click **Create Video** to validate the JSON and reinitialize the animation.

## Capturing Frames

Click **Capture 10 Frames** to start capture mode. The application saves the next ten rendered canvas frames as:

```text
frame-01.png
frame-02.png
...
frame-10.png
```

Browser download permissions may require approval if multiple PNG downloads are blocked.

## Project Structure

| File | Purpose |
|---|---|
| `index.html` | Application markup and control layout |
| `index.css` | Page styling and responsive flex layout |
| `index.js` | Instruction parsing, object initialization, and animation updates |
| `renderCanvas.js` | Canvas rendering loop and backbuffer management |
| `createShapes.js` | Shape object creation |
| `drawShapes.js` | Canvas shape drawing logic |
| `captureCanvas.js` | Frame capture and PNG download logic |
| `instructionsExamples.json` | Example instructions JSON |

## Requirements

- A modern browser with HTML Canvas support
- JavaScript enabled
- A local HTTP server for reliable resource loading
