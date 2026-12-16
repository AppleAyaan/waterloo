// Sun direction and the two shadow texel grids. The offline depth pass
// must agree with the light-space snapping in the camera controller.
export const sunDirection = [43, 32, 55];
const desktop = { span: 43, resolution: 2048 };
const phone = { span: 32, resolution: 1024 };
// The same texel size as the phone grid over a smaller area.
const small = { span: 20, resolution: 640 };
export function shadowGrid(mobile, low = false) {
  return low ? small : mobile ? phone : desktop;
}
