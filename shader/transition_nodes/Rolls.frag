#version 150
//OVE shader_name: Rolls
//OVE shader_description: by Mark Craig (License: MIT)
// mrmcsoftware on github and youtube ( http://www.youtube.com/MrMcSoftware )

// Rolls Transition by Mark Craig (Copyright (c) 2022)

//OVE name: Start corner
//OVE type: SELECTION
//OVE values: "TOP-LEFT", "TOP-RIGHT", "BOTTOM-LEFT", "BOTTOM-RIGHT"
//OVE default: 0
//OVE description:
uniform int type;

//OVE name: Rotate down
//OVE type: BOOLEAN
//OVE flag: NOT_CONNECTABLE, NOT_KEYFRAMABLE
//OVE default: false
//OVE description: if true rotate old image down, otherwise rotate old image up
uniform bool RotDown;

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

#define M_PI 3.14159265358979323846

vec4 transition(vec2 uv, float progress)
{
    float theta, c1, s1;
    vec2 iResolution = vec2(ratio, 1.0);
    vec2 uvi;
    // I used if/else instead of switch in case it's an old GPU
    if (type == 0) { theta = (RotDown ? M_PI : -M_PI) / 2.0 * progress; uvi.x = 1.0 - uv.x; uvi.y = uv.y; }
    else if (type == 1) { theta = (RotDown ? M_PI : -M_PI) / 2.0 * progress; uvi = uv; }
    else if (type == 2) { theta = (RotDown ? -M_PI : M_PI) / 2.0 * progress; uvi.x = uv.x; uvi.y = 1.0 - uv.y; }
    else if (type == 3) { theta = (RotDown ? -M_PI : M_PI) / 2.0 * progress; uvi = 1.0 - uv; }
    c1 = cos(theta); s1 = sin(theta);
    vec2 uv2;
    uv2.x = (uvi.x * iResolution.x * c1 - uvi.y * iResolution.y * s1);
    uv2.y = (uvi.x * iResolution.x * s1 + uvi.y * iResolution.y * c1);
    if ((uv2.x >= 0.0) && (uv2.x <= iResolution.x) && (uv2.y >= 0.0) && (uv2.y <= iResolution.y))
        {
        uv2 /= iResolution;
        if (type == 0) { uv2.x = 1.0 - uv2.x; }
        else if (type == 2) { uv2.y = 1.0 - uv2.y; }
        else if (type == 3) { uv2 = 1.0 - uv2; }
        return(getFromColor(uv2));
        }
    return(getToColor(uv));
}

void main(void) {
    frag_color = transition( ove_texcoord.xy, TransformCurve(1.0 - ove_tprog_all));
}
