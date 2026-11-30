/* Decorative Earth: analytic sphere projection, not a rotating flat image. */
(() => {
  "use strict";
  const canvas = document.querySelector(".earth-canvas");
  if (!canvas) return;
  const scene = canvas.closest(".earth-scene");
  const hero = scene.closest(".hero--earth");
  const toggle = hero.querySelector(".earth-toggle");
  const label = toggle.querySelector(".earth-toggle__label");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let gl;
  try {
    gl = canvas.getContext("webgl", {
      alpha: true, antialias: true, depth: true, stencil: false,
      powerPreference: "low-power", premultipliedAlpha: false
    });
  } catch (_) { /* The NASA poster remains visible if WebGL is unavailable. */ }
  if (!gl) {
    scene.dataset.earthState = "static";
    return;
  }

  const vertexSource = `
    attribute vec2 aPosition;
    varying vec2 vPosition;
    void main() {
      vPosition = aPosition;
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif
    varying vec2 vPosition;
    uniform sampler2D uSurface;
    uniform sampler2D uClouds;
    uniform sampler2D uNight;
    uniform float uTime;
    uniform float uPixel;
    const float PI = 3.14159265359;

    vec2 mapUV(vec3 n, float angle) {
      // Axial tilt and a slightly elevated camera reveal northern latitudes.
      n.xy = mat2(0.974, -0.225, 0.225, 0.974) * n.xy;
      n.yz = mat2(0.966, -0.259, 0.259, 0.966) * n.yz;
      return vec2(fract(0.5 + atan(n.x, n.z) / (2.0 * PI) + angle),
                  0.5 + asin(clamp(n.y, -1.0, 1.0)) / PI);
    }
    void main() {
      vec2 p = vPosition / 0.91;
      float radius = length(p);
      // An illustrative two-minute light cycle, separate from surface rotation.
      float sunPhase = -1.3 + uTime * (2.0 * PI / 120.0);
      vec3 sun = normalize(vec3(sin(sunPhase), 0.22, cos(sunPhase)));
      if (radius > 1.0) {
        // A thin atmospheric limb, with a little more light on the sunlit edge.
        float glow = exp(-(radius - 1.0) * 95.0);
        float lit = 0.35 + 0.65 * max(dot(normalize(vec3(p, 0.0)), sun), 0.0);
        gl_FragColor = vec4(0.18, 0.46, 0.85, glow * lit * 0.48);
        return;
      }
      vec3 n = vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))));
      float rotation = -0.09 + uTime / 220.0;
      vec2 uv = mapUV(n, rotation);
      vec3 surface = texture2D(uSurface, uv).rgb;
      float clouds = texture2D(uClouds, mapUV(n, rotation + uTime / 2400.0)).r;
      clouds = smoothstep(0.12, 0.9, clouds);
      float diffuse = dot(n, sun);
      float day = smoothstep(-0.18, 0.16, diffuse);
      vec3 albedo = pow(surface, vec3(2.2));
      albedo = mix(albedo, vec3(0.93, 0.96, 1.0), clouds * 0.91);
      vec3 color = albedo * (0.012 + 1.15 * max(diffuse, 0.0));
      vec3 lights = texture2D(uNight, uv).rgb;
      color += pow(lights, vec3(2.0)) * (1.0 - day) * (1.0 - clouds * 0.75) * 2.4;
      float twilight = exp(-abs(diffuse) * 18.0) * (0.3 + 0.7 * (1.0 - n.z));
      color += vec3(0.65, 0.19, 0.055) * twilight * 0.07;
      float ocean = smoothstep(0.03, 0.16, surface.b - surface.r) * (1.0 - clouds);
      float specular = pow(max(dot(n, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0), 70.0);
      color += vec3(0.45, 0.65, 0.85) * ocean * specular * 0.32 * day;
      float rim = pow(1.0 - n.z, 4.0) * (0.1 + 0.9 * day);
      color += vec3(0.025, 0.12, 0.32) * rim;
      color = pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
      float alpha = 1.0 - smoothstep(1.0 - uPixel, 1.0, radius);
      gl_FragColor = vec4(color, alpha);
    }
  `;

  let program, buffer, positionLocation, timeLocation, pixelLocation, orbiters;
  const textures = [];
  let ready = false, failed = false, inView = true, pageActive = true;
  let paused = motion.matches;
  let frame = 0, previousTime = 0, elapsed = 0;
  let observer;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }
  function usePoster() {
    failed = true;
    ready = false;
    stop();
    observer?.disconnect();
    scene.removeAttribute("data-earth-ready");
    scene.dataset.earthState = "static";
    toggle.hidden = true;
    orbiters?.dispose();
    textures.forEach(texture => gl.deleteTexture(texture));
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
  }
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }
  function loadTexture(url, unit, uniform) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        if (failed) return resolve();
        try {
          const texture = gl.createTexture();
          textures.push(texture);
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.uniform1i(gl.getUniformLocation(program, uniform), unit);
          if (gl.getError() !== gl.NO_ERROR) throw new Error("Earth texture unavailable");
          resolve();
        } catch (error) { reject(error); }
      };
      image.onerror = reject;
      image.src = url;
    });
  }
  function draw() {
    // Limit resolution and frame rate rather than rendering at full mobile DPR.
    const size = Math.min(1600, Math.round(scene.clientWidth * Math.min(devicePixelRatio || 1, 1.5)));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
    // The oversized globe extends beyond the banner; shade only its visible strip.
    const globe = scene.getBoundingClientRect();
    const banner = hero.getBoundingClientRect();
    const scale = size / globe.width;
    const left = Math.max(0, Math.floor((banner.left - globe.left) * scale));
    const right = Math.min(size, Math.ceil((banner.right - globe.left) * scale));
    const bottom = Math.max(0, Math.floor((globe.bottom - banner.bottom) * scale));
    const top = Math.min(size, Math.ceil((globe.bottom - banner.top) * scale));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(left, bottom, Math.max(0, right - left), Math.max(0, top - bottom));
    gl.disable(gl.DEPTH_TEST);
    gl.clearDepth(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(timeLocation, elapsed);
    gl.uniform1f(pixelLocation, 2.0 / size);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    orbiters?.draw(elapsed, hero.clientWidth <= 600, {globe, banner});
  }
  function animate(now) {
    frame = 0;
    if (previousTime === 0 || now - previousTime >= 1000 / 30) {
      if (previousTime) elapsed += Math.min(now - previousTime, 100) / 1000;
      previousTime = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function update() {
    if (!ready) return;
    const running = !paused && inView && !document.hidden && pageActive;
    toggle.setAttribute("aria-pressed", String(paused));
    label.textContent = paused ? toggle.dataset.play : toggle.dataset.pause;
    scene.dataset.earthState = running ? "playing" : "paused";
    if (running && !frame) frame = requestAnimationFrame(animate);
    if (!running) stop();
  }

  canvas.addEventListener("webglcontextlost", usePoster);
  toggle.addEventListener("click", () => { paused = !paused; update(); });
  const motionChanged = () => { paused = motion.matches; update(); };
  if (motion.addEventListener) motion.addEventListener("change", motionChanged);
  else motion.addListener(motionChanged);
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pagehide", () => { pageActive = false; update(); });
  window.addEventListener("pageshow", () => { pageActive = true; update(); });
  window.addEventListener("resize", () => { if (ready && inView) draw(); }, { passive: true });
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      update();
    });
    observer.observe(hero);
  }

  async function initialize() {
    try {
      const vertex = compile(gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
      program = gl.createProgram();
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Earth shader unavailable");
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      positionLocation = gl.getAttribLocation(program, "aPosition");
      timeLocation = gl.getUniformLocation(program, "uTime");
      pixelLocation = gl.getUniformLocation(program, "uPixel");
      await Promise.all([
        loadTexture(canvas.dataset.surface, 0, "uSurface"),
        loadTexture(canvas.dataset.clouds, 1, "uClouds"),
        loadTexture(canvas.dataset.night, 2, "uNight")
      ]);
      if (failed) return;
      orbiters = window.createEarthOrbiters?.(gl);
      draw();
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error("Earth rendering unavailable");
      ready = true;
      scene.setAttribute("data-earth-ready", "");
      toggle.hidden = false;
      update();
    } catch (_) { usePoster(); }
  }
  initialize();
})();
