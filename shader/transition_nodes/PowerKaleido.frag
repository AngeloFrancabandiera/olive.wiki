#version 150
//OVE shader_name: Power Kaleido
//OVE shader_description: by Boundless (Licence MIT)

//OVE name: Scale
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 100.0
//OVE default: 2.0
//OVE description: 
uniform float scale;

//OVE name: Depth
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 100.0
//OVE default: 1.5
//OVE description: 
uniform float z;

//OVE name: Speed
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 100.0
//OVE default: 5.0
//OVE description: 
uniform float speed;

//OVE name: Angle
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 20
//OVE max: 300.0
//OVE default: 120
//OVE description: 
uniform float rad;

//OVE end

#define LINEAR_CURVE 0
#define EXPONENTIAL_CURVE 1
#define LOGARITHMIC_CURVE 2

uniform sampler2D out_block_in;
uniform sampler2D in_block_in;
uniform bool out_block_in_enabled;
uniform bool in_block_in_enabled;
uniform int curve_in;

/* animated from 0 to 1 */
uniform float ove_tprog_all;


uniform vec2 resolution_in;

float ratio = resolution_in.y/resolution_in.x;

in vec2 ove_texcoord;
out vec4 frag_color;

float progress;

vec4 getFromColor( vec2 p)
{
   return texture( in_block_in, p);
}

vec4 getToColor( vec2 p)
{
   return texture( out_block_in, p);
}

float TransformCurve(float linear) {
    if (curve_in == EXPONENTIAL_CURVE) {
        return linear * linear;
    } else if (curve_in == LOGARITHMIC_CURVE) {
        return sqrt(linear);
    } else {
        return linear;
    }
}

float dist = scale / 10.;

#define PI 3.14159265358979
float deg = rad / 180. * PI;

vec2 refl(vec2 p,vec2 o,vec2 n)
{
    return 2.0*o+2.0*n*dot(p-o,n)-p;
}

vec2 rot(vec2 p, vec2 o, float a)
{
    float s = sin(a);
    float c = cos(a);
    return o + mat2(c, -s, s, c) * (p - o);
}

vec4 mainImage(vec2 uv)
{
  vec2 uv0 = uv;
    uv -= 0.5;
  uv.x *= ratio;
  uv *= z;
  uv = rot(uv, vec2(0.0), progress*speed);
  // uv.x = fract(uv.x/l/3.0)*l*3.0;
    float theta = progress*6.+PI/.5;
    for(int iter = 0; iter < 10; iter++) {
    for(float i = 0.; i < 2. * PI; i+=deg) {
        float ts = sign(asin(cos(i))) == 1.0 ? 1.0 : 0.0;
      if(((ts == 1.0) && (uv.y-dist*cos(i) > tan(i)*(uv.x+dist*+sin(i)))) || ((ts == 0.0) && (uv.y-dist*cos(i) < tan(i)*(uv.x+dist*+sin(i))))) {
        uv = refl(vec2(uv.x+sin(i)*dist*2.,uv.y-cos(i)*dist*2.), vec2(0.,0.), vec2(cos(i),sin(i)));
      }
    }
  }
  uv += 0.5;
  uv = rot(uv, vec2(0.5), progress*-speed);
  uv -= 0.5;
  uv.x /= ratio;
  uv += 0.5;
  uv = 2.*abs(uv/2.-floor(uv/2.+0.5));
  vec2 uvMix = mix(uv,uv0,cos(progress*PI*2.)/2.+0.5);
  vec4 color = mix(getFromColor(uvMix),getToColor(uvMix),cos((progress-1.)*PI)/2.+0.5);
    return color;
    
}

vec4 transition (vec2 uv) {
  vec4 color = mainImage(uv);
  return color;
}



void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}
