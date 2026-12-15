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
  float box(vec2 p,vec2 size){
    vec2 d=abs(p)-size;
    return length(max(d,0.))+min(max(d.x,d.y),0.);
  }
  float arch(vec2 p,float r,float left){
    return max(length(vec2(max(0.,p.x+.12),p.y))-r,left-p.x);
  }
  float model(vec3 p){
    vec2 q=vec2(-p.z,p.y);
    float d=max(arch(q,.945,-.835),-arch(q,.655,-.565));
    float stem=box(p.xy-vec2(0.,-.10),vec2(.195,.845));
    float bar=box(p.xy-vec2(0.,.795),vec2(.92,.15));
    float t=min(stem,bar);
    return length(max(vec2(d,t),0.))+min(max(d,t),0.)-.055;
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
  float shadow(vec3 p,vec3 light){
    float s=1.,t=.025;
    for(int i=0;i<18;i++){
      float h=model(p+light*t);
      s=min(s,3.*h/t);
      t+=max(.02,h);
      if(h<.001||t>2.)break;
    }
    return clamp(s,0.,1.);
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
    vec3 key=normalize(up*1.35-right*.85+front*.65);
    float ao=occlusion(p,n);
    float diffuse=max(dot(n,key),0.)*shadow(p+.006*n,key);
    float spec=pow(max(0.,dot(n,normalize(key-ray))),38.);
    float rim=pow(1.-max(0.,dot(n,-ray)),3.);
    vec3 base=vec3(.64,.55,.47)+vec3(.20,.24,.25)*dot(n,up);
    base+=vec3(.10,.125,.14)*dot(n,front);
    base+=vec3(.13,.04,.01)*max(dot(n,right),0.);
    base+=.052*vec3(1.,.88,.75)*clamp(p.y+.4,0.,1.);
    base+=vec3(.16,.05,.01)*max(-dot(n,up),0.);
    vec3 color=base*ao+vec3(.38,.40,.44)*diffuse+.30*spec+.13*rim;
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(13.71,78.23)))*43758.5);
    pixel=vec4(color+(grain-.5)*.014,1.);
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
