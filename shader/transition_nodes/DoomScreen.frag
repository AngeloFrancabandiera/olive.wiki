#version 150
//OVE shader_name: Doom Screen
//OVE shader_description: 
// Author: Zeh Fernando
// License: MIT

//OVE name: Bar number
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 2
//OVE default: 30
//OVE description: Number of total bars/columns
uniform float bars;

//OVE name: Amplitude
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0
//OVE max: 100
//OVE default: 2
//OVE description: Multiplier for speed ratio. 0 = no variation when going down, higher = some elements go much faster
uniform float amplitude;

//OVE name: Noise
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0
//OVE max: 100
//OVE default: 0.1
//OVE description: Further variations in speed. 0 = no noise, 1 = super noisy (ignore frequency)
uniform float noise;

//OVE name: Frequency
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0
//OVE max: 100
//OVE default: 0.5
//OVE description: Speed variation horizontally. the bigger the value, the shorter the waves
uniform float frequency;

//OVE name: Drip scale
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0
//OVE max: 100
//OVE default: 0.5
//OVE description: How much the bars seem to "run" from the middle of the screen first (sticking to the sides). 0 = no drip, 1 = curved drip
uniform float dripScale;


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


float rand(int num) {
  return fract(mod(float(num) * 67123.313, 12.0) * sin(float(num) * 10.3) * cos(float(num)));
}

float wave(int num) {
  float fn = float(num) * frequency * 0.1 * float(bars);
  return cos(fn * 0.5) * cos(fn * 0.13) * sin((fn+10.0) * 0.3) / 2.0 + 0.5;
}

float drip(int num) {
  return sin(float(num) / float(bars - 1) * 3.141592) * dripScale;
}

float pos(int num) {
  return (noise == 0.0 ? wave(num) : mix(wave(num), rand(num), noise)) + (dripScale == 0.0 ? 0.0 : drip(num));
}

vec4 transition(vec2 uv, float progress) {
  int bar = int(uv.x * (float(bars)));
  float scale = 1.0 + pos(bar) * amplitude;
  float phase = progress * scale;
  float posY = uv.y / vec2(1.0).y;
  vec2 p;
  vec4 c;
  if (phase + posY < 1.0) {
    p = vec2(uv.x, uv.y + mix(0.0, vec2(1.0).y, phase)) / vec2(1.0).xy;
    c = getFromColor(p);
  } else {
    p = uv.xy / vec2(1.0).xy;
    c = getToColor(p);
  }

  // Finally, apply the color
  return c;
}


void main(void) {
    frag_color = transition( ove_texcoord.xy, TransformCurve(1.0 - ove_tprog_all));
}