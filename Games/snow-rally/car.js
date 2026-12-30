/* ==========================================================================
   SNOW RALLY — original rally hatchback
   Built entirely from Three.js primitives and canvas textures: extruded
   body shell, glass, livery decals, bonnet number, mud flaps, roof scoop,
   rear wing, auxiliary rally lamps, bronze multi-spoke wheels, mud flaps,
   snow caps for snowy weather, brake / headlight emitters driven by state.
   +Z is forward, -X is the car's right-hand side.
   ========================================================================== */

import * as THREE from '../_shared/vendor/three.module.min.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function canvasTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
}

function roundelTexture() {
    return canvasTexture(256, 256, (ctx, w, h) => {
        /* Opaque tile so it can sit on a circular mesh without alpha testing. */
        ctx.fillStyle = '#eef4f9';
        ctx.fillRect(0, 0, w, h);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 112, 0, Math.PI * 2);
        ctx.fillStyle = '#f4f8fc';
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#ff6a3d';
        ctx.stroke();
        /* diagonal accent band */
        ctx.save();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#12324a';
        ctx.beginPath();
        ctx.moveTo(0, 170);
        ctx.lineTo(w, 86);
        ctx.lineTo(w, 132);
        ctx.lineTo(0, 216);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#10283c';
        ctx.font = '900 128px "Arial Black", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('06', w / 2, h / 2 + 6);
        ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#f4f8fc';
        ctx.fillText('SNOW RALLY', w / 2, 208);
    });
}

