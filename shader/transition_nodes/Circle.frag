#version 150
//OVE shader_name: Circle
//OVE shader_description: by Fernando Kuteken
//OVE shader_version: 0.1

//OVE name: Center
//OVE type: POINT
//OVE shape: SQUARE
//OVE default: (0.5, 0.5)
//OVE color: RGBA(1,1,0,1)
//OVE description: 
uniform vec2 center;

//OVE name: Background Color
//OVE type: COLOR
//OVE default: RGBA(0.1, 0.1, 0.3,  1)
//OVE description: 
uniform vec4 backColor;

//OVE name: Aspect ratio
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 10.0
//OVE default: 1.0
//OVE description: 
uniform float aspect_ratio; 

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


vec2 fix_as( vec2 point) {
    return vec2( point.x*aspect_ratio*resolution_in.x/resolution_in.y, point.y);
}


vec4 transition (vec2 uv) {
  
  float distance = length(fix_as(uv) - fix_as(center));
  float radius = sqrt(8.0) * abs(progress - 0.5);
  
  if (distance > radius) {
    return backColor;
  }
  else {
    if (progress < 0.5) return getFromColor(uv);
    else return getToColor(uv);
  }
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}