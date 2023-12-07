#version 150
//OVE shader_name: EdgeTransition
//OVE shader_description: by Woohyun Kim (License: MIT)

//OVE name: Thickness
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 100.0
//OVE default: 1.0
//OVE description: 
uniform float edge_thickness;

//OVE name: Brightness
//OVE type: FLOAT
//OVE flag: NOT_CONNECTABLE
//OVE min: 0.1
//OVE max: 100.0
//OVE default: 8.0
//OVE description: 
uniform float edge_brightness;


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



vec4 detectEdgeColor(vec3[9] c) {
  /* adjacent texel array for texel c[4]
    036
    147
    258
  */
  vec3 dx = 2.0 * abs(c[7]-c[1]) + abs(c[2] - c[6]) + abs(c[8] - c[0]);
    vec3 dy = 2.0 * abs(c[3]-c[5]) + abs(c[6] - c[8]) + abs(c[0] - c[2]);
  float delta = length(0.25 * (dx + dy) * 0.5);
    return vec4(clamp(edge_brightness * delta, 0.0, 1.0) * c[4], 1.0);
}

vec4 getFromEdgeColor(vec2 uv) {
    vec3 c[9];
    for (int i=0; i < 3; ++i) for (int j=0; j < 3; ++j)
    {
      vec4 color = getFromColor(uv + (edge_thickness/1000.) * vec2(i-1,j-1));
    c[3*i + j] = color.rgb;
    }
    return detectEdgeColor(c);
}

vec4 getToEdgeColor(vec2 uv) {
    vec3 c[9];
    for (int i=0; i < 3; ++i) for (int j=0; j < 3; ++j)
    {
      vec4 color = getToColor(uv + (edge_thickness/1000.) * vec2(i-1,j-1));
    c[3*i + j] = color.rgb;
    }
    return detectEdgeColor(c);
}

vec4 transition (vec2 uv) {
  vec4 start = mix(getFromColor(uv), getFromEdgeColor(uv), clamp(2.0 * progress, 0.0, 1.0));
  vec4 end = mix(getToEdgeColor(uv), getToColor(uv), clamp(2.0 * (progress - 0.5), 0.0, 1.0));
  return mix(
    start,
    end,
    progress
  );
}


void main(void) {
    progress =  TransformCurve(1.0 - ove_tprog_all);
    frag_color = transition( ove_texcoord.xy);
}