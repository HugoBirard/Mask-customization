// Initialisation de la scène, de la caméra et du moteur de rendu
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

// Caméra 3D (Perspective)
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
camera.position.set(0, 0, 10);

// Caméra 2D (Orthographique)
const aspect = container.clientWidth / container.clientHeight;
const frustumSize = 10;
const orthoCamera = new THREE.OrthographicCamera(
    frustumSize * aspect / -2, frustumSize * aspect / 2,
    frustumSize / 2, frustumSize / -2,
    0.1, 100
);
orthoCamera.position.set(0, 0, 10);

let currentCamera = camera; // Caméra active

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 3;
controls.maxDistance = 20;

// Lumières
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// Matériaux (DoubleSide pour l'intérieur du masque)
const materials = {
    base: new THREE.MeshStandardMaterial({ color: 0xcc2222, roughness: 0.5, side: THREE.DoubleSide }),
    top_accessory: new THREE.MeshStandardMaterial({ color: 0xff0000, roughness: 0.4, side: THREE.DoubleSide }),
    eyes: new THREE.MeshStandardMaterial({ color: 0xffff00, emissive: 0x444400, roughness: 0.1, side: THREE.DoubleSide }),
    mouth: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide })
};

// Groupe principal
const maskGroup = new THREE.Group();
scene.add(maskGroup);

const parts = {
    base: { oni: null, fnaf: null, slasher: null },
    top_accessory: { oni_type1: null, oni_type2: null, fnaf_type1: null, fnaf_type2: null },
    eyes: { oni_type1: null, oni_type2: null, fnaf_type1: null, fnaf_type2: null, slasher_type1: null },
    mouth: { oni_type1: null, oni_type2: null, fnaf_type1: null, fnaf_type2: null, slasher_type1: null },
    straps: null
};

// --- GÉNÉRATION DES GÉOMÉTRIES ---
// Alignement global : Le bout du nez de chaque base est forcé exactement à Z = 1.0
// Cela permet à tous les accessoires de se greffer parfaitement peu importe la base choisie.

