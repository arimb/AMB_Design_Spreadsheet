// Projectile flight behind projectile.html. SI units: m, s, rad, kg.
const G = 9.8;
const RHO_AIR = 1.184; // kg/m^3, at 25 °C and sea level

// Steps the flight from launch until it hits the ground or stop(x, v) is true.
// drag: null for no air, else {cd, r (m), m (kg), w (rad/s backspin)}.
// Returns {traj: [[x, y, vx, vy], ...] from the launch point on, reached: whether stop() ended it}.
function simulate(h0, v0, theta0, stop, drag) {
    const dt = 0.001;
    let x = [0, h0];
    let v = [v0*Math.cos(theta0), v0*Math.sin(theta0)];
    const traj = [[...x, ...v]];
    let reached = false;
    // the time cap only stops a runaway loop; real shots land in a few seconds
    for (let t = 0; t < 60; t += dt) {
        if (stop(x, v)) { reached = true; break; }  // before the ground check: the target can be on the floor
        if (!(x[1] >= 0)) break;  // also ends blank inputs (NaN)
        let a;
        if (drag) {
            // backspin lift (Cl from the spin ratio) and drag, each ½ρ·πr²·|v|²·C
            const speed = Math.sqrt(v[0]**2 + v[1]**2);
            const s = drag.r*drag.w/speed;
            const cl = Math.abs(s) < 0.1 ? 1.6*s : 0.6*s + 0.1*Math.sign(s);  // topspin (negative) mirrors backspin
            const k = Math.PI/2*RHO_AIR*drag.r**2*speed/drag.m;
            a = [-k*(cl*v[1] + drag.cd*v[0]), k*(cl*v[0] - drag.cd*v[1]) - G];
        } else {
            a = [0, -G];
        }
        // move with the velocity at the start of the step (exact for constant acceleration), then update it
        x = [x[0] + dt*v[0] + dt**2*a[0]/2, x[1] + dt*v[1] + dt**2*a[1]/2];
        v = [v[0] + dt*a[0], v[1] + dt*a[1]];
        traj.push([...x, ...v]);
    }
    // finish exactly on the ground rather than one step under it
    if (!reached) endAt(traj, 1, 0);
    return {traj, reached};
}

// Moves the last point back onto coordinate `axis` (0 = x, 1 = y) = value, between the last two points.
// false when the last step doesn't cross that value (e.g. falling to a height it never got above).
function endAt(traj, axis, value) {
    if (traj.length < 2) return false;
    const p = traj[traj.length - 2], q = traj[traj.length - 1];
    if ((p[axis] - value)*(q[axis] - value) > 0) return false;
    const f = q[axis] === p[axis] ? 1 : (value - p[axis])/(q[axis] - p[axis]);
    traj[traj.length - 1] = p.map((pi, i) => pi + f*(q[i] - pi));
    return true;
}

// Launch speed and angle that reach (d, hf) arriving at angle thetaf, without air. null when no shot does.
function solveLaunch(h0, d, hf, thetaf) {
    const theta0 = Math.atan(2*(hf - h0)/d - Math.tan(thetaf));
    const k = Math.tan(theta0) - Math.tan(thetaf); // = g·d / (v0·cos θ0)², so it must be positive
    if (!(d > 0 && k > 0)) return null;
    return {v0: Math.sqrt(G*d/k)/Math.cos(theta0), theta0};
}

// Height of the trajectory where it first reaches horizontal distance xq; null if it never gets there.
function heightAt(traj, xq) {
    const i = traj.findIndex(p => p[0] >= xq);
    if (i < 0) return null;
    if (i === 0) return traj[0][1];
    const [p, q] = [traj[i-1], traj[i]];
    return p[1] + (q[1] - p[1])*(xq - p[0])/(q[0] - p[0]);
}

if (typeof module !== "undefined") module.exports = {simulate, endAt, solveLaunch, heightAt, G};
