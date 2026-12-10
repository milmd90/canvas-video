function createCircle(props) {
    let size = props.size;
    let radius = props.radius || 0;
    let speed = props.speed || Math.random() * 2;
    let theta = props.theta || Math.random() * 2 * Math.PI;
    let color = props.color || {R: Math.floor(Math.random() * 256), G: Math.floor(Math.random() * 256), B: Math.floor(Math.random() * 256)};

    Objects.push({type: "circle", size, radius, speed, theta, color});
}

