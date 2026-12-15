(() => {
  const button = document.querySelector('#sculpture');
  const canvas = button.querySelector('canvas');
  const gl = canvas.getContext('webgl2', {alpha:true,antialias:false,premultipliedAlpha:false});
  function showStillViews(){
    const image=document.createElement('img');
    image.alt='';
    const views=['td','td-front','td-side'];
    let i=0;
    function update(){image.src='assets/'+views[i]+'.png'}
    update();
    canvas.replaceWith(image);
    button.onclick=()=>{i=(i+1)%views.length;update()};
  }
  if (!gl) return showStillViews();
  canvas.addEventListener('webglcontextlost',showStillViews,{once:true});

  // A single solid cut from perpendicular T and D profiles. The common
  // crossbar grows out of the curved spine. Round the edges after the cut.
  const source = `#version 300 es
  precision highp float;
  uniform vec2 angle;
  uniform float resolution;
  out vec4 pixel;
  float intersectRounded(float a,float b,float radius){
    vec2 d=vec2(a,b)+radius;
    return length(max(d,0.))+min(max(d.x,d.y),0.)-radius;
  }
  float arch(vec2 p,float r,float left){
    return intersectRounded(length(vec2(max(0.,p.x+.12),p.y))-r,left-p.x,.041);
  }
  float model(vec3 p){
    vec2 q=vec2(-p.z,p.y);
    float d=max(arch(q,.958,-.846),-arch(q,.704,-.612));
    // The D alone defines the top and bottom planes. Extending the T
    // cutter through both planes avoids a second coincident bevel.
    float stem=abs(p.x)-.165;
    float bar=intersectRounded(abs(p.x)-.935,.694-p.y,.035);
    float t=min(stem,bar);
    t-=.027*pow(max(0.,1.-abs(stem-bar)/.108),2.);
    float crown=.038*dot(p,p)-.034+.009*sin(4.*p.x+2.*p.y)*cos(3.*p.z);
    return intersectRounded(d,t,.014)-.043+crown;
  }
  vec3 normal(vec3 p){
    vec2 e=vec2(.001,0.);
    return normalize(vec3(model(p+e.xyy)-model(p-e.xyy),
      model(p+e.yxy)-model(p-e.yxy),model(p+e.yyx)-model(p-e.yyx)));
  }
  float occlusion(vec3 p,vec3 n){
    float shade=0.;
    for(int i=1;i<=5;i++){
      float r=.048*float(i*i);
      shade+=clamp(1.-model(p+r*n)/r,0.,1.);
    }
    return max(.34,1.-shade*.155);
  }
  // Angular widths include the blur of a low-roughness polished surface.
  float strip(float v,float width,float blur){
    return 1.-smoothstep(width,width+blur,abs(v));
  }
  vec3 studio(vec3 r){
    float h=r.y+.24*r.x-.13*r.z;
    vec3 light=vec3(.017,.020,.026);
    light+=vec3(.71,.76,.82)*strip(h-.51,.15,.23);
    light+=vec3(.35,.39,.45)*strip(h+.45,.11,.21);
    light+=vec3(2.4)*strip(h-.135,.018,.042);
    light+=vec3(1.7)*strip(r.x+.28*r.z+.54,.045,.09);
    light+=vec3(1.2)*strip(r.x-.57*r.z-.58,.12,.19);
    light+=vec3(2.)*strip(r.z+.55*r.y-.16,.026,.057);
    light+=vec3(.86,.092,.019)*smoothstep(.59,.91,-r.y);
    light+=vec3(.84,.075,.013)*strip(h+.72,.025,.055);
    light*=1.-.94*strip(r.z+.23*r.x+.49*r.y+.31,.052,.095);
    light+=vec3(2.6)*strip(h+.24,.009,.029);
    return light;
  }
  void main(){
    float yaw=angle.x, pitch=angle.y;
    vec3 front=vec3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
    vec3 right=vec3(cos(yaw),0.,-sin(yaw));
    vec3 up=cross(front,right);
    vec2 uv=(gl_FragCoord.xy/resolution-.5)*3.05;
    // Flatten perspective at the two axis-aligned views for clean silhouettes.
    float turn=smoothstep(.0,.68,abs(sin(2.*yaw)));
    float roll=-.16*turn;
    uv=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*uv;
    vec3 eye=front*8.;
    vec3 ray;
    eye+=(1.-turn)*(uv.x*right+uv.y*up);
    ray=normalize(turn*(uv.x*right+uv.y*up)-front*8.);
    float t=6.1;
    vec3 p;
    for(int i=0;i<86;i++){
      p=eye+t*ray;
      float h=model(p);
      if(h<.0004||t>10.)break;
      t+=h;
    }
    if(t>10.||model(p)>.001){pixel=vec4(0.);return;}
    vec3 n=normal(p);
    // Reflect the view ray into a fixed studio. A finite radius gives
    // parallax across broad faces even at the orthographic end views.
    vec3 r=reflect(ray,n);
    vec3 hit=p+r*(-dot(p,r)+sqrt(dot(p,r)*dot(p,r)+9.-dot(p,p)));
    vec3 env=normalize(vec3(dot(hit,right),dot(hit,up),dot(hit,front)));
    float facing=clamp(dot(n,-ray),0.,1.);
    vec3 f0=vec3(.94,.95,.97);
    vec3 fresnel=f0+(1.-f0)*pow(1.-facing,5.);
    vec3 color=studio(env)*fresnel*occlusion(p,n);
    // Soft shoulder for bright light cards, followed by display gamma.
    color=color*(2.51*color+.03)/(color*(2.43*color+.59)+.14);
    pixel=vec4(pow(clamp(color,0.,1.),vec3(.4545)),1.);
  }`;
  const program=gl.createProgram();
  function attach(type,code){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`);
  attach(gl.FRAGMENT_SHADER,source);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const angle=gl.getUniformLocation(program,'angle');
  const resolution=gl.getUniformLocation(program,'resolution');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const home=button.parentElement;
  const views=[[.84,.31],[0,0],[Math.PI/2,0]];
  let index=0, [yaw,pitch]=views[0], dx=0,dy=0, frame=0, last=0;
  function draw(now){
    frame=0;
    if(!canvas.isConnected)return;
    const k=motion.matches?1:1-Math.exp(-Math.min(50,now-last)/105);
    last=now;
    const x=views[index][0]+dx, y=views[index][1]+dy;
    yaw+=(x-yaw)*k;
    pitch+=(y-pitch)*k;
    const moving=Math.abs(yaw-x)+Math.abs(pitch-y)>.0008;
    const size=Math.min(moving?580:1280,Math.ceil(button.clientWidth*(moving?1:2)));
    if(canvas.width!==size){
      canvas.width=canvas.height=size;
      gl.viewport(0,0,size,size);
    }
    gl.uniform1f(resolution,size);
    gl.uniform2f(angle,yaw,pitch);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(moving)requestDraw();
  }
  function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
  home.addEventListener('pointermove',e=>{
    if(motion.matches||e.pointerType!=='mouse')return;
    const box=home.getBoundingClientRect();
    dx=(e.clientX/box.width-.5)*.43;
    dy=((e.clientY-box.top)/box.height-.5)*.30;
    requestDraw();
  });
  function center(){dx=dy=0;requestDraw()}
  home.addEventListener('pointerleave',center);
  motion.addEventListener('change',center);
  button.onclick=()=>{
    index=(index+1)%views.length;
    center();
  };
  new ResizeObserver(requestDraw).observe(button);
  requestDraw();
})();
