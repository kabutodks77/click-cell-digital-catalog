import * as THREE from "three";

export function mountTechScene(host: HTMLDivElement, onReady: () => void) {
  // Resolve the actual themed CSS colors through the browser, not duplicate brand values.
  const styles = getComputedStyle(host);
  const color = (token: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Color();
    ctx.fillStyle = styles.getPropertyValue(token).trim();
    ctx.fillRect(0, 0, 1, 1);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    return new THREE.Color().setRGB((pixel[0] ?? 0) / 255, (pixel[1] ?? 0) / 255, (pixel[2] ?? 0) / 255, THREE.SRGBColorSpace);
  };
  const blue = color("--primary");
  const pink = color("--secondary");
  const metal = color("--tech-metal");
  const dark = color("--background");
  const white = color("--foreground");
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearAlpha(0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 1.5, 11.8);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(white, dark, 3));
  const light = new THREE.DirectionalLight(white, 5);
  light.position.set(-3, 5, 5);
  scene.add(light);
  const rim = new THREE.PointLight(pink, 35, 15);
  rim.position.set(4, 2, 3);
  scene.add(rim);
  const rimBlue = new THREE.PointLight(blue, 30, 15);
  rimBlue.position.set(-4, 1, 3);
  scene.add(rimBlue);

  const material = (c: THREE.Color, glow = false) => new THREE.MeshStandardMaterial({
    color: c, metalness: glow ? 0.35 : 0.7, roughness: glow ? 0.25 : 0.3,
    emissive: glow ? c : dark, emissiveIntensity: glow ? 0.65 : 0,
  });
  const metallic = material(metal);
  const blueGlow = material(blue, true);
  const pinkGlow = material(pink, true);
  const paper = material(white);
  const screen = material(dark);
  function box(parent: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function outline(parent: THREE.Group, w: number, h: number, d: number, c: THREE.Color) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: c }));
    geometry.dispose();
    parent.add(edges);
  }
  const phone = new THREE.Group();
  phone.position.set(-2.15, 0.15, 0);
  phone.rotation.set(-0.08, 0.35, -0.15);
  box(phone, 1.22, 2.25, 0.18, metallic);
  box(phone, 1.1, 2.1, 0.02, screen, 0, 0, 0.105);
  outline(phone, 1.24, 2.27, 0.2, blue);
  box(phone, 0.34, 0.055, 0.025, metallic, 0, 0.94, 0.13);
  box(phone, 0.38, 0.48, 0.025, blueGlow, 0, 0.15, 0.13);
  // Fine circuit traces, with a recognisable chip at the centre of the screen.
  for (let i = 0; i < 4; i++) {
    const y = -0.5 + i * 0.32;
    box(phone, 0.32, 0.014, 0.018, blueGlow, -0.33, y, 0.14);
    box(phone, 0.24, 0.014, 0.018, blueGlow, 0.36, y + 0.06, 0.14);
    box(phone, 0.014, 0.18, 0.018, blueGlow, -0.18, y + 0.08, 0.14);
  }
  box(phone, 0.4, 0.025, 0.025, blueGlow, 0, -0.89, 0.13);
  scene.add(phone);

  const creative = new THREE.Group();
  creative.position.set(2.15, -0.08, 0);
  creative.rotation.set(0.12, -0.5, 0.1);
  box(creative, 1.35, 1.1, 1.1, metallic, 0, -0.2);
  box(creative, 1.45, 0.18, 1.2, pinkGlow, 0, 0.39);
  box(creative, 0.15, 1.15, 1.13, pinkGlow, 0, -0.2);
  box(creative, 1.38, 1.13, 0.14, pinkGlow, 0, -0.2);
  for (const side of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 8, 32), pinkGlow);
    bow.position.set(side * 0.23, 0.69, 0);
    bow.rotation.set(0, side * 0.35, side * -0.5);
    creative.add(bow);
  }
  const notebook = new THREE.Group();
  box(notebook, 0.75, 1.02, 0.12, pinkGlow);
  box(notebook, 0.66, 0.93, 0.13, paper, 0.04);
  box(notebook, 0.06, 1.03, 0.16, metallic, -0.31);
  notebook.position.set(0.92, 0.7, -0.3);
  notebook.rotation.set(0.2, -0.15, -0.3);
  creative.add(notebook);
  scene.add(creative);

  for (const [x, tint] of [[-2.15, blue], [2.15, pink]] as const) {
    const platform = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.012, 6, 80), material(tint, true));
    ring.rotation.x = Math.PI / 2;
    platform.add(ring);
    const inner = ring.clone();
    inner.scale.setScalar(0.83);
    platform.add(inner);
    platform.position.set(x, -1.55, 0);
    scene.add(platform);
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let frame = 0;
  let disposed = false;
  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const rect = host.getBoundingClientRect();
    target.set((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5);
  };
  const reset = () => target.set(0, 0);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", reset);
  const draw = (time: number) => {
    if (disposed) return;
    const t = reduced.matches ? 0 : time / 1000;
    pointer.lerp(target, 0.035);
    phone.position.y = 0.15 + Math.sin(t * 0.9) * 0.13;
    creative.position.y = -0.08 + Math.sin(t * 0.8 + 1.5) * 0.13;
    phone.rotation.y = 0.35 + Math.sin(t * 0.45) * 0.12 + pointer.x * 0.3;
    creative.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.14 + pointer.x * 0.3;
    scene.rotation.x = reduced.matches ? 0 : pointer.y * 0.06;
    renderer.render(scene, camera);
    frame = visible && !reduced.matches && !document.hidden ? requestAnimationFrame(draw) : 0;
  };
  const resume = () => { if (!frame && !disposed) draw(performance.now()); };
  const resize = new ResizeObserver(() => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.position.z = Math.max(10.8, 8.2 / camera.aspect);
    camera.updateProjectionMatrix();
    resume();
  });
  resize.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) resume();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  observer.observe(host);
  reduced.addEventListener("change", resume);
  document.addEventListener("visibilitychange", resume);
  draw(0);
  onReady();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    reduced.removeEventListener("change", resume);
    document.removeEventListener("visibilitychange", resume);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", reset);
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        object.geometry.dispose();
        for (const mat of Array.isArray(object.material) ? object.material : [object.material]) materials.add(mat);
      }
    });
    materials.forEach((mat) => mat.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}