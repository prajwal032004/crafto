/** Shared GLSL: hashes, tileable noise, and the sky lookup used by water, land and haze. */
export const NOISE = /* glsl */ `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// gradient noise that repeats every 'per' cells, about -1..1
float pn(vec2 p,vec2 per){
  vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  #define G(o) dot(normalize(h22(mod(i+o,per))-.5+1e-4),f-o)
  return 1.5*mix(mix(G(vec2(0,0)),G(vec2(1,0)),u.x),mix(G(vec2(0,1)),G(vec2(1,1)),u.x),u.y);
}
float pfbm(vec2 p,vec2 per,int oct){float a=.5,s=0.;for(int i=0;i<oct;i++){s+=a*pn(p,per);p*=2.;per*=2.;p+=17.;a*=.5;}return s;}
// distances to the two nearest cells + cell id
vec3 worley(vec2 p,vec2 per){
  vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 c=mod(i+o,per);vec2 r=o+h22(c)*.9+.05-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h21(c+7.);}else if(d<b)b=d;}
  return vec3(sqrt(a),sqrt(b),id);
}`;

/** The atmosphere is stored with extra rows near the horizon. */
export const SKY_LOOKUP = /* glsl */ `
vec2 atmosUV(vec3 d){float e=asin(clamp(d.y,-1.,1.))/1.5707963;return vec2(atan(d.z,d.x)/6.2831853+.5,.5+.5*sign(e)*sqrt(abs(e)));}
vec2 equirectUV(vec3 d){return vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5);}
`;

export const FULLSCREEN_VERT = /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
