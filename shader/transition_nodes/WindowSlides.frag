#version 150
//OVE shader_name: Window Slice
//OVE shader_description: by gre (Licence MIT)

//OVE name: Count
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.0
//OVE max: 100.0
//OVE default: 10.0
//OVE description: 
uniform float count;

//OVE name: Smoothness
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.0
//OVE max: 1.0
//OVE default: 0.5
//OVE description: 
uniform float smoothness;

//OVE name: Vertical
//OVE type: BOOLEAN
//OVE flag: NOT_CONNECTABLE, NOT_KEYFRAMABLE
//OVE default: false
//OVE description: 
uniform bool dir_vertical;

//OVE end

#define LINEAR_CURVE 0
#define EXPONENTIAL_CURVE 1
#define LOGARITHMIC_CURVE 2

uniform sampler2D out_block_in;
uniform sampler2D in_block_in;
uniform bool out_block_in_enabled;
uniform bool in_block_in_enabled;
uniform int curve_in;

uniform vec2 resolution_in;
#define ratio (resolution_in.x / resolution_in.y)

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


vec4 transition (vec2 p) {
    float pr;
    float s;

    if (dir_vertical) {
        pr = smoothstep(-smoothness, 0.0, p.y - progress * (1.0 + smoothness));
        s = step(pr, fract(count * p.y));
    }
    else {
        pr = smoothstep(-smoothness, 0.0, p.x - progress * (1.0 + smoothness));
        s = step(pr, fract(count * p.x));
    }

  return mix(getFromColor(p), getToColor(p), s);
}



void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}