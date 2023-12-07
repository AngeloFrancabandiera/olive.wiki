#version 150
//OVE shader_name: Coord-from-in
//OVE shader_description: by haiyoucuv (License: MIT)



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



vec4 transition (vec2 uv) {
  vec4 coordTo = getToColor(uv);
  vec4 coordFrom = getFromColor(uv);
  
  return mix(
    mix( getFromColor(uv), getFromColor(coordFrom.rg), progress),
    mix( getToColor(coordTo.rg), getToColor(uv), progress),
    progress
  );

}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}