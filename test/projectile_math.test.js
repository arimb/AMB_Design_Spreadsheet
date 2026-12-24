const assert = require("node:assert/strict");
const { simulate, endAt, solveLaunch, heightAt } = require("../src/js/math/projectile_math.js");

function runTest(name, fn) {
    try { fn(); console.log(`ok - ${name}`); }
    catch (error) { console.error(`not ok - ${name}`); throw error; }
}

// master's js/projectile.js simulate, with the page reads turned into arguments
function oldSimulate(h0, v0, theta0, end_fcn, drag, Cd, r, m, w) {
    var x = [0, h0];
    var v = [v0*Math.cos(theta0), v0*Math.sin(theta0)];
    const dt = 0.001, rho = 1.2754;
    const mag = x => Math.sqrt(x[0]**2 + x[1]**2);
    var s, Cl, a, traj = [];
    while (x[1] >= 0 && !eval(end_fcn)) {
        if (drag) {
            s = r*w/mag(v);
            Cl = s<0.1 ? 1.6*s : 0.6*s+0.1;
            a = [-Math.PI/2*rho*r**2*mag(v)/m*(Cl*v[1]+Cd*v[0]), Math.PI/2*rho*r**2*mag(v)/m*(Cl*v[0]-Cd*v[1]) - 9.8];
        } else a = [0, -9.8];
        v = [v[0]+dt*a[0], v[1]+dt*a[1]];
        x = [x[0]+dt*v[0]+dt**2*a[0]/2, x[1]+dt*v[1]+dt**2*a[1]/2];
        traj.push(x);
    }
    return [traj, v];
}
const deg = Math.PI/180;
const ball = {cd: 0.5, r: 0.0889, m: 0.27, w: 20};

const cases = [
    [1, 10, 45*deg, "x[0] >= 6", x => x[0] >= 6],
    [0.5, 12, 60*deg, "v[1]<=0 && x[1]<=2", (x, v) => v[1] <= 0 && x[1] <= 2],
    [0.5, 12, 60*deg, "v[1]>=0 && x[1]>=2", (x, v) => v[1] >= 0 && x[1] >= 2],
    [2, 5, -10*deg, "x[0] >= 100", x => x[0] >= 100],
];

runTest("without air every point is on the exact parabola (master drifted by g·dt·t)", () => {
    for (const [h0, v0, th, , stop] of cases) {
        const {traj} = simulate(h0, v0, th, stop, null);
        for (const [x, y] of traj) {
            const exact = h0 + x*Math.tan(th) - 9.8*x**2/(2*(v0*Math.cos(th))**2);
            assert.ok(Math.abs(y - exact) < 1e-5, `${x}, ${y} vs ${exact}`);
        }
    }
});

runTest("stays within a few cm of master's path, with and without drag", () => {
    for (const [h0, v0, th, code, stop] of cases)
        for (const drag of [null, ball]) {
            const [old] = oldSimulate(h0, v0, th, code, !!drag, ball.cd, ball.r, ball.m, ball.w);
            const {traj} = simulate(h0, v0, th, stop, drag);
            const end = old[old.length - 1], now = traj[traj.length - 1];
            assert.ok(Math.hypot(end[0] - now[0], end[1] - now[1]) < 0.05, `${end} vs ${now}`);
        }
});

runTest("ends exactly on the ground, and reached says whether stop() ended it", () => {
    const ground = simulate(1, 10, 45*deg, () => false, null);
    assert.equal(ground.reached, false);
    assert.ok(Math.abs(ground.traj[ground.traj.length - 1][1]) < 1e-9);
    assert.equal(simulate(1, 10, 45*deg, x => x[0] >= 6, null).reached, true);
});

runTest("endAt lands on the target, and refuses a step that never crosses it", () => {
    const shot = simulate(1, 10, 45*deg, x => x[0] >= 6, null);
    assert.ok(endAt(shot.traj, 0, 6));
    const [x, y] = shot.traj[shot.traj.length - 1];
    assert.ok(Math.abs(x - 6) < 1e-12);
    assert.ok(Math.abs(y - (1 + 6 - 9.8*36/(2*50))) < 1e-5);
    // falling to 10 m: the apex (about 3.5 m) is below it, so the stop fires at the apex without crossing
    const high = simulate(1, 10, 45*deg, (x, v) => v[1] <= 0 && x[1] <= 10, null);
    assert.equal(high.reached, true);
    assert.equal(endAt(high.traj, 1, 10), false);
});

runTest("solveLaunch reaches the target at the asked angle", () => {
    const {v0, theta0} = solveLaunch(0.5, 5, 2.5, -40*deg);
    const {traj} = simulate(0.5, v0, theta0, x => x[0] >= 5, null);
    assert.ok(endAt(traj, 0, 5));
    const end = traj[traj.length - 1];
    assert.ok(Math.abs(end[1] - 2.5) < 1e-5);
    assert.ok(Math.abs(Math.atan2(end[3], end[2]) - -40*deg) < 1e-4);
});

runTest("solveLaunch gives null for impossible shots (master took |k| and showed a wrong speed)", () => {
    // ending steeper upward than the straight line allows
    assert.equal(solveLaunch(0, 5, 1, 60*deg), null);
    assert.equal(solveLaunch(0, 0, 1, -10*deg), null);
    assert.equal(solveLaunch(0, NaN, 1, -10*deg), null);
});

runTest("topspin pushes the ball down exactly as hard as backspin lifts it", () => {
    // first step of a flat launch: only spin and gravity change the vertical speed
    const vy = w => simulate(10, 10, 0, () => false, {cd: 0.5, r: 0.1, m: 0.2, w}).traj[1][3];
    const none = vy(0);
    for (const w of [2, 50]) {  // below and above the bend in the lift curve
        assert.ok(vy(w) > none);
        assert.ok(Math.abs((vy(w) - none) + (vy(-w) - none)) < 1e-12);
    }
});

runTest("a target on the floor is reached", () => {
    const {v0, theta0} = solveLaunch(0, 3, 0, -45*deg);
    const {traj, reached} = simulate(0, v0, theta0, x => x[0] >= 3, null);
    assert.ok(reached && endAt(traj, 0, 3));
    assert.ok(Math.abs(traj[traj.length - 1][1]) < 1e-5);
    assert.ok(simulate(1, 5, 1, (x, v) => v[1] <= 0 && x[1] <= 0, null).reached);
});

runTest("heightAt interpolates and gives null past the end", () => {
    const traj = [[0, 1], [1, 3], [2, 2]];
    assert.equal(heightAt(traj, 0.5), 2);
    assert.equal(heightAt(traj, 1.5), 2.5);
    assert.equal(heightAt(traj, 3), null);
    assert.equal(heightAt([], 1), null);
});

runTest("empty inputs stop at once (master's mode 2 crashed on the empty trajectory)", () => {
    assert.equal(simulate(NaN, 10, 0.5, () => false, null).traj.length, 1);
});