function rimTexture() {
    return canvasTexture(256, 256, (ctx, w, h) => {
        const c = w / 2;
        ctx.fillStyle = '#0c0e12';
        ctx.fillRect(0, 0, w, h);
        /* brake disc */
        ctx.beginPath();
        ctx.arc(c, c, 88, 0, Math.PI * 2);
        ctx.fillStyle = '#5c6670';
        ctx.fill();
        ctx.strokeStyle = '#8894a0';
        ctx.lineWidth = 3;
        for (let r = 30; r < 84; r += 12) {
            ctx.beginPath();
            ctx.arc(c, c, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        /* orange caliper */
        ctx.beginPath();
        ctx.arc(c, c, 78, -0.9, -0.1);
        ctx.strokeStyle = '#ff6a3d';
        ctx.lineWidth = 26;
        ctx.lineCap = 'round';
        ctx.stroke();
        /* bronze six-spoke star */
        ctx.fillStyle = '#d8b06a';
        for (let i = 0; i < 6; i += 1) {
            ctx.save();
            ctx.translate(c, c);
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.moveTo(-11, -18);
            ctx.lineTo(-16, -118);
            ctx.lineTo(16, -118);
            ctx.lineTo(11, -18);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(c, c, 116, 0, Math.PI * 2);
        ctx.strokeStyle = '#d8b06a';
        ctx.lineWidth = 16;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(c, c, 34, 0, Math.PI * 2);
        ctx.fillStyle = '#d8b06a';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(c, c, 17, 0, Math.PI * 2);
        ctx.fillStyle = '#1a1d22';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(c, c, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6a3d';
        ctx.fill();
    });
}

function plateTexture() {
    return canvasTexture(256, 64, (ctx, w, h) => {
        ctx.fillStyle = '#f2f6fa';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#12324a';
        ctx.fillRect(0, 0, 34, h);
        ctx.fillStyle = '#ff6a3d';
        ctx.beginPath();
        ctx.arc(17, 32, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#10283c';
        ctx.font = '900 40px "Arial Black", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SR·06', w / 2 + 12, h / 2 + 3);
    });
}

function quadGeometry(a, b, c, d) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([
        a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
        a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]
    ], 3));
    geometry.computeVertexNormals();
    return geometry;
}

export function createCar() {
    const root = new THREE.Group();
    root.name = 'rallyCar';
    root.rotation.order = 'YXZ';

    const chassis = new THREE.Group();
    chassis.name = 'chassis';
    root.add(chassis);

    const disposables = [];
    const track = (resource) => {
        disposables.push(resource);
        return resource;
    };

    /* ---- Materials ---- */
    /* MeshStandardMaterial (not Physical): the procedural environment already
       supplies the gloss, and every extra shader feature multiplies the cold
       compile cost on first load. */
    const paint = track(new THREE.MeshStandardMaterial({
        color: 0xeef4f9, metalness: 0.35, roughness: 0.26, envMapIntensity: 1.25
    }));
    const accent = track(new THREE.MeshStandardMaterial({
        color: 0xff6a3d, metalness: 0.3, roughness: 0.32, envMapIntensity: 0.95
    }));
    const deepBlue = track(new THREE.MeshStandardMaterial({
        color: 0x14344e, metalness: 0.35, roughness: 0.3, envMapIntensity: 0.95
    }));
    const glass = track(new THREE.MeshStandardMaterial({
        color: 0x0a1622, metalness: 0.45, roughness: 0.06, envMapIntensity: 2.0
    }));
    const trim = track(new THREE.MeshStandardMaterial({ color: 0x171b21, roughness: 0.62, metalness: 0.25 }));
    const rubber = track(new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.92, metalness: 0.0 }));
    const chrome = track(new THREE.MeshStandardMaterial({ color: 0xd3dce4, roughness: 0.16, metalness: 1.0, envMapIntensity: 1.4 }));
    const rimBase = track(new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.5, metalness: 0.4 }));
    const snowMat = track(new THREE.MeshStandardMaterial({ color: 0xf5f9ff, roughness: 0.93, metalness: 0.0 }));
    const headMat = track(new THREE.MeshStandardMaterial({
        color: 0xfff6e2, emissive: 0xffe9bd, emissiveIntensity: 2.4, roughness: 0.2, metalness: 0.1
    }));
    const auxMat = track(new THREE.MeshStandardMaterial({
        color: 0xfff8e8, emissive: 0xfff0cd, emissiveIntensity: 2.6, roughness: 0.2, metalness: 0.1
    }));
    const tailMat = track(new THREE.MeshStandardMaterial({
        color: 0x6e0e10, emissive: 0xff2a18, emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.1
    }));

    const roundelTex = track(roundelTexture());
    /* Opaque disc decal on a circular mesh: shares the plain textured shader
       instead of adding a transparent + alphaTest variant. */
    const roundelMat = track(new THREE.MeshStandardMaterial({
        map: roundelTex, roughness: 0.5, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -2
    }));
    const rimTex = track(rimTexture());
    const rimFaceMat = track(new THREE.MeshStandardMaterial({
        map: rimTex, roughness: 0.38, metalness: 0.55, envMapIntensity: 1.0
    }));
    const plateTex = track(plateTexture());
    const plateMat = track(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.5, metalness: 0.1 }));

    const addMesh = (geometry, material, x = 0, y = 0, z = 0, parent = chassis) => {
        track(geometry);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        parent.add(mesh);
        return mesh;
    };

    /* ---- Body shell: side silhouette extruded across the width ---- */
    const profile = new THREE.Shape();
    profile.moveTo(-2.06, 0.38);
    profile.lineTo(2.02, 0.34);
    profile.quadraticCurveTo(2.15, 0.37, 2.13, 0.6);
    profile.lineTo(2.05, 0.78);
    profile.quadraticCurveTo(1.95, 0.9, 1.55, 0.94);
    profile.lineTo(0.96, 0.97);
    profile.lineTo(0.31, 1.4);
    profile.quadraticCurveTo(0.02, 1.47, -0.42, 1.465);
    profile.lineTo(-0.9, 1.43);
    profile.lineTo(-1.62, 1.03);
    profile.quadraticCurveTo(-1.76, 0.99, -2.02, 0.99);
    profile.lineTo(-2.13, 0.88);
    profile.lineTo(-2.15, 0.58);
    profile.quadraticCurveTo(-2.13, 0.4, -2.05, 0.38);

    const bodyGeo = track(new THREE.ExtrudeGeometry(profile, {
        depth: 1.54, bevelEnabled: true, bevelThickness: 0.075, bevelSize: 0.075, bevelSegments: 2, curveSegments: 5, steps: 1
    }));
    bodyGeo.rotateY(-Math.PI / 2);
    bodyGeo.translate(0.77, 0, 0);
    const body = new THREE.Mesh(bodyGeo, paint);
    body.castShadow = true;
    body.receiveShadow = true;
    chassis.add(body);

    /* ---- Glass: windscreen, rear screen, side windows ---- */
    const windshield = addMesh(quadGeometry(
        [-0.74, 0.985, 1.02], [0.74, 0.985, 1.02], [0.63, 1.44, 0.38], [-0.63, 1.44, 0.38]
    ), glass);
    const rearGlass = addMesh(quadGeometry(
        [0.67, 1.06, -1.6], [-0.67, 1.06, -1.6], [-0.57, 1.475, -0.93], [0.57, 1.475, -0.93]
    ), glass);
    windshield.castShadow = false;
    rearGlass.castShadow = false;

    const sideWindowQuads = [
        /* front door glass */
        [[0.858, 1.0, 0.86], [0.858, 1.0, -0.06], [0.845, 1.41, -0.06], [0.845, 1.41, 0.42]],
        /* rear door glass */
        [[0.858, 1.0, -0.19], [0.858, 1.01, -0.98], [0.845, 1.42, -0.86], [0.845, 1.42, -0.19]]
    ];
    sideWindowQuads.forEach((q) => {
        /* +X side */
        const left = addMesh(quadGeometry(q[0], q[1], q[2], q[3]), glass);
        left.castShadow = false;
        /* -X side (mirror) */
        const mirrored = q.map((p) => [-p[0], p[1], p[2]]);
        const right = addMesh(quadGeometry(mirrored[1], mirrored[0], mirrored[3], mirrored[2]), glass);
        right.castShadow = false;
    });

    /* ---- Livery ---- */
    const addBox = (w, h, d, mat, x, y, z, parent = chassis) => addMesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

    /* Beltline accent stripes on both flanks */
    [-1, 1].forEach((side) => {
        const stripe = addBox(0.022, 0.15, 3.66, accent, side * 0.862, 0.66, -0.02);
        stripe.castShadow = false;
        const lower = addBox(0.024, 0.085, 3.3, deepBlue, side * 0.862, 0.42, 0.0);
        lower.castShadow = false;
        const slash = addBox(0.024, 0.34, 0.16, deepBlue, side * 0.865, 0.62, -1.42);
        slash.rotation.x = -0.45;
        slash.castShadow = false;
    });

    /* Door roundels */
    [-1, 1].forEach((side) => {
        const roundel = addMesh(new THREE.CircleGeometry(0.41, 28), roundelMat, side * 0.88, 0.82, 0.05);
        roundel.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        roundel.castShadow = false;
    });

    /* Bonnet stripes and roof stripe */
    addBox(0.17, 0.022, 1.08, accent, 0.24, 0.956, 1.46).rotation.x = 0.075;
    addBox(0.17, 0.022, 1.08, accent, -0.24, 0.956, 1.46).rotation.x = 0.075;
    addBox(0.34, 0.022, 1.36, deepBlue, 0, 1.485, -0.25);
    addBox(1.34, 0.022, 0.2, accent, 0, 1.49, -0.25);

    /* Bonnet roundel */
    const bonnetRoundel = addMesh(new THREE.CircleGeometry(0.31, 28), roundelMat, 0, 0.982, 1.43);
    bonnetRoundel.rotation.x = -Math.PI / 2 + 0.075;
    bonnetRoundel.castShadow = false;

    /* ---- Front end ---- */
    addBox(0.7, 0.14, 0.07, trim, 0, 0.6, 2.145);
    addBox(1.16, 0.15, 0.09, trim, 0, 0.4, 2.14);
    addBox(1.7, 0.045, 0.32, trim, 0, 0.29, 2.12);
    /* grille slats */
    for (let i = 0; i < 3; i += 1) addBox(0.62, 0.02, 0.02, chrome, 0, 0.56 + i * 0.045, 2.185);
    /* headlight pods */
    [-1, 1].forEach((side) => {
        addBox(0.38, 0.14, 0.07, headMat, side * 0.56, 0.775, 2.095).castShadow = false;
        addBox(0.42, 0.04, 0.08, trim, side * 0.56, 0.71, 2.1);
    });
    /* auxiliary rally lamp pod */
    addBox(1.22, 0.07, 0.14, trim, 0, 0.865, 2.06);
    [-0.45, -0.15, 0.15, 0.45].forEach((x) => {
        const housing = addMesh(new THREE.CylinderGeometry(0.105, 0.105, 0.11, 14), trim, x, 0.94, 2.11);
        housing.rotation.x = Math.PI / 2;
        housing.castShadow = false;
        const lens = addMesh(new THREE.CircleGeometry(0.088, 14), auxMat, x, 0.94, 2.17);
        lens.castShadow = false;
    });
    /* tow hook + bonnet vents */
    addBox(0.08, 0.08, 0.12, accent, -0.62, 0.4, 2.18);
    addBox(0.34, 0.03, 0.2, trim, 0.42, 0.93, 1.66);
    addBox(0.34, 0.03, 0.2, trim, -0.42, 0.93, 1.66);
    /* mirrors */
    [-1, 1].forEach((side) => {
        addBox(0.16, 0.1, 0.2, accent, side * 0.95, 1.04, 0.82);
        addBox(0.08, 0.04, 0.1, trim, side * 0.87, 1.0, 0.82);
    });
    /* front plate */
    const frontPlate = addMesh(new THREE.PlaneGeometry(0.5, 0.125), plateMat, 0, 0.6, 2.186);
    frontPlate.castShadow = false;

    /* ---- Cabin details ---- */
    addBox(0.36, 0.1, 0.36, trim, 0, 1.52, 0.18).rotation.x = 0.16;
    addBox(0.42, 0.035, 0.46, deepBlue, 0, 1.475, 0.16).rotation.x = 0.16;
    /* antenna */
    const antenna = addMesh(new THREE.CylinderGeometry(0.012, 0.018, 0.52, 6), trim, -0.58, 1.68, -0.82);
    antenna.rotation.x = -0.22;
    /* roof number panel */
    const roofRoundel = addMesh(new THREE.CircleGeometry(0.36, 28), roundelMat, 0.0, 1.502, -0.72);
    roofRoundel.rotation.x = -Math.PI / 2;
    roofRoundel.castShadow = false;

    /* ---- Rear end ---- */
    [-1, 1].forEach((side) => {
        addBox(0.44, 0.13, 0.06, tailMat, side * 0.54, 0.9, -2.135).castShadow = false;
        addBox(0.47, 0.035, 0.07, trim, side * 0.54, 0.82, -2.13);
    });
    addBox(1.6, 0.2, 0.12, trim, 0, 0.46, -2.12);
    addBox(1.3, 0.08, 0.08, accent, 0, 0.57, -2.155);
    /* diffuser fins */
    [-0.5, -0.2, 0.2, 0.5].forEach((x) => addBox(0.04, 0.16, 0.18, trim, x, 0.34, -2.12));
    /* exhausts */
    [-0.34, 0.34].forEach((x) => {
        const pipe = addMesh(new THREE.CylinderGeometry(0.055, 0.06, 0.2, 10), chrome, x, 0.33, -2.2);
        pipe.rotation.x = Math.PI / 2;
    });
    /* rear wing */
    [-0.56, 0.56].forEach((x) => addBox(0.06, 0.28, 0.12, trim, x, 1.15, -1.94));
    addBox(1.56, 0.055, 0.4, trim, 0, 1.31, -1.98);
    addBox(1.56, 0.02, 0.08, accent, 0, 1.345, -2.13);
    [-0.79, 0.79].forEach((x) => addBox(0.045, 0.2, 0.46, accent, x, 1.3, -1.98));
    /* rear plate */
    const rearPlate = addMesh(new THREE.PlaneGeometry(0.5, 0.125), plateMat, 0, 0.46, -2.186);
    rearPlate.rotation.y = Math.PI;
    rearPlate.castShadow = false;
    /* mud flaps */
    [-1, 1].forEach((side) => {
        addBox(0.34, 0.3, 0.035, trim, side * 0.86, 0.25, -1.76);
        addBox(0.34, 0.05, 0.045, accent, side * 0.86, 0.12, -1.76);
        addBox(0.3, 0.22, 0.035, trim, side * 0.86, 0.29, 0.82);
    });
    /* side skirts */
    [-1, 1].forEach((side) => addBox(0.09, 0.11, 2.15, trim, side * 0.88, 0.32, -0.02));

    /* fender flares around each wheel (half torus in the YZ plane) */
    [[0.89, 1.31], [-0.89, 1.31], [0.89, -1.31], [-0.89, -1.31]].forEach(([x, z]) => {
        const flare = addMesh(new THREE.TorusGeometry(0.435, 0.062, 6, 14, Math.PI), trim, x, 0.37, z);
        flare.rotation.y = Math.PI / 2;
        flare.castShadow = true;
    });

    /* ---- Snow caps shown during snowfall ---- */
    const snowCaps = new THREE.Group();
    const capRoof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.055, 1.08), snowMat);
    capRoof.position.set(0, 1.515, -0.42);
    const capHood = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.72), snowMat);
    capHood.position.set(0, 0.995, 1.42);
    capHood.rotation.x = 0.075;
    const capRear = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.035, 0.26), snowMat);
    capRear.position.set(0, 1.045, -1.68);
    snowCaps.add(capRoof, capHood, capRear);
    [capRoof, capHood, capRear].forEach((mesh) => {
        mesh.castShadow = false;
        track(mesh.geometry);
    });
    snowCaps.visible = false;
    chassis.add(snowCaps);

    /* ---- Wheels ---- */
    const wheelRadius = 0.365;
    const tireGeo = track(new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.26, 22, 1));
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.268, 18, 1));
    rimGeo.rotateZ(Math.PI / 2);
    const faceGeo = track(new THREE.CircleGeometry(0.238, 20));

    const makeWheel = () => {
        const pivot = new THREE.Group();
        const spinner = new THREE.Group();
        pivot.add(spinner);
        const tire = new THREE.Mesh(tireGeo, rubber);
        tire.castShadow = true;
        spinner.add(tire);
        const rim = new THREE.Mesh(rimGeo, rimBase);
        spinner.add(rim);
        const faceOuter = new THREE.Mesh(faceGeo, rimFaceMat);
        faceOuter.position.x = 0.136;
        faceOuter.rotation.y = Math.PI / 2;
        spinner.add(faceOuter);
        const faceInner = new THREE.Mesh(faceGeo, rimFaceMat);
        faceInner.position.x = -0.136;
        faceInner.rotation.y = -Math.PI / 2;
        spinner.add(faceInner);
        root.add(pivot);
        return { pivot, spinner };
    };

    const wheelFL = makeWheel();
    const wheelFR = makeWheel();
    const wheelRL = makeWheel();
    const wheelRR = makeWheel();
    wheelFL.pivot.position.set(0.83, wheelRadius, 1.31);
    wheelFR.pivot.position.set(-0.83, wheelRadius, 1.31);
    wheelRL.pivot.position.set(0.83, wheelRadius, -1.31);
    wheelRR.pivot.position.set(-0.83, wheelRadius, -1.31);

    /* Brown-out shadow disc under the car for grounding on bright snow. */
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(4, 10, 22, 0.62)');
    grad.addColorStop(0.6, 'rgba(4, 10, 22, 0.32)');
    grad.addColorStop(1, 'rgba(4, 10, 22, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    const blobTex = track(new THREE.CanvasTexture(shadowCanvas));
    const blobMat = track(new THREE.MeshBasicMaterial({
        map: blobTex, transparent: true, depthWrite: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -4
    }));
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 5.4), blobMat);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.035;
    blob.renderOrder = 1;
    track(blob.geometry);
    root.add(blob);

    let spin = 0;
    let bob = 0;
    let snowAmount = 0;
    const api = {
        root,
        chassis,
        wheels: { fl: wheelFL, fr: wheelFR, rl: wheelRL, rr: wheelRR },
        materials: { paint, accent, glass, tailMat, headMat, auxMat },
        wheelRadius,
        update(dt, s) {
            /* Steering visual matches the physics steer limit. */
            const limit = 0.56 / (1 + Math.abs(s.speed) * 0.085);
            const steerAngle = -s.steer * limit;
            wheelFL.pivot.rotation.y = steerAngle;
            wheelFR.pivot.rotation.y = steerAngle;
            spin += (s.u / wheelRadius) * dt;
            const rearSpin = s.u + (s.handbrake ? 6 : 0) + s.drift * 2;
            const spinDelta = (rearSpin / wheelRadius) * dt;
            wheelFL.spinner.rotation.x += (s.u / wheelRadius) * dt;
            wheelFR.spinner.rotation.x += (s.u / wheelRadius) * dt;
            wheelRL.spinner.rotation.x += spinDelta;
            wheelRR.spinner.rotation.x += spinDelta;

            /* Suspension: pitch under acceleration / braking, roll in corners. */
            bob += dt * (5.5 + Math.abs(s.speed) * 0.25);
            const roadBuzz = Math.min(1, Math.abs(s.speed) / 24) * 0.006;
            const bounce = Math.sin(bob * 2.1) * roadBuzz * (0.5 + s.surfaceRough * 0.8);
            chassis.position.y = bounce;
            const pitch = clamp(-s.longAccel * 0.0032, -0.045, 0.055) - Math.min(0.035, s.braking ? 0.03 : 0);
            const roll = clamp(s.latAccel * 0.0032, -0.06, 0.06) + clamp(s.steer * 0.022 * Math.min(1, Math.abs(s.speed) / 22), -0.03, 0.03);
            chassis.rotation.x += (pitch - chassis.rotation.x) * (1 - Math.exp(-7 * dt));
            chassis.rotation.z += (roll - chassis.rotation.z) * (1 - Math.exp(-6 * dt));

            tailMat.emissiveIntensity += ((s.braking ? 4.4 : 0.75) - tailMat.emissiveIntensity) * (1 - Math.exp(-14 * dt));

            snowAmount += ((s.snow || 0) - snowAmount) * (1 - Math.exp(-1.2 * dt));
            const showSnow = snowAmount > 0.08;
            snowCaps.visible = showSnow;
            if (showSnow) {
                const sc = clamp(0.45 + snowAmount * 0.65, 0.4, 1.1);
                snowCaps.scale.set(sc, 0.6 + snowAmount * 0.6, sc * 0.94);
            }
            blob.material.opacity = s.shadowOpacity === undefined ? 0.85 : s.shadowOpacity;
        }
    };
    return api;
}
