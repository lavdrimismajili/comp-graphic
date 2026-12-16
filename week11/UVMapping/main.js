import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
camera.position.z = 5

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const loader = new THREE.TextureLoader()
const texture = loader.load(new URL('./dice_unwrap.png', import.meta.url).href)

const geometry = new THREE.BoxGeometry(1, 1, 1)

// BoxGeometry orders faces +X, -X, +Y, -Y, +Z, -Z.
const cells = [[2, 1], [0, 1], [1, 2], [1, 0], [1, 1], [3, 1]]
const uvs = cells.flatMap(([column, row]) => {
    const left = column / 4
    const right = (column + 1) / 4
    const bottom = row / 3
    const top = (row + 1) / 3
    return [left, top, right, top, left, bottom, right, bottom]
})
texture.colorSpace = THREE.SRGBColorSpace
geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))

const material = new THREE.MeshBasicMaterial({ map: texture })
const cube = new THREE.Mesh(geometry, material)
scene.add(cube)

const control = new OrbitControls(camera, renderer.domElement)

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderer.render(scene, camera)
}
animate()
