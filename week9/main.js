import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100)
camera.position.set(7, 6, 11)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)
control.enableDamping = true

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({ color: 0x453e3e, side: THREE.DoubleSide })
)
floor.receiveShadow = true
floor.rotation.x = -Math.PI / 2
scene.add(floor)

const ambient = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambient)



const directional = new THREE.DirectionalLight(0xffffff, 2)
directional.castShadow = true
directional.position.set(6, 9, 5)
scene.add(directional)

const point = new THREE.PointLight(0xff0000, 30)
point.position.set(-4, 4, 4)
scene.add(point)

const pointHelper = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0xff8844 })
)
scene.add(pointHelper)
pointHelper.position.copy(point.position)

const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x1bd377, roughness: 0.4 })
)
sphere.castShadow = true
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({ color: 0xde61c9, roughness: 0.6 })
)
cube.castShadow = true
cube.position.set(0, 1.3, 1)

const torus = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.8, 0.3, 120, 16),
    new THREE.MeshStandardMaterial({ color: 0xd8db1e, roughness: 0.7 })
)
torus.castShadow = true
torus.position.set(3, 1.5, 0)
scene.add(sphere, cube, torus)

const geo = new THREE.SphereGeometry(1, 24, 16)

const flatSphere = new THREE.Mesh(geo,
    new THREE.MeshStandardMaterial({ color: 0xd33333, flatShading: true })
)
flatSphere.castShadow = true
flatSphere.position.set(-3, 1, 4)

const lambertSphere = new THREE.Mesh(geo,
    new THREE.MeshLambertMaterial({ color: 0xd33333 })
)
lambertSphere.castShadow = true
lambertSphere.position.set(0, 1, 4)

const phongSphere = new THREE.Mesh(geo,
    new THREE.MeshPhongMaterial({ color: 0xd33333, specular: 0xffffff, shininess: 60 })
)
phongSphere.castShadow = true
phongSphere.position.set(3, 1, 4)
scene.add(flatSphere, lambertSphere, phongSphere)

const spotLight = new THREE.SpotLight(0x0000FF, 100)
spotLight.position.set(-6, 8, -4)
spotLight.castShadow = true

const spotHelper = new THREE.SpotLightHelper(spotLight)
scene.add(spotLight, spotHelper)

const gui = new GUI({ title: 'Scene lighting' })
function lightControls(name, light, max) {
    const folder = gui.addFolder(name)
    folder.add(light, 'visible')
    folder.add(light, 'intensity', 0, max, 0.05)
    folder.addColor(light, 'color')
    if (light !== ambient) {
        for (const axis of ['x', 'y', 'z']) folder.add(light.position, axis, -10, 10, 0.1)
    }
    folder.close()
}
lightControls('Ambient', ambient, 3)
lightControls('Directional', directional, 6)
lightControls('Point', point, 150)
lightControls('Spot', spotLight, 300)

function animate() {
    requestAnimationFrame(animate)
    pointHelper.position.copy(point.position)
    pointHelper.material.color.copy(point.color)
    pointHelper.visible = point.visible
    spotHelper.visible = spotLight.visible
    spotHelper.update()
    control.update()
    renderer.render(scene, camera)
}
animate()
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});
