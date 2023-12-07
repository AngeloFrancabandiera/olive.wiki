#version 150
//OVE shader_name: Rotate-Scale-Fade
//OVE shader_description: by Fernando Kuteken (License: MIT)

//OVE name: Center
//OVE type: POINT
//OVE shape: SQUARE
//OVE default: (0.4, 0.4)
//OVE color: RGBA(1,1,1,0)
//OVE description: 
uniform vec2 center;

//OVE name: Rotations
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0
//OVE default: 1.0
//OVE description: 
uniform float rotations;

//OVE name: Scale
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE default: 5
//OVE description: 
uniform float scale;

//OVE name: Background
//OVE type: COLOR
//OVE default: RGBA(0.15, 0.15, 0.30,  1)
//OVE description: 
uniform vec4 backColor;

//OVE end

#define PI 3.14159265359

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
  
  vec2 difference = uv - center;
  vec2 dir = normalize(difference);
  float dist = length(difference);
  
  float angle = 2.0 * PI * rotations * progress;
  
  float c = cos(angle);
  float s = sin(angle);
  
  float currentScale = mix(scale, 1.0, 2.0 * abs(progress - 0.5));
  
  vec2 rotatedDir = vec2(dir.x  * c - dir.y * s, dir.x * s + dir.y * c);
  vec2 rotatedUv = center + rotatedDir * dist / currentScale;
  
  if (rotatedUv.x < 0.0 || rotatedUv.x > 1.0 ||
      rotatedUv.y < 0.0 || rotatedUv.y > 1.0)
    return backColor;
    
  return mix(getFromColor(rotatedUv), getToColor(rotatedUv), progress);
}

void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}