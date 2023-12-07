#version 150
//OVE shader_name: Color Phase
//OVE shader_description: by gre (Licence MIT)

//OVE name: From
//OVE type: COLOR
//OVE default: RGBA(0, 0.2, 0.4,  0)
//OVE description: 
uniform vec4 fromStep; // = vec4(0.0, 0.2, 0.4, 0.0)

//OVE name: From
//OVE type: COLOR
//OVE default: RGBA(0.6, 0.8, 1,  1)
//OVE description: 
uniform vec4 toStep; // = vec4(0.6, 0.8, 1.0, 1.0)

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
  vec4 a = getFromColor(uv);
  vec4 b = getToColor(uv);
  return mix(a, b, smoothstep(fromStep, toStep, vec4(progress)));
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}