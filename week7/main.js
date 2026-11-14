import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 5, 9)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

scene.add(new THREE.AmbientLight(0xffffff, 0.5))
const dir = new THREE.DirectionalLight(0xffffff, 2.5)
dir.position.set(4, 6, 5)
scene.add(dir)

const gridSize = 20
scene.add(new THREE.GridHelper(gridSize, gridSize))

const colors = [0xff5733, 0x2ecc71, 0x3498db, 0x9b59b6]
const shapes = [
    new THREE.ConeGeometry(0.6, 1.4, 32),
    new THREE.CylinderGeometry(0.5, 0.5, 1, 32),
    new THREE.TorusGeometry(0.5, 0.16, 16, 48),
    new THREE.OctahedronGeometry(0.8)
]
const objects = shapes.map((geometry, i) => {
    geometry.computeBoundingBox()
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: colors[i] }))
    mesh.position.set(-4.5 + 3 * i, -geometry.boundingBox.min.y, 0)
    mesh.userData.start = mesh.position.clone()
    mesh.userData.scale = mesh.scale.clone()
    scene.add(mesh)
    return mesh
})

const canvas = renderer.domElement
const pointer = new THREE.Vector2()
const ray = new THREE.Raycaster()
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const hit = new THREE.Vector3()
const offset = new THREE.Vector3()
let selected = null
let dragId = null

function aim(event) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1,
        1 - 2 * (event.clientY - rect.top) / rect.height)
    ray.setFromCamera(pointer, camera)
}

function constrain(mesh) {
    const bounds = mesh.geometry.boundingBox
    for (const axis of ['x', 'z']) {
        mesh.position[axis] = THREE.MathUtils.clamp(mesh.position[axis],
            -gridSize / 2 - bounds.min[axis] * mesh.scale[axis],
            gridSize / 2 - bounds.max[axis] * mesh.scale[axis])
    }
    mesh.position.y = -bounds.min.y * mesh.scale.y
}

const gui = new GUI()
const params = { scale: 1 }
const slider = gui.add(params, 'scale', 0.25, 3, 0.05).name('Selected scale').onChange(value => {
    if (!selected) return
    selected.scale.setScalar(value)
    constrain(selected)
})
slider.disable()
gui.add({
    reset() {
        for (const mesh of objects) {
            mesh.position.copy(mesh.userData.start)
            mesh.scale.copy(mesh.userData.scale)
        }
        params.scale = 1
        slider.updateDisplay()
    }
}, 'reset').name('Reset all')

canvas.addEventListener('pointerdown', event => {
    if (dragId !== null || event.button !== 0) return
    aim(event)
    selected?.material.emissive.setHex(0)
    selected = ray.intersectObjects(objects)[0]?.object
    slider.enable(!!selected)
    if (!selected) return
    selected.material.emissive.setHex(0x882200)
    params.scale = selected.scale.x
    slider.updateDisplay()
    plane.constant = -selected.position.y
    if (!ray.ray.intersectPlane(plane, hit)) return
    offset.subVectors(selected.position, hit)
    dragId = event.pointerId
    canvas.setPointerCapture(dragId)
    control.enabled = false
}, true)

canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== dragId) return
    aim(event)
    if (ray.ray.intersectPlane(plane, hit)) {
        selected.position.addVectors(hit, offset)
        constrain(selected)
    }
})
canvas.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== dragId) return
    dragId = null
    control.enabled = true
})

function animate() {
requestAnimationFrame(animate)
control.update()
renderer.render(scene, camera)
}
animate()
window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
})
