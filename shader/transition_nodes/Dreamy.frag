#version 150
//OVE shader_name: Dreamy
//OVE shader_description: by mikolalysenko (License: MIT)

//OVE name: Wave size
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.5
//OVE max: 10.0
//OVE default: 1.0
//OVE description: 
uniform float wave;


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


vec2 offset(float progress, float x, float theta) {
  float phase = progress*progress + progress + theta;
  float shifty = 0.03*progress*cos(10.0*(progress+x));
  return vec2(0, shifty);
}

vec4 transition(vec2 p) {
  return mix(getFromColor(p + wave*offset(progress, p.x, 0.0)), getToColor(p + wave*offset(1.0-progress, p.x, 3.14)), progress);
}



void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}