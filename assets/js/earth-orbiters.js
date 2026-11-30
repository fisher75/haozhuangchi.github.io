/* Original, illustrative spacecraft meshes; no external 3D library or model assets. */
(() => {
  "use strict";
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const mul = (a, s) => a.map(v => v * s);
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a, 1 / (Math.hypot(...a) || 1));
  const WHITE = 0, TILE = 1, GOLD = 2, SOLAR = 3, METAL = 4, GLASS = 5;

  class Mesh {
    constructor() { this.vertices = []; }
    triangle(a, b, c, material, normals) {
      const normal = unit(cross(sub(b, a), sub(c, a)));
      [a, b, c].forEach((p, i) => this.vertices.push(...p, ...(normals ? normals[i] : normal), material));
    }
    quad(a, b, c, d, material) {
      this.triangle(a, b, c, material);
      this.triangle(a, c, d, material);
    }
    box(center, size, material) {
      const [x, y, z] = center, [a, b, c] = size.map(v => v / 2);
      const p = [[x-a,y-b,z-c],[x+a,y-b,z-c],[x+a,y+b,z-c],[x-a,y+b,z-c],
        [x-a,y-b,z+c],[x+a,y-b,z+c],[x+a,y+b,z+c],[x-a,y+b,z+c]];
      [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]]
        .forEach(f => this.quad(...f.map(i => p[i]), material));
    }
    tube(start, end, r0, r1, material, segments = 16) {
      const axis = unit(sub(end, start));
      const u = unit(cross(axis, Math.abs(axis[1]) < 0.9 ? [0,1,0] : [1,0,0]));
      const v = cross(axis, u);
      const point = (center, r, angle) => add(center, mul(add(mul(u, Math.cos(angle)), mul(v, Math.sin(angle))), r));
      for (let i = 0; i < segments; i++) {
        const a = i * Math.PI * 2 / segments, b = (i+1) * Math.PI * 2 / segments;
        this.quad(point(start,r0,a),point(start,r0,b),point(end,r1,b),point(end,r1,a),material);
      }
    }
    prism(points, offset, topMaterial, bottomMaterial) {
      const top = points.map(p => add(p, offset));
      const positive = dot(cross(sub(points[1],points[0]), sub(points[2],points[0])), offset) > 0;
      for (let i = 1; i < points.length-1; i++) {
        const a = positive ? i : i+1, b = positive ? i+1 : i;
        this.triangle(top[0],top[a],top[b],topMaterial);
        this.triangle(points[0],points[b],points[a],bottomMaterial);
      }
      for (let i = 0; i < points.length; i++) {
        const j = (i+1) % points.length;
        this.quad(points[i],points[j],top[j],top[i],bottomMaterial);
      }
    }
  }

  function shuttleMesh() {
    const mesh = new Mesh();
    // z, half-width, half-height, vertical offset: shaped fuselage and cockpit.
    const rings = [[-1.45,.26,.23,0],[-1.25,.32,.27,.03],[-.8,.33,.28,.04],
      [.6,.31,.29,.04],[.92,.28,.34,.06],[1.18,.24,.29,.03],
      [1.42,.15,.16,-.04],[1.62,.03,.06,-.08],[1.66,.005,.03,-.09]];
    const point = (r, a) => [r[1]*Math.cos(a),r[3]+r[2]*Math.sin(a),r[0]];
    const normal = (index, a) => {
      const r = rings[index], prev = rings[Math.max(0,index-1)], next = rings[Math.min(rings.length-1,index+1)];
      const dz = next[0]-prev[0], dx = (next[1]-prev[1])/dz, dy = (next[2]-prev[2])/dz, center = (next[3]-prev[3])/dz;
      return unit([r[2]*Math.cos(a),r[1]*Math.sin(a),
        -dx*r[2]*Math.cos(a)**2-dy*r[1]*Math.sin(a)**2-center*r[1]*Math.sin(a)]);
    };
    for (let j = 0; j < rings.length-1; j++) {
      for (let i = 0; i < 32; i++) {
        const a = i*Math.PI/16, b = (i+1)*Math.PI/16;
        const p = [point(rings[j],a),point(rings[j],b),point(rings[j+1],b),point(rings[j+1],a)];
        const n = [normal(j,a),normal(j,b),normal(j+1,b),normal(j+1,a)];
        const material = Math.sin((a+b)/2) < -.18 || j >= 6 ? TILE : WHITE;
        mesh.triangle(p[0],p[1],p[2],material,[n[0],n[1],n[2]]);
        mesh.triangle(p[0],p[2],p[3],material,[n[0],n[2],n[3]]);
      }
    }
    for (const side of [-1,1]) {
      mesh.prism([[side*.23,-.1,.63],[side*1.04,-.1,-1.02],[side*.95,-.1,-1.35],[side*.24,-.1,-1.27]],
        [0,.055,0],WHITE,TILE);
      mesh.box([side*.66,-.04,-1.22],[.5,.016,.025],TILE);
      mesh.box([side*.29,.02,-1.19],[.16,.2,.5],WHITE);
    }
    mesh.prism([[-.025,.19,-1.43],[-.025,.93,-1.28],[-.025,.79,-1.03],[-.025,.22,-.56]],
      [.05,0,0],WHITE,TILE);
    // Six separate windshield panes, slightly raised from the curved nose.
    for (let i = 0; i < 6; i++) {
      const a = .48+i*.36, b = a+.3;
      mesh.quad(point([1.19,.245,.295,.03],a),point([1.19,.245,.295,.03],b),
        point([1.37,.18,.205,-.018],b),point([1.37,.18,.205,-.018],a),GLASS);
    }
    // Three unlit engine bells: this is orbital flight, not a launch animation.
    [[-.15,-.075],[.15,-.075],[0,.17]].forEach(([x,y]) => {
      mesh.tube([x,y,-1.4],[x,y,-1.76],.055,.13,METAL);
      mesh.tube([x,y,-1.74],[x,y,-1.46],.115,.045,TILE);
    });
    return mesh;
  }

  function satelliteMesh() {
    const mesh = new Mesh();
    mesh.box([0,0,0],[.58,.5,.68],GOLD);
    mesh.box([0,.257,0],[.46,.015,.5],WHITE);
    mesh.box([0,-.257,0],[.44,.015,.5],METAL);
    for (const side of [-1,1]) {
      mesh.tube([side*.28,0,0],[side*.6,0,0],.028,.028,METAL);
      mesh.box([side*1.2,0,0],[1.45,.04,1.04],METAL);
      mesh.box([side*1.2,.025,0],[1.39,.012,.98],SOLAR);
      mesh.box([side*1.2,-.025,0],[1.39,.012,.98],SOLAR);
      mesh.box([side*1.2,.039,0],[.022,.012,1.0],METAL);
    }
    const dish = (r,a) => [r*Math.cos(a),.46+.8*r*r,.14+r*Math.sin(a)];
    for (let ring = 0; ring < 5; ring++) {
      for (let i = 0; i < 24; i++) {
        const r0=ring*.056, r1=(ring+1)*.056, a=i*Math.PI/12, b=(i+1)*Math.PI/12;
        mesh.quad(dish(r0,a),dish(r1,a),dish(r1,b),dish(r0,b),WHITE);
      }
    }
    mesh.tube([0,.25,.14],[0,.46,.14],.045,.04,METAL);
    mesh.tube([0,.46,.14],[0,.78,.14],.012,.012,METAL);
    mesh.box([0,.78,.14],[.06,.045,.06],GOLD);
    mesh.tube([.18,.25,-.3],[.22,.8,-.6],.012,.006,METAL);
    mesh.tube([0,0,.34],[0,0,.46],.11,.11,METAL);
    mesh.box([0,0,.465],[.15,.15,.008],GLASS);
    return mesh;
  }

  const vertexSource = `
    precision highp float;
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute float aMaterial;
    uniform vec3 uOrbitU;
    uniform vec3 uOrbitV;
    uniform vec4 uOrbit; // radius, period, scale, bank
    uniform float uTime;
    uniform float uPhase;
    uniform float uMobile;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying float vMaterial;
    void main() {
      // Cinematic pacing lingers on the visible side; the three phases are staggered.
      float meanAngle = uTime * 6.28318530718 / uOrbit.y + uPhase;
      float angle = meanAngle - .72*sin(meanAngle);
      vec3 radial = uOrbitU*cos(angle) + uOrbitV*sin(angle);
      vec3 forward = -uOrbitU*sin(angle) + uOrbitV*cos(angle);
      vec3 right = normalize(cross(radial,forward));
      float bank = uOrbit.w + .1*sin(angle);
      vec3 up = radial*cos(bank) - right*sin(bank);
      right = right*cos(bank) + radial*sin(bank);
      mat3 attitude = mat3(right,up,forward);
      vec3 position = radial*uOrbit.x + attitude*aPosition*uOrbit.z;
      vec3 normal = attitude*aNormal;
      // A small change of viewing azimuth keeps the foreground craft in mobile's crop.
      float azimuth = -.12*uMobile;
      mat3 mobileView = mat3(cos(azimuth),0.0,-sin(azimuth),0.0,1.0,0.0,sin(azimuth),0.0,cos(azimuth));
      vWorld = mobileView*position;
      vNormal = mobileView*normal;
      vLocal = aPosition;
      vMaterial = aMaterial;
      float distance = 4.2-vWorld.z;
      gl_Position = vec4(.91*sqrt(4.2*4.2-1.0)*vWorld.xy,
        (10.0+.1)/(10.0-.1)*distance-2.0*10.0*.1/(10.0-.1),distance);
    }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif
    uniform float uTime;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying float vMaterial;
    float grid(vec2 uv) {
      vec2 edge = abs(fract(uv)-.5);
      return smoothstep(.43,.49,max(edge.x,edge.y));
    }
    void main() {
      // Ray/sphere occlusion matches the Earth disk, including partial limb crossings.
      vec3 camera = vec3(0.0,0.0,4.2);
      vec3 ray = normalize(vWorld-camera);
      float b = dot(camera,ray);
      float discriminant = b*b-dot(camera,camera)+1.0;
      if (discriminant > 0.0 && length(vWorld-camera) > -b-sqrt(discriminant)) discard;

      vec3 base;
      float shininess=25.0, specularity=.15;
      if (vMaterial < .5) {
        base=vec3(.84,.87,.9)*(1.0-.1*grid(vLocal.xz*12.0));
      } else if (vMaterial < 1.5) {
        base=vec3(.048,.058,.075)*(1.0-.3*grid(vLocal.xz*16.0));
        specularity=.06;
      } else if (vMaterial < 2.5) {
        float folds=.86+.14*sin(vLocal.x*95.0+sin(vLocal.z*70.0))*sin(vLocal.y*86.0);
        base=vec3(.76,.49,.17)*folds;
        specularity=.5; shininess=42.0;
      } else if (vMaterial < 3.5) {
        base=mix(vec3(.035,.13,.32),vec3(.35,.48,.62),grid(vLocal.xz*vec2(8.0,10.0))*.6);
        specularity=.65; shininess=85.0;
      } else if (vMaterial < 4.5) {
        base=vec3(.4,.46,.53); specularity=.65; shininess=65.0;
      } else {
        base=vec3(.025,.09,.16); specularity=.9; shininess=110.0;
      }
      vec3 n=normalize(vNormal);
      if (!gl_FrontFacing) n=-n;
      float phase=-1.3+uTime*6.28318530718/120.0;
      vec3 sun=normalize(vec3(sin(phase),.22,cos(phase)));
      float alongSun=dot(vWorld,sun);
      float shadow=alongSun<0.0 ? smoothstep(.98,1.03,length(vWorld-sun*alongSun)) : 1.0;
      float diffuse=max(dot(n,sun),0.0)*shadow;
      vec3 view=normalize(camera-vWorld);
      float highlight=pow(max(dot(n,normalize(sun+view)),0.0),shininess)*shadow;
      float earthshine=max(dot(n,-normalize(vWorld)),0.0);
      vec3 color=pow(base,vec3(2.2))*(vec3(.055,.07,.1)+vec3(1.3,1.24,1.13)*diffuse);
      color+=pow(base,vec3(2.2))*vec3(.04,.08,.16)*earthshine;
      color+=vec3(.92,.95,1.0)*highlight*specularity;
      if (vMaterial>4.5) color+=vec3(.015,.04,.07)*pow(1.0-max(dot(n,view),0.0),3.0);
      gl_FragColor=vec4(pow(max(color,vec3(0.0)),vec3(1.0/2.2)),1.0);
    }
  `;

  window.createEarthOrbiters = gl => {
    const shaders=[], buffers=[];
    let program;
    const dispose = () => {
      shaders.forEach(s => gl.deleteShader(s));
      buffers.forEach(b => gl.deleteBuffer(b));
      if (program) gl.deleteProgram(program);
    };
    try {
      function compile(type, source) {
        const shader=gl.createShader(type);
        shaders.push(shader);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        return shader;
      }
      program=gl.createProgram();
      gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSource));
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragmentSource));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      const uniforms=Object.fromEntries(['uTime','uPhase','uMobile','uOrbitU','uOrbitV','uOrbit'].map(name=>[name,gl.getUniformLocation(program,name)]));
      const attributes=['aPosition','aNormal','aMaterial'].map(name=>gl.getAttribLocation(program,name));
      function upload(mesh) {
        const buffer=gl.createBuffer();
        buffers.push(buffer);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.vertices),gl.STATIC_DRAW);
        return {buffer,count:mesh.vertices.length/7};
      }
      const shuttle=upload(shuttleMesh()), satellite=upload(satelliteMesh());
      function orbit(mesh, radial, direction, radius, period, scale, bank) {
        const u=unit(radial), v=unit(sub(direction,mul(u,dot(u,direction))));
        return {mesh,u,v,parameters:[radius,period,scale,bank]};
      }
      const craft = [
        orbit(shuttle,[.05,.43,.9],[-.8,.1,.2],1.17,210,.048,.46),
        orbit(satellite,[.03,.19,.98],[-.8,-.1,.2],1.19,210,.032,.25),
        orbit(satellite,[-.02,.31,.95],[.8,.05,-.3],1.24,210,.028,-.3)
      ];
      const phases = [0,-.9,-3.6];
      return {
        draw(time,mobile) {
          gl.useProgram(program);
          gl.enable(gl.DEPTH_TEST);
          gl.depthFunc(gl.LEQUAL);
          gl.disable(gl.CULL_FACE);
          gl.uniform1f(uniforms.uTime,time);
          gl.uniform1f(uniforms.uMobile,mobile ? 1 : 0);
          craft.forEach(({mesh,u,v,parameters},index) => {
            if (mobile && index===2) return;
            gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
            attributes.forEach((attribute,i) => {
              gl.enableVertexAttribArray(attribute);
              gl.vertexAttribPointer(attribute,i===2?1:3,gl.FLOAT,false,28,i*12);
            });
            gl.uniform3fv(uniforms.uOrbitU,u);
            gl.uniform3fv(uniforms.uOrbitV,v);
            gl.uniform4fv(uniforms.uOrbit,parameters);
            gl.uniform1f(uniforms.uPhase,mobile ? -index*Math.PI : phases[index]);
            gl.drawArrays(gl.TRIANGLES,0,mesh.count);
          });
          attributes.forEach(attribute=>gl.disableVertexAttribArray(attribute));
          gl.disable(gl.DEPTH_TEST);
        },
        dispose
      };
    } catch (_) {
      dispose();
      return null; // Keep the Earth animation if the optional mesh pass is unsupported.
    }
  };
})();