// Bases (Coques creuses bombées vers la caméra)
// L'axe local Y pointe vers la caméra (profondeur), l'axe local Z pointe vers le bas (hauteur).
// Donc scale.set(Largeur, Profondeur, Hauteur).
const oniGeo = new THREE.SphereGeometry(2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
const oniBase = new THREE.Mesh(oniGeo, materials.base);
oniBase.scale.set(1, 0.7, 1.3); // Profondeur (Y local) = 0.7, Hauteur (Z local) = 1.3
oniBase.rotation.set(Math.PI / 2, 0, 0);
oniBase.position.z = -0.4; // Rayon 2 * 0.7 = 1.4.  1.4 - 0.4 = 1.0
parts.base.oni = oniBase; maskGroup.add(oniBase);

const fnafGeo = new THREE.SphereGeometry(2.2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
const fnafBase = new THREE.Mesh(fnafGeo, materials.base);
fnafBase.scale.set(1.1, 0.8, 1.1); // Profondeur = 0.8, Hauteur = 1.1
fnafBase.rotation.set(Math.PI / 2, 0, 0);
fnafBase.position.z = -0.76; // Rayon 2.2 * 0.8 = 1.76.  1.76 - 0.76 = 1.0
parts.base.fnaf = fnafBase; maskGroup.add(fnafBase);

const slasherGeo = new THREE.SphereGeometry(2, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
const slasherBase = new THREE.Mesh(slasherGeo, materials.base);
slasherBase.scale.set(0.9, 0.4, 1.2); // Profondeur = 0.4, Hauteur = 1.2
slasherBase.rotation.set(Math.PI / 2, 0, 0);
slasherBase.position.z = 0.2; // Rayon 2 * 0.4 = 0.8.  0.8 + 0.2 = 1.0
parts.base.slasher = slasherBase; maskGroup.add(slasherBase);

// Accroches (Straps)
const strapsGroup = new THREE.Group();
const strapGeo = new THREE.TorusGeometry(0.15, 0.05, 8, 16);
const strapL = new THREE.Mesh(strapGeo, materials.base);
strapL.position.set(-1.8, 0, 0); strapL.rotation.set(0, Math.PI / 2, 0);
const strapR = strapL.clone(); strapR.position.set(1.8, 0, 0);
strapsGroup.add(strapL, strapR);
parts.straps = strapsGroup; maskGroup.add(strapsGroup);

// Accessoires Haut
const oniHorn1 = new THREE.Group();
const hGeo1 = new THREE.ConeGeometry(0.4, 2.5, 16);
const hl1 = new THREE.Mesh(hGeo1, materials.top_accessory); hl1.position.set(-1.2, 2.2, -0.2); hl1.rotation.set(-0.3, 0, 0.4);
const hr1 = hl1.clone(); hr1.position.set(1.2, 2.2, -0.2); hr1.rotation.set(-0.3, 0, -0.4);
oniHorn1.add(hl1, hr1); parts.top_accessory.oni_type1 = oniHorn1; maskGroup.add(oniHorn1);

const oniHorn2 = new THREE.Group();
const hGeo2 = new THREE.TorusGeometry(1, 0.3, 16, 32, Math.PI / 1.5);
const hl2 = new THREE.Mesh(hGeo2, materials.top_accessory); hl2.position.set(-1.5, 1.2, 0.3); hl2.rotation.set(0, 0, Math.PI * 0.8);
const hr2 = hl2.clone(); hr2.position.set(1.5, 1.2, 0.3); hr2.rotation.set(0, Math.PI, Math.PI * 0.8);
oniHorn2.add(hl2, hr2); parts.top_accessory.oni_type2 = oniHorn2; maskGroup.add(oniHorn2);

const fnafEar1 = new THREE.Group();
const earGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.2, 32);
const el1 = new THREE.Mesh(earGeo, materials.top_accessory); el1.position.set(-1.6, 2.2, -0.1); el1.rotation.set(Math.PI/2, 0.3, 0);
const er1 = el1.clone(); er1.position.set(1.6, 2.2, -0.1); er1.rotation.set(Math.PI/2, -0.3, 0);
fnafEar1.add(el1, er1); parts.top_accessory.fnaf_type1 = fnafEar1; maskGroup.add(fnafEar1);

// Yeux (Z autour de 0.9 pour s'enfoncer légèrement dans la base à Z=1.0)
const oniEye1 = new THREE.Group();
const eGeo1 = new THREE.BoxGeometry(0.9, 0.25, 0.5);
const el1_o = new THREE.Mesh(eGeo1, materials.eyes); el1_o.position.set(-0.7, 0.6, 0.85); el1_o.rotation.set(0, -0.2, 0.25);
const er1_o = el1_o.clone(); er1_o.position.set(0.7, 0.6, 0.85); er1_o.rotation.set(0, 0.2, -0.25);
oniEye1.add(el1_o, er1_o); parts.eyes.oni_type1 = oniEye1; maskGroup.add(oniEye1);

const fnafEye1 = new THREE.Group();
const fEyeGeo = new THREE.SphereGeometry(0.3, 16, 16);
const fel1 = new THREE.Mesh(fEyeGeo, materials.eyes); fel1.position.set(-0.8, 0.7, 0.95);
const fer1 = fel1.clone(); fer1.position.set(0.8, 0.7, 0.95);
fnafEye1.add(fel1, fer1); parts.eyes.fnaf_type1 = fnafEye1; maskGroup.add(fnafEye1);

const slasherEye = new THREE.Group();
const sEyeGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
const sel1 = new THREE.Mesh(sEyeGeo, new THREE.MeshBasicMaterial({color: 0x000000}));
sel1.position.set(-0.6, 0.5, 0.95); sel1.rotation.set(Math.PI/2, 0, 0);
const ser1 = sel1.clone(); ser1.position.set(0.6, 0.5, 0.95);
slasherEye.add(sel1, ser1); parts.eyes.slasher_type1 = slasherEye; maskGroup.add(slasherEye);

// Bouche
const oniMouth1 = new THREE.Group();
const jawGeo = new THREE.BoxGeometry(1.6, 0.3, 0.5);
const jawM = new THREE.Mesh(jawGeo, materials.base); jawM.position.set(0, -1, 0.8);
const fangGeo = new THREE.ConeGeometry(0.15, 0.6, 16);
const fl1 = new THREE.Mesh(fangGeo, materials.mouth); fl1.position.set(-0.6, -0.8, 0.85); fl1.rotation.set(0.2, 0, Math.PI);
const fr1 = fl1.clone(); fr1.position.set(0.6, -0.8, 0.85);
oniMouth1.add(jawM, fl1, fr1); parts.mouth.oni_type1 = oniMouth1; maskGroup.add(oniMouth1);

const fnafMouth = new THREE.Group();
const snoutGeo = new THREE.BoxGeometry(1.8, 1.2, 0.8);
const snoutM = new THREE.Mesh(snoutGeo, materials.mouth); snoutM.position.set(0, -0.5, 0.8);
const noseGeo = new THREE.BoxGeometry(0.5, 0.3, 0.4);
const fNose = new THREE.Mesh(noseGeo, new THREE.MeshBasicMaterial({color: 0x111111})); fNose.position.set(0, 0.1, 1.2);
fnafMouth.add(snoutM, fNose); parts.mouth.fnaf_type1 = fnafMouth; maskGroup.add(fnafMouth);

const slasherMouth = new THREE.Group();
const holeGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 8);
const hMat = new THREE.MeshBasicMaterial({color: 0x000000});
for(let i=0; i<5; i++) {
    const h = new THREE.Mesh(holeGeo, hMat);
    h.position.set(-0.4 + (i*0.2), -1.2, 0.85); h.rotation.set(Math.PI/2, 0, 0);
    slasherMouth.add(h);
}
parts.mouth.slasher_type1 = slasherMouth; maskGroup.add(slasherMouth);

// --- CONFIG UI MULTI-UNIVERS ---
const universeConfigs = {
    'oni': {
        top_label: 'Cornes', mouth_label: 'Crocs',
        colors: { base: '#cc2222', top_accessory: '#ff0000', eyes: '#ffff00', mouth: '#ffffff' },
        options: {
            top_accessory: [ {val: 'oni_type1', text: 'Cornes droites'}, {val: 'oni_type2', text: 'Cornes courbées'}, {val: 'none', text: 'Aucune'} ],
            eyes: [ {val: 'oni_type1', text: 'Féroces'}, {val: 'none', text: 'Vide'} ],
            mouth: [ {val: 'oni_type1', text: 'Mâchoire et crocs'}, {val: 'none', text: 'Aucune'} ]
        }
    },
    'fnaf': {
        top_label: 'Oreilles', mouth_label: 'Museau',
        colors: { base: '#8B4513', top_accessory: '#654321', eyes: '#00ffff', mouth: '#D2B48C' },
        options: {
            top_accessory: [ {val: 'fnaf_type1', text: 'Oreilles d\'Ours'}, {val: 'none', text: 'Aucune'} ],
            eyes: [ {val: 'fnaf_type1', text: 'Points Lumineux'}, {val: 'none', text: 'Vide'} ],
            mouth: [ {val: 'fnaf_type1', text: 'Gros Museau'}, {val: 'none', text: 'Aucun'} ]
        }
    },
    'slasher': {
        top_label: 'Accessoire', mouth_label: 'Respiration',
        colors: { base: '#f3f4f6', top_accessory: '#ffffff', eyes: '#000000', mouth: '#ff0000' },
        options: {
            top_accessory: [ {val: 'none', text: 'Aucun (Lisse)'} ],
            eyes: [ {val: 'slasher_type1', text: 'Trous Sombres'}, {val: 'none', text: 'Plein'} ],
            mouth: [ {val: 'slasher_type1', text: 'Trous de respiration'}, {val: 'none', text: 'Lisse'} ]
        }
    }
};

let currentUniverse = 'oni';

function hideAllParts() {
    ['base', 'top_accessory', 'eyes', 'mouth'].forEach(cat => {
        Object.keys(parts[cat]).forEach(key => { if(parts[cat][key]) parts[cat][key].visible = false; });
    });
}

function loadUniverse(univ, savedConfig = null) {
    currentUniverse = univ;
    document.getElementById('universe-select').value = univ;
    hideAllParts();
    
    if(parts.base[univ]) parts.base[univ].visible = true;

    const conf = universeConfigs[univ];
    document.getElementById('label-top').innerText = conf.top_label;
    document.getElementById('label-mouth').innerText = conf.mouth_label;

    ['top_accessory', 'eyes', 'mouth'].forEach(cat => {
        const select = document.querySelector(`select[data-type="${cat}"]`);
        select.innerHTML = '';
        conf.options[cat].forEach(opt => {
            select.innerHTML += `<option value="${opt.val}">${opt.text}</option>`;
        });
        
        let valToSelect = conf.options[cat][0].val;
        if (savedConfig && savedConfig.parts && savedConfig.parts[cat]) valToSelect = savedConfig.parts[cat];
        
        select.value = valToSelect;
        if(valToSelect !== 'none' && parts[cat][valToSelect]) parts[cat][valToSelect].visible = true;
    });

    ['base', 'top_accessory', 'eyes', 'mouth'].forEach(cat => {
        let color = conf.colors[cat];
        if (savedConfig && savedConfig.colors && savedConfig.colors[cat]) color = savedConfig.colors[cat];
        updateColor(cat, color);
    });

    saveState();
    requestRender();
}

function updateColor(target, hex) {
    document.querySelector(`.color-picker[data-target="${target}"]`).value = hex;
    if(materials[target]) materials[target].color.set(hex);
    
    if (target === 'base') {
        const color = new THREE.Color(hex);
        const luminance = 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
        
        // Changement de fond super progressif via CSS
        const container = document.getElementById('canvas-container');
        if (luminance > 0.5) {
            container.style.backgroundColor = '#111827'; // Sombre
        } else {
            container.style.backgroundColor = '#e2e8f0'; // Clair
        }
    }
    saveState();
    requestRender();
}

// --- Sauvegarde Locale (debouncée 250ms pour éviter les écritures 60 Hz) ---
let saveStateTimer = null;

function saveStateImmediate() {
    const state = {
        universe: currentUniverse,
        colors: {
            base: document.querySelector('.color-picker[data-target="base"]').value,
            top_accessory: document.querySelector('.color-picker[data-target="top_accessory"]').value,
            eyes: document.querySelector('.color-picker[data-target="eyes"]').value,
            mouth: document.querySelector('.color-picker[data-target="mouth"]').value
        },
        parts: {
            top_accessory: document.querySelector('select[data-type="top_accessory"]').value,
            eyes: document.querySelector('select[data-type="eyes"]').value,
            mouth: document.querySelector('select[data-type="mouth"]').value
        }
    };
    localStorage.setItem('maskForgeConfig', JSON.stringify(state));
}

function saveState() {
    if (saveStateTimer !== null) clearTimeout(saveStateTimer);
    saveStateTimer = setTimeout(() => {
        saveStateTimer = null;
        saveStateImmediate();
    }, 250);
}

window.addEventListener('beforeunload', () => {
    if (saveStateTimer !== null) {
        clearTimeout(saveStateTimer);
        saveStateTimer = null;
        saveStateImmediate();
    }
});

function loadState() {
    const saved = localStorage.getItem('maskForgeConfig');
    if (saved) {
        try {
            const config = JSON.parse(saved);
            // Vérifier que l'univers existe bien dans nos configs (évite le crash avec les vieilles sauvegardes)
            if (config.universe && universeConfigs[config.universe]) {
                loadUniverse(config.universe, config);
                return;
            }
        } catch(e) {
            console.error("Erreur de chargement de la sauvegarde", e);
        }
    }
    // Si pas de sauvegarde valide, charger par défaut
    loadUniverse('oni');
}

// --- Evenements ---
document.getElementById('universe-select').addEventListener('change', (e) => loadUniverse(e.target.value));

document.querySelectorAll('.part-select').forEach(select => {
    select.addEventListener('change', (e) => {
        const type = e.target.dataset.type;
        const val = e.target.value;
        Object.keys(parts[type]).forEach(key => { if(parts[type][key]) parts[type][key].visible = false; });
        if(val !== 'none' && parts[type][val]) parts[type][val].visible = true;
        saveState();
        requestRender();
    });
});

document.querySelectorAll('.color-picker').forEach(picker => {
    picker.addEventListener('input', (e) => updateColor(e.target.dataset.target, e.target.value));
});

// Boutons Caméra (2D vs 3D)
const btn2d = document.getElementById('btn-2d');
const btn3d = document.getElementById('btn-3d');

btn2d.addEventListener('click', () => {
    currentCamera = orthoCamera;
    controls.object = currentCamera;
    controls.enableRotate = false;
    currentCamera.position.set(0, 0, 10);
    currentCamera.lookAt(0,0,0);
    btn2d.classList.replace('bg-slate-700', 'bg-blue-600');
    btn3d.classList.replace('bg-blue-600', 'bg-slate-700');
    requestRender();
});

btn3d.addEventListener('click', () => {
    currentCamera = camera;
    controls.object = currentCamera;
    controls.enableRotate = true;
    btn3d.classList.replace('bg-slate-700', 'bg-blue-600');
    btn2d.classList.replace('bg-blue-600', 'bg-slate-700');
    requestRender();
});

let uploadedConfig = null;

// Lecture du fichier de configuration JSON
document.getElementById('config-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                uploadedConfig = JSON.parse(event.target.result);
                console.log("Config JSON chargée :", uploadedConfig);
            } catch(e) {
                alert("Erreur de parsing du JSON");
            }
        };
        reader.readAsText(file);
    }
});

