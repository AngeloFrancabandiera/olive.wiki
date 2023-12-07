#version 150
//OVE shader_name: Random Noise X
//OVE shader_description: by towrabbit (License: MIT)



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


float random (vec2 st) {
    return fract(sin(dot(st.xy,vec2(12.9898,78.233)))*43758.5453123);
}

vec4 transition (vec2 uv) {
  vec4 leftSide = getFromColor(uv);
  vec2 uv1 = uv;
  vec2 uv2 = uv;
  float uvz = floor(random(uv1)+progress);
  vec4 rightSide = getToColor(uv);
  float p = progress*2.0;
  return mix(leftSide,rightSide,uvz);
  return leftSide * ceil(uv.x*2.-p) + rightSide * ceil(-uv.x*2.+p);
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}