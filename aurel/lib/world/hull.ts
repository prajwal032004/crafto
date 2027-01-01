/** Waterline half-breadth of the supplied hull, measured from its mesh at the surface. Bow at z=-29.4, transom at z=39.4. */
export const BOW_Z = -29.4, STERN_Z = 39.4, HALF_BEAM = 7.86;
export function halfBreadth(z: number) {
  if (z < BOW_Z || z > STERN_Z) return 0;
  const t = Math.min(1, (z - BOW_Z) / 31);
  const r = Math.max(0, z - 37.8) / 1.6;
  return HALF_BEAM * (1 - (1 - t) ** 3) - 1.4 * r * r;
}
export const HULL_GLSL = /* glsl */ `
uniform vec4 uShip;// x, z, sin, cos of heading
vec2 toShip(vec2 p){vec2 d=p-uShip.xy;return vec2(d.x*uShip.w-d.y*uShip.z,d.x*uShip.z+d.y*uShip.w);}
float halfBreadth(float z){float t=clamp((z+29.4)/31.,0.,1.);float q=1.-t;float r=max(z-37.8,0.)/1.6;return 7.86*(1.-q*q*q)-1.4*r*r;}
// rough signed distance to the waterline, metres, negative inside
float hullDist(vec2 s){
  float z=clamp(s.y,-29.4,39.4);float side=abs(s.x)-halfBreadth(z);
  float slope=z<1.6?clamp(1.-(z+29.4)/31.,0.,1.):0.;side*=1./sqrt(1.+.58*slope*slope*slope*slope+.4*slope*slope);
  float ends=max(-29.4-s.y,s.y-39.4);
  return ends>0.?length(vec2(max(side,0.),ends)):max(side,ends);
}`;