// Import Texture (remplace le script Python de découpage 2D)
document.getElementById('texture-upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const MAX_TEX_DIM = 1024;

                const processCrop = (category, sx, sy, sw, sh, posY) => {
                    if (!sw || !sh || sw <= 0 || sh <= 0) return;

                    // Canvas dédié par découpe, redimensionné à max 1024px sur le plus grand côté
                    const scale = Math.min(1, MAX_TEX_DIM / Math.max(sw, sh));
                    const dstW = Math.max(1, Math.round(sw * scale));
                    const dstH = Math.max(1, Math.round(sh * scale));
                    const cropCanvas = document.createElement('canvas');
                    cropCanvas.width = dstW;
                    cropCanvas.height = dstH;
                    const cropCtx = cropCanvas.getContext('2d');
                    cropCtx.drawImage(img, sx, sy, sw, sh, 0, 0, dstW, dstH);

                    const tex = new THREE.Texture(cropCanvas);
                    tex.needsUpdate = true;

                    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
                    const geo = new THREE.PlaneGeometry(3, 3 * (sh / sw));
                    const mesh = new THREE.Mesh(geo, mat);
                    mesh.position.set(0, posY, 1.05); // Collé juste devant la base (qui est à Z=1.0)

                    // Libérer proprement la géométrie, la texture GPU et le matériau de l'ancienne découpe
                    const old = parts[category].custom_2d;
                    if (old) {
                        maskGroup.remove(old);
                        if (old.geometry) old.geometry.dispose();
                        if (old.material) {
                            if (old.material.map) old.material.map.dispose();
                            old.material.dispose();
                        }
                    }
                    parts[category].custom_2d = mesh;
                    mesh.visible = true;
                    maskGroup.add(mesh);

                    // Ajouter l'option dans le select si elle n'existe pas
                    const select = document.querySelector(`select[data-type="${category}"]`);
                    let exists = Array.from(select.options).some(opt => opt.value === 'custom_2d');
                    if(!exists) {
                        const opt = document.createElement('option');
                        opt.value = 'custom_2d';
                        opt.text = '✨ Texture 2D Découpée';
                        select.appendChild(opt);
                    }
                    select.value = 'custom_2d';

                    // Cacher les autres modèles
                    Object.keys(parts[category]).forEach(key => {
                        if(key !== 'custom_2d' && parts[category][key]) parts[category][key].visible = false;
                    });
                };

                if (uploadedConfig) {
                    // Utiliser le JSON pour découper ! (Python Logic)
                    // On cherche des clés probables
                    const topConf = uploadedConfig.cornes || uploadedConfig.corne_gauche || uploadedConfig.oreilles;
                    const eyesConf = uploadedConfig.yeux || uploadedConfig.oeil_gauche || uploadedConfig.oeil_droit;
                    const mouthConf = uploadedConfig.bouche || uploadedConfig.museau;
                    
                    if(topConf) processCrop('top_accessory', topConf.x, topConf.y, topConf.width, topConf.height, 2.0);
                    if(eyesConf) processCrop('eyes', eyesConf.x, eyesConf.y, eyesConf.width, eyesConf.height, 0.5);
                    if(mouthConf) processCrop('mouth', mouthConf.x, mouthConf.y, mouthConf.width, mouthConf.height, -1.0);
                } else {
                    // Fallback proportionnel (Haut 33%, Milieu 33%, Bas 33%)
                    const w = img.width; const h = img.height;
                    processCrop('top_accessory', 0, 0, w, h*0.33, 2.0);
                    processCrop('eyes', 0, h*0.33, w, h*0.33, 0.5);
                    processCrop('mouth', 0, h*0.66, w, h*0.34, -1.0);
                }
                
                saveState();
                requestRender();
            };
            img.src = event.target.result;
        }
        reader.readAsDataURL(file);
    }
});

