import * as THREE from "three";

/**
 * Generates a procedural PMREM studio environment map (overhead softbox,
 * cool fill plane, and warm optical rim) so MeshPhysicalMaterial glass domes,
 * clearcoat optics, and anodized housings reflect crisp studio highlights
 * with zero external HDR asset downloads.
 */
export function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0e14);

  // Overhead studio softbox
  const softboxGeo = new THREE.PlaneGeometry(14, 14);
  const softboxMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const topBox = new THREE.Mesh(softboxGeo, softboxMat);
  topBox.position.set(0, 7, 1);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Cool cyan/platinum left fill panel
  const coolMat = new THREE.MeshBasicMaterial({ color: 0x9bd6ff, side: THREE.DoubleSide });
  const leftFill = new THREE.Mesh(softboxGeo, coolMat);
  leftFill.position.set(-8, 1.5, 2);
  leftFill.rotation.y = Math.PI / 2;
  envScene.add(leftFill);

  // Warm champagne/amber right rim panel
  const warmMat = new THREE.MeshBasicMaterial({ color: 0xf6d49b, side: THREE.DoubleSide });
  const rightRim = new THREE.Mesh(softboxGeo, warmMat);
  rightRim.position.set(8, 0.5, -1);
  rightRim.rotation.y = -Math.PI / 2;
  envScene.add(rightRim);

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  softboxGeo.dispose();
  softboxMat.dispose();
  coolMat.dispose();
  warmMat.dispose();
  pmrem.dispose();

  return renderTarget;
}
