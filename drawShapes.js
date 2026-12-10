function drawCircle({x:xOffset, y:yOffset, size, color}) {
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