document.getElementById('size-slider').addEventListener('input', (e) => {
    const scale = parseFloat(e.target.value);
    maskGroup.scale.set(scale, scale, scale);
    requestRender();
});

document.getElementById('toggle-straps').addEventListener('change', (e) => {
    parts.straps.visible = e.target.checked;
    requestRender();
});

document.getElementById('btn-export').addEventListener('click', () => {
    const exporter = new THREE.STLExporter();
    const stlString = exporter.parse(maskGroup);
    const blob = new Blob([stlString], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `MaskForge_${currentUniverse}.stl`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

// --- Rendu à la demande (0 FPS / 0% GPU au repos, amortissement fluide actif) ---
let renderFrameId = null;
let isUpdatingControls = false;
const prevCamPos = new THREE.Vector3();
const prevCamQuat = new THREE.Quaternion();
const prevTarget = new THREE.Vector3();

function renderLoop() {
    renderFrameId = null;
    if (document.hidden) return;

    prevCamPos.copy(currentCamera.position);
    prevCamQuat.copy(currentCamera.quaternion);
    prevTarget.copy(controls.target);
    const prevZoom = currentCamera.zoom;

    isUpdatingControls = true;
    controls.update();
    isUpdatingControls = false;

    renderer.render(scene, currentCamera);

    const moved =
        prevCamPos.distanceTo(currentCamera.position) > 1e-5 ||
        prevTarget.distanceTo(controls.target) > 1e-5 ||
        Math.abs(currentCamera.zoom - prevZoom) > 1e-5 ||
        (1 - Math.abs(prevCamQuat.dot(currentCamera.quaternion))) > 1e-7;

    if (moved) {
        requestRender();
    }
}

function requestRender() {
    if (document.hidden || isUpdatingControls) return;
    if (renderFrameId === null) {
        renderFrameId = requestAnimationFrame(renderLoop);
    }
}

controls.addEventListener('change', requestRender);

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (renderFrameId !== null) {
            cancelAnimationFrame(renderFrameId);
            renderFrameId = null;
        }
    } else {
        requestRender();
    }
});

// Démarrage
loadState();
requestRender();

let resizeFrameId = null;
window.addEventListener('resize', () => {
    if (resizeFrameId !== null) return;
    resizeFrameId = requestAnimationFrame(() => {
        resizeFrameId = null;
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (!width || !height) return;
        const asp = width / height;

        camera.aspect = asp;
        camera.updateProjectionMatrix();

        orthoCamera.left = frustumSize * asp / -2;
        orthoCamera.right = frustumSize * asp / 2;
        orthoCamera.top = frustumSize / 2;
        orthoCamera.bottom = frustumSize / -2;
        orthoCamera.updateProjectionMatrix();

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        requestRender();
    });
});